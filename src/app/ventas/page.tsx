import { VentasView } from "@/components/views/VentasView";
import { getDataset } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getDataset();
  return <VentasView data={data} />;
}
