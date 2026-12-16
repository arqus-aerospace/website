import Shell3 from "@/components/mirror3/shell";
import { pageAt } from "@/lib/mirror/content";

export default function Mirror3Home() {
  return <Shell3 page={pageAt("")!} />;
}
