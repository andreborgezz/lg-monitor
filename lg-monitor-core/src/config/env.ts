import { z } from "zod";
import { AppError } from "../utils/errors.js";

const authEnvSchema = z.object({
  MONITOR_SENHA: z.string().min(1),
});

const usoEnvSchema = z.object({
  LG_API_URL: z.string().url(),
  MONITOR_TOKEN: z.string().min(1),
});

export function getMonitorSenha(): string {
  const parsed = authEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new AppError("Credenciais inválidas.", 401);
  }
  return parsed.data.MONITOR_SENHA;
}

export function getUsoEnv(): { lgApiUrl: string; monitorToken: string } {
  const parsed = usoEnvSchema.safeParse({
    LG_API_URL: process.env.LG_API_URL?.trim(),
    MONITOR_TOKEN: process.env.MONITOR_TOKEN?.trim(),
  });

  if (!parsed.success) {
    throw new AppError("Serviço de métricas indisponível no momento.", 500);
  }

  return {
    lgApiUrl: parsed.data.LG_API_URL.replace(/\/+$/, ""),
    monitorToken: parsed.data.MONITOR_TOKEN,
  };
}
