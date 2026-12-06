// The frame every remade page shares: the hairline nav, the footer and the
// moving grain. Pages render their own <main> inside it.
import Link from "next/link";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import LaunchMotion from "./launch-motion";
import "./launch.css";

// next/font resolves and hashes the files, so they load under any base path.
const display = localFont({
  src: "../../public/fonts/bodoni-moda/BodoniModa[opsz,wght].ttf",
  weight: "400 900",
  variable: "--font-display",
  display: "swap",
});
const sans = localFont({
  src: "../../public/fonts/bricolage-grotesque/BricolageGrotesque[opsz,wdth,wght].ttf",
  weight: "200 800",
  variable: "--font-sans",
  display: "swap",
});

export type LaunchTheme = "archival";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** The Arqus mark as the company draws it: the orbit icon and the wordmark. Never retyped. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`lp-logo ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lp-logo__icon" src={`${BASE}/logo/logo_only.png`} alt="" width={630} height={630} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lp-logo__word" src={`${BASE}/assets/arqus-wordmark-white-cropped.png`} alt="Arqus" width={2003} height={696} />
    </span>
  );
}

export const EMAIL = "contact@arqusaerospace.com";

export function Arrow() {
  return (
    <svg className="lp-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export default function LaunchShell({ theme, children }: { theme: LaunchTheme; children: ReactNode }) {
  return (
    <div className={`lp ${display.variable} ${sans.variable}`} data-theme={theme}>
      <header className="lp-nav">
        <Link href="/" className="lp-nav__mark" aria-label="Arqus Aerospace, home">
          <Logo />
        </Link>
        <span className="lp-rule lp-rule--v" aria-hidden="true" />
        <nav aria-label="Main">
          <ul>
            <li><Link href="/thesis">Thesis</Link></li>
            <li><Link href="/#fleet">The fleet</Link></li>
            <li><Link href="/roles">Careers</Link></li>
          </ul>
        </nav>
        <a className="lp-nav__contact" href={`mailto:${EMAIL}`}>
          Contact
        </a>
      </header>

      {children}

      <footer className="lp-foot">
        <span className="lp-rule" aria-hidden="true" />
        <div className="lp-foot__row">
          <Logo className="lp-foot__logo" />
          <span>Munich · Europe</span>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <Link href="/imprint">Imprint</Link>
          <span>© 2026</span>
        </div>
      </footer>

      <div className="lp-grain" aria-hidden="true" />
      <LaunchMotion />
    </div>
  );
}
