import { MetasView } from "@/components/views/MetasView";
import { getDataset } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getDataset();
  return <MetasView data={data} />;
}
