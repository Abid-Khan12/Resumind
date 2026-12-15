import { type HydratedDocument, model, Schema, type Types } from "mongoose";

export const ANALYSIS_STATUSES = ["completed", "failed", "processing"] as const;

export type AnalysisStatus = (typeof ANALYSIS_STATUSES)[number];

export interface IMatchedSkill {
  skill: string;
  relevance: "high" | "medium" | "low";
}

export interface IMissingSkill {
  skill: string;
  importance: "required" | "preferred";
}

export interface IImprovement {
  section: string;
  issue: string;
  suggestion: string;
}

export interface IExperienceMatch {
  yearsRequired: number | null;
  yearsFound: number | null;
  levelMatch: "under-qualified" | "qualified" | "over-qualified";
}

export interface IAnalysis {
  resumeId: Types.ObjectId;
  userId: Types.ObjectId;
  jobTitle?: string;
  company?: string;
  jobDescription?: string;
  atsScore: number;
  summary?: string;
  matchedSkills: IMatchedSkill[];
  missingSkills: IMissingSkill[];
  experienceMatch?: IExperienceMatch;
  strengths: string[];
  improvements: IImprovement[];
  keywordGaps: string[];
  recommendations: string[];
  verdict?: "strong-match" | "good-match" | "weak-match" | "not-a-match";
  aiModel: string;
  status: AnalysisStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type AnalysisDocument = HydratedDocument<IAnalysis>;

function isCompleted(this: { status?: string }) {
  return this.status === "completed";
}

function stringList() {
  return { type: [{ type: String, trim: true }], default: [] };
}

const analysisSchema = new Schema<IAnalysis>(
  {
    resumeId: {
      type: Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      immutable: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
    jobTitle: { type: String, trim: true, required: true, maxlength: 150 },
    company: { type: String, trim: true, maxlength: 150 },
    jobDescription: { type: String, trim: true, maxlength: 20_000 },

    atsScore: { type: Number, min: 0, max: 100, required: isCompleted },
    summary: { type: String, trim: true, required: isCompleted },

    matchedSkills: [
      {
        skill: { type: String, required: true, trim: true },
        relevance: {
          type: String,
          enum: ["high", "medium", "low"],
          required: true,
        },
        _id: false,
      },
    ],
    missingSkills: [
      {
        skill: { type: String, required: true, trim: true },
        importance: {
          type: String,
          enum: ["required", "preferred"],
          required: true,
        },
        _id: false,
      },
    ],

    experienceMatch: {
      yearsRequired: { type: Number, default: null },
      yearsFound: { type: Number, default: null },
      levelMatch: {
        type: String,
        enum: ["under-qualified", "qualified", "over-qualified"],
      },
    },

    strengths: stringList(),

    improvements: [
      {
        section: { type: String, required: true, trim: true },
        issue: { type: String, required: true, trim: true },
        suggestion: { type: String, required: true, trim: true },
        _id: false,
      },
    ],

    keywordGaps: stringList(),
    recommendations: stringList(),

    verdict: {
      type: String,
      enum: ["strong-match", "good-match", "weak-match", "not-a-match"],
    },

    aiModel: {
      type: String,
      trim: true,
      maxlength: 100,
      required: isCompleted,
    },
    status: { type: String, enum: ANALYSIS_STATUSES, required: true },
  },
  { timestamps: true },
);

analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ resumeId: 1, createdAt: -1 });

export default model<IAnalysis>("Analysis", analysisSchema);
