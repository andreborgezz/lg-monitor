"use client";

import { useState } from "react";
import type { OrcamentoStatus, UsoResponse } from "@/types/uso";
import {
  formatBRL,
  formatNumber,
  formatShortDatePtBR,
  parseDecimal,
} from "@/lib/formatters";

type OrcamentosChartProps = {
  data: UsoResponse["orcamentosPorDia"];
};

export function OrcamentosPorDiaChart({ data }: OrcamentosChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#1e2633] bg-[#07090d]/50 text-sm text-slate-400">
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
  const barWidth = Math.max(8, Math.min(32, slotWidth * 0.62));

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = data.length > 10 ? Math.ceil(data.length / 7) : 1;

  const activeItem =
    hoveredIndex !== null && data[hoveredIndex] ? data[hoveredIndex] : null;

  return (
    <div className="relative">
      <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs">
        {activeItem ? (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-cyan-100">
            <span className="font-mono font-medium">
              {formatShortDatePtBR(activeItem.dia)}
            </span>
            <span>
              <strong>{formatNumber(activeItem.quantidade)}</strong>{" "}
              {activeItem.quantidade === 1 ? "orçamento" : "orçamentos"}
            </span>
            <span className="font-mono text-cyan-300">
              {formatBRL(parseDecimal(activeItem.valor))}
            </span>
          </div>
        ) : (
          <span className="text-slate-400">
            Passe o cursor ou foque uma barra para ver detalhes do dia
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-56 w-full select-none"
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
                  stroke="#1e2633"
                  strokeDasharray={ratio === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px]"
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
                className="cursor-pointer outline-none"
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
                  fill={isHovered ? "#67e8f9" : "#22d3ee"}
                  fillOpacity={item.quantidade === 0 ? 0.2 : isHovered ? 1 : 0.82}
                />
                {showLabel && (
                  <text
                    x={padLeft + idx * slotWidth + slotWidth / 2}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[10px]"
                  >
                    {formatShortDatePtBR(item.dia)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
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
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#1e2633] bg-[#07090d]/50 text-sm text-slate-400">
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

  const buildPath = (accessor: (d: UsoResponse["eventosPorDia"][number]) => number) =>
    data
      .map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i).toFixed(1)} ${getY(accessor(d)).toFixed(1)}`)
      .join(" ");

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const labelStep = data.length > 10 ? Math.ceil(data.length / 7) : 1;
  const activeItem =
    hoveredIndex !== null && data[hoveredIndex] ? data[hoveredIndex] : null;

  return (
    <div className="relative">
      <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" aria-hidden="true" />
            Logins
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
            PDFs
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            E-mails
          </span>
        </div>

        {activeItem && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#2d384b] bg-[#141923] px-2.5 py-1 font-mono text-xs text-slate-200">
            <span className="text-slate-400">
              {formatShortDatePtBR(activeItem.dia)}
            </span>
            <span className="text-cyan-300">L: {formatNumber(activeItem.logins)}</span>
            <span className="text-emerald-300">P: {formatNumber(activeItem.pdfs)}</span>
            <span className="text-amber-300">E: {formatNumber(activeItem.emails)}</span>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-56 w-full select-none"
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
                  stroke="#1e2633"
                  strokeDasharray={ratio === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px]"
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
              stroke="#2d384b"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          <path
            d={buildPath((d) => d.logins)}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={buildPath((d) => d.pdfs)}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={buildPath((d) => d.emails)}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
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
                className="cursor-pointer outline-none"
              >
                <rect
                  x={cx - hitWidth / 2}
                  y={padTop}
                  width={hitWidth}
                  height={chartHeight}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={getY(item.logins)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#22d3ee"
                />
                <circle
                  cx={cx}
                  cy={getY(item.pdfs)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#10b981"
                />
                <circle
                  cx={cx}
                  cy={getY(item.emails)}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#f59e0b"
                />
                {showLabel && (
                  <text
                    x={cx}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[10px]"
                  >
                    {formatShortDatePtBR(item.dia)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const STATUS_META: Record<
  OrcamentoStatus,
  { label: string; barClass: string; badgeClass: string; dotClass: string }
> = {
  ABERTO: {
    label: "Aberto",
    barClass: "bg-cyan-400",
    badgeClass: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
    dotClass: "bg-cyan-400",
  },
  APROVADO: {
    label: "Aprovado",
    barClass: "bg-emerald-400",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    dotClass: "bg-emerald-400",
  },
  RECUSADO: {
    label: "Recusado",
    barClass: "bg-rose-400",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    dotClass: "bg-rose-400",
  },
  ENTREGUE: {
    label: "Entregue",
    barClass: "bg-violet-400",
    badgeClass: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    dotClass: "bg-violet-400",
  },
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
    <div className="space-y-4">
      <div
        className="flex h-3 w-full overflow-hidden rounded-full bg-[#07090d] ring-1 ring-[#1e2633]"
        role="img"
        aria-label={`Distribuição de ${total} orçamentos por status`}
      >
        {total === 0 ? (
          <div className="h-full w-full bg-slate-800/60" />
        ) : (
          STATUS_ORDER.map((status) => {
            const count = porStatus?.[status] ?? 0;
            const pct = (count / total) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={status}
                style={{ width: `${pct}%` }}
                className={`${STATUS_META[status].barClass} transition-all`}
                title={`${STATUS_META[status].label}: ${count} (${pct.toFixed(1)}%)`}
              />
            );
          })
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {STATUS_ORDER.map((status) => {
          const count = porStatus?.[status] ?? 0;
          const pct = total > 0 ? ((count / total) * 100).toFixed(1) : "0.0";
          const meta = STATUS_META[status];

          return (
            <div
              key={status}
              className="flex items-center justify-between rounded-xl border border-[#1e2633] bg-[#07090d]/70 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-200">
                    {status}
                  </p>
                  <p className="text-[11px] text-slate-400">{meta.label}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-semibold tabular-nums text-slate-100">
                  {formatNumber(count)}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-slate-400">
                  {pct}%
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
