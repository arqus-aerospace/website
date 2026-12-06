import type { Metadata } from "next";
import LaunchPage from "@/components/launch/launch-page";

// The future-medieval direction of the home page, kept out of search
// while the two directions are being compared.
export const metadata: Metadata = {
  title: "Arqus Aerospace",
  robots: { index: false, follow: false },
};

export default function MedievalHome() {
  return <LaunchPage theme="medieval" />;
}
