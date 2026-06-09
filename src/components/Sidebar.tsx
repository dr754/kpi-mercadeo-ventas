"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Resumen", icon: "📊" },
  { href: "/ventas", label: "Ventas", icon: "💰" },
  { href: "/mercadeo", label: "Mercadeo", icon: "📣" },
  { href: "/metas", label: "Metas", icon: "🎯" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-card">
      <div className="px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          Indicadores
        </p>
        <h1 className="mt-1 text-lg font-bold leading-tight text-foreground">
          KPIs Mercadeo
          <br />y Ventas
        </h1>
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/80 hover:bg-background"
              }`}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto px-5 py-6 text-xs text-muted">
        <p>Seguimiento de gestión y desempeño</p>
      </div>
    </aside>
  );
}
