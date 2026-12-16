import type { Metadata } from "next";
import Stealth from "@/components/mirror/stealth";

export const metadata: Metadata = { title: "Arqus Aerospace" };

export default function MirrorStealth() {
  return <Stealth />;
}
