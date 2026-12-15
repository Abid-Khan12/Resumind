import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import env from "@/schemas/env/index.js";

const ALGORITHM = "aes-256-gcm";
const key = Buffer.from(env.RESUME_ENCRYPTION_KEY, "base64");

export function encryptText(text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);

  return [iv, cipher.getAuthTag(), encrypted]
    .map((part) => part.toString("base64"))
    .join(".");
}

export function decryptText(payload: string): string {
  const [iv, tag, encrypted] = payload
    .split(".")
    .map((part) => Buffer.from(part, "base64"));

  if (!iv || !tag || !encrypted) throw new Error("Invalid encrypted data");

  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
    "utf8",
  );
}
