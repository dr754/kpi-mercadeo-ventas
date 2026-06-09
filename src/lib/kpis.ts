import type {
  Dataset,
  Goal,
  GoalMetric,
  MarketingRecord,
  SalesRecord,
} from "./types";

export const MONTH_LABELS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export function periodLabel(period: string): string {
  const [y, m] = period.split("-");
  const idx = Number(m) - 1;
  return `${MONTH_LABELS[idx] ?? m} ${y}`;
}

export function uniquePeriods(ds: Dataset): string[] {
  const set = new Set<string>();
  ds.sales.forEach((s) => set.add(s.period));
  ds.marketing.forEach((m) => set.add(m.period));
  return Array.from(set).sort();
}

export function filterByPeriod<T extends { period: string }>(
  rows: T[],
  period: string,
): T[] {
  if (period === "all") return rows;
  return rows.filter((r) => r.period === period);
}

function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}

export function safeDiv(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

export type SalesKpis = {
  revenue: number;
  deals: number;
  opportunities: number;
  avgTicket: number;
  conversionRate: number; // porcentaje 0-100
};

export function computeSalesKpis(rows: SalesRecord[]): SalesKpis {
  const revenue = sum(rows.map((r) => r.revenue));
  const deals = sum(rows.map((r) => r.deals_closed));
  const opportunities = sum(rows.map((r) => r.opportunities));
  return {
    revenue,
    deals,
    opportunities,
    avgTicket: safeDiv(revenue, deals),
    conversionRate: safeDiv(deals, opportunities) * 100,
  };
}

export type MarketingKpis = {
  leads: number;
  spend: number;
  revenue: number;
  cpl: number;
  roi: number; // porcentaje 0-100+
  ctr: number; // porcentaje
};

export function computeMarketingKpis(rows: MarketingRecord[]): MarketingKpis {
  const leads = sum(rows.map((r) => r.leads));
  const spend = sum(rows.map((r) => r.spend));
  const revenue = sum(rows.map((r) => r.revenue));
  const clicks = sum(rows.map((r) => r.clicks));
  const impressions = sum(rows.map((r) => r.impressions));
  return {
    leads,
    spend,
    revenue,
    cpl: safeDiv(spend, leads),
    roi: safeDiv(revenue - spend, spend) * 100,
    ctr: safeDiv(clicks, impressions) * 100,
  };
}

export type TrendPoint = {
  period: string;
  label: string;
  revenue: number;
  deals: number;
  leads: number;
  spend: number;
  conversionRate: number;
};

/** Serie temporal mensual para gráficas de tendencia. */
export function buildTrend(ds: Dataset): TrendPoint[] {
  const periods = uniquePeriods(ds);
  return periods.map((period) => {
    const s = computeSalesKpis(ds.sales.filter((r) => r.period === period));
    const m = computeMarketingKpis(
      ds.marketing.filter((r) => r.period === period),
    );
    return {
      period,
      label: periodLabel(period),
      revenue: Math.round(s.revenue),
      deals: s.deals,
      leads: m.leads,
      spend: Math.round(m.spend),
      conversionRate: Math.round(s.conversionRate * 10) / 10,
    };
  });
}

export type Breakdown = { name: string; value: number };

export function revenueByTeam(rows: SalesRecord[]): Breakdown[] {
  const map = new Map<string, number>();
  rows.forEach((r) => map.set(r.team, (map.get(r.team) ?? 0) + r.revenue));
  return Array.from(map, ([name, value]) => ({
    name,
    value: Math.round(value),
  })).sort((a, b) => b.value - a.value);
}

export function leadsByChannel(rows: MarketingRecord[]): Breakdown[] {
  const map = new Map<string, number>();
  rows.forEach((r) => map.set(r.channel, (map.get(r.channel) ?? 0) + r.leads));
  return Array.from(map, ([name, value]) => ({ name, value })).sort(
    (a, b) => b.value - a.value,
  );
}

export function spendByChannel(rows: MarketingRecord[]): Breakdown[] {
  const map = new Map<string, number>();
  rows.forEach((r) => map.set(r.channel, (map.get(r.channel) ?? 0) + r.spend));
  return Array.from(map, ([name, value]) => ({
    name,
    value: Math.round(value),
  })).sort((a, b) => b.value - a.value);
}

export function goalProgress(
  goals: Goal[],
  metric: GoalMetric,
  actual: number,
): { goal: Goal | null; actual: number; pct: number } {
  const goal = goals.find((g) => g.metric === metric) ?? null;
  if (!goal || goal.target === 0) return { goal, actual, pct: 0 };
  return { goal, actual, pct: (actual / goal.target) * 100 };
}

// ---- Formateadores ----

const currencyFmt = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFmt = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

export function formatCurrency(n: number): string {
  return currencyFmt.format(Number.isFinite(n) ? n : 0);
}

export function formatNumber(n: number): string {
  return numberFmt.format(Number.isFinite(n) ? n : 0);
}

export function formatPercent(n: number, digits = 1): string {
  if (!Number.isFinite(n)) n = 0;
  return `${n.toFixed(digits)}%`;
}

export function formatCompactCurrency(n: number): string {
  if (!Number.isFinite(n)) n = 0;
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}
