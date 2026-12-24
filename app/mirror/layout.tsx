import type { Metadata } from "next";
import { ARM_MOTION } from "@/components/mirror/motion";
import "@/components/mirror/mirror.css";

// A structural prototype, kept out of search like /full.
export const metadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function MirrorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* arms the scroll reveals before first paint (skipped under reduced motion) */}
      <script dangerouslySetInnerHTML={{ __html: ARM_MOTION }} />
      {children}
    </>
  );
}
