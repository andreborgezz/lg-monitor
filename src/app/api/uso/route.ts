import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

const UPSTREAM_TIMEOUT_MS = 10_000;

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!verifySessionToken(sessionCookie)) {
    return NextResponse.json(
      { error: "Sessão expirada ou não autenticada." },
      { status: 401 }
    );
  }

  const lgApiUrl = process.env.LG_API_URL?.trim();
  const monitorToken = process.env.MONITOR_TOKEN?.trim();

  if (!lgApiUrl || !monitorToken) {
    return NextResponse.json(
      { error: "Serviço de métricas indisponível no momento." },
      { status: 500 }
    );
  }

  const endpoint = `${lgApiUrl.replace(/\/+$/, "")}/interno/uso`;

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
      const status =
        upstreamResponse.status === 504 ? 504 : 502;
      return NextResponse.json(
        {
          error:
            "Falha temporária ao obter os indicadores do servidor de produção.",
        },
        { status }
      );
    }

    const data: unknown = await upstreamResponse.json();
    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    return NextResponse.json(
      {
        error: isTimeout
          ? "Tempo limite excedido ao aguardar resposta do servidor de produção."
          : "Falha temporária de comunicação com o servidor de produção.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
