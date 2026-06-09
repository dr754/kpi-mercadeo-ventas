"use client";

import { periodLabel } from "@/lib/kpis";

export function PeriodFilter({
  periods,
  value,
  onChange,
}: {
  periods: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">Periodo:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground shadow-sm focus:border-primary focus:outline-none"
      >
        <option value="all">Últimos 12 meses</option>
        {[...periods].reverse().map((p) => (
          <option key={p} value={p}>
            {periodLabel(p)}
          </option>
        ))}
      </select>
    </label>
  );
}
