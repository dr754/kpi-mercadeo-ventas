"use client";

import { MobileNav } from "@/components/MobileNav";
import { Card, PageHeader, SeedBanner } from "@/components/ui";
import {
  computeMarketingKpis,
  computeSalesKpis,
  formatCurrency,
  formatNumber,
  formatPercent,
  periodLabel,
} from "@/lib/kpis";
import type { Dataset, Goal } from "@/lib/types";

function actualFor(data: Dataset, goal: Goal): number {
  const sales = data.sales.filter((s) => s.period === goal.period);
  const mkt = data.marketing.filter((m) => m.period === goal.period);
  switch (goal.metric) {
    case "revenue":
      return computeSalesKpis(sales).revenue;
    case "deals_closed":
      return computeSalesKpis(sales).deals;
    case "conversion_rate":
      return computeSalesKpis(sales).conversionRate;
    case "leads":
      return computeMarketingKpis(mkt).leads;
    default:
      return 0;
  }
}

function fmtMetric(metric: Goal["metric"], value: number): string {
  switch (metric) {
    case "revenue":
      return formatCurrency(value);
    case "conversion_rate":
      return formatPercent(value);
    default:
      return formatNumber(value);
  }
}

function GoalRow({ data, goal }: { data: Dataset; goal: Goal }) {
  const actual = actualFor(data, goal);
  const pct = goal.target === 0 ? 0 : (actual / goal.target) * 100;
  const clamped = Math.min(100, Math.max(0, pct));
  const reached = pct >= 100;
  const barColor = reached
    ? "bg-emerald-500"
    : pct >= 70
      ? "bg-indigo-500"
      : "bg-amber-500";

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {goal.label}
          </h3>
          <p className="text-xs text-muted">{periodLabel(goal.period)}</p>
        </div>
        <span
          className={`text-sm font-bold ${
            reached ? "text-emerald-600" : "text-foreground"
          }`}
        >
          {formatPercent(pct, 0)}
        </span>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-background">
        <div
          className={`h-full rounded-full ${barColor} transition-all`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>
          Actual:{" "}
          <strong className="text-foreground">
            {fmtMetric(goal.metric, actual)}
          </strong>
        </span>
        <span>
          Meta:{" "}
          <strong className="text-foreground">
            {fmtMetric(goal.metric, goal.target)}
          </strong>
        </span>
      </div>
    </Card>
  );
}

export function MetasView({ data }: { data: Dataset }) {
  const goals = data.goals;

  return (
    <>
      <MobileNav />
      {data.usingSeedData ? <SeedBanner /> : null}
      <PageHeader
        title="Metas y cumplimiento"
        description="Seguimiento de objetivos del periodo frente a los resultados reales."
      />

      {goals.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">
            No hay metas definidas. Agrega registros en la tabla{" "}
            <code className="rounded bg-background px-1">goals</code> de Supabase.
          </p>
        </Card>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {goals.map((g) => (
            <GoalRow key={g.id} data={data} goal={g} />
          ))}
        </section>
      )}
    </>
  );
}
