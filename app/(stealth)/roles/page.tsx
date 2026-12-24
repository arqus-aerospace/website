import type { Metadata } from "next";
import { StealthRoles } from "@/components/mirror/stealth";

// The open roles from the Ashby board. Kept out of search.
export const metadata: Metadata = {
  title: "Open roles",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Roles() {
  return <StealthRoles />;
}
