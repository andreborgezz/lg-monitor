export type OrcamentoStatus = "ABERTO" | "APROVADO" | "RECUSADO" | "ENTREGUE";

export type UsoResponse = {
  geradoEm: string;
  resumo: {
    ultimoLoginEm: string | null;
    loginsUltimos7Dias: number;
    loginsUltimos30Dias: number;
    orcamentosTotal: number;
    orcamentosUltimos7Dias: number;
    orcamentosUltimos30Dias: number;
    pdfsGeradosTotal: number;
    pdfsGeradosUltimos30Dias: number;
    emailsEnviadosTotal: number;
    emailsEnviadosUltimos30Dias: number;
    empresasTotal: number;
    mecanicosAtivos: number;
  };
  porStatus: Record<OrcamentoStatus, number>;
  valores: {
    totalAcumulado: string;
    aprovadosEEntregues: string;
    ultimos30Dias: string;
  };
  orcamentosPorDia: {
    dia: string;
    quantidade: number;
    valor: string;
  }[];
  eventosPorDia: {
    dia: string;
    logins: number;
    pdfs: number;
    emails: number;
  }[];
  ultimosEventos: {
    tipo: string;
    criadoEm: string;
    usuarioNome?: string | null;
  }[];
};

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new ApiError(
      payload?.error ?? "Falha ao comunicar com o servidor.",
      response.status
    );
  }

  return (await response.json()) as T;
}

export async function loginRequest(senha: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>("/api/login", {
    method: "POST",
    body: JSON.stringify({ senha }),
  });
}

export async function logoutRequest(): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>("/api/logout", {
    method: "POST",
  });
}

export async function checkSessionRequest(): Promise<{ authenticated: boolean }> {
  return requestJson<{ authenticated: boolean }>("/api/session", {
    method: "GET",
  });
}

export async function fetchUsoRequest(): Promise<UsoResponse> {
  return requestJson<UsoResponse>("/api/uso", {
    method: "GET",
  });
}
