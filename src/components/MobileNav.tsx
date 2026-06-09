"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Resumen" },
  { href: "/ventas", label: "Ventas" },
  { href: "/mercadeo", label: "Mercadeo" },
  { href: "/metas", label: "Metas" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <div className="md:hidden mb-4 flex gap-2 overflow-x-auto rounded-xl border border-border bg-card p-2">
      {NAV.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground/80"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
