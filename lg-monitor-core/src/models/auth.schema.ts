import { z } from "zod";

export const loginSchema = z.object({
  senha: z.string().min(1, "Informe a senha de acesso ao monitor."),
});

export type LoginInput = z.infer<typeof loginSchema>;
