"use client";

// The stealth site in the /mirror grammar, kept short: city lights passing
// under the ISS at night (NASA, public domain) under Anduril-style type, the backers, and a footer that is the way to reach
// us. The open roles are a page of their own, as on the live stealth site
// (/roles), each Ashby role with a page of its own under it, and the imprint
// sits under the same bar and footer, as does the thesis essay. Products, threats and the constellation
// stay behind the dot in the footer's corner.

import Link from "next/link";
import { useEffect, useState } from "react";
import { BACKERS } from "@/components/backers";
import { JOBS, jobHref, type Job } from "@/lib/jobs";
import { JobDetail, JobIndex } from "./job";
import { ImprintBody } from "./imprint";
import Essay from "./essay";
import { THESIS, THESIS_HERO } from "@/lib/mirror/thesis";
import { FOOTER, a, r } from "@/lib/mirror/content";
import { MotionLayer } from "./motion";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const HOME = r("stealth");
const ROLES_PAGE = r("stealth/roles");
const IMPRINT_PAGE = r("stealth/imprint");
const THESIS_PAGE = r("stealth/thesis");

function Arrow() {
  return (
    <span className="mr-arr" aria-hidden="true">
      →
    </span>
  );
}

/** The bar: transparent over the Earth, solid once the page moves on. */
type Section = "roles" | "thesis";

function Bar({ solidFrom = 0.6, current }: { solidFrom?: number; current?: Section }) {
  const [solid, setSolid] = useState(solidFrom === 0);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * solidFrom);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [solidFrom]);
  return (
    <header className="mr-nav mr-stealth__bar" data-solid={solid || undefined}>
      <div className="mr-nav__bar">
        <Link className="mr-nav__mark" href={HOME} aria-label="Arqus Aerospace">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={a("/assets/arqus-wordmark-white-cropped.png")} alt="" />
        </Link>
        <nav className="mr-stealth__links" aria-label="Main">
          <Link className="mr-nav__item" href={ROLES_PAGE} aria-current={current === "roles" ? "page" : undefined}>
            Open roles
          </Link>
          <a className="mr-btn mr-btn--small" href="#contact">
            Contact <Arrow />
          </a>
        </nav>
      </div>
    </header>
  );
}

/** Contact and the small print in one band: the email, and nothing else. */
function Footer() {
  return (
    <footer className="mr-footer mr-stealth__footer" data-tone="black" id="contact">
      <div className="mr-wrap">
        <div className="mr-stealth__foot">
          <div>
            <span className="mr-eyebrow">Contact</span>
            <a className="mr-stealth__mail" href={`mailto:${FOOTER.email}`}>
              {FOOTER.email}
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mr-stealth__word" src={a("/assets/arqus-wordmark-white-cropped.png")} alt="Arqus" />
        </div>
        <div className="mr-footer__small">
          <span>{FOOTER.copyright}</span>
          <span>
            <Link href={THESIS_PAGE}>Thesis</Link>
            <Link href={IMPRINT_PAGE}>Imprint</Link>
            {/* the way in, as on the live stealth page */}
            <Link className="mr-stealth__secret" href={r()} aria-label="Enter" />
          </span>
        </div>
      </div>
    </footer>
  );
}

function Frame({ solidFrom, current, children }: { solidFrom?: number; current?: Section; children: React.ReactNode }) {
  return (
    <div className="mr-root mr-stealth">
      <Bar solidFrom={solidFrom} current={current} />
      <main>{children}</main>
      <Footer />
      <MotionLayer />
    </div>
  );
}

export default function Stealth() {
  return (
    <Frame>
      {/* the Earth at night from the ISS: public/assets/mirror/CREDITS.txt */}
      <section className="mr-hero mr-stealth__hero" data-tone="black" aria-label="Arqus Aerospace">
        <div className="mr-fill mr-herovis">
          <video
            className="mr-fill"
            src={a("/assets/mirror/iss-lights.mp4")}
            poster={a("/assets/mirror/iss-lights-poster.jpg")}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
        </div>
        <div className="mr-hero__scrim mr-stealth__scrim" />
        <div className="mr-hero__copy mr-wrap">
          <h1 className="mr-display mr-display--xl mr-stealth__title">
            <span className="mr-line">Protecting the</span>
            <span className="mr-line">ultimate high ground</span>
          </h1>
          <p className="mr-lede">Europe&rsquo;s guardian in orbit</p>
        </div>
      </section>

      {/* who stands behind us: one tight grid */}
      <section className="mr-band mr-stealth__backers" data-tone="black" aria-label="Backed by">
        <div className="mr-wrap">
          <span className="mr-eyebrow">Backed by</span>
          <ul className="mr-backers">
            {BACKERS.map((b) => {
              const logo = (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${BASE}/assets/backers/${b.src}`} alt={b.name} style={{ height: Math.round(b.h * 0.8) }} data-fx={b.fx} loading="lazy" />
              );
              return (
                <li key={b.src}>
                  {b.href ? (
                    <a href={b.href} target="_blank" rel="noopener noreferrer">
                      {logo}
                    </a>
                  ) : (
                    logo
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </Frame>
  );
}

/** The open roles on their own page, like the live /roles: the list, or word that none are open. */
export function StealthRoles() {
  return (
    <Frame solidFrom={0} current="roles">
      <section className="mr-band mr-pagehero mr-stealth__roleshead" data-tone="black">
        <div className="mr-wrap">
          <span className="mr-eyebrow">Opportunities</span>
          <h1 className="mr-display">Open roles</h1>
        </div>
      </section>
      <section className="mr-band" data-tone="black" id="roles">
        <div className="mr-wrap">
          <JobIndex jobs={JOBS} href={(j) => jobHref(j, ROLES_PAGE)} />
        </div>
      </section>
    </Frame>
  );
}

/** One role, from the Ashby board (job undefined: the no-roles placeholder). */
export function StealthJob({ job }: { job?: Job }) {
  return (
    <Frame solidFrom={0} current="roles">
      <JobDetail job={job} back={ROLES_PAGE} />
    </Frame>
  );
}

/** The legal notice, under the stealth bar and footer. */
export function StealthImprint() {
  return (
    <Frame solidFrom={0}>
      <ImprintBody />
    </Frame>
  );
}

/** The thesis essay, under the stealth bar (transparent over its hero image) and footer. */
export function StealthThesis() {
  return (
    <Frame current="thesis">
      <Essay hero={THESIS_HERO} blocks={THESIS} />
    </Frame>
  );
}
