const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("pt-BR");

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
});

export function formatBRL(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const numeric =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replace(",", "."));

  if (!Number.isFinite(numeric)) {
    return "—";
  }

  return brlFormatter.format(numeric);
}

export function parseDecimal(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") {
    return 0;
  }
  const numeric =
    typeof value === "number"
      ? value
      : Number(String(value).trim().replace(",", "."));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return numberFormatter.format(value);
}

export function formatDateTimePtBR(iso: string | null | undefined): string {
  if (!iso) {
    return "—";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return dateTimeFormatter.format(date);
}

export function formatShortDatePtBR(dateInput: string | null | undefined): string {
  if (!dateInput) {
    return "—";
  }
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
    ? `${dateInput}T12:00:00`
    : dateInput;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return dateInput;
  }
  return shortDateFormatter.format(date);
}

export function formatRelativeTimePtBR(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) {
    return null;
  }

  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) {
    return "agora mesmo";
  }
  if (diffMinutes < 60) {
    return `há ${diffMinutes} min`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `há ${diffHours} h`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 30) {
    return `há ${diffDays} ${diffDays === 1 ? "dia" : "dias"}`;
  }
  return null;
}

const EVENT_LABELS: Record<string, string> = {
  LOGIN: "Login realizado",
  PDF_GERADO: "PDF gerado",
  EMAIL_ENVIADO: "E-mail enviado",
  ORCAMENTO_CRIADO: "Orçamento criado",
  ORCAMENTO_APROVADO: "Orçamento aprovado",
  ORCAMENTO_RECUSADO: "Orçamento recusado",
  ORCAMENTO_ENTREGUE: "Orçamento entregue",
};

export function formatEventType(tipo: string): string {
  if (!tipo) return "Atividade";
  const upper = tipo.toUpperCase();
  if (EVENT_LABELS[upper]) {
    return EVENT_LABELS[upper];
  }
  return tipo
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());
}
