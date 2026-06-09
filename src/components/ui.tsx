import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-5 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function ChartCard({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {subtitle ? <p className="text-xs text-muted">{subtitle}</p> : null}
      </div>
      {children}
    </Card>
  );
}

const ACCENTS: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
  rose: "bg-rose-50 text-rose-600",
  violet: "bg-violet-50 text-violet-600",
};

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  accent = "indigo",
  delta,
}: {
  label: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  accent?: keyof typeof ACCENTS | string;
  delta?: { value: number; label?: string };
}) {
  const accentClass = ACCENTS[accent] ?? ACCENTS.indigo;
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-muted">{subtitle}</p>
          ) : null}
        </div>
        {icon ? (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${accentClass}`}
            aria-hidden
          >
            {icon}
          </span>
        ) : null}
      </div>
      {delta ? (
        <p
          className={`mt-3 text-xs font-medium ${
            delta.value >= 0 ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {delta.value >= 0 ? "▲" : "▼"} {Math.abs(delta.value).toFixed(1)}%{" "}
          <span className="text-muted">{delta.label ?? "vs. mes anterior"}</span>
        </p>
      ) : null}
    </Card>
  );
}

export function PageHeader({
  title,
  description,
  right,
}: {
  title: string;
  description?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {right}
    </div>
  );
}

export function SeedBanner() {
  return (
    <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <strong className="font-semibold">Modo demostración:</strong> mostrando
      datos de ejemplo. Configura las variables{" "}
      <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
      y{" "}
      <code className="rounded bg-amber-100 px-1">
        NEXT_PUBLIC_SUPABASE_ANON_KEY
      </code>{" "}
      para conectar tu base de datos de Supabase.
    </div>
  );
}
