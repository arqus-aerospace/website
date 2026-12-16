import type { Metadata } from "next";
import { StealthRoles } from "@/components/mirror/stealth";

export const metadata: Metadata = { title: "Open roles" };

export default function MirrorStealthRoles() {
  return <StealthRoles />;
}
