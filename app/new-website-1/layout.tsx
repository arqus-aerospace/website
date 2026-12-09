import type { Metadata } from "next";
import { ARM_MOTION } from "@/components/mirror/motion";
import { Gate } from "@/components/mirror/gate";
import "./mirror.css";

// The new website, in preview: kept out of search, behind a code screen.
export const metadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function MirrorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* arms the scroll reveals before first paint (skipped under reduced motion) */}
      <script dangerouslySetInnerHTML={{ __html: ARM_MOTION }} />
      <Gate>{children}</Gate>
    </>
  );
}
