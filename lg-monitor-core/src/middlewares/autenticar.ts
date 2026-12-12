import {
  parseCookies,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "../services/auth.service.js";
import { AppError } from "../utils/errors.js";

export function autenticarRequisicao(cookieHeader: string | undefined): void {
  const cookies = parseCookies(cookieHeader);
  const token = cookies[SESSION_COOKIE_NAME];

  if (!verifySessionToken(token)) {
    throw new AppError("Sessão expirada ou não autenticada.", 401);
  }
}
