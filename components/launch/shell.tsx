// The frame every remade page shares: the hairline nav, the footer and the
// moving grain. Pages render their own <main> inside it.
import Link from "next/link";
import type { ReactNode } from "react";
import LaunchMotion from "./launch-motion";
import "./launch.css";

export type LaunchTheme = "archival" | "medieval";

export const EMAIL = "contact@arqusaerospace.com";

export function Arrow() {
  return (
    <svg className="lp-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export default function LaunchShell({ theme, children }: { theme: LaunchTheme; children: ReactNode }) {
  const medieval = theme === "medieval";
  const home = medieval ? "/medieval" : "/";
  return (
    <div className="lp" data-theme={theme}>
      <header className="lp-nav">
        <Link href={home} className="lp-nav__mark" aria-label="Arqus Aerospace, home">
          Arqus
        </Link>
        <span className="lp-rule lp-rule--v" aria-hidden="true" />
        <nav aria-label="Main">
          <ul>
            <li><Link href="/thesis">Thesis</Link></li>
            <li><Link href={`${home === "/" ? "" : home}/#fleet`}>The fleet</Link></li>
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
          <span className="lp-nav__mark">Arqus</span>
          <span>Munich · Europe</span>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <Link href="/imprint">Imprint</Link>
          <span>{medieval ? "Anno MMXXVI" : "© 2026"}</span>
        </div>
      </footer>

      <div className="lp-grain" aria-hidden="true" />
      <LaunchMotion />
    </div>
  );
}
