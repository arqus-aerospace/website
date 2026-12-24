import type { Metadata } from "next";
import { StealthThesis } from "@/components/mirror/stealth";
import { THESIS_HERO } from "@/lib/mirror/thesis";

export const metadata: Metadata = { title: "Thesis", description: THESIS_HERO.dek };

export default function MirrorStealthThesis() {
  return <StealthThesis />;
}
