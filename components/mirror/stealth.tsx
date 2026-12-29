"use client";

// The public site (app/(stealth)), in the /mirror grammar and kept short: our
// constellation film (from Europe at night out to the whole fleet) under
// Anduril-style type, the backers, and a footer that is the way to reach us. The open roles
// are a page of their own, each Ashby role with a page under it; the imprint
// and the thesis essay sit under the same bar and footer, the thesis behind a
// quiet link in the footer's small print.

import Link from "next/link";
import { useEffect, useState } from "react";
import { BACKERS } from "@/components/backers";
import { JOBS, type Job } from "@/lib/jobs";
import { JobDetail } from "./job";
import { JobIndex } from "./job-index";
import { ImprintBody } from "./imprint";
import Essay from "./essay";
import { THESIS, THESIS_HERO } from "@/lib/mirror/thesis";
import { FOOTER, a } from "@/lib/mirror/content";
import { MotionLayer } from "./motion";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
// the public site's own routes (app/(stealth))
const HOME = "/";
const ROLES_PAGE = "/roles";
const IMPRINT_PAGE = "/imprint";
const THESIS_PAGE = "/thesis";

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
      {/* our constellation: the zoom-out from Europe at night (Quasar Renders, Dec 2026) */}
      <section className="mr-hero mr-stealth__hero" data-tone="black" aria-label="Arqus Aerospace">
        <div className="mr-fill mr-herovis">
          <video
            className="mr-fill"
            src={a("/assets/mirror/constellation-hero.mp4")}
            poster={a("/assets/mirror/constellation-hero-poster.jpg")}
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
          <JobIndex jobs={JOBS} base={ROLES_PAGE} />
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

/** Any address we do not have: the whole constellation, turning slowly, and the way back. */
export function StealthNotFound() {
  return (
    <Frame>
      <section className="mr-hero mr-stealth__hero mr-stealth__lost" data-tone="black" aria-label="Page not found">
        <div className="mr-fill mr-herovis">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mr-stealth__lostimg" src={a("/assets/mirror/constellation-404.jpg")} alt="" />
        </div>
        <div className="mr-hero__scrim mr-stealth__scrim" />
        <div className="mr-hero__copy mr-wrap">
          <span className="mr-eyebrow">Error 404 / Signal lost</span>
          <h1 className="mr-display mr-display--xl mr-stealth__title">
            <span className="mr-line">Lost</span>
            <span className="mr-line">in orbit</span>
          </h1>
          <p className="mr-lede">This page drifted out of range. Everything else is where we left it.</p>
          <div className="mr-stealth__lostlinks">
            <Link className="mr-btn" href={HOME}>
              Back to base <Arrow />
            </Link>
            <Link className="mr-btn" href={ROLES_PAGE}>
              Open roles <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </Frame>
  );
}
