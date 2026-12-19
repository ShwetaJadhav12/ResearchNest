import { GoogleGenAI } from "@google/genai";
import { retrieveTopChunks } from "./ragService.js";

const getAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
};

const parseJsonSafe = (rawResponse) => {
  let cleaned = String(rawResponse || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return JSON.parse(cleaned);
};

export const streamRagAnswer = async ({ papers, question, onMeta, onToken }) => {
  const { chunks, groundednessScore } = await retrieveTopChunks({
    papers,
    query: question,
    topK: 6,
  });

  const citations = chunks.map((c, idx) => ({
    index: idx + 1,
    paperId: c.paperId,
    paperTitle: c.paperTitle,
    page: c.page,
    section: c.section,
    snippet: c.text.slice(0, 220) + (c.text.length > 220 ? "..." : ""),
    score: c.score,
  }));

  if (onMeta) {
    onMeta({ citations, groundednessScore });
  }

  const contextBlock = chunks
    .map(
      (c, idx) =>
        `[Source ${idx + 1} | Paper: "${c.paperTitle}" | Page ${c.page} | Section: ${c.section}]\n${c.text}`
    )
    .join("\n\n");

  const prompt = `You are ResearchNest AI, a rigorous academic research assistant.
Answer the user's question using ONLY the retrieved paper passages below.
Cite your claims inline using [Source X] or [Paper Title, p. Y] notation so the researcher can verify every claim.
If the passages do not contain enough evidence, explicitly state what is missing.

QUESTION:
${question}

RETRIEVED PASSAGES:
${contextBlock || "No passages available."}
`;

  const ai = getAI();
  const stream = await ai.models.generateContentStream({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  let fullText = "";
  for await (const chunk of stream) {
    const token = chunk.text || "";
    if (token) {
      fullText += token;
      if (onToken) onToken(token);
    }
  }

  return { fullText, citations, groundednessScore, prompt };
};

export const generateComparisonMatrix = async (papers = []) => {
  const ai = getAI();

  const papersContext = papers
    .map(
      (p, i) => `PAPER ${i + 1}:
ID: ${p._id}
TITLE: ${p.title || p.filename}
YEAR: ${p.year || "N/A"}
AUTHORS: ${(p.authors || []).join(", ") || "N/A"}
ABSTRACT: ${p.abstract || "N/A"}
EXCERPT: ${(p.content || "").slice(0, 6000)}`
    )
    .join("\n\n---\n\n");

  const prompt = `You are ResearchNest AI. Extract a structured Literature Comparison Matrix from the papers below.
Return ONLY valid JSON with no markdown fences, matching this exact schema:
{
  "summary": "2-sentence synthesis across the compared papers",
  "rows": [
    {
      "paperId": "exact ID from input",
      "title": "paper title",
      "year": "year or N/A",
      "methodology": "core model/algorithm/study design",
      "dataset": "datasets or evaluation corpus used",
      "metrics": "evaluation metrics (e.g. F1, BLEU, Accuracy)",
      "keyResults": "main quantitative or qualitative findings",
      "limitations": "key limitations or gaps"
    }
  ]
}

PAPERS:
${papersContext}
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const parsed = parseJsonSafe(response.text);
  return { matrix: parsed, prompt, raw: response.text };
};

export const generateAudioBriefScript = async (papers = []) => {
  const ai = getAI();

  const papersContext = papers
    .map(
      (p, i) => `PAPER ${i + 1}: "${p.title || p.filename}" (${p.year || "N/A"})
Abstract: ${p.abstract || "N/A"}
Key Excerpt: ${(p.content || "").slice(0, 4000)}`
    )
    .join("\n\n");

  const prompt = `You are creating an engaging, accurate 2-minute academic podcast ("ResearchNest Audio Brief") between two speakers:
- "Host": asks sharp, curious questions and frames the big picture.
- "Researcher": explains the technical insights, datasets, results, and open gaps clearly.

Return ONLY valid JSON with no markdown fences:
{
  "title": "Short episode title",
  "durationEstimateSec": 120,
  "keyTakeaways": ["takeaway 1", "takeaway 2", "takeaway 3"],
  "turns": [
    { "speaker": "Host", "text": "..." },
    { "speaker": "Researcher", "text": "..." }
  ]
}

Generate 8 to 12 concise, natural conversational turns grounded strictly in these papers:
${papersContext}
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const parsed = parseJsonSafe(response.text);
  return { brief: parsed, prompt, raw: response.text };
};
