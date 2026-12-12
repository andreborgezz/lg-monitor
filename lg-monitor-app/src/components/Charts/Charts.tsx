import { useState } from "react";
import type { UsoResponse } from "../../services/api";
import {
  formatBRL,
  formatNumber,
  formatShortDatePtBR,
  parseDecimal,
} from "../../utils/formatters";
import "./Charts.css";

type OrcamentosChartProps = {
  data: UsoResponse["orcamentosPorDia"];
};

export function OrcamentosPorDiaChart({ data }: OrcamentosChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        Sem dados de orçamentos por dia para o período.
      </div>
    );
  }

  const maxQty = Math.max(...data.map((d) => d.quantidade), 1);
  const svgWidth = 640;
  const svgHeight = 220;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const chartWidth = svgWidth - padLeft - padRight;
  const chartHeight = svgHeight - padTop - padBottom;
  const slotWidth = chartWidth / data.length;
  const barWidth = Math.max(10, Math.min(34, slotWidth * 0.6));

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = data.length > 10 ? Math.ceil(data.length / 7) : 1;

  const activeItem =
    hoveredIndex !== null && data[hoveredIndex] ? data[hoveredIndex] : null;

  return (
    <div className="chart-wrapper">
      <div className="chart-toolbar">
        {activeItem ? (
          <div className="chart-tooltip">
            <span className="mono-num chart-tooltip__date">
              {formatShortDatePtBR(activeItem.dia)}
            </span>
            <span>
              <strong>{formatNumber(activeItem.quantidade)}</strong>{" "}
              {activeItem.quantidade === 1 ? "orçamento" : "orçamentos"}
            </span>
            <span className="mono-num chart-tooltip__value">
              {formatBRL(parseDecimal(activeItem.valor))}
            </span>
          </div>
        ) : (
          <span className="chart-hint">
            Passe o cursor ou foque uma barra para ver detalhes do dia
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="chart-svg"
        role="img"
        aria-label="Gráfico de barras de orçamentos por dia"
      >
        {gridTicks.map((ratio) => {
          const y = padTop + chartHeight - ratio * chartHeight;
          const value = Math.round(maxQty * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={svgWidth - padRight}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray={ratio === 0 ? undefined : "3 3"}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-text"
              >
                {value}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const barHeight =
            item.quantidade > 0
              ? Math.max(4, (item.quantidade / maxQty) * chartHeight)
              : 2;
          const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = padTop + chartHeight - barHeight;
          const isHovered = hoveredIndex === idx;
          const showLabel = idx % labelStep === 0 || idx === data.length - 1;

          return (
            <g
              key={item.dia}
              tabIndex={0}
              role="button"
              aria-label={`${formatShortDatePtBR(item.dia)}: ${item.quantidade} orçamentos, ${formatBRL(item.valor)}`}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className="chart-hit"
            >
              <rect
                x={padLeft + idx * slotWidth}
                y={padTop}
                width={slotWidth}
                height={chartHeight}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={isHovered ? "#ee9c00" : "#111317"}
                fillOpacity={item.quantidade === 0 ? 0.18 : 1}
              />
              {showLabel && (
                <text
                  x={padLeft + idx * slotWidth + slotWidth / 2}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {formatShortDatePtBR(item.dia)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

type EventosChartProps = {
  data: UsoResponse["eventosPorDia"];
};

export function EventosPorDiaChart({ data }: EventosChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        Sem dados de eventos por dia para o período.
      </div>
    );
  }

  const maxVal = Math.max(
    ...data.flatMap((d) => [d.logins, d.pdfs, d.emails]),
    1
  );

  const svgWidth = 640;
  const svgHeight = 220;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const chartWidth = svgWidth - padLeft - padRight;
  const chartHeight = svgHeight - padTop - padBottom;

  const getX = (index: number) => {
    if (data.length === 1) return padLeft + chartWidth / 2;
    return padLeft + (index / (data.length - 1)) * chartWidth;
  };

  const getY = (value: number) =>
    padTop + chartHeight - (value / maxVal) * chartHeight;

  const buildPath = (
    accessor: (d: UsoResponse["eventosPorDia"][number]) => number
  ) =>
    data
      .map(
        (d, i) =>
          `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(accessor(d)).toFixed(1)}`
      )
      .join(" ");

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = data.length > 10 ? Math.ceil(data.length / 7) : 1;
  const activeItem =
    hoveredIndex !== null && data[hoveredIndex] ? data[hoveredIndex] : null;

  return (
    <div className="chart-wrapper">
      <div className="chart-toolbar">
        <div className="chart-legend">
          <span className="chart-legend__item">
            <span className="chart-legend__dot chart-legend__dot--logins" aria-hidden="true" />
            Logins
          </span>
          <span className="chart-legend__item">
            <span className="chart-legend__dot chart-legend__dot--pdfs" aria-hidden="true" />
            PDFs
          </span>
          <span className="chart-legend__item">
            <span className="chart-legend__dot chart-legend__dot--emails" aria-hidden="true" />
            E-mails
          </span>
        </div>

        {activeItem && (
          <div className="chart-tooltip chart-tooltip--dark">
            <span className="mono-num">{formatShortDatePtBR(activeItem.dia)}</span>
            <span className="mono-num">L: {formatNumber(activeItem.logins)}</span>
            <span className="mono-num">P: {formatNumber(activeItem.pdfs)}</span>
            <span className="mono-num">E: {formatNumber(activeItem.emails)}</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="chart-svg"
        role="img"
        aria-label="Gráfico de linhas de logins, PDFs e e-mails por dia"
      >
        {gridTicks.map((ratio) => {
          const y = padTop + chartHeight - ratio * chartHeight;
          const value = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={svgWidth - padRight}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray={ratio === 0 ? undefined : "3 3"}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-text"
              >
                {value}
              </text>
            </g>
          );
        })}

        {hoveredIndex !== null && (
          <line
            x1={getX(hoveredIndex)}
            y1={padTop}
            x2={getX(hoveredIndex)}
            y2={padTop + chartHeight}
            stroke="#cbd5e1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        <path
          d={buildPath((d) => d.logins)}
          fill="none"
          stroke="#111317"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={buildPath((d) => d.pdfs)}
          fill="none"
          stroke="#059669"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={buildPath((d) => d.emails)}
          fill="none"
          stroke="#ee9c00"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {data.map((item, idx) => {
          const cx = getX(idx);
          const showLabel = idx % labelStep === 0 || idx === data.length - 1;
          const isHovered = hoveredIndex === idx;
          const hitWidth = chartWidth / Math.max(data.length, 1);

          return (
            <g
              key={item.dia}
              tabIndex={0}
              role="button"
              aria-label={`${formatShortDatePtBR(item.dia)}: ${item.logins} logins, ${item.pdfs} PDFs, ${item.emails} e-mails`}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className="chart-hit"
            >
              <rect
                x={cx - hitWidth / 2}
                y={padTop}
                width={hitWidth}
                height={chartHeight}
                fill="transparent"
              />
              <circle cx={cx} cy={getY(item.logins)} r={isHovered ? 4.5 : 2.8} fill="#111317" />
              <circle cx={cx} cy={getY(item.pdfs)} r={isHovered ? 4.5 : 2.8} fill="#059669" />
              <circle cx={cx} cy={getY(item.emails)} r={isHovered ? 4.5 : 2.8} fill="#ee9c00" />
              {showLabel && (
                <text
                  x={cx}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {formatShortDatePtBR(item.dia)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
