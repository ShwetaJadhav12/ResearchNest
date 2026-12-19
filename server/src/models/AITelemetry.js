import mongoose from "mongoose";

const aiTelemetrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    endpoint: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      default: "gemini-2.5-flash",
    },
    latencyMs: {
      type: Number,
      default: 0,
    },
    promptTokensEstimate: {
      type: Number,
      default: 0,
    },
    completionTokensEstimate: {
      type: Number,
      default: 0,
    },
    groundednessScore: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ["success", "error"],
      default: "success",
    },
    errorMessage: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("AITelemetry", aiTelemetrySchema);
