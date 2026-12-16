import Shell from "@/components/mirror/shell";
import { pageAt } from "@/lib/mirror/content";

export default function MirrorHome() {
  return <Shell page={pageAt("")!} />;
}
