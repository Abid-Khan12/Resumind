/* eslint-disable unicorn/max-nested-calls */
import z from "zod";

export const resumeAnalysisSchema = z.object({
  atsScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "ATS compatibility score based on formatting and keyword parsability",
    ),
  summary: z
    .string()
    .describe(
      "Brief 2-3 sentence summary of candidate's suitability for this role",
    ),

  matchedSkills: z
    .array(
      z.object({
        skill: z.string(),
        relevance: z
          .enum(["high", "medium", "low"])
          .describe("How relevant this skill is to the job"),
      }),
    )
    .describe("Skills from resume matching job requirements"),

  missingSkills: z
    .array(
      z.object({
        skill: z.string(),
        importance: z.enum(["required", "preferred"]),
      }),
    )
    .describe("Required or preferred skills missing from resume"),

  experienceMatch: z.object({
    yearsRequired: z
      .number()
      .nullable()
      .describe("Years of experience required by job, null if not specified"),
    yearsFound: z
      .number()
      .nullable()
      .describe("Years of experience detected in resume"),
    levelMatch: z.enum(["under-qualified", "qualified", "over-qualified"]),
  }),

  strengths: z
    .array(z.string())
    .describe("Candidate's key strengths relevant to this job"),

  improvements: z
    .array(
      z.object({
        section: z
          .string()
          .describe(
            "Resume section needing improvement, e.g. Experience, Skills, Summary",
          ),
        issue: z.string().describe("What is wrong or weak"),
        suggestion: z.string().describe("How to fix it"),
      }),
    )
    .describe("Section-specific improvement areas"),

  keywordGaps: z
    .array(z.string())
    .describe(
      "Important job posting keywords missing from resume, useful for ATS optimization",
    ),

  recommendations: z
    .array(z.string())
    .describe("Top actionable recommendations, ordered by priority"),

  verdict: z
    .enum(["strong-match", "good-match", "weak-match", "not-a-match"])
    .describe("Quick-glance hiring verdict"),
});

export type ResumeAnalysisOutput = z.infer<typeof resumeAnalysisSchema>;
