// /mirror3 building blocks, server-safe. The grammar, from the reference:
// slate ground, cool white type, one red; bracketed mono labels "[ ABOUT ]",
// [01]-style numbers, a red dot before a kicker, hairlines at 10 %, tall
// condensed uppercase display, crosshairs, corner brackets, rulers.

import { Fragment } from "react";
import Link from "next/link";
import type { Media } from "@/lib/mirror/types";
import ShieldBackdrop from "@/components/mirror/shield-backdrop";
import HeroVisuals from "@/components/mirror/hero-visuals";

export const pad = (n: number) => String(n).padStart(2, "0");
const ext = (href: string) => /^(https?:|mailto:|#)/.test(href);
type CSS = React.CSSProperties;

/** A next/link inside the site, a plain anchor otherwise. */
export function A({ href, className, children, ...rest }: { href: string; className?: string; children: React.ReactNode; title?: string; "aria-label"?: string; "data-scr-host"?: boolean }) {
  if (ext(href)) {
    const out = /^https?:/.test(href);
    return (
      <a href={href} className={className} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

/**
 * A picture with its grade. "mono": dark, cool and nearly colourless (the hero);
 * "red": a red-and-black duotone with a glow (the principles); "raw": as shot.
 * The site-wide red mode turns every "mono" picture red too.
 */
export function Pic({ media, grade = "mono", className = "" }: { media: Media; grade?: "mono" | "red" | "raw"; className?: string }) {
  let inner: React.ReactNode;
  if (media.kind === "shield") inner = <ShieldBackdrop />;
  else if (media.kind === "hero") inner = <HeroVisuals />;
  else if (media.kind === "video")
    inner = <video className="m3-fill" src={media.src} poster={media.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element
  else inner = <img className="m3-fill" src={media.src} alt={media.alt ?? ""} loading="lazy" decoding="async" />;
  return (
    <span className={`m3-pic ${className}`} data-grade={grade}>
      {inner}
      <i className="m3-pic__tint" aria-hidden="true" />
    </span>
  );
}

/** Display type that rises word by word out of its own line when it arrives; the last `red` words are set in red. */
export function Rise({ text, red = 0, offset = 0 }: { text: string; red?: number; offset?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        // the space sits outside the clipping box, or the line would close up
        <Fragment key={i}>
          <span className="m3-w">
            <span style={{ "--i": i + offset } as CSS} data-red={i >= words.length - red ? "" : undefined}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** "[ ABOUT US ]" */
export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`m3-label ${className}`} data-scr>
      [ {children} ]
    </span>
  );
}

/** "• KICKER", the red dot before it. */
export function Kicker({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`m3-kicker ${className}`}>
      <i aria-hidden="true" />
      <span data-scr>{children}</span>
    </span>
  );
}

/** The mono action: text and a small square with an arrow. */
export function Go({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <A href={href} className={`m3-go ${className}`} data-scr-host>
      <span data-scr>{children}</span>
      <i className="m3-arrow" aria-hidden="true" />
    </A>
  );
}

/** The two-state block button of the call to action; it shears on hover. */
export function Block({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) {
  return (
    <A href={href} className={`m3-block${solid ? " m3-block--solid" : ""}`}>
      <span>{children}</span>
    </A>
  );
}

/** Four corner brackets, placed by the parent. */
export function Corners() {
  return (
    <span className="m3-corners" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

/** Concentric rings with a dashed cross: the range scope behind a statement. */
export function Scope() {
  return (
    <svg className="m3-scope" viewBox="0 0 1000 1000" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <circle cx="500" cy="500" r="490" />
        <circle cx="500" cy="500" r="330" strokeDasharray="2 6" />
        <circle cx="500" cy="500" r="150" />
        <line x1="500" y1="0" x2="500" y2="1000" strokeDasharray="3 7" />
        <line x1="0" y1="500" x2="1000" y2="500" strokeDasharray="3 7" />
      </g>
    </svg>
  );
}

/** The red crosshair: a ring, four ticks, a cross. It turns with the scroll (--p on an ancestor). */
export function Crosshair() {
  return (
    <svg className="m3-cross" viewBox="0 0 400 400" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        <circle cx="200" cy="200" r="196" />
        <line x1="200" y1="0" x2="200" y2="70" />
        <line x1="200" y1="330" x2="200" y2="400" />
        <line x1="0" y1="200" x2="70" y2="200" />
        <line x1="330" y1="200" x2="400" y2="200" />
        <line x1="185" y1="200" x2="215" y2="200" />
        <line x1="200" y1="185" x2="200" y2="215" />
      </g>
    </svg>
  );
}

/** A measuring scale: minor ticks, a major tick and a number every tenth. */
export function Ruler({ from = 0, to = 100, step = 5, fmt }: { from?: number; to?: number; step?: number; fmt?: (n: number) => string }) {
  const majors: number[] = [];
  for (let v = from; v <= to; v += step) majors.push(v);
  return (
    <div className="m3-ruler" aria-hidden="true">
      <div className="m3-ruler__nums">
        {majors.map((v) => (
          <span key={v}>{fmt ? fmt(v) : v}</span>
        ))}
      </div>
      <div className="m3-ruler__ticks" style={{ "--n": majors.length - 1 } as CSS} />
    </div>
  );
}

/** A progress ring for pinned sections: it fills with --p, numbered "[01] / [03]". */
export function Dial({ count }: { count: number }) {
  return (
    <span className="m3-dial" aria-hidden="true">
      <svg viewBox="0 0 220 220">
        <circle cx="110" cy="110" r="104" pathLength="100" />
        <circle cx="110" cy="110" r="104" pathLength="100" />
        <line x1="110" y1="0" x2="110" y2="14" />
        <line x1="14" y1="160" x2="4" y2="166" />
        <line x1="206" y1="160" x2="216" y2="166" />
      </svg>
      <span className="m3-dial__n">
        {Array.from({ length: count }, (_, k) => (
          <b key={k} data-k={k}>
            [{pad(k + 1)}]
          </b>
        ))}
        <em>/ [{pad(count)}]</em>
      </span>
      <span className="m3-dial__scroll">Scroll</span>
    </span>
  );
}

/** "■ ■ ▪ WHO ARE / WE?" — the stepped side note. */
export function Note({ a, b }: { a: string; b: string }) {
  return (
    <span className="m3-note" aria-hidden="true">
      <span className="m3-note__sq">
        <i />
        <i />
        <i />
      </span>
      <span>{a}</span>
      <span className="m3-note__b">{b}</span>
    </span>
  );
}
