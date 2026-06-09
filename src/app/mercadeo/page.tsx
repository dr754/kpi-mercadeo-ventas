import { MercadeoView } from "@/components/views/MercadeoView";
import { getDataset } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const data = await getDataset();
  return <MercadeoView data={data} />;
}
