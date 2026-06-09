"use client";

import { useMemo, useState } from "react";
import { DonutChart, HorizontalBar, LeadsSpendChart } from "@/components/charts";
import { DataTable, type Column } from "@/components/DataTable";
import { MobileNav } from "@/components/MobileNav";
import { PeriodFilter } from "@/components/PeriodFilter";
import { ChartCard, KpiCard, PageHeader, SeedBanner } from "@/components/ui";
import {
  buildTrend,
  computeMarketingKpis,
  filterByPeriod,
  formatCurrency,
  formatNumber,
  formatPercent,
  leadsByChannel,
  periodLabel,
  safeDiv,
  spendByChannel,
  uniquePeriods,
} from "@/lib/kpis";
import type { Dataset, MarketingRecord } from "@/lib/types";

export function MercadeoView({ data }: { data: Dataset }) {
  const periods = useMemo(() => uniquePeriods(data), [data]);
  const [period, setPeriod] = useState("all");
  const trend = useMemo(() => buildTrend(data), [data]);

  const mkt = filterByPeriod(data.marketing, period);
  const m = computeMarketingKpis(mkt);

  const rows = [...mkt].sort(
    (a, b) =>
      b.period.localeCompare(a.period) || a.channel.localeCompare(b.channel),
  );

  const columns: Column<MarketingRecord>[] = [
    { key: "period", header: "Periodo", render: (r) => periodLabel(r.period) },
    { key: "channel", header: "Canal", render: (r) => r.channel },
    { key: "campaign", header: "Campaña", render: (r) => r.campaign },
    {
      key: "leads",
      header: "Leads",
      align: "right",
      render: (r) => formatNumber(r.leads),
    },
    {
      key: "spend",
      header: "Inversión",
      align: "right",
      render: (r) => formatCurrency(r.spend),
    },
    {
      key: "cpl",
      header: "CPL",
      align: "right",
      render: (r) => formatCurrency(safeDiv(r.spend, r.leads)),
    },
    {
      key: "roi",
      header: "ROI",
      align: "right",
      render: (r) =>
        formatPercent(safeDiv(r.revenue - r.spend, r.spend) * 100, 0),
    },
  ];

  return (
    <>
      <MobileNav />
      {data.usingSeedData ? <SeedBanner /> : null}
      <PageHeader
        title="Mercadeo"
        description="Generación de demanda, eficiencia de inversión y retorno por canal."
        right={
          <PeriodFilter periods={periods} value={period} onChange={setPeriod} />
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads generados" value={formatNumber(m.leads)} icon="🧲" accent="sky" />
        <KpiCard
          label="Inversión"
          value={formatCurrency(m.spend)}
          icon="📣"
          accent="rose"
        />
        <KpiCard
          label="Costo por lead"
          value={formatCurrency(m.cpl)}
          icon="🏷️"
          accent="amber"
        />
        <KpiCard
          label="ROI"
          value={formatPercent(m.roi, 0)}
          subtitle={`CTR ${formatPercent(m.ctr)}`}
          icon="🚀"
          accent="emerald"
        />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Leads e inversión por mes"
          subtitle="Últimos 12 meses"
          className="lg:col-span-2"
        >
          <LeadsSpendChart data={trend} />
        </ChartCard>
        <ChartCard title="Leads por canal" subtitle="Periodo seleccionado">
          <DonutChart data={leadsByChannel(mkt)} />
        </ChartCard>
        <ChartCard title="Inversión por canal" subtitle="Periodo seleccionado">
          <HorizontalBar data={spendByChannel(mkt)} kind="currency" />
        </ChartCard>
      </section>

      <section className="mt-6">
        <ChartCard
          title="Detalle de campañas"
          subtitle={period === "all" ? "Todos los periodos" : periodLabel(period)}
        >
          <DataTable columns={columns} rows={rows} />
        </ChartCard>
      </section>
    </>
  );
}
