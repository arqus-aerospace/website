import type { Metadata } from "next";
import { Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import "@/components/mirror/mirror.css";
import "./mirror3.css";
import { Preloader, Smooth } from "@/components/mirror3/motion";
import { a } from "@/lib/mirror/content";

// Two faces, as on the reference: a mono for every label and paragraph, a
// tall condensed grotesk for everything that has to be read from across a room.
const cond = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--m3-cond", display: "swap" });
// and a plain grotesk only for long reading (the essay, role descriptions)
const sans = Geist({ subsets: ["latin"], weight: ["400", "500"], variable: "--m3-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--m3-mono", display: "swap" });

// A styling prototype, kept out of search like /mirror.
export const metadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Mirror3Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`m3-fonts ${cond.variable} ${sans.variable} ${mono.variable}`}>
      <Preloader img={a("/assets/hero/earth-limb.jpg")} />
      <Smooth />
      {children}
    </div>
  );
}
