export type SalesRecord = {
  id: string;
  /** Fecha del registro (primer día del mes), formato YYYY-MM-DD */
  record_date: string;
  /** Periodo YYYY-MM, derivado de record_date */
  period: string;
  team: string;
  channel: string;
  /** Ingresos generados en el periodo */
  revenue: number;
  /** Negocios/ventas cerradas */
  deals_closed: number;
  /** Oportunidades trabajadas (para tasa de conversión) */
  opportunities: number;
};

export type MarketingRecord = {
  id: string;
  record_date: string;
  period: string;
  channel: string;
  campaign: string;
  /** Leads generados */
  leads: number;
  /** Inversión publicitaria */
  spend: number;
  impressions: number;
  clicks: number;
  /** Ingresos atribuidos a la campaña (para ROI) */
  revenue: number;
};

export type GoalMetric =
  | "revenue"
  | "deals_closed"
  | "leads"
  | "conversion_rate";

export type Goal = {
  id: string;
  period: string; // YYYY-MM
  metric: GoalMetric;
  target: number;
  label: string;
};

export type Dataset = {
  sales: SalesRecord[];
  marketing: MarketingRecord[];
  goals: Goal[];
  /** true cuando los datos provienen de datos de ejemplo (sin Supabase) */
  usingSeedData: boolean;
};
