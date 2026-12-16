import Shell2 from "@/components/mirror2/shell";
import { pageAt } from "@/lib/mirror/content";

export default function Mirror2Home() {
  return <Shell2 page={pageAt("")!} />;
}
