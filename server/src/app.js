import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import researchAIRoutes from "./routes/researchAIRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import knowledgeGraphRoutes from "./routes/knowledgeGraphRoutes.js";
import readerRoutes from "./routes/readerRoutes.js";
import discoveryRoutes from "./routes/discoveryRoutes.js";
import collaborationRoutes from "./routes/collaborationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import paperRoutes from "./routes/paperRoutes.js";
import { openApiSpec, swaggerHtml } from "./docs/openapi.js";
import { authRateLimiter } from "./middleware/rateLimitMiddleware.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.CLIENT_URL,
  "https://research-nest-five.vercel.app"
].filter(Boolean);

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ResearchNest API is running 🚀",
  });
});

app.get("/api/docs.json", (req, res) => {
  res.status(200).json(openApiSpec);
});

app.get("/api/docs", (req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.status(200).send(swaggerHtml);
});

app.use("/api/auth", authRateLimiter, authRoutes);
app.use("/api/papers", paperRoutes);
app.use("/api/ai", researchAIRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/reader", readerRoutes);
app.use("/api/discovery", discoveryRoutes);
app.use("/api/collaboration", collaborationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/knowledge-graph", knowledgeGraphRoutes);

export default app;
