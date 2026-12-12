import {
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  TrendingUp,
  Wallet,
  Wrench,
} from "lucide-react";
import type { UsoResponse } from "../../services/api";
import {
  formatBRL,
  formatDateTimePtBR,
  formatNumber,
  formatRelativeTimePtBR,
} from "../../utils/formatters";
import "./KpiCards.css";

type KpiCardsProps = {
  data: UsoResponse;
};

export function KpiCards({ data }: KpiCardsProps) {
  const ultimoAcessoRelativo = formatRelativeTimePtBR(data.resumo.ultimoLoginEm);

  return (
    <div className="kpi-stack">
      <section aria-labelledby="indicadores-principais">
        <h2 id="indicadores-principais" className="sr-only">
          Indicadores principais
        </h2>
        <div className="kpi-grid">
          <article className="card-surface kpi-card">
            <div className="kpi-card__top">
              <h3 className="kpi-card__label">Último acesso</h3>
              <span className="kpi-card__icon kpi-card__icon--amber" aria-hidden="true">
                <Clock size={17} />
              </span>
            </div>
            <p className="kpi-card__value kpi-card__value--compact mono-num">
              {data.resumo.ultimoLoginEm
                ? formatDateTimePtBR(data.resumo.ultimoLoginEm)
                : "Sem registro"}
            </p>
            <p className="kpi-card__sub">
              {ultimoAcessoRelativo
                ? `${ultimoAcessoRelativo} • ${formatNumber(data.resumo.loginsUltimos7Dias)} logins (7d)`
                : `${formatNumber(data.resumo.loginsUltimos7Dias)} logins nos últimos 7 dias`}
            </p>
            <p className="kpi-card__foot">
              Últimos 30 dias: {formatNumber(data.resumo.loginsUltimos30Dias)} logins
            </p>
          </article>

          <article className="card-surface kpi-card">
            <div className="kpi-card__top">
              <h3 className="kpi-card__label">Orçamentos (7 dias)</h3>
              <span className="kpi-card__icon kpi-card__icon--success" aria-hidden="true">
                <TrendingUp size={17} />
              </span>
            </div>
            <p className="kpi-card__value mono-num">
              {formatNumber(data.resumo.orcamentosUltimos7Dias)}
            </p>
            <p className="kpi-card__sub">
              Últimos 30 dias: {formatNumber(data.resumo.orcamentosUltimos30Dias)}
            </p>
            <p className="kpi-card__foot">
              Total geral: {formatNumber(data.resumo.orcamentosTotal)}
            </p>
          </article>

          <article className="card-surface kpi-card">
            <div className="kpi-card__top">
              <h3 className="kpi-card__label">PDFs gerados</h3>
              <span className="kpi-card__icon kpi-card__icon--info" aria-hidden="true">
                <FileText size={17} />
              </span>
            </div>
            <p className="kpi-card__value mono-num">
              {formatNumber(data.resumo.pdfsGeradosTotal)}
            </p>
            <p className="kpi-card__sub">
              Últimos 30 dias: {formatNumber(data.resumo.pdfsGeradosUltimos30Dias)}
            </p>
            <p className="kpi-card__foot">Documentos emitidos pelo sistema</p>
          </article>

          <article className="card-surface kpi-card">
            <div className="kpi-card__top">
              <h3 className="kpi-card__label">E-mails enviados</h3>
              <span className="kpi-card__icon kpi-card__icon--amber" aria-hidden="true">
                <Mail size={17} />
              </span>
            </div>
            <p className="kpi-card__value mono-num">
              {formatNumber(data.resumo.emailsEnviadosTotal)}
            </p>
            <p className="kpi-card__sub">
              Últimos 30 dias: {formatNumber(data.resumo.emailsEnviadosUltimos30Dias)}
            </p>
            <p className="kpi-card__foot">Disparos transacionais registrados</p>
          </article>
        </div>
      </section>

      <section aria-labelledby="indicadores-secundarios">
        <h2 id="indicadores-secundarios" className="sr-only">
          Indicadores operacionais e financeiros
        </h2>
        <div className="kpi-grid">
          <article className="card-surface kpi-secondary">
            <div className="kpi-secondary__top">
              <h3 className="kpi-secondary__label">Empresas cadastradas</h3>
              <Building2 size={16} className="kpi-secondary__icon" aria-hidden="true" />
            </div>
            <p className="kpi-secondary__value mono-num">
              {formatNumber(data.resumo.empresasTotal)}
            </p>
          </article>

          <article className="card-surface kpi-secondary">
            <div className="kpi-secondary__top">
              <h3 className="kpi-secondary__label">Mecânicos ativos</h3>
              <Wrench size={16} className="kpi-secondary__icon" aria-hidden="true" />
            </div>
            <p className="kpi-secondary__value mono-num">
              {formatNumber(data.resumo.mecanicosAtivos)}
            </p>
          </article>

          <article className="card-surface kpi-secondary kpi-secondary--graphite">
            <div className="kpi-secondary__top">
              <h3 className="kpi-secondary__label">Total acumulado</h3>
              <Wallet size={16} className="kpi-secondary__icon kpi-secondary__icon--amber" aria-hidden="true" />
            </div>
            <p className="kpi-secondary__value kpi-secondary__value--amber mono-num">
              {formatBRL(data.valores.totalAcumulado)}
            </p>
          </article>

          <article className="card-surface kpi-secondary">
            <div className="kpi-secondary__top">
              <h3 className="kpi-secondary__label">Aprovados e entregues</h3>
              <CheckCircle2 size={16} className="kpi-secondary__icon kpi-secondary__icon--success" aria-hidden="true" />
            </div>
            <p className="kpi-secondary__value kpi-secondary__value--success mono-num">
              {formatBRL(data.valores.aprovadosEEntregues)}
            </p>
            <p className="kpi-secondary__detail">
              Últimos 30 dias: {formatBRL(data.valores.ultimos30Dias)}
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
