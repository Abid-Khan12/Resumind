import z from "zod";

export const loginSchema = z.object({
  email: z.email({ error: "Invalid email address" }).trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type LoginInputs = z.infer<typeof loginSchema>;
