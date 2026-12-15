import z from "zod";

export const analyzeResumeSchema = z.object({
  jobTitle: z.string().min(1, "Job title is required").max(150).trim(),
  jobDescription: z.string().max(20_000).trim().optional(),
  company: z.string().max(150).trim().optional(),
});
