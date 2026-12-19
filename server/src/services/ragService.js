import { GoogleGenAI } from "@google/genai";
import PaperChunk from "../models/PaperChunk.js";

const SECTION_REGEX =
  /^(?:\d+(?:\.\d+)*\.?\s+)?(abstract|introduction|background|related work|literature review|methodology|methods|approach|architecture|experiments?|evaluation|results?|discussion|limitations?|conclusion|future work|references)\b/i;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "have", "has", "had", "not", "but", "can", "will", "into", "their", "they",
  "which", "when", "where", "what", "how", "why", "such", "than", "then",
  "these", "those", "also", "been", "being", "over", "under", "between",
  "using", "used", "use", "paper", "study", "research", "approach", "model",
]);

export const tokenize = (text = "") => {
  return (String(text).toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(
    (w) => !STOP_WORDS.has(w)
  );
};

export const extractKeywords = (text = "", max = 16) => {
  const counts = new Map();
  for (const token of tokenize(text)) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([word]) => word);
};

export const chunkPaperText = (content = "", chunkSize = 1000, overlap = 180) => {
  const raw = String(content || "").trim();
  if (!raw) return [];

  // Split by PDF form-feed if present to preserve real page numbers
  const pages = raw.includes("\f")
    ? raw.split("\f")
    : raw.match(/.{1,2600}(?:\s|$)/gs) || [raw];

  const chunks = [];
  let currentSection = "General";
  let chunkIndex = 0;

  pages.forEach((pageText, pIdx) => {
    const pageNumber = pIdx + 1;
    const cleanedPage = pageText.replace(/\r/g, "").trim();
    if (!cleanedPage) return;

    // Detect section headings in this page
    const lines = cleanedPage.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 2 && trimmed.length < 70) {
        const match = trimmed.match(SECTION_REGEX);
        if (match) {
          currentSection = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
        }
      }
    }

    let start = 0;
    while (start < cleanedPage.length) {
      let end = Math.min(start + chunkSize, cleanedPage.length);
      if (end < cleanedPage.length) {
        const lastSpace = cleanedPage.lastIndexOf(" ", end);
        if (lastSpace > start + chunkSize * 0.5) {
          end = lastSpace;
        }
      }

      const slice = cleanedPage.slice(start, end).trim();
      if (slice.length >= 60) {
        chunks.push({
          chunkIndex: chunkIndex++,
          page: pageNumber,
          section: currentSection,
          text: slice,
          keywords: extractKeywords(slice),
        });
      }

      if (end >= cleanedPage.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  });

  return chunks;
};

export const cosineSimilarity = (a = [], b = []) => {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

export const lexicalScore = (query, text) => {
  const qTokens = new Set(tokenize(query));
  if (qTokens.size === 0) return 0;
  const tTokens = tokenize(text);
  if (tTokens.length === 0) return 0;

  let matches = 0;
  const tSet = new Set(tTokens);
  for (const qt of qTokens) {
    if (tSet.has(qt)) matches += 1;
  }
  // Normalize 0..1
  return matches / Math.sqrt(qTokens.size * Math.max(1, Math.min(tSet.size, 30)));
};

export const embedText = async (text) => {
  if (!process.env.GEMINI_API_KEY || !text?.trim()) return null;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const res = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: text.slice(0, 4000),
    });
    const values = res?.embeddings?.[0]?.values || res?.embedding?.values;
    return Array.isArray(values) && values.length > 0 ? values : null;
  } catch {
    return null;
  }
};

export const indexPaperChunks = async (paper, { generateEmbeddings = true } = {}) => {
  if (!paper?._id || !paper?.content) return [];
  const rawChunks = chunkPaperText(paper.content);
  if (rawChunks.length === 0) return [];

  // Embed up to first 24 chunks to stay fast and respect API quotas
  const toSave = [];
  for (let i = 0; i < rawChunks.length; i++) {
    const chunk = rawChunks[i];
    let embedding;
    if (generateEmbeddings && i < 24 && process.env.GEMINI_API_KEY) {
      embedding = (await embedText(chunk.text)) || undefined;
    }
    toSave.push({
      paper: paper._id,
      chunkIndex: chunk.chunkIndex,
      page: chunk.page,
      section: chunk.section,
      text: chunk.text,
      keywords: chunk.keywords,
      ...(embedding ? { embedding } : {}),
    });
  }

  await PaperChunk.deleteMany({ paper: paper._id });
  const inserted = await PaperChunk.insertMany(toSave, { ordered: false });
  return inserted;
};

export const retrieveTopChunks = async ({ papers = [], query = "", topK = 6 }) => {
  if (!papers.length) return { chunks: [], groundednessScore: 0 };

  const paperMap = new Map(papers.map((p) => [String(p._id), p]));
  const paperIds = papers.map((p) => p._id);

  let dbChunks = [];
  try {
    dbChunks = await PaperChunk.find({ paper: { $in: paperIds } }).lean();
  } catch {
    dbChunks = [];
  }

  // Fallback: chunk in-memory for any paper not yet indexed in PaperChunk
  const indexedPaperIds = new Set(dbChunks.map((c) => String(c.paper)));
  const allCandidates = [...dbChunks];

  for (const paper of papers) {
    if (!indexedPaperIds.has(String(paper._id)) && paper.content) {
      const memChunks = chunkPaperText(paper.content);
      for (const mc of memChunks) {
        allCandidates.push({
          ...mc,
          paper: paper._id,
        });
      }
      // Best-effort background index if DB is connected
      indexPaperChunks(paper, { generateEmbeddings: false }).catch(() => {});
    }
  }

  const queryEmbedding = await embedText(query);

  const scored = allCandidates.map((c) => {
    const lex = lexicalScore(query, c.text);
    const vec =
      queryEmbedding && Array.isArray(c.embedding) && c.embedding.length > 0
        ? Math.max(0, cosineSimilarity(queryEmbedding, c.embedding))
        : 0;
    const score = vec > 0 ? vec * 0.65 + lex * 0.35 : lex;
    const paper = paperMap.get(String(c.paper));
    return {
      paperId: String(c.paper),
      paperTitle: paper?.title || paper?.filename || "Untitled Paper",
      page: c.page || 1,
      section: c.section || "General",
      chunkIndex: c.chunkIndex,
      text: c.text,
      score: Number(score.toFixed(4)),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK);

  const avgScore =
    top.length > 0 ? top.reduce((sum, item) => sum + item.score, 0) / top.length : 0;
  // Calibrate groundedness 0..100
  const groundednessScore =
    top.length === 0 ? 0 : Math.min(98, Math.max(35, Math.round(avgScore * 130 + 35)));

  return { chunks: top, groundednessScore };
};
