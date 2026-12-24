import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono, Unbounded } from "next/font/google";
import "@/components/mirror/mirror.css";
import "./mirror2.css";

const display = Unbounded({ subsets: ["latin"], weight: ["500", "700", "900"], variable: "--m2-display", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--m2-sans", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--m2-mono", display: "swap" });

// A styling prototype, kept out of search like /mirror.
export const metadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Mirror2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`m2-fonts ${display.variable} ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
