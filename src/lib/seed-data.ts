import type { Goal, MarketingRecord, SalesRecord } from "./types";

export const TEAMS = ["Equipo Norte", "Equipo Centro", "Equipo Sur"] as const;
export const CHANNELS = [
  "Google Ads",
  "Meta Ads",
  "LinkedIn",
  "Email",
  "Orgánico",
] as const;

const CAMPAIGNS: Record<string, string> = {
  "Google Ads": "Búsqueda - Marca",
  "Meta Ads": "Remarketing Q2",
  LinkedIn: "ABM Enterprise",
  Email: "Nurturing Leads",
  Orgánico: "SEO Blog",
};

/** Generador pseudoaleatorio determinista (LCG) para datos estables. */
function makeRng(seed: number) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/** Últimos 12 meses terminando en el mes actual. */
function lastTwelveMonths(): { date: string; period: string }[] {
  const out: { date: string; period: string }[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const period = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    out.push({ date: `${period}-01`, period });
  }
  return out;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export function generateSeedData(): {
  sales: SalesRecord[];
  marketing: MarketingRecord[];
  goals: Goal[];
} {
  const months = lastTwelveMonths();
  const sales: SalesRecord[] = [];
  const marketing: MarketingRecord[] = [];
  const goals: Goal[] = [];

  months.forEach((m, monthIdx) => {
    // Tendencia creciente a lo largo del año + estacionalidad ligera.
    const growth = 1 + monthIdx * 0.04;
    const seasonal = 1 + 0.1 * Math.sin((monthIdx / 12) * Math.PI * 2);

    TEAMS.forEach((team, tIdx) => {
      const rng = makeRng((monthIdx + 1) * 100 + tIdx + 7);
      const base = [42000, 36000, 30000][tIdx];
      const revenue = round2(base * growth * seasonal * (0.9 + rng() * 0.2));
      const ticket = 1800 + rng() * 1200;
      const deals = Math.max(5, Math.round(revenue / ticket));
      const opportunities = Math.round(deals / (0.22 + rng() * 0.13));
      sales.push({
        id: `s-${m.period}-${tIdx}`,
        record_date: m.date,
        period: m.period,
        team,
        channel: CHANNELS[(tIdx + monthIdx) % CHANNELS.length],
        revenue,
        deals_closed: deals,
        opportunities,
      });
    });

    CHANNELS.forEach((channel, cIdx) => {
      const rng = makeRng((monthIdx + 1) * 200 + cIdx + 13);
      const spendBase = [9000, 7000, 6000, 2500, 1200][cIdx];
      const spend = round2(spendBase * growth * (0.85 + rng() * 0.3));
      const cpl = [38, 30, 65, 12, 8][cIdx] * (0.85 + rng() * 0.3);
      const leads = Math.max(8, Math.round(spend / cpl));
      const clicks = Math.round(leads * (6 + rng() * 6));
      const impressions = Math.round(clicks * (28 + rng() * 30));
      const roiMult = [3.2, 2.6, 2.1, 6.5, 9][cIdx] * (0.8 + rng() * 0.4);
      const revenue = round2(spend * roiMult);
      marketing.push({
        id: `m-${m.period}-${cIdx}`,
        record_date: m.date,
        period: m.period,
        channel,
        campaign: CAMPAIGNS[channel],
        leads,
        spend,
        impressions,
        clicks,
        revenue,
      });
    });
  });

  // Metas para el mes actual (último del rango).
  const current = months[months.length - 1].period;
  const monthSales = sales.filter((s) => s.period === current);
  const monthMkt = marketing.filter((m) => m.period === current);
  const totalRevenue = monthSales.reduce((a, s) => a + s.revenue, 0);
  const totalDeals = monthSales.reduce((a, s) => a + s.deals_closed, 0);
  const totalLeads = monthMkt.reduce((a, m) => a + m.leads, 0);

  goals.push(
    {
      id: `g-${current}-revenue`,
      period: current,
      metric: "revenue",
      target: round2(totalRevenue * 1.12),
      label: "Meta de ingresos",
    },
    {
      id: `g-${current}-deals`,
      period: current,
      metric: "deals_closed",
      target: Math.round(totalDeals * 1.1),
      label: "Meta de ventas cerradas",
    },
    {
      id: `g-${current}-leads`,
      period: current,
      metric: "leads",
      target: Math.round(totalLeads * 1.15),
      label: "Meta de leads",
    },
    {
      id: `g-${current}-conv`,
      period: current,
      metric: "conversion_rate",
      target: 30,
      label: "Meta de conversión (%)",
    },
  );

  return { sales, marketing, goals };
}
