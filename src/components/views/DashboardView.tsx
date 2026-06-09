"use client";

import { useMemo, useState } from "react";
import {
  ConversionTrendChart,
  DonutChart,
  HorizontalBar,
  LeadsSpendChart,
  RevenueTrendChart,
} from "@/components/charts";
import { MobileNav } from "@/components/MobileNav";
import { PeriodFilter } from "@/components/PeriodFilter";
import {
  ChartCard,
  KpiCard,
  PageHeader,
  SeedBanner,
} from "@/components/ui";
import {
  buildTrend,
  computeMarketingKpis,
  computeSalesKpis,
  filterByPeriod,
  formatCurrency,
  formatNumber,
  formatPercent,
  leadsByChannel,
  revenueByTeam,
  safeDiv,
  uniquePeriods,
} from "@/lib/kpis";
import type { Dataset } from "@/lib/types";

function pctDelta(curr: number, prev: number): number {
  if (prev === 0) return 0;
  return ((curr - prev) / prev) * 100;
}

export function DashboardView({ data }: { data: Dataset }) {
  const periods = useMemo(() => uniquePeriods(data), [data]);
  const [period, setPeriod] = useState("all");
  const trend = useMemo(() => buildTrend(data), [data]);

  const sales = filterByPeriod(data.sales, period);
  const mkt = filterByPeriod(data.marketing, period);
  const s = computeSalesKpis(sales);
  const m = computeMarketingKpis(mkt);

  const last = trend[trend.length - 1];
  const prev = trend[trend.length - 2];
  const revDelta = last && prev ? pctDelta(last.revenue, prev.revenue) : 0;
  const leadsDelta = last && prev ? pctDelta(last.leads, prev.leads) : 0;
  const showDelta = period === "all";

  return (
    <>
      <MobileNav />
      {data.usingSeedData ? <SeedBanner /> : null}
      <PageHeader
        title="Resumen general"
        description="Indicadores clave de gestión y desempeño de mercadeo y ventas."
        right={
          <PeriodFilter
            periods={periods}
            value={period}
            onChange={setPeriod}
          />
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Ingresos"
          value={formatCurrency(s.revenue)}
          icon="💰"
          accent="indigo"
          delta={showDelta ? { value: revDelta } : undefined}
        />
        <KpiCard
          label="Ventas cerradas"
          value={formatNumber(s.deals)}
          subtitle={`Ticket prom. ${formatCurrency(s.avgTicket)}`}
          icon="🤝"
          accent="emerald"
        />
        <KpiCard
          label="Tasa de conversión"
          value={formatPercent(s.conversionRate)}
          subtitle={`${formatNumber(s.opportunities)} oportunidades`}
          icon="📈"
          accent="violet"
        />
        <KpiCard
          label="Leads generados"
          value={formatNumber(m.leads)}
          icon="🧲"
          accent="sky"
          delta={showDelta ? { value: leadsDelta } : undefined}
        />
        <KpiCard
          label="Costo por lead (CPL)"
          value={formatCurrency(m.cpl)}
          icon="🏷️"
          accent="amber"
        />
        <KpiCard
          label="Inversión en mercadeo"
          value={formatCurrency(m.spend)}
          icon="📣"
          accent="rose"
        />
        <KpiCard
          label="ROI de mercadeo"
          value={formatPercent(m.roi, 0)}
          subtitle={`Ingresos atribuidos ${formatCurrency(m.revenue)}`}
          icon="🚀"
          accent="emerald"
        />
        <KpiCard
          label="Ingreso por lead"
          value={formatCurrency(safeDiv(s.revenue, m.leads))}
          icon="💹"
          accent="indigo"
        />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Tendencia de ingresos"
          subtitle="Últimos 12 meses"
          className="lg:col-span-2"
        >
          <RevenueTrendChart data={trend} />
        </ChartCard>
        <ChartCard title="Leads e inversión por mes" subtitle="Últimos 12 meses">
          <LeadsSpendChart data={trend} />
        </ChartCard>
        <ChartCard
          title="Tasa de conversión mensual"
          subtitle="Negocios cerrados / oportunidades"
        >
          <ConversionTrendChart data={trend} />
        </ChartCard>
        <ChartCard
          title="Ingresos por equipo"
          subtitle="Distribución en el periodo seleccionado"
        >
          <HorizontalBar data={revenueByTeam(sales)} kind="currency" />
        </ChartCard>
        <ChartCard
          title="Leads por canal"
          subtitle="Distribución en el periodo seleccionado"
        >
          <DonutChart data={leadsByChannel(mkt)} />
        </ChartCard>
      </section>
    </>
  );
}
