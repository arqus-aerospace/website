import { ARM_MOTION } from "@/components/mirror/motion";
import "@/components/mirror/mirror.css";

// The public site: the stealth pages in the /mirror grammar (home, open roles,
// imprint, and the thesis behind a quiet link in the footer).
export default function StealthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* arms the scroll reveals before first paint (skipped under reduced motion) */}
      <script dangerouslySetInnerHTML={{ __html: ARM_MOTION }} />
      {children}
    </>
  );
}
