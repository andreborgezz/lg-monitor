"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  Mail,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import type { UsoResponse } from "@/types/uso";
import {
  formatBRL,
  formatDateTimePtBR,
  formatEventType,
  formatNumber,
  formatRelativeTimePtBR,
} from "@/lib/formatters";
import {
  EventosPorDiaChart,
  OrcamentosPorDiaChart,
  StatusDistribution,
} from "@/components/Charts";

type ConnectionStatus = "loading" | "online" | "refreshing" | "error";

type FetchResult =
  | { ok: true; data: UsoResponse }
  | { ok: false; unauthorized?: boolean; error?: string };

async function fetchUsoFromApi(): Promise<FetchResult> {
  try {
    const response = await fetch("/api/uso", {
      method: "GET",
      cache: "no-store",
    });

    if (response.status === 401) {
      return { ok: false, unauthorized: true };
    }

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      return {
        ok: false,
        error:
          payload?.error ??
          "Falha temporária ao consultar os indicadores. Tente novamente.",
      };
    }

    const json = (await response.json()) as UsoResponse;
    return { ok: true, data: json };
  } catch {
    return {
      ok: false,
      error:
        "Não foi possível conectar ao servidor do painel. Verifique sua conexão e tente novamente.",
    };
  }
}

export function DashboardClient() {
  const router = useRouter();
  const [data, setData] = useState<UsoResponse | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const applyResult = useCallback(
    (result: { ok: true; data: UsoResponse } | { ok: false; unauthorized?: boolean; error?: string }) => {
      if (!result.ok) {
        if (result.unauthorized) {
          router.replace("/login");
          router.refresh();
          return;
        }
        setErrorMessage(
          result.error ??
            "Falha temporária ao consultar os indicadores. Tente novamente."
        );
        setStatus("error");
        return;
      }
      setData(result.data);
      setStatus("online");
    },
    [router]
  );

  const handleRefresh = useCallback(async () => {
    setStatus("refreshing");
    setErrorMessage(null);
    const result = await fetchUsoFromApi();
    applyResult(result);
  }, [applyResult]);

  useEffect(() => {
    let active = true;
    void fetchUsoFromApi().then((result) => {
      if (!active) return;
      applyResult(result);
    });
    return () => {
      active = false;
    };
  }, [applyResult]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const isInitialLoading = status === "loading" && !data;
  const isRefreshing = status === "refreshing";
  const ultimoAcessoRelativo = formatRelativeTimePtBR(
    data?.resumo?.ultimoLoginEm
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[#1e2633] bg-[#07090d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
                  LG Manutenção Industrial
                </h1>
                <span className="rounded-md border border-[#2d384b] bg-[#141923] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                  Monitor
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <StatusBadge status={status} />
                <span className="font-mono">
                  Atualizado em:{" "}
                  <span className="text-slate-200">
                    {data?.geradoEm ? formatDateTimePtBR(data.geradoEm) : "—"}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={isInitialLoading || isRefreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2d384b] bg-[#141923] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-cyan-400" : ""}`}
                aria-hidden="true"
              />
              {isRefreshing ? "Atualizando..." : "Atualizar"}
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {isLoggingOut ? "Saindo..." : "Sair"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-100 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-rose-100">
                  Falha ao carregar métricas
                </p>
                <p className="mt-0.5 text-xs text-rose-200/80">
                  {errorMessage}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        )}

        {isInitialLoading ? (
          <DashboardSkeleton />
        ) : data ? (
          <>
            {/* Cards principais */}
            <section aria-labelledby="indicadores-principais">
              <h2 id="indicadores-principais" className="sr-only">
                Indicadores principais
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiCard
                  title="Último acesso"
                  icon={<Clock className="h-4 w-4 text-cyan-400" aria-hidden="true" />}
                  value={
                    data.resumo.ultimoLoginEm
                      ? formatDateTimePtBR(data.resumo.ultimoLoginEm)
                      : "Sem registro"
                  }
                  valueSmall
                  subtitle={
                    ultimoAcessoRelativo
                      ? `${ultimoAcessoRelativo} • ${formatNumber(data.resumo.loginsUltimos7Dias)} logins (7d)`
                      : `${formatNumber(data.resumo.loginsUltimos7Dias)} logins nos últimos 7 dias`
                  }
                  footnote={`30 dias: ${formatNumber(data.resumo.loginsUltimos30Dias)} logins`}
                />

                <KpiCard
                  title="Orçamentos (7 dias)"
                  icon={<TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
                  value={formatNumber(data.resumo.orcamentosUltimos7Dias)}
                  subtitle={`30 dias: ${formatNumber(data.resumo.orcamentosUltimos30Dias)}`}
                  footnote={`Total geral: ${formatNumber(data.resumo.orcamentosTotal)}`}
                />

                <KpiCard
                  title="PDFs gerados"
                  icon={<FileText className="h-4 w-4 text-cyan-400" aria-hidden="true" />}
                  value={formatNumber(data.resumo.pdfsGeradosTotal)}
                  subtitle={`Últimos 30 dias: ${formatNumber(data.resumo.pdfsGeradosUltimos30Dias)}`}
                  footnote="Documentos emitidos pelo sistema"
                />

                <KpiCard
                  title="E-mails enviados"
                  icon={<Mail className="h-4 w-4 text-amber-400" aria-hidden="true" />}
                  value={formatNumber(data.resumo.emailsEnviadosTotal)}
                  subtitle={`Últimos 30 dias: ${formatNumber(data.resumo.emailsEnviadosUltimos30Dias)}`}
                  footnote="Disparos transacionais registrados"
                />
              </div>
            </section>

            {/* Cards secundários */}
            <section aria-labelledby="indicadores-secundarios">
              <h2 id="indicadores-secundarios" className="sr-only">
                Indicadores operacionais e financeiros
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SecondaryCard
                  title="Empresas cadastradas"
                  icon={<Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />}
                  value={formatNumber(data.resumo.empresasTotal)}
                />
                <SecondaryCard
                  title="Mecânicos ativos"
                  icon={<Wrench className="h-4 w-4 text-slate-400" aria-hidden="true" />}
                  value={formatNumber(data.resumo.mecanicosAtivos)}
                />
                <SecondaryCard
                  title="Total acumulado"
                  icon={<Wallet className="h-4 w-4 text-cyan-400" aria-hidden="true" />}
                  value={formatBRL(data.valores.totalAcumulado)}
                  highlight="cyan"
                />
                <SecondaryCard
                  title="Aprovados e entregues"
                  icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
                  value={formatBRL(data.valores.aprovadosEEntregues)}
                  detail={`Últimos 30 dias: ${formatBRL(data.valores.ultimos30Dias)}`}
                  highlight="emerald"
                />
              </div>
            </section>

            {/* Gráficos */}
            <section
              aria-labelledby="secao-graficos"
              className="grid grid-cols-1 gap-4 lg:grid-cols-2"
            >
              <h2 id="secao-graficos" className="sr-only">
                Gráficos de evolução diária
              </h2>

              <div className="rounded-2xl border border-[#1e2633] bg-[#0f131a] p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Orçamentos por dia
                    </h3>
                    <p className="text-xs text-slate-400">
                      Volume diário e valor total gerado
                    </p>
                  </div>
                  <span className="rounded-md border border-[#1e2633] bg-[#07090d] px-2 py-1 font-mono text-[11px] text-slate-400">
                    {data.orcamentosPorDia?.length ?? 0} dias
                  </span>
                </div>
                <OrcamentosPorDiaChart data={data.orcamentosPorDia ?? []} />
              </div>

              <div className="rounded-2xl border border-[#1e2633] bg-[#0f131a] p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Eventos por dia
                    </h3>
                    <p className="text-xs text-slate-400">
                      Logins, geração de PDFs e envios de e-mail
                    </p>
                  </div>
                  <span className="rounded-md border border-[#1e2633] bg-[#07090d] px-2 py-1 font-mono text-[11px] text-slate-400">
                    {data.eventosPorDia?.length ?? 0} dias
                  </span>
                </div>
                <EventosPorDiaChart data={data.eventosPorDia ?? []} />
              </div>
            </section>

            {/* Status + Últimas atividades */}
            <section
              aria-labelledby="secao-detalhes"
              className="grid grid-cols-1 gap-4 lg:grid-cols-12"
            >
              <h2 id="secao-detalhes" className="sr-only">
                Distribuição por status e últimas atividades
              </h2>

              <div className="rounded-2xl border border-[#1e2633] bg-[#0f131a] p-5 lg:col-span-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Distribuição por status
                  </h3>
                  <p className="text-xs text-slate-400">
                    Orçamentos classificados por etapa atual
                  </p>
                </div>
                <StatusDistribution porStatus={data.porStatus} />
              </div>

              <div className="rounded-2xl border border-[#1e2633] bg-[#0f131a] p-5 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Últimas atividades
                    </h3>
                    <p className="text-xs text-slate-400">
                      Eventos recentes registrados no sistema
                    </p>
                  </div>
                  <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </div>

                {!data.ultimosEventos || data.ultimosEventos.length === 0 ? (
                  <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#1e2633] bg-[#07090d]/50 text-sm text-slate-400">
                    Nenhuma atividade recente registrada.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#1e2633] text-xs uppercase tracking-wider text-slate-400">
                          <th scope="col" className="pb-2.5 pr-4 font-medium">
                            Evento
                          </th>
                          <th scope="col" className="pb-2.5 pr-4 font-medium">
                            Usuário
                          </th>
                          <th scope="col" className="pb-2.5 text-right font-medium">
                            Data / Hora
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1e2633]/70">
                        {data.ultimosEventos.map((ev, index) => (
                          <tr
                            key={`${ev.criadoEm}-${ev.tipo}-${index}`}
                            className="hover:bg-[#141923]/60"
                          >
                            <td className="py-2.5 pr-4">
                              <span className="inline-flex items-center rounded-md border border-[#2d384b] bg-[#07090d] px-2 py-0.5 text-xs font-medium text-slate-200">
                                {formatEventType(ev.tipo)}
                              </span>
                            </td>
                            <td className="py-2.5 pr-4 text-xs text-slate-300">
                              {ev.usuarioNome?.trim() || "Sistema"}
                            </td>
                            <td className="whitespace-nowrap py-2.5 text-right font-mono text-xs tabular-nums text-slate-400">
                              {formatDateTimePtBR(ev.criadoEm)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          !errorMessage && (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[#1e2633] bg-[#0f131a] p-6 text-sm text-slate-400">
              Nenhum dado disponível para exibição.
            </div>
          )
        )}
      </main>
    </div>
  );
}

function StatusBadge({ status }: { status: ConnectionStatus }) {
  if (status === "online") {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-300">
        <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
        Conectado
      </span>
    );
  }
  if (status === "refreshing" || status === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 text-cyan-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" aria-hidden="true" />
        Sincronizando
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-rose-300">
      <span className="h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" />
      Falha na conexão
    </span>
  );
}

function KpiCard({
  title,
  icon,
  value,
  subtitle,
  footnote,
  valueSmall = false,
}: {
  title: string;
  icon: React.ReactNode;
  value: string;
  subtitle: string;
  footnote: string;
  valueSmall?: boolean;
}) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#1e2633] bg-[#0f131a] p-5 transition-colors hover:border-[#2d384b]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {title}
        </h3>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1e2633] bg-[#07090d]">
          {icon}
        </div>
      </div>
      <div className="mt-3">
        <p
          className={`font-mono font-semibold tabular-nums text-slate-100 ${
            valueSmall ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {value}
        </p>
        <p className="mt-1.5 text-xs text-slate-300">{subtitle}</p>
      </div>
      <p className="mt-3 border-t border-[#1e2633]/80 pt-2.5 text-[11px] text-slate-400">
        {footnote}
      </p>
    </article>
  );
}

function SecondaryCard({
  title,
  icon,
  value,
  detail,
  highlight,
}: {
  title: string;
  icon: React.ReactNode;
  value: string;
  detail?: string;
  highlight?: "cyan" | "emerald";
}) {
  const valueColor =
    highlight === "cyan"
      ? "text-cyan-300"
      : highlight === "emerald"
        ? "text-emerald-300"
        : "text-slate-100";

  return (
    <article className="rounded-2xl border border-[#1e2633] bg-[#0f131a]/80 px-5 py-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-slate-400">{title}</h3>
        {icon}
      </div>
      <p
        className={`mt-2 font-mono text-xl font-semibold tabular-nums ${valueColor}`}
      >
        {value}
      </p>
      {detail && <p className="mt-1 text-[11px] text-slate-400">{detail}</p>}
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando métricas">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-2xl border border-[#1e2633] bg-[#0f131a]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-[#1e2633] bg-[#0f131a]"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-2xl border border-[#1e2633] bg-[#0f131a]" />
        <div className="h-72 animate-pulse rounded-2xl border border-[#1e2633] bg-[#0f131a]" />
      </div>
    </div>
  );
}
