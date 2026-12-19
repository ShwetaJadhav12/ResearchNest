import mongoose from "mongoose";

const paperChunkSchema = new mongoose.Schema(
  {
    paper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paper",
      required: true,
      index: true,
    },
    chunkIndex: {
      type: Number,
      required: true,
    },
    page: {
      type: Number,
      default: 1,
    },
    section: {
      type: String,
      default: "General",
    },
    text: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number],
      default: undefined,
    },
    keywords: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

paperChunkSchema.index({ paper: 1, chunkIndex: 1 }, { unique: true });

export default mongoose.model("PaperChunk", paperChunkSchema);
