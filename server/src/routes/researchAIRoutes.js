import express from "express";
import {
  askPaperQuestion,
  askAcrossPapers,
  comparePapers,
  generatePaperSummary,
  generateLiteratureReview,
  generateAcademicWriting,
  extractComponentsAction,
  findResearchGapsAction,
  generateResumeImpactAction,
} from "../controllers/researchAIController.js";
import {
  streamRagQuestion,
  compareMatrixAction,
  audioBriefAction,
  reindexPaperAction,
  getTelemetryAction,
} from "../controllers/advancedAIController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  validateBody,
  streamRagSchema,
  compareMatrixSchema,
  audioBriefSchema,
} from "../middleware/validateMiddleware.js";

const router = express.Router();

router.use(aiRateLimiter);

router.post("/summarize/:paperId", protect, generatePaperSummary);
router.post("/ask/:paperId", protect, askPaperQuestion);
router.post("/ask-across", protect, askAcrossPapers);
router.post("/literature-review", protect, generateLiteratureReview);
router.post("/compare", protect, comparePapers);
router.post("/paper-writer", protect, generateAcademicWriting);
router.post("/extract-components", protect, extractComponentsAction);
router.post("/gap-finder", protect, findResearchGapsAction);
router.post("/resume-impact", protect, generateResumeImpactAction);

// Advanced RAG, Streaming, Matrix, Audio Brief & Telemetry
router.post("/stream", protect, validateBody(streamRagSchema), streamRagQuestion);
router.post("/compare-matrix", protect, validateBody(compareMatrixSchema), compareMatrixAction);
router.post("/audio-brief", protect, validateBody(audioBriefSchema), audioBriefAction);
router.post("/reindex/:paperId", protect, reindexPaperAction);
router.get("/telemetry", protect, getTelemetryAction);

export default router;
