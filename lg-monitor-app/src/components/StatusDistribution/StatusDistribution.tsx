import type { OrcamentoStatus, UsoResponse } from "../../services/api";
import { formatNumber } from "../../utils/formatters";
import "./StatusDistribution.css";

const STATUS_META: Record<
  OrcamentoStatus,
  { label: string; colorClass: string }
> = {
  ABERTO: { label: "Aberto", colorClass: "status-aberto" },
  APROVADO: { label: "Aprovado", colorClass: "status-aprovado" },
  ENTREGUE: { label: "Entregue", colorClass: "status-entregue" },
  RECUSADO: { label: "Recusado", colorClass: "status-recusado" },
};

const STATUS_ORDER: OrcamentoStatus[] = [
  "ABERTO",
  "APROVADO",
  "ENTREGUE",
  "RECUSADO",
];

type StatusDistributionProps = {
  porStatus: UsoResponse["porStatus"];
};

export function StatusDistribution({ porStatus }: StatusDistributionProps) {
  const total = STATUS_ORDER.reduce(
    (sum, key) => sum + (porStatus?.[key] ?? 0),
    0
  );

  return (
    <div className="status-dist">
      <div
        className="status-dist__bar"
        role="img"
        aria-label={`Distribuição de ${total} orçamentos por status`}
      >
        {total === 0 ? (
          <div className="status-dist__empty-bar" />
        ) : (
          STATUS_ORDER.map((status) => {
            const count = porStatus?.[status] ?? 0;
            const pct = (count / total) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={status}
                style={{ width: `${pct}%` }}
                className={`status-dist__segment ${STATUS_META[status].colorClass}`}
                title={`${STATUS_META[status].label}: ${count} (${pct.toFixed(1)}%)`}
              />
            );
          })
        )}
      </div>

      <div className="status-dist__grid">
        {STATUS_ORDER.map((status) => {
          const count = porStatus?.[status] ?? 0;
          const pct = total > 0 ? ((count / total) * 100).toFixed(1) : "0.0";
          const meta = STATUS_META[status];

          return (
            <div key={status} className="status-dist__item">
              <div className="status-dist__left">
                <span
                  className={`status-dist__dot ${meta.colorClass}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="status-dist__code">{status}</p>
                  <p className="status-dist__name">{meta.label}</p>
                </div>
              </div>
              <div className="status-dist__right">
                <p className="status-dist__count mono-num">
                  {formatNumber(count)}
                </p>
                <p className="status-dist__pct mono-num">{pct}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
