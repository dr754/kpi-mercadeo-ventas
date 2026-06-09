"use client";

import { useMemo, useState } from "react";
import { RevenueTrendChart, HorizontalBar } from "@/components/charts";
import { DataTable, type Column } from "@/components/DataTable";
import { MobileNav } from "@/components/MobileNav";
import { PeriodFilter } from "@/components/PeriodFilter";
import { ChartCard, KpiCard, PageHeader, SeedBanner } from "@/components/ui";
import {
  buildTrend,
  computeSalesKpis,
  filterByPeriod,
  formatCurrency,
  formatNumber,
  formatPercent,
  periodLabel,
  revenueByTeam,
  safeDiv,
  uniquePeriods,
} from "@/lib/kpis";
import type { Dataset, SalesRecord } from "@/lib/types";

export function VentasView({ data }: { data: Dataset }) {
  const periods = useMemo(() => uniquePeriods(data), [data]);
  const [period, setPeriod] = useState("all");
  const trend = useMemo(() => buildTrend(data), [data]);

  const sales = filterByPeriod(data.sales, period);
  const s = computeSalesKpis(sales);

  const rows = [...sales].sort(
    (a, b) => b.period.localeCompare(a.period) || a.team.localeCompare(b.team),
  );

  const columns: Column<SalesRecord>[] = [
    { key: "period", header: "Periodo", render: (r) => periodLabel(r.period) },
    { key: "team", header: "Equipo", render: (r) => r.team },
    {
      key: "revenue",
      header: "Ingresos",
      align: "right",
      render: (r) => formatCurrency(r.revenue),
    },
    {
      key: "deals",
      header: "Cerradas",
      align: "right",
      render: (r) => formatNumber(r.deals_closed),
    },
    {
      key: "opps",
      header: "Oportunidades",
      align: "right",
      render: (r) => formatNumber(r.opportunities),
    },
    {
      key: "conv",
      header: "Conversión",
      align: "right",
      render: (r) =>
        formatPercent(safeDiv(r.deals_closed, r.opportunities) * 100),
    },
    {
      key: "ticket",
      header: "Ticket prom.",
      align: "right",
      render: (r) => formatCurrency(safeDiv(r.revenue, r.deals_closed)),
    },
  ];

  return (
    <>
      <MobileNav />
      {data.usingSeedData ? <SeedBanner /> : null}
      <PageHeader
        title="Ventas"
        description="Desempeño comercial e indicadores del embudo de ventas."
        right={
          <PeriodFilter periods={periods} value={period} onChange={setPeriod} />
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Ingresos" value={formatCurrency(s.revenue)} icon="💰" accent="indigo" />
        <KpiCard
          label="Ventas cerradas"
          value={formatNumber(s.deals)}
          icon="🤝"
          accent="emerald"
        />
        <KpiCard
          label="Ticket promedio"
          value={formatCurrency(s.avgTicket)}
          icon="🧾"
          accent="amber"
        />
        <KpiCard
          label="Tasa de conversión"
          value={formatPercent(s.conversionRate)}
          subtitle={`${formatNumber(s.opportunities)} oportunidades`}
          icon="📈"
          accent="violet"
        />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Tendencia de ingresos"
          subtitle="Últimos 12 meses"
          className="lg:col-span-2"
        >
          <RevenueTrendChart data={trend} />
        </ChartCard>
        <ChartCard title="Ingresos por equipo" subtitle="Periodo seleccionado">
          <HorizontalBar data={revenueByTeam(sales)} kind="currency" />
        </ChartCard>
      </section>

      <section className="mt-6">
        <ChartCard
          title="Detalle de ventas"
          subtitle={
            period === "all"
              ? "Todos los periodos"
              : periodLabel(period)
          }
        >
          <DataTable columns={columns} rows={rows} />
        </ChartCard>
      </section>
    </>
  );
}
