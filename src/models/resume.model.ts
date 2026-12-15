import { type HydratedDocument, model, Schema, type Types } from "mongoose";

export const MAX_RESUME_SIZE = 5 * 1024 * 1024;

export interface IResume {
  userId: Types.ObjectId;
  originalName: string;
  fileSize: number;
  extractedText: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ResumeDocument = HydratedDocument<IResume>;

const resumeSchema = new Schema<IResume>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_RESUME_SIZE,
      validate: Number.isInteger,
    },
    extractedText: {
      type: String,
      default: "",
      select: false,
    },
  },
  { timestamps: true },
);

resumeSchema.index({ user: 1, createdAt: -1 });

export default model<IResume>("Resume", resumeSchema);
