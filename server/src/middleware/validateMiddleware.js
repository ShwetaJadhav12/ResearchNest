import { z } from "zod";

export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  req.body = result.data;
  return next();
};

export const streamRagSchema = z.object({
  paperIds: z.array(z.string().min(1)).min(1, "Select at least 1 paper"),
  question: z.string().trim().min(2, "Question must be at least 2 characters").max(2000),
});

export const compareMatrixSchema = z.object({
  paperIds: z.array(z.string().min(1)).min(2, "Select at least 2 papers").max(8),
});

export const audioBriefSchema = z.object({
  paperIds: z.array(z.string().min(1)).min(1, "Select at least 1 paper").max(8),
});
