// Opportunities and News: what follows the Mission Control story. The open roles come from
// lib/roles/roles.ts, the one list behind both these tiles and the postings
// under /roles; with none open the section says so. The unsolicited tile
// closes the row and is not one of them.
// The news is real, collected into lib/news/news.json by scripts/update-news.mjs
// (`npm run news`, and before every build). The row scrolls natively; the
// drifting lane is retired.

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import NewsRow from "@/components/news-row";
import news from "@/lib/news/news.json";
import RoleTile from "@/components/role-tile";
import DuotoneImage from "@/components/duotone-image";
import { imageWidth } from "@/lib/image-width";
import { OPEN_ROLES, UNSOLICITED_TILE, roleTile } from "@/lib/roles/roles";

type NewsItem = { url: string; title: string; source: string; author?: string; date: string; summary: string; image: string };
const NEWS = news.items as NewsItem[];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Saved pictures are site paths; anything else is shown as given. */
const imageSrc = (src: string) => (src.startsWith("/") ? BASE + src : src);
/** Narrower than this, a picture is shown at its own size, never enlarged. */
const SMALL_IMAGE = 600;

/** "2 Sep 2026", or nothing if the source gave no date. */
const shortDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

/**
 * The plate header every section shares: eyebrow and an uppercase serif
 * headline top left, the lede top right with its one orange phrase.
 */
export function SectionHead({
  id,
  eyebrow,
  title,
  lede,
  as: Tag = "h2",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="arq-head">
      <div className="arq-head__title" data-reveal="rise">
        <span className="arq-label arq-label--accent">{eyebrow}</span>
        <Tag className="arq-h2" id={id}>
          {title}
        </Tag>
      </div>
      {lede ? (
        <div className="arq-head__lede" data-reveal="rise" data-reveal-delay="80">
          {lede}
        </div>
      ) : null}
    </div>
  );
}

export function Opportunities({ as = "h2" }: { as?: "h1" | "h2" }) {
  const tiles = [...OPEN_ROLES.map(roleTile), UNSOLICITED_TILE];
  const Tag = as;
  return (
    <section id="opportunities" className="arq-section arq-ops" aria-labelledby="opportunities-title">
      <div className="arq-ops__head" data-reveal="rise">
        <span className="arq-label arq-label--accent">Opportunities</span>
        <Tag className="arq-h1" id="opportunities-title">
          Open <span className="arq-italic">roles.</span>
        </Tag>
      </div>
      <p className="arq-lede arq-ops__lede" data-reveal="rise" data-reveal-delay="120">
        {OPEN_ROLES.length
          ? "Build Europe's eyes in orbit with us, on site in Munich. "
          : "All positions are currently filled. New roles will appear here as they open. "}
        Applications are open to <em className="arq-accent">citizens of NATO member states</em>.
      </p>
      <ul className="arq-tiles" data-count={tiles.length}>
        {tiles.map((tile, i) => (
          <RoleTile key={tile.title} role={tile} index={i} />
        ))}
      </ul>
      <div className="arq-ops__work" data-reveal="rise" data-reveal-delay="80">
        <h3 className="arq-h3">Work with us</h3>
        <p className="arq-small">
          Optics, structures, avionics, thermal, software. If none of the open roles fits, write to us anyway.
        </p>
        <Link className="arq-btn arq-btn--secondary" href="/roles">
          See all roles
        </Link>
      </div>
    </section>
  );
}

/** One news card. The newest item with a picture is the lead: its picture fills the card. */
function NewsCard({ n, lead = false, index }: { n: NewsItem; lead?: boolean; index: number }) {
  const small = n.image.startsWith("/") && imageWidth(n.image) > 0 && imageWidth(n.image) < SMALL_IMAGE;
  const meta = [shortDate(n.date), n.source].filter(Boolean).join(" · ");
  return (
    <li
      className={`arq-news__card${lead ? " arq-news__card--lead" : ""}`}
      data-reveal={index < 3 ? "sequence" : undefined}
      data-reveal-index={index < 3 ? index : undefined}
    >
      <a href={n.url} target="_blank" rel="noopener noreferrer" className="arq-news__link">
        <span className="arq-news__frame" data-small={small && !lead ? "" : undefined}>
          {n.image ? (
            <DuotoneImage src={imageSrc(n.image)} />
          ) : (
            <span className="arq-label arq-news__source">{n.source || "Coverage"}</span>
          )}
        </span>
        {meta ? <span className="arq-label arq-news__meta">{meta}</span> : null}
        <span className="arq-news__title">{n.title}</span>
        <span className="arq-label arq-news__foot">
          {n.source ? `Read on ${n.source}` : "Read the original"}
          <ArrowUpRight size={14} aria-hidden="true" className="arq-arrow" />
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </li>
  );
}

export function News() {
  const leadAt = NEWS.findIndex((n) => n.image);
  const ordered = leadAt > 0 ? [NEWS[leadAt], ...NEWS.filter((_, i) => i !== leadAt)] : NEWS;
  return (
    <section id="news" className="arq-section arq-news" aria-labelledby="news-title">
      <div className="arq-news__head">
        <div className="arq-news__title" data-reveal="rise">
          <span className="arq-label arq-label--accent">News</span>
          <h2 className="arq-h2" id="news-title">
            From the <span className="arq-italic">watch floor.</span>
          </h2>
        </div>
        <p className="arq-lede" data-reveal="rise" data-reveal-delay="80">
          {NEWS.length ? (
            <>
              What is being written about Arqus, newest first. Each card <em className="arq-accent">opens the original</em>.
            </>
          ) : (
            "Coverage of Arqus will appear here as it is published."
          )}
        </p>
      </div>
      {NEWS.length > 0 && (
        <NewsRow controlsId="news-controls">
          {ordered.map((n, i) => (
            <NewsCard key={n.url} n={n} lead={i === 0 && leadAt >= 0} index={i} />
          ))}
        </NewsRow>
      )}
    </section>
  );
}
