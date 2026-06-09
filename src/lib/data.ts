import { generateSeedData } from "./seed-data";
import { getSupabaseServerClient, isSupabaseConfigured } from "./supabase/server";
import type { Dataset, Goal, MarketingRecord, SalesRecord } from "./types";

function withPeriod<T extends { record_date: string; period?: string }>(
  rows: T[],
): T[] {
  return rows.map((r) => ({
    ...r,
    period: r.period ?? r.record_date.slice(0, 7),
  }));
}

/**
 * Obtiene todo el conjunto de datos del dashboard.
 * Usa Supabase si está configurado; de lo contrario, datos de ejemplo.
 */
export async function getDataset(): Promise<Dataset> {
  if (!isSupabaseConfigured()) {
    const seed = generateSeedData();
    return { ...seed, usingSeedData: true };
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const seed = generateSeedData();
    return { ...seed, usingSeedData: true };
  }

  try {
    const [salesRes, mktRes, goalsRes] = await Promise.all([
      supabase.from("sales_records").select("*").order("record_date"),
      supabase.from("marketing_records").select("*").order("record_date"),
      supabase.from("goals").select("*"),
    ]);

    if (salesRes.error || mktRes.error || goalsRes.error) {
      throw salesRes.error ?? mktRes.error ?? goalsRes.error;
    }

    const sales = withPeriod((salesRes.data ?? []) as SalesRecord[]);
    const marketing = withPeriod((mktRes.data ?? []) as MarketingRecord[]);
    const goals = (goalsRes.data ?? []) as Goal[];

    // Si las tablas existen pero están vacías, usa datos de ejemplo.
    if (sales.length === 0 && marketing.length === 0) {
      const seed = generateSeedData();
      return { ...seed, usingSeedData: true };
    }

    return { sales, marketing, goals, usingSeedData: false };
  } catch (err) {
    console.warn(
      "[KPIs] No se pudo leer de Supabase, usando datos de ejemplo:",
      err instanceof Error ? err.message : err,
    );
    const seed = generateSeedData();
    return { ...seed, usingSeedData: true };
  }
}
