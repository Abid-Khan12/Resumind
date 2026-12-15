import z from "zod";

export const registerSchema = z.object({
  userName: z.string().min(3).max(50).trim(),
  email: z.email({ error: "Invalid email address" }).trim().toLowerCase(),
  password: z
    .string()
    .min(8, { abort: true })
    .max(20, { abort: true })
    .refine((pass) => /[A-Z]/.test(pass), {
      error: "Must contain 1 uppercase letter",
      abort: true,
    })
    .refine((pass) => /\d/.test(pass), {
      error: "Must contain 1 number",
      abort: true,
    })
    .refine((pass) => /[^A-Za-z0-9]/.test(pass), {
      error: "Must contain 1 special symbol",
      abort: true,
    }),
});

export type RegisterInputs = z.infer<typeof registerSchema>;
