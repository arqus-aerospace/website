import type { Metadata } from "next";
import Hero from "@/components/hero";
import SiteNav from "@/components/site-nav";
import { MissionControl, GeoWorkbench, SensorSim, Film } from "@/components/mission-control";
import RpoStory from "@/components/rpo-story";
import Validation from "@/components/validation";
import { News, Opportunities } from "@/components/info-sections";
import SiteFooter from "@/components/site-footer";
import PageMotion from "@/components/page-motion";

// The whole site, kept off the stealth front page. Reached only through the
// hidden dot in its footer, and kept out of search.
export const metadata: Metadata = {
  title: { absolute: "Arqus Aerospace · Europe's guardian in orbit" },
  description:
    "Arqus Aerospace watches Europe's orbits: an illustrative constellation, the threat scenarios, and a computed walk-through of Arqus Mission Control, a prototype for SDA and RPO planning validated against Orekit 13.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Full() {
  return (
    <main>
      <SiteNav />
      <Hero />
      <MissionControl />
      <RpoStory />
      <GeoWorkbench />
      <SensorSim />
      <Film />
      <Validation />
      <Opportunities />
      <News />
      <SiteFooter />
      <PageMotion />
      {/* film grain over the whole page */}
      <div className="arq-grain" aria-hidden="true" />
    </main>
  );
}
