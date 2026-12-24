import type { Metadata } from "next";
import { StealthImprint } from "@/components/mirror/stealth";

export const metadata: Metadata = { title: "Imprint" };

export default function Imprint() {
  return <StealthImprint />;
}
