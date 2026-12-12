import { loginSchema } from "../models/auth.schema.js";
import {
  createSessionToken,
  parseCookies,
  serializeClearSessionCookie,
  serializeSessionCookie,
  SESSION_COOKIE_NAME,
  verifyPassword,
  verifySessionToken,
} from "../services/auth.service.js";
import { autenticarRequisicao } from "../middlewares/autenticar.js";
import { tratarErro } from "../middlewares/errorHandler.js";
import { AppError } from "../utils/errors.js";

export type ControllerRequest = {
  method?: string;
  body?: unknown;
  headers: {
    cookie?: string;
  };
};

export type ControllerResponse = {
  status: (code: number) => ControllerResponse;
  setHeader: (name: string, value: string | string[]) => void;
  json: (body: unknown) => void;
};

export async function loginController(
  req: ControllerRequest,
  res: ControllerResponse
): Promise<void> {
  try {
    if (req.method !== "POST") {
      throw new AppError("Método não permitido.", 405);
    }

    const parsedBody =
      typeof req.body === "string"
        ? (JSON.parse(req.body || "{}") as unknown)
        : req.body;

    const { senha } = loginSchema.parse(parsedBody ?? {});

    if (!verifyPassword(senha)) {
      throw new AppError("Credenciais inválidas.", 401);
    }

    const token = createSessionToken();
    if (!token) {
      throw new AppError("Credenciais inválidas.", 401);
    }

    res.setHeader("Set-Cookie", serializeSessionCookie(token));
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true });
  } catch (error) {
    tratarErro(error, res);
  }
}

export async function logoutController(
  req: ControllerRequest,
  res: ControllerResponse
): Promise<void> {
  try {
    if (req.method !== "POST") {
      throw new AppError("Método não permitido.", 405);
    }

    res.setHeader("Set-Cookie", serializeClearSessionCookie());
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true });
  } catch (error) {
    tratarErro(error, res);
  }
}

export async function sessionController(
  req: ControllerRequest,
  res: ControllerResponse
): Promise<void> {
  try {
    if (req.method !== "GET") {
      throw new AppError("Método não permitido.", 405);
    }

    const cookies = parseCookies(req.headers.cookie);
    const autenticado = verifySessionToken(cookies[SESSION_COOKIE_NAME]);

    if (!autenticado) {
      autenticarRequisicao(req.headers.cookie);
    }

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ authenticated: true });
  } catch (error) {
    tratarErro(error, res);
  }
}
