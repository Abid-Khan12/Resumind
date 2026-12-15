import { PDFParse } from "pdf-parse";

import { AppError } from "@/middlewares/error-handler.js";

async function readPdf(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });

  try {
    const { pages } = await parser.getText();
    return pages
      .map((page) => page.text)
      .join("\n")
      .trim();
  } catch (error) {
    throw new AppError("Unable to read PDF file", 422, true, {
      reason: error instanceof Error ? error.name : "Unknown",
    });
  } finally {
    await parser.destroy();
  }
}

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const text = await readPdf(buffer);

  if (!text) throw new AppError("No readable text found in PDF", 422);

  return text;
}
