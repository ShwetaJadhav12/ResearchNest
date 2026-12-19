process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-key-for-ci";

import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { Readable, PassThrough } from "node:stream";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import {
  chunkPaperText,
  cosineSimilarity,
  lexicalScore,
  retrieveTopChunks,
} from "../src/services/ragService.js";
import {
  recordTelemetry,
  getTelemetrySummary,
} from "../src/services/telemetryService.js";

test("chunkPaperText preserves PDF page breaks and detects sections", () => {
  const sample =
    "Abstract\nWe propose a novel transformer architecture for low-latency retrieval.\f" +
    "Methodology\nOur method uses dense vector embeddings and cosine similarity across chunks.";
  const chunks = chunkPaperText(sample, 500, 50);

  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].page, 1);
  assert.equal(chunks[0].section, "Abstract");
  assert.equal(chunks[1].page, 2);
  assert.equal(chunks[1].section, "Methodology");
  assert.ok(chunks[1].keywords.length > 0);
});

test("cosineSimilarity and lexicalScore compute expected rankings", () => {
  assert.equal(Math.round(cosineSimilarity([1, 0], [1, 0]) * 100), 100);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);

  const high = lexicalScore("transformer attention latency", "Transformer attention reduces latency significantly.");
  const low = lexicalScore("transformer attention latency", "Botanical classification of alpine flora.");
  assert.ok(high > low);
});

test("retrieveTopChunks ranks relevant paper chunks and computes groundedness", async () => {
  const papers = [
    {
      _id: "p1",
      title: "Fast Transformers",
      content: "Introduction\nTransformers achieve strong accuracy on NLP benchmarks.\fResults\nLatency dropped by 40% using sparse attention.",
    },
    {
      _id: "p2",
      title: "Soil Chemistry",
      content: "Abstract\nNitrogen levels in agricultural soil samples vary seasonally.",
    },
  ];

  const { chunks, groundednessScore } = await retrieveTopChunks({
    papers,
    query: "How much did sparse attention reduce latency?",
    topK: 2,
  });

  assert.ok(chunks.length >= 1);
  assert.equal(chunks[0].paperId, "p1");
  assert.ok(groundednessScore > 0);
});

test("telemetryService records and aggregates metrics", async () => {
  await recordTelemetry({
    endpoint: "stream-rag",
    latencyMs: 320,
    promptText: "What is the dataset?",
    responseText: "The dataset is WMT14.",
    groundednessScore: 88,
    status: "success",
  });

  const summary = await getTelemetrySummary();
  assert.ok(summary.totalRequests >= 1);
  assert.ok(summary.avgLatencyMs > 0);
  assert.equal(summary.successRate, 100);
});

const requestApp = (_server, method, path, { headers = {}, body } = {}) =>
  new Promise((resolve, reject) => {
    const rawBody = body ? JSON.stringify(body) : "";
    const req = new Readable({
      read() {
        if (rawBody) this.push(rawBody);
        this.push(null);
      },
    });
    req.method = method;
    req.url = path;
    req.originalUrl = path;
    req.headers = {
      ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
      ...(rawBody ? { "content-length": String(Buffer.byteLength(rawBody)) } : {}),
    };
    const socket = new PassThrough();
    socket.remoteAddress = "127.0.0.1";
    req.socket = socket;
    req.connection = req.socket;

    const res = new EventEmitter();
    res.statusCode = 200;
    res._headers = {};
    res.locals = {};
    res.setHeader = (k, v) => {
      res._headers[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => res._headers[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete res._headers[k.toLowerCase()];
    };
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (obj) => {
      res.end(JSON.stringify(obj));
      return res;
    };
    res.send = (data) => {
      res.end(typeof data === "string" ? data : JSON.stringify(data));
      return res;
    };
    res.end = (chunk) => {
      const text = chunk ? chunk.toString() : "";
      resolve({ status: res.statusCode, text, headers: res._headers });
    };

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });

test("Express app health, OpenAPI docs, auth guard, and Zod validation", async () => {
  const server = null;
  {
    // 1. Health check
    const healthRes = await requestApp(server, "GET", "/");
    assert.equal(healthRes.status, 200);
    assert.equal(JSON.parse(healthRes.text).success, true);

    // 2. OpenAPI JSON
    const specRes = await requestApp(server, "GET", "/api/docs.json");
    assert.equal(specRes.status, 200);
    const spec = JSON.parse(specRes.text);
    assert.equal(spec.openapi, "3.0.3");
    assert.ok(spec.paths["/api/ai/stream"]);
    assert.ok(spec.paths["/api/ai/compare-matrix"]);

    // 3. Swagger HTML
    const docsRes = await requestApp(server, "GET", "/api/docs");
    assert.equal(docsRes.status, 200);
    assert.ok(docsRes.text.includes("SwaggerUIBundle"));

    // 4. Auth protection on /api/ai/stream
    const unauthRes = await requestApp(server, "POST", "/api/ai/stream", {
      headers: { "Content-Type": "application/json" },
      body: { paperIds: ["123"], question: "Test?" },
    });
    assert.equal(unauthRes.status, 401);

    // 5. Zod validation on /api/ai/compare-matrix (requires >= 2 papers)
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);
    const invalidMatrixRes = await requestApp(server, "POST", "/api/ai/compare-matrix", {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: { paperIds: ["only-one"] },
    });
    assert.equal(invalidMatrixRes.status, 400);
    const invalidMatrixJson = JSON.parse(invalidMatrixRes.text);
    assert.equal(invalidMatrixJson.success, false);
    assert.equal(invalidMatrixJson.message, "Validation failed");
  }
});
