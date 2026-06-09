# KPIs Mercadeo y Ventas

Software de **KPIs para el área de mercadeo y ventas**, orientado al seguimiento de
indicadores de gestión y desempeño. Dashboard web con métricas clave, gráficas de
tendencia, desglose por equipo/canal y seguimiento de metas.

## Stack

- **Frontend:** [Next.js](https://nextjs.org) (App Router) + TypeScript
- **Estilos:** [Tailwind CSS](https://tailwindcss.com) v4
- **Gráficas:** [Recharts](https://recharts.org)
- **Base de datos / Backend:** [Supabase](https://supabase.com) (PostgreSQL + Auth + API)

## Funcionalidades

- **Resumen general:** ingresos, ventas cerradas, conversión, leads, CPL, ROI e ingreso por lead.
- **Ventas:** tendencia de ingresos, ingresos por equipo, embudo de conversión y detalle por equipo.
- **Mercadeo:** leads e inversión por mes, leads/inversión por canal, ROI y detalle de campañas.
- **Metas:** seguimiento del cumplimiento de objetivos del periodo vs. resultados reales.
- **Filtro por periodo** (últimos 12 meses o un mes específico).

> **Modo demostración:** si no configuras Supabase, la app funciona con **datos de ejemplo**
> generados localmente, para que puedas verla de inmediato.

## Puesta en marcha

### 1. Instalar dependencias

```bash
npm install
```

### 2. Ejecutar en modo demo (sin Supabase)

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Verás el dashboard con datos de ejemplo.

### 3. Conectar Supabase (datos reales)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Copia las credenciales:

   ```bash
   cp .env.example .env.local
   ```

   Completa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (Project Settings → API).

3. Crea las tablas ejecutando el script SQL en el **SQL Editor** de Supabase:

   `supabase/migrations/0001_init.sql`

4. (Opcional) Carga datos de ejemplo en Supabase. Agrega tu
   `SUPABASE_SERVICE_ROLE_KEY` a `.env.local` y ejecuta:

   ```bash
   npm run seed
   ```

5. Reinicia el servidor (`npm run dev`). La app leerá los datos desde Supabase.

## Modelo de datos

| Tabla                | Descripción                                              |
| -------------------- | -------------------------------------------------------- |
| `sales_records`      | Ventas por periodo y equipo (ingresos, cerradas, oport.) |
| `marketing_records`  | Mercadeo por periodo y canal (leads, inversión, ROI)     |
| `goals`              | Metas por periodo y métrica                              |

## Scripts

| Comando             | Descripción                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Servidor de desarrollo                   |
| `npm run build`     | Compilación de producción                |
| `npm run start`     | Servidor de producción                   |
| `npm run lint`      | Linter (ESLint)                          |
| `npm run typecheck` | Verificación de tipos (TypeScript)       |
| `npm run seed`      | Carga datos de ejemplo en Supabase       |

## Estructura

```
src/
  app/                 Rutas (Resumen, Ventas, Mercadeo, Metas)
  components/          UI, gráficas, navegación y vistas
  lib/                 Tipos, cálculo de KPIs, datos y cliente Supabase
supabase/
  migrations/          Esquema SQL
scripts/
  seed.ts              Carga de datos de ejemplo
```
