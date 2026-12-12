import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, RefreshCw, Users } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { ApiError, fetchUsoRequest, type UsoResponse } from "../services/api";
import { Header, type ConnectionStatus } from "../components/Header/Header";
import { KpiCards } from "../components/KpiCards/KpiCards";
import {
  EventosPorDiaChart,
  OrcamentosPorDiaChart,
} from "../components/Charts/Charts";
import { StatusDistribution } from "../components/StatusDistribution/StatusDistribution";
import { RecentEvents } from "../components/RecentEvents/RecentEvents";
import "./Dashboard.css";

type FetchResult =
  | { ok: true; data: UsoResponse }
  | { ok: false; unauthorized?: boolean; error?: string };

async function loadUsoSafe(): Promise<FetchResult> {
  try {
    const data = await fetchUsoRequest();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        return { ok: false, unauthorized: true };
      }
      return { ok: false, error: error.message };
    }
    return {
      ok: false,
      error:
        "Não foi possível conectar ao servidor do painel. Verifique sua conexão e tente novamente.",
    };
  }
}

export function Dashboard() {
  const { logout, markUnauthenticated } = useAuth();
  const [data, setData] = useState<UsoResponse | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const applyResult = useCallback(
    (result: FetchResult) => {
      if (!result.ok) {
        if (result.unauthorized) {
          markUnauthenticated();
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
    [markUnauthenticated]
  );

  const handleRefresh = useCallback(async () => {
    setStatus("refreshing");
    setErrorMessage(null);
    const result = await loadUsoSafe();
    applyResult(result);
  }, [applyResult]);

  useEffect(() => {
    let active = true;
    void loadUsoSafe().then((result) => {
      if (!active) return;
      applyResult(result);
    });
    return () => {
      active = false;
    };
  }, [applyResult]);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
  }

  const isInitialLoading = status === "loading" && !data;
  const isRefreshing = status === "refreshing";

  return (
    <div className="dashboard-page">
      <Header
        status={status}
        geradoEm={data?.geradoEm}
        isRefreshing={isRefreshing}
        isInitialLoading={isInitialLoading}
        isLoggingOut={isLoggingOut}
        onRefresh={() => void handleRefresh()}
        onLogout={() => void handleLogout()}
      />

      <main className="dashboard-main">
        {isRefreshing && (
          <div
            className="dashboard-refresh-bar"
            role="status"
            aria-live="polite"
            aria-label="Atualizando indicadores"
          >
            <div className="dashboard-refresh-bar__fill" />
          </div>
        )}

        {errorMessage && (
          <div role="alert" className="dashboard-alert">
            <div className="dashboard-alert__content">
              <AlertTriangle size={20} className="dashboard-alert__icon" aria-hidden="true" />
              <div>
                <p className="dashboard-alert__title">Falha ao carregar métricas</p>
                <p className="dashboard-alert__msg">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              className="btn btn-primary"
            >
              <RefreshCw size={15} aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        )}

        {isInitialLoading ? (
          <DashboardSkeleton />
        ) : data ? (
          <div className={isRefreshing ? "dashboard-content dashboard-content--refreshing" : "dashboard-content"}>
            <KpiCards data={data} />

            <section aria-labelledby="secao-graficos" className="dashboard-charts-grid">
              <h2 id="secao-graficos" className="sr-only">
                Gráficos de evolução diária
              </h2>

              <div className="card-surface dashboard-panel">
                <div className="dashboard-panel__head">
                  <div>
                    <h3 className="dashboard-panel__title">Orçamentos por dia</h3>
                    <p className="dashboard-panel__sub">
                      Volume diário e valor total gerado
                    </p>
                  </div>
                  <span className="dashboard-panel__count mono-num">
                    {data.orcamentosPorDia?.length ?? 0} dias
                  </span>
                </div>
                <OrcamentosPorDiaChart data={data.orcamentosPorDia ?? []} />
              </div>

              <div className="card-surface dashboard-panel">
                <div className="dashboard-panel__head">
                  <div>
                    <h3 className="dashboard-panel__title">Eventos por dia</h3>
                    <p className="dashboard-panel__sub">
                      Logins, geração de PDFs e envios de e-mail
                    </p>
                  </div>
                  <span className="dashboard-panel__count mono-num">
                    {data.eventosPorDia?.length ?? 0} dias
                  </span>
                </div>
                <EventosPorDiaChart data={data.eventosPorDia ?? []} />
              </div>
            </section>

            <section aria-labelledby="secao-detalhes" className="dashboard-bottom-grid">
              <h2 id="secao-detalhes" className="sr-only">
                Distribuição por status e últimas atividades
              </h2>

              <div className="card-surface dashboard-panel dashboard-panel--status">
                <div className="dashboard-panel__head">
                  <div>
                    <h3 className="dashboard-panel__title">
                      Distribuição por status
                    </h3>
                    <p className="dashboard-panel__sub">
                      Orçamentos classificados por etapa atual
                    </p>
                  </div>
                </div>
                <StatusDistribution porStatus={data.porStatus} />
              </div>

              <div className="card-surface dashboard-panel dashboard-panel--events">
                <div className="dashboard-panel__head">
                  <div>
                    <h3 className="dashboard-panel__title">Últimas atividades</h3>
                    <p className="dashboard-panel__sub">
                      Eventos recentes registrados no sistema
                    </p>
                  </div>
                  <Users size={18} className="dashboard-panel__head-icon" aria-hidden="true" />
                </div>
                <RecentEvents eventos={data.ultimosEventos ?? []} />
              </div>
            </section>
          </div>
        ) : (
          !errorMessage && (
            <div className="card-surface dashboard-empty">
              Nenhum dado disponível para exibição.
            </div>
          )
        )}
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-busy="true" aria-label="Carregando métricas">
      <div className="dashboard-skeleton__row">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-surface dashboard-skeleton__card" />
        ))}
      </div>
      <div className="dashboard-skeleton__row">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-surface dashboard-skeleton__card-sm" />
        ))}
      </div>
      <div className="dashboard-skeleton__charts">
        <div className="card-surface dashboard-skeleton__chart" />
        <div className="card-surface dashboard-skeleton__chart" />
      </div>
    </div>
  );
}
