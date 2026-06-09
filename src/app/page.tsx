import { DashboardView } from "@/components/views/DashboardView";
import { getDataset } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getDataset();
  return <DashboardView data={data} />;
}
