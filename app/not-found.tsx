import type { Metadata } from "next";
import { StealthNotFound } from "@/components/mirror/stealth";

// Exported as 404.html, which GitHub Pages serves for any address it does not have.
export const metadata: Metadata = {
  title: "Lost in orbit",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <StealthNotFound />;
}
