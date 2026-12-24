import type { Metadata } from "next";
import Shell from "@/components/mirror/shell";
import { ImprintBody } from "@/components/mirror/imprint";

export const metadata: Metadata = { title: "Imprint" };

// The legal notice under the prototype's nav and footer.
export default function MirrorImprint() {
  return (
    <Shell nav="light">
      <ImprintBody />
    </Shell>
  );
}
