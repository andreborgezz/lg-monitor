import { autenticarRequisicao } from "../middlewares/autenticar.js";
import { tratarErro } from "../middlewares/errorHandler.js";
import { fetchUsoFromLg } from "../services/uso.service.js";
import { AppError } from "../utils/errors.js";
import type {
  ControllerRequest,
  ControllerResponse,
} from "./auth.controller.js";

export async function getUsoController(
  req: ControllerRequest,
  res: ControllerResponse
): Promise<void> {
  try {
    if (req.method !== "GET") {
      throw new AppError("Método não permitido.", 405);
    }

    autenticarRequisicao(req.headers.cookie);

    const dados = await fetchUsoFromLg();
    res.setHeader("Cache-Control", "no-store, max-age=0");
    res.status(200).json(dados);
  } catch (error) {
    tratarErro(error, res);
  }
}
