import { LogOut, RefreshCw } from "lucide-react";
import { formatDateTimePtBR } from "../../utils/formatters";
import "./Header.css";

export type ConnectionStatus = "loading" | "online" | "refreshing" | "error";

type HeaderProps = {
  status: ConnectionStatus;
  geradoEm?: string;
  isRefreshing: boolean;
  isInitialLoading: boolean;
  isLoggingOut: boolean;
  onRefresh: () => void;
  onLogout: () => void;
};

export function Header({
  status,
  geradoEm,
  isRefreshing,
  isInitialLoading,
  isLoggingOut,
  onRefresh,
  onLogout,
}: HeaderProps) {
  return (
    <header className="monitor-header">
      <div className="monitor-header__inner">
        <div className="monitor-header__brand">
          <div className="monitor-header__icon">
            <img
              src="/lg-icon.png"
              alt="LG Manutenção Industrial"
              width={28}
              height={28}
              style={{ objectFit: "contain" }}
            />
          </div>
          <div>
            <div className="monitor-header__title-row">
              <h1 className="monitor-header__title">LG Manutenção Industrial</h1>
              <span className="monitor-header__tag">MONITOR</span>
            </div>
            <div className="monitor-header__meta">
              <StatusIndicator status={status} />
              <span className="monitor-header__updated">
                Atualizado em:{" "}
                <strong className="mono-num">
                  {geradoEm ? formatDateTimePtBR(geradoEm) : "—"}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="monitor-header__actions">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isInitialLoading || isRefreshing}
            className="btn btn-outline-dark"
          >
            <RefreshCw
              size={15}
              className={isRefreshing ? "spin-icon" : undefined}
              aria-hidden="true"
            />
            {isRefreshing ? "Atualizando..." : "Atualizar"}
          </button>

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="btn btn-danger-soft"
          >
            <LogOut size={15} aria-hidden="true" />
            {isLoggingOut ? "Saindo..." : "Sair"}
          </button>
        </div>
      </div>
    </header>
  );
}

function StatusIndicator({ status }: { status: ConnectionStatus }) {
  if (status === "online") {
    return (
      <span className="status-pill status-pill--online">
        <span className="status-pill__dot" aria-hidden="true" />
        Conectado
      </span>
    );
  }
  if (status === "refreshing" || status === "loading") {
    return (
      <span className="status-pill status-pill--sync">
        <span className="status-pill__dot" aria-hidden="true" />
        Sincronizando
      </span>
    );
  }
  return (
    <span className="status-pill status-pill--error">
      <span className="status-pill__dot" aria-hidden="true" />
      Falha na conexão
    </span>
  );
}
