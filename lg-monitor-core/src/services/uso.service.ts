import { getUsoEnv } from "../config/env.js";
import type { UsoResponse } from "../models/uso.js";
import { AppError } from "../utils/errors.js";

const UPSTREAM_TIMEOUT_MS = 10_000;

export async function fetchUsoFromLg(): Promise<UsoResponse> {
  const { lgApiUrl, monitorToken } = getUsoEnv();
  const endpoint = `${lgApiUrl}/interno/uso`;

  try {
    const upstreamResponse = await fetch(endpoint, {
      method: "GET",
      headers: {
        "x-monitor-token": monitorToken,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!upstreamResponse.ok) {
      const status = upstreamResponse.status === 504 ? 504 : 502;
      throw new AppError(
        "Falha temporária ao obter os indicadores do servidor de produção.",
        status
      );
    }

    const data = (await upstreamResponse.json()) as UsoResponse;
    return data;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    throw new AppError(
      isTimeout
        ? "Tempo limite excedido ao aguardar resposta do servidor de produção."
        : "Falha temporária de comunicação com o servidor de produção.",
      isTimeout ? 504 : 502
    );
  }
}
