import mongoose from "mongoose";
import AITelemetry from "../models/AITelemetry.js";

const memoryRingBuffer = [];
const MAX_BUFFER = 100;

export const estimateTokens = (text = "") => {
  return Math.ceil(String(text || "").length / 4);
};

export const recordTelemetry = async ({
  userId = null,
  endpoint,
  model = "gemini-2.5-flash",
  latencyMs = 0,
  promptText = "",
  responseText = "",
  groundednessScore = null,
  status = "success",
  errorMessage = "",
}) => {
  const entry = {
    user: userId || null,
    endpoint,
    model,
    latencyMs: Math.round(latencyMs),
    promptTokensEstimate: estimateTokens(promptText),
    completionTokensEstimate: estimateTokens(responseText),
    groundednessScore,
    status,
    errorMessage: String(errorMessage || "").slice(0, 300),
    createdAt: new Date(),
  };

  memoryRingBuffer.unshift(entry);
  if (memoryRingBuffer.length > MAX_BUFFER) {
    memoryRingBuffer.pop();
  }

  if (mongoose.connection.readyState === 1) {
    try {
      await AITelemetry.create(entry);
    } catch {
      // Non-blocking: in-memory buffer still captures telemetry
    }
  }

  return entry;
};

export const getTelemetrySummary = async (userId = null) => {
  let logs = [];
  if (mongoose.connection.readyState === 1) {
    try {
      const query = userId ? { $or: [{ user: userId }, { user: null }] } : {};
      logs = await AITelemetry.find(query).sort({ createdAt: -1 }).limit(50).lean();
    } catch {
      logs = [];
    }
  }

  if (logs.length === 0) {
    logs = memoryRingBuffer.slice(0, 50);
  }

  const totalRequests = logs.length;
  const successCount = logs.filter((l) => l.status === "success").length;
  const avgLatencyMs =
    totalRequests > 0
      ? Math.round(logs.reduce((s, l) => s + (l.latencyMs || 0), 0) / totalRequests)
      : 0;
  const totalTokensEstimate = logs.reduce(
    (s, l) => s + (l.promptTokensEstimate || 0) + (l.completionTokensEstimate || 0),
    0
  );

  const groundedLogs = logs.filter((l) => typeof l.groundednessScore === "number");
  const avgGroundedness =
    groundedLogs.length > 0
      ? Math.round(
          groundedLogs.reduce((s, l) => s + l.groundednessScore, 0) / groundedLogs.length
        )
      : null;

  return {
    totalRequests,
    successRate: totalRequests > 0 ? Math.round((successCount / totalRequests) * 100) : 100,
    avgLatencyMs,
    totalTokensEstimate,
    avgGroundedness,
    recentLogs: logs.slice(0, 12),
  };
};
