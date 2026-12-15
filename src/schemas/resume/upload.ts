import z from "zod";

export const uploadSchema = z
  .custom<Express.Multer.File>()
  .refine((file) => !!file, { abort: true, error: "Resume is required" })
  .refine((file) => file?.mimetype.startsWith("application/pdf"), {
    error: "Resume must be a pdf",
    abort: true,
  })
  .refine((file) => file?.size <= 5 * 1024 * 1024, {
    error: "Max file size is 5MB",
    abort: true,
  });
