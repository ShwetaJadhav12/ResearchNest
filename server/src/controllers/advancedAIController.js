import Paper from "../models/Paper.js";
import Workspace from "../models/Workspace.js";
import { indexPaperChunks } from "../services/ragService.js";
import {
  streamRagAnswer,
  generateComparisonMatrix,
  generateAudioBriefScript,
} from "../services/advancedAIService.js";
import {
  recordTelemetry,
  getTelemetrySummary,
} from "../services/telemetryService.js";

const paperFields =
  "_id filename title authors abstract content topic workspace source doi journal year citationCount createdAt";

const getAccessiblePapers = async (ids, userId) => {
  const userWorkspaces = await Workspace.find({
    $or: [{ createdBy: userId }, { "members.user": userId }],
  }).select("_id");
  const workspaceIds = userWorkspaces.map((w) => w._id);

  let papers = await Paper.find({
    _id: { $in: ids },
    $or: [
      { uploadedBy: userId },
      { workspace: { $in: workspaceIds } },
      { uploadedBy: null },
      { workspace: null },
    ],
  }).select(paperFields);

  if ((!papers || papers.length === 0) && Array.isArray(ids) && ids.length > 0) {
    papers = await Paper.find({ _id: { $in: ids } }).select(paperFields);
  }
  return papers || [];
};

export const streamRagQuestion = async (req, res) => {
  const start = Date.now();
  const { paperIds, question } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  if (typeof res.flushHeaders === "function") res.flushHeaders();

  const sendEvent = (event, payload) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const papers = await getAccessiblePapers(paperIds, req.user.id);
    if (!papers.length) {
      sendEvent("error", { message: "No accessible papers found for RAG." });
      return res.end();
    }

    const result = await streamRagAnswer({
      papers,
      question,
      onMeta: (meta) => sendEvent("meta", meta),
      onToken: (token) => sendEvent("token", { text: token }),
    });

    await recordTelemetry({
      userId: req.user.id,
      endpoint: "stream-rag",
      latencyMs: Date.now() - start,
      promptText: result.prompt,
      responseText: result.fullText,
      groundednessScore: result.groundednessScore,
      status: "success",
    });

    sendEvent("done", {
      groundednessScore: result.groundednessScore,
      citationsCount: result.citations.length,
    });
    return res.end();
  } catch (error) {
    await recordTelemetry({
      userId: req.user?.id,
      endpoint: "stream-rag",
      latencyMs: Date.now() - start,
      status: "error",
      errorMessage: error.message,
    });
    sendEvent("error", { message: error.message || "Streaming failed." });
    return res.end();
  }
};

export const compareMatrixAction = async (req, res) => {
  const start = Date.now();
  try {
    const { paperIds } = req.body;
    const papers = await getAccessiblePapers(paperIds, req.user.id);

    if (papers.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Select at least 2 papers to generate a comparison matrix.",
      });
    }

    const { matrix, prompt, raw } = await generateComparisonMatrix(papers);

    await recordTelemetry({
      userId: req.user.id,
      endpoint: "compare-matrix",
      latencyMs: Date.now() - start,
      promptText: prompt,
      responseText: raw,
      status: "success",
    });

    return res.status(200).json({ success: true, matrix });
  } catch (error) {
    await recordTelemetry({
      userId: req.user?.id,
      endpoint: "compare-matrix",
      latencyMs: Date.now() - start,
      status: "error",
      errorMessage: error.message,
    });
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate comparison matrix.",
    });
  }
};

export const audioBriefAction = async (req, res) => {
  const start = Date.now();
  try {
    const { paperIds } = req.body;
    const papers = await getAccessiblePapers(paperIds, req.user.id);

    if (!papers.length) {
      return res.status(400).json({
        success: false,
        message: "Select at least 1 paper to generate an Audio Brief.",
      });
    }

    const { brief, prompt, raw } = await generateAudioBriefScript(papers);

    await recordTelemetry({
      userId: req.user.id,
      endpoint: "audio-brief",
      latencyMs: Date.now() - start,
      promptText: prompt,
      responseText: raw,
      status: "success",
    });

    return res.status(200).json({ success: true, brief });
  } catch (error) {
    await recordTelemetry({
      userId: req.user?.id,
      endpoint: "audio-brief",
      latencyMs: Date.now() - start,
      status: "error",
      errorMessage: error.message,
    });
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate Audio Brief.",
    });
  }
};

export const reindexPaperAction = async (req, res) => {
  try {
    const { paperId } = req.params;
    const papers = await getAccessiblePapers([paperId], req.user.id);
    const paper = papers[0];
    if (!paper) {
      return res.status(404).json({ success: false, message: "Paper not found." });
    }
    const chunks = await indexPaperChunks(paper, { generateEmbeddings: true });
    return res.status(200).json({
      success: true,
      chunksIndexed: chunks.length,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to index paper chunks.",
    });
  }
};

export const getTelemetryAction = async (req, res) => {
  try {
    const summary = await getTelemetrySummary(req.user?.id);
    return res.status(200).json({ success: true, telemetry: summary });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch AI telemetry.",
    });
  }
};
