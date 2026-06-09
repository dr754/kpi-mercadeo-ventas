/**
 * Carga datos de ejemplo en las tablas de Supabase.
 *
 * Requiere variables de entorno (en .env.local):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   (clave service_role, solo para uso local/servidor)
 *
 * Uso:  npm run seed
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { generateSeedData } from "../src/lib/seed-data";

config({ path: ".env.local" });
config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

async function main() {
  const { sales, marketing, goals } = generateSeedData();

  console.log("Limpiando tablas...");
  await supabase.from("sales_records").delete().neq("id", "");
  await supabase.from("marketing_records").delete().neq("id", "");
  await supabase.from("goals").delete().neq("id", "");

  console.log(`Insertando ${sales.length} registros de ventas...`);
  const salesRows = sales.map((r) => ({
    record_date: r.record_date,
    team: r.team,
    channel: r.channel,
    revenue: r.revenue,
    deals_closed: r.deals_closed,
    opportunities: r.opportunities,
  }));
  const { error: e1 } = await supabase.from("sales_records").insert(salesRows);
  if (e1) throw e1;

  console.log(`Insertando ${marketing.length} registros de mercadeo...`);
  const mktRows = marketing.map((r) => ({
    record_date: r.record_date,
    channel: r.channel,
    campaign: r.campaign,
    leads: r.leads,
    spend: r.spend,
    impressions: r.impressions,
    clicks: r.clicks,
    revenue: r.revenue,
  }));
  const { error: e2 } = await supabase
    .from("marketing_records")
    .insert(mktRows);
  if (e2) throw e2;

  console.log(`Insertando ${goals.length} metas...`);
  const goalRows = goals.map((g) => ({
    period: g.period,
    metric: g.metric,
    target: g.target,
    label: g.label,
  }));
  const { error: e3 } = await supabase.from("goals").insert(goalRows);
  if (e3) throw e3;

  console.log("Datos de ejemplo cargados correctamente.");
}

main().catch((err) => {
  console.error("Error al cargar datos:", err);
  process.exit(1);
});
