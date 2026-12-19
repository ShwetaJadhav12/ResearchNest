export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ResearchNest API",
    version: "2.0.0",
    description:
      "AI-Powered Academic Research Workspace API featuring Vector RAG with page-level citations, SSE token streaming, structured comparison matrices, audio briefs, and real-time collaboration.",
  },
  servers: [
    { url: "http://localhost:5000", description: "Local Development" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/": {
      get: {
        tags: ["Health"],
        summary: "API Health Check",
        security: [],
        responses: { 200: { description: "API is healthy" } },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login with email & password",
        security: [],
        responses: { 200: { description: "JWT token returned" } },
      },
    },
    "/api/papers": {
      get: {
        tags: ["Papers"],
        summary: "List user-accessible research papers",
        responses: { 200: { description: "Array of papers" } },
      },
    },
    "/api/ai/stream": {
      post: {
        tags: ["AI & RAG"],
        summary: "Stream grounded RAG answer with page citations via SSE",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["paperIds", "question"],
                properties: {
                  paperIds: { type: "array", items: { type: "string" } },
                  question: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "text/event-stream with meta, token, and done events" },
          400: { description: "Validation error" },
          429: { description: "Rate limit exceeded" },
        },
      },
    },
    "/api/ai/compare-matrix": {
      post: {
        tags: ["AI & RAG"],
        summary: "Extract structured JSON comparison matrix across 2-8 papers",
        responses: { 200: { description: "Comparison matrix JSON" } },
      },
    },
    "/api/ai/audio-brief": {
      post: {
        tags: ["AI & RAG"],
        summary: "Generate 2-speaker conversational Audio Brief script",
        responses: { 200: { description: "Audio brief dialogue JSON" } },
      },
    },
    "/api/ai/reindex/{paperId}": {
      post: {
        tags: ["AI & RAG"],
        summary: "Chunk and embed a paper into PaperChunk vector store",
        parameters: [{ name: "paperId", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Indexed chunk count" } },
      },
    },
    "/api/ai/telemetry": {
      get: {
        tags: ["AI & RAG"],
        summary: "Fetch AI latency, token estimate, and groundedness telemetry",
        responses: { 200: { description: "Telemetry summary" } },
      },
    },
    "/api/workspaces": {
      get: {
        tags: ["Workspaces"],
        summary: "List user workspaces",
        responses: { 200: { description: "Array of workspaces" } },
      },
    },
    "/api/discovery/search": {
      get: {
        tags: ["Discovery"],
        summary: "Search external academic APIs for papers",
        responses: { 200: { description: "Discovered papers" } },
      },
    },
    "/api/knowledge-graph": {
      get: {
        tags: ["Knowledge Graph"],
        summary: "Fetch citation & topic graph nodes/edges",
        responses: { 200: { description: "Graph payload" } },
      },
    },
  },
};

export const swaggerHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ResearchNest API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      SwaggerUIBundle({ url: "/api/docs.json", dom_id: "#swagger-ui" });
    };
  </script>
</body>
</html>`;
