import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";

export type HttpResponseLike = {
  status: (code: number) => HttpResponseLike;
  json: (body: unknown) => void;
};

export function tratarErro(error: unknown, res: HttpResponseLike): void {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    const primeiraMensagem =
      error.issues[0]?.message ?? "Dados da requisição inválidos.";
    res.status(400).json({ error: primeiraMensagem });
    return;
  }

  res.status(500).json({ error: "Erro interno ao processar a requisição." });
}
