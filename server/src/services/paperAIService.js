import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from server/.env");
  }
  return new GoogleGenAI({ apiKey });
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error) => {
  const message = error?.message || "";
  const status = Number(
    error?.status || error?.code || error?.error?.code
  );

  return (
    [429, 500, 502, 503, 504].includes(status) ||
    /UNAVAILABLE|high demand|overloaded|rate limit/i.test(message)
  );
};

export const classifyPaperTopic = async (text) => {
  return extractPaperMetadataWithAI(text);
};

export const extractPaperMetadataWithAI = async (text) => {
  const prompt = `
You are an expert AI research paper metadata extractor.

Analyze the research paper text below and extract:
1. "title": The EXACT, complete title of the paper. Ignore journal headers, page numbers, arXiv IDs, copyright lines, proceedings banners, or conference names.
2. "authors": An array of author full names (strings).
3. "topic": Primary research topic (choose ONE simple workspace name, e.g. "Generative AI", "Computer Vision", "Natural Language Processing", "Medical AI", "Robotics", "Cybersecurity", "Data Science", "Climate Science", "Quantum Computing", "Software Engineering").
4. "abstract": A concise 2-3 sentence abstract summary if available.

Return ONLY valid JSON in this exact structure:

{
  "title": "Attention Is All You Need",
  "authors": ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar"],
  "topic": "Natural Language Processing",
  "abstract": "We propose the Transformer, a novel neural network architecture based solely on attention mechanisms..."
}

Research paper snippet:

${text.slice(0, 10000)}
`;

  // Retry Gemini when temporary errors occur
  let response;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(
        `🤖 Extracting paper metadata with Gemini AI (Attempt ${attempt}/3)...`
      );

      response = await getAI().models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      break;

    } catch (error) {
      console.error(
        `❌ Gemini attempt ${attempt} failed:`,
        error.message
      );

      if (!isRetryableError(error) || attempt === 3) {
        console.error("⚠️ Gemini metadata extraction unavailable.");
        return {
          title: "",
          authors: [],
          topic: "Research",
          abstract: "",
        };
      }

      const delay = 1000 * Math.pow(2, attempt);

      console.log(`⏳ Retrying Gemini in ${delay / 1000} seconds...`);

      await sleep(delay);
    }
  }

  // Parse Gemini response
  try {
    const rawText = response?.text;

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    console.log("🤖 Gemini metadata response:", rawText);

    const cleaned = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(cleaned);

    console.log("✅ Paper metadata extracted successfully.");

    return {
      title: result.title?.trim() || "",
      authors: Array.isArray(result.authors)
        ? result.authors
        : [],
      topic: result.topic?.trim() || "Research",
      abstract: result.abstract?.trim() || "",
    };

  } catch (error) {
    console.error("❌ Metadata parsing error:", error.message);

    return {
      title: "",
      authors: [],
      topic: "Research",
      abstract: "",
    };
  }
};