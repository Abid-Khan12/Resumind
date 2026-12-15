import { createHash } from "node:crypto";

import { type HydratedDocument, model, Schema, type Types } from "mongoose";

export interface IToken {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type TokenDocument = HydratedDocument<IToken>;

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

const tokenSchema = new Schema<IToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      expires: 0,
    },
  },
  { timestamps: true },
);

export default model<IToken>("Token", tokenSchema);
