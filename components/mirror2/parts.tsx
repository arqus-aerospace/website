// /mirror2 building blocks: the retro-futurist kit. Two registers alternate
// down every page: NIGHT (ink, signal orange, chamfered HUD panels, wireframes)
// and DAY (cream poster paper, red-orange display type, cobalt rounded boxes).
// A third, COBALT, is the blue band between them. Server-safe: no hooks.

import Link from "next/link";
import type { Media, Tone } from "@/lib/mirror/types";
import ShieldBackdrop from "@/components/mirror/shield-backdrop";
import HeroVisuals from "@/components/mirror/hero-visuals";

export type Reg = "night" | "day" | "cobalt";
export const reg = (t: Tone): Reg => (t === "black" ? "night" : t === "gray" ? "cobalt" : "day");
export const pad = (n: number) => String(n).padStart(2, "0");
const ext = (href: string) => /^(https?:|mailto:|#)/.test(href);

/** A link that is a next/link inside the site and a plain anchor otherwise. */
export function A({ href, className, children, ...rest }: { href: string; className?: string; children: React.ReactNode; title?: string; "aria-label"?: string }) {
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

/** The chamfered action button, with chevrons. */
export function Btn({ href, children, ghost }: { href: string; children: React.ReactNode; ghost?: boolean }) {
  return (
    <A href={href} className={`m2-btn${ghost ? " m2-btn--ghost" : ""}`}>
      <span>{children}</span>
      <i aria-hidden="true">&gt;&gt;&gt;</i>
    </A>
  );
}

/** A section in one register. */
export function Sec({ r, id, className = "", children }: { r: Reg; id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`m2-sec ${className}`} data-r={r}>
      {children}
    </section>
  );
}

/** The strip on top of every section: its channel number, its title, hazard stripes. */
export function Head({ n, title, kicker, children }: { n: number; title?: string; kicker?: string; children?: React.ReactNode }) {
  return (
    <header className="m2-head m2-rv">
      <span className="m2-head__ch">CH.{pad(n)}</span>
      {kicker && <span className="m2-head__kick">{kicker}</span>}
      <i className="m2-head__rule" aria-hidden="true" />
      {title && <h2 className="m2-h2">{title}</h2>}
      {children}
      <i className="m2-stripes" aria-hidden="true" />
    </header>
  );
}

/** A photo, a film, the live constellation or the hero still. */
export function Pic({ media, className = "" }: { media: Media; className?: string }) {
  if (media.kind === "shield") return <ShieldBackdrop className={className} />;
  if (media.kind === "hero") return <HeroVisuals />;
  if (media.kind === "video")
    return <video className={`m2-fill ${className}`} src={media.src} poster={media.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`m2-fill ${className}`} src={media.src} alt={media.alt ?? ""} loading="lazy" decoding="async" />;
}

/** A round badge with its label running round the rim, turning slowly; the code in the middle. */
export function Stamp({ label, code, size = 132 }: { label: string; code: string; size?: number }) {
  const id = `m2-stamp-${code.replace(/\W/g, "")}-${label.length}`;
  const text = `${label} · ${label} · `.toUpperCase();
  return (
    <span className="m2-stamp" style={{ width: size, height: size }} aria-label={`${label} / ${code}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path id={id} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <g className="m2-stamp__ring">
          <text fontSize="8.2" letterSpacing="1.6" fill="currentColor">
            <textPath href={`#${id}`} textLength="236">{text}</textPath>
          </text>
        </g>
      </svg>
      <b>{code}</b>
    </span>
  );
}

/** A wireframe globe or capsule, its meridians turning (SVG, animated with SMIL). */
export function Wire({ capsule = false }: { capsule?: boolean }) {
  const R = 40;
  const half = capsule ? 75 : R; // half height
  const c0 = half - R; // the caps' centres, from the middle
  // the outline, centred on 0,0
  const outline = `M${-R},${-c0} A${R},${R} 0 0 1 ${R},${-c0} L${R},${c0} A${R},${R} 0 0 1 ${-R},${c0} Z`;
  const count = capsule ? 11 : 7;
  const rings = Array.from({ length: count }, (_, i) => -half + ((i + 1) * 2 * half) / (count + 1));
  const width = (y: number) => {
    const d = Math.max(0, Math.abs(y) - c0);
    return Math.sqrt(Math.max(0, R * R - d * d));
  };
  return (
    <svg className="m2-wire" viewBox={`-50 ${-half - 10} 100 ${2 * half + 20}`} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <path d={outline} vectorEffect="non-scaling-stroke" />
        {rings.map((y) => (
          <ellipse key={y} cx="0" cy={y} rx={width(y)} ry={width(y) * 0.14} vectorEffect="non-scaling-stroke" />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={outline} vectorEffect="non-scaling-stroke">
            <animateTransform attributeName="transform" type="scale" values="1 1;0 1;-1 1;0 1;1 1" dur="12s" begin={`${-i * 1}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>
    </svg>
  );
}

/** A column of moons going through their phases, one flaring. */
export function Moons({ n = 5 }: { n?: number }) {
  return (
    <span className="m2-moons" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </span>
  );
}

/** A four-point lens glint. */
export function Burst({ className = "" }: { className?: string }) {
  return <i className={`m2-burst ${className}`} aria-hidden="true" />;
}

/** A segmented bar, `lit` of `n` on. */
export function Bars({ n = 14, lit = 9, label }: { n?: number; lit?: number; label?: string }) {
  return (
    <span className="m2-bars" aria-hidden="true">
      {label && <em>{label}</em>}
      {Array.from({ length: n }, (_, i) => (
        <b key={i} data-on={i < lit ? "" : undefined} />
      ))}
    </span>
  );
}

/** Text running sideways for ever. */
export function Marquee({ items, slow }: { items: string[]; slow?: boolean }) {
  const run = items.map((t) => `${t} ///`).join(" ");
  return (
    <div className={`m2-marquee${slow ? " m2-marquee--slow" : ""}`} aria-hidden="true">
      <span>{`${run} ${run} `}</span>
      <span>{`${run} ${run} `}</span>
    </div>
  );
}

/** Signal rings: ((( • ))) */
export function Rings() {
  return (
    <span className="m2-rings" aria-hidden="true">
      <i /><i /><i /><i /><b />
    </span>
  );
}

/** A ring of ticks for round windows, turning. */
export function Ticks() {
  return (
    <svg className="m2-ticks" viewBox="0 0 200 200" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1">
        {Array.from({ length: 72 }, (_, i) => {
          const a = (i / 72) * Math.PI * 2;
          const r0 = i % 6 === 0 ? 88 : 92;
          return <line key={i} x1={100 + Math.cos(a) * r0} y1={100 + Math.sin(a) * r0} x2={100 + Math.cos(a) * 97} y2={100 + Math.sin(a) * 97} />;
        })}
      </g>
    </svg>
  );
}

/** The two-pass headline: one line solid, the next one outlined, slightly off register. */
export function Lines({ lines, className = "" }: { lines: string[]; className?: string }) {
  return (
    <span className={`m2-lines ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="m2-lines__l" data-hollow={i % 2 ? "" : undefined} data-text={l}>
          {l}
        </span>
      ))}
    </span>
  );
}
