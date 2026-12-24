// One component per slice type, and the renderer that walks a page's list.
// This is the core of the structure taken from anduril.com: no bespoke page
// layouts, only an ordered stack of reusable blocks, each carrying its own
// background tone so pages alternate black / sand / gray bands.

import Link from "next/link";
import type { Media, Slice, Tone } from "@/lib/mirror/types";
import { PAGES, r } from "@/lib/mirror/content";
import news from "@/lib/news/news.json";
import { JOBS, jobHref } from "@/lib/jobs";
import { BACKERS } from "@/components/backers";
import { Accordion, FilmButton, TabbedAccordion, Variations } from "./interactive";
import ShieldBackdrop from "./shield-backdrop";
import HeroVisuals from "./hero-visuals";
import { Sketch } from "./ew-sketches";
import { PhasedArray } from "./phased-array";
import Essay from "./essay";
import { JobIndex } from "./job";

type NewsItem = { url: string; title: string; source: string; date: string; summary: string; image: string };
const NEWS = news.items as NewsItem[];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const pic = (src: string) => (src.startsWith("/") ? BASE + src : src);
const pad = (n: number) => String(n).padStart(2, "0");
const day = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "";

function Band({ tone, className = "", children, id }: { tone: Tone; className?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={`mr-band ${className}`} data-tone={tone}>
      {children}
    </section>
  );
}

function Fill({ media, className = "" }: { media: Media; className?: string }) {
  if (media.kind === "shield") return <ShieldBackdrop className={className} />;
  if (media.kind === "hero") return <HeroVisuals />;
  return media.kind === "video" ? (
    <video
      className={`mr-fill ${className}`}
      src={media.webm ? undefined : media.src}
      poster={media.poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    >
      {/* H.264 first: it plays everywhere, and a browser that fails to decode a
          source does not move on to the next one */}
      {media.webm && <source src={media.src} type="video/mp4" />}
      {media.webm && <source src={media.webm} type="video/webm" />}
    </video>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`mr-fill ${className}`} src={media.src} alt={media.alt ?? ""} loading="lazy" decoding="async" />
  );
}

/** "Inspector spacecraft / [SDA]" */
function Decal({ label, code }: { label: string; code: string }) {
  return (
    <span className="mr-decal">
      {label} <i>/</i> [{code}]
    </span>
  );
}

function Btn({ href, children, ghost }: { href: string; children: React.ReactNode; ghost?: boolean }) {
  const ext = /^(https?:|mailto:)/.test(href);
  const cls = `mr-btn${ghost ? " mr-btn--ghost" : ""}`;
  return ext ? (
    <a className={cls} href={href}>
      {children} <span className="mr-arr" aria-hidden="true">→</span>
    </a>
  ) : (
    <Link className={cls} href={href}>
      {children} <span className="mr-arr" aria-hidden="true">→</span>
    </Link>
  );
}

function NewsCard({ n, big }: { n: NewsItem; big?: boolean }) {
  return (
    <a className={`mr-news${big ? " mr-news--big" : ""}`} href={n.url} target="_blank" rel="noopener noreferrer">
      <span className={`mr-news__img${n.image ? "" : " mr-news__img--none"}`}>
        {n.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pic(n.image)} alt="" loading="lazy" />
        ) : (
          <span aria-hidden="true">Arqus</span>
        )}
      </span>
      <span className="mr-news__meta">
        {day(n.date)} <i>/</i> {n.source}
      </span>
      <span className="mr-news__title">{n.title}</span>
    </a>
  );
}

function SliceView({ s }: { s: Slice }) {
  switch (s.type) {
    case "backers":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <div className="mr-split mr-head">
              <span className="mr-eyebrow">{s.eyebrow}</span>
              <div>
                <h2 className="mr-h2">{s.title}</h2>
                {s.text && <p className="mr-muted mr-backers__text">{s.text}</p>}
              </div>
            </div>
            <ul className="mr-backers">
              {BACKERS.map((b) => {
                const logo = (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`${BASE}/assets/backers/${b.src}`} alt={b.name} style={{ height: Math.round(b.h * 1.15) }} data-fx={b.fx} loading="lazy" />
                );
                return (
                  <li key={b.src}>
                    {b.href ? (
                      <a href={b.href} target="_blank" rel="noopener noreferrer" title={b.name}>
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
        </Band>
      );
    case "merch":
      return <MerchView s={s} />;
    case "sketches":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <div className="mr-split mr-head">
              <span className="mr-eyebrow">{s.eyebrow}</span>
              <h2 className="mr-h2">{s.title}</h2>
            </div>
            <ul className="mr-sketches">
              {s.items.map((it, i) => (
                <li key={it.title}>
                  <Sketch id={it.sketch} title={it.title} />
                  <span className="mr-num">{pad(i + 1)} / {it.sub}</span>
                  <h3 className="mr-h3">{it.title}</h3>
                  <p className="mr-muted">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      );
    case "essay":
      return <Essay hero={s.hero} blocks={s.blocks} />;
    case "phasedArray":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <div className="mr-pa">
              <PhasedArray />
              <div className="mr-pa__side">
                <span className="mr-eyebrow">{s.eyebrow}</span>
                <h2 className="mr-h2">{s.title}</h2>
                <ul className="mr-pa__facts">
                  {s.facts.map((x) => (
                    <li key={x.title}>
                      <span className="mr-h3">{x.title}</span>
                      <span className="mr-muted">{x.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Band>
      );
    case "screens":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <div className="mr-screens__head">
              <span className="mr-eyebrow">{s.eyebrow}</span>
              <h2 className="mr-h2">{s.title}</h2>
            </div>
            <ul className="mr-screens">
              {s.items.map((it, i) => (
                <li key={it.src}>
                  <a href={it.src} target="_blank" rel="noopener noreferrer" className="mr-screens__img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.src} alt={it.alt} loading={i === 0 ? "eager" : "lazy"} />
                  </a>
                  <div className="mr-screens__cap">
                    <span className="mr-num">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{it.title}</h3>
                    <p className="mr-muted">{it.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      );
    case "gallery":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            {s.note && <p className="mr-muted mr-gallery__note">{s.note}</p>}
            {s.groups.map((g) => (
              <div key={g.title} className="mr-gallery__group">
                <span className="mr-eyebrow">{g.title}</span>
                <ul className="mr-gallery" data-ratio={g.ratio}>
                  {g.items.map((it) => (
                    <li key={it.src}>
                      {it.src.endsWith(".mp4") ? (
                        <video src={it.src} controls playsInline preload="metadata" style={{ aspectRatio: g.ratio, width: "100%", background: "#131514" }} />
                      ) : (
                        <a href={it.src} target="_blank" rel="noopener noreferrer">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={it.src} alt={it.caption} loading="lazy" style={{ aspectRatio: g.ratio }} />
                        </a>
                      )}
                      <span className="mr-num">{it.time}</span>
                      <p>{it.caption}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Band>
      );
    case "homeHero":
      return (
        <section className="mr-hero" data-tone="black">
          <Fill media={s.media} />
          <div className="mr-hero__scrim" />
          <div className="mr-hero__copy mr-wrap">
            <h1 className="mr-display">{s.title}</h1>
            {s.lede && <p className="mr-lede">{s.lede}</p>}
            {s.film && <FilmButton {...s.film} />}
          </div>
          <span className="mr-hero__cue">Scroll</span>
        </section>
      );

    case "featuredAnnouncement":
      return (
        <section className="mr-announce" data-tone="black">
          <Fill media={s.media} />
          <div className="mr-hero__scrim" />
          <div className="mr-wrap mr-announce__copy">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h2 className="mr-display">{s.title}</h2>
            <p className="mr-lede">{s.tagline}</p>
            <Btn href={s.cta.href}>{s.cta.text}</Btn>
          </div>
        </section>
      );

    case "featuredProducts":
      return (
        <Band tone="black">
          <div className="mr-wrap mr-bento">
            {s.cards.map((c, i) => (
              <Link key={c.title} href={c.href} className="mr-card" data-layout={c.layout}>
                <Fill media={c.media} />
                <span className="mr-card__shade" />
                <span className="mr-card__num">{pad(i + 1)}</span>
                <span className="mr-card__body">
                  <span className="mr-card__title">{c.title}</span>
                  <span className="mr-card__tag">{c.tagline}</span>
                </span>
                <span className="mr-card__arrow mr-arr" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
        </Band>
      );

    case "arsenalList":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-split">
            <h2 className="mr-h2">{s.title}</h2>
            <ul className="mr-index">
              {s.items.map((it, i) => (
                <li key={it.title}>
                  <Link href={it.href}>
                    <span className="mr-num">{pad(i + 1)}</span>
                    <span className="mr-index__title">{it.title}</span>
                    <span className="mr-index__sub">{it.subtitle}</span>
                    <span className="mr-arr" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      );

    case "newsFeatured": {
      const [lead, ...rest] = NEWS.slice(0, s.count);
      return (
        <Band tone="black">
          <div className="mr-wrap">
            <div className="mr-head">
              <h2 className="mr-h2">{s.title}</h2>
              <Btn href={s.cta.href} ghost>
                {s.cta.text}
              </Btn>
            </div>
            {lead && (
              <div className="mr-newsgrid">
                <NewsCard n={lead} big />
                <div className="mr-newsgrid__side">
                  {rest.map((n) => (
                    <NewsCard key={n.url} n={n} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Band>
      );
    }

    case "mediaLinks":
      return (
        <section className="mr-medialinks">
          {s.cards.map((c) => (
            <div key={c.label} className="mr-medialink" data-tone={c.tone}>
              <span className="mr-eyebrow">{c.label}</span>
              <h3 className="mr-h2">
                {c.title.split("\n").map((l, i) => (
                  <span key={i} className="mr-line">
                    {l}
                  </span>
                ))}
              </h3>
              <Btn href={c.cta.href} ghost>
                {c.cta.text}
              </Btn>
            </div>
          ))}
        </section>
      );

    case "spacer":
      return <div className={`mr-spacer mr-spacer--${s.size}`} data-tone={s.tone} aria-hidden="true" />;

    case "statement":
      return (
        <Band tone={s.tone}>
          <p className="mr-wrap mr-statement">
            {s.lines.map((l, i) => (
              <span key={i} className="mr-line">
                {l}
              </span>
            ))}
          </p>
        </Band>
      );

    case "headline":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-split">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <div>
              <p className={`mr-h2 mr-h2--text${s.text.length > 220 ? " mr-h2--long" : ""}`}>{s.text}</p>
              {s.cta && <Btn href={s.cta.href}>{s.cta.text}</Btn>}
            </div>
          </div>
        </Band>
      );

    case "qualities":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <ol className="mr-qualities" style={{ "--cols": Math.min(s.items.length, 4) } as React.CSSProperties}>
              {s.items.map((q, i) => (
                <li key={q.title} data-tone={s.card}>
                  <span className="mr-num">{pad(i + 1)}</span>
                  <h3 className="mr-h3">{q.title}</h3>
                  <p>{q.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Band>
      );

    case "accordion":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-split">
            <h2 className="mr-h2">{s.title}</h2>
            <Accordion items={s.items} />
          </div>
        </Band>
      );

    case "tabbedAccordion":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-split">
            <h2 className="mr-h2">{s.title}</h2>
            <TabbedAccordion tabs={s.tabs} />
          </div>
        </Band>
      );

    case "twoColumn":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-split">
            <span className="mr-eyebrow">{s.left}</span>
            <div className="mr-prose">
              {s.right.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </Band>
      );

    case "productHeader":
      return (
        <section className="mr-hero mr-hero--product" data-tone="black">
          <Fill media={s.media} />
          <div className="mr-hero__scrim" />
          <div className="mr-wrap mr-hero__copy">
            <Decal {...s.decal} />
            <h1 className="mr-display mr-display--xl">{s.title}</h1>
            {s.summary && <p className="mr-lede">{s.summary}</p>}
          </div>
        </section>
      );

    case "variations":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <Variations variants={s.variants} />
          </div>
        </Band>
      );

    case "related": {
      const pages = s.hrefs.map((h) => PAGES.find((p) => p.path === h)).filter((p) => !!p);
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <ul className="mr-index">
              {pages.map((p, i) => (
                <li key={p.path}>
                  <Link href={r(p.path)}>
                    <span className="mr-num">{pad(i + 1)}</span>
                    <span className="mr-index__title">{p.title}</span>
                    <span className="mr-index__sub">{p.description}</span>
                    <span className="mr-arr" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      );
    }

    case "capabilityHeader":
      return (
        <section className={`mr-caphead${s.media ? " mr-caphead--media" : ""}`} data-tone={s.media ? "black" : "black"}>
          {s.media && <Fill media={s.media} />}
          {s.media && <div className="mr-hero__scrim" />}
          <div className="mr-wrap mr-caphead__grid">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h1 className="mr-display">{s.title}</h1>
            <p className="mr-lede">{s.summary}</p>
          </div>
        </section>
      );

    case "capabilityRow":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap mr-row" data-align={s.align}>
            <Link href={s.href} className="mr-row__media">
              <Fill media={s.media} />
            </Link>
            <div className="mr-row__copy">
              <Decal {...s.decal} />
              <h2 className="mr-h2">{s.title}</h2>
              <p className="mr-muted">{s.text}</p>
              <Btn href={s.href} ghost>
                Discover
              </Btn>
            </div>
          </div>
        </Band>
      );

    case "pageHero":
      return (
        <Band tone={s.tone} className="mr-pagehero">
          <div className="mr-wrap">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h1 className="mr-display">{s.title}</h1>
          </div>
        </Band>
      );

    case "careerHero":
      return (
        <section className="mr-hero" data-tone="black">
          <Fill media={s.media} />
          <div className="mr-hero__scrim" />
          <div className="mr-wrap mr-hero__copy">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h1 className="mr-display">{s.title}</h1>
            <Btn href={s.cta.href}>{s.cta.text}</Btn>
          </div>
        </section>
      );

    case "roles":
      return (
        <Band tone={s.tone} id="roles">
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <JobIndex jobs={JOBS} href={(j) => jobHref(j, r("careers"))} />
          </div>
        </Band>
      );

    case "locations":
      return (
        <Band tone={s.tone}>
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <ul className="mr-places">
              {s.places.map((p, i) => (
                <li key={p.city}>
                  <span className="mr-num">{pad(i + 1)}</span>
                  <span className="mr-h3">{p.city}</span>
                  <span className="mr-muted">
                    {p.country} <i>/</i> {p.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      );

    case "newsroomHeader": {
      const lead = NEWS[0];
      return (
        <Band tone="sand" className="mr-pagehero">
          <div className="mr-wrap">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h1 className="mr-display">{s.title}</h1>
            {lead && (
              <div className="mr-newsgrid mr-newsgrid--solo">
                <NewsCard n={lead} big />
              </div>
            )}
          </div>
        </Band>
      );
    }

    case "newsList":
      return (
        <Band tone="sand">
          <div className="mr-wrap">
            <h2 className="mr-h2 mr-head">{s.title}</h2>
            <div className="mr-newslist">
              {NEWS.slice(1).map((n) => (
                <NewsCard key={n.url} n={n} />
              ))}
            </div>
          </div>
        </Band>
      );

    case "contactForm":
      return (
        <Band tone={s.tone} id={s.id}>
          <div className="mr-wrap mr-contact">
            <span className="mr-eyebrow">{s.eyebrow}</span>
            <h2 className="mr-h2">{s.title}</h2>
            <div>
              <p>{s.text}</p>
              <Btn href={s.cta.href}>{s.cta.text}</Btn>
            </div>
          </div>
        </Band>
      );
  }
}

function MerchView({ s }: { s: Extract<Slice, { type: "merch" }> }) {
  return (
    <Band tone={s.tone}>
      <div className="mr-wrap">
        <div className="mr-head">
          <p className="mr-muted mr-merch__note">{s.note}</p>
          <Btn href={s.cta.href} ghost>
            {s.cta.text}
          </Btn>
        </div>
        <ul className="mr-merch">
          {s.items.map((m, i) => (
            <li key={m.title}>
              <span className="mr-merch__img" data-tone={m.tone}>
                {m.media ? <Fill media={m.media} /> : <span className="mr-merch__mark">Arqus</span>}
                <span className="mr-num mr-merch__num">{pad(i + 1)}</span>
              </span>
              <span className="mr-merch__meta">
                <span className="mr-h3">{m.title}</span>
                <span className="mr-muted">
                  {m.kind} <i>/</i> Soon
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}

export default function Slices({ slices }: { slices: Slice[] }) {
  return (
    <>
      {slices.map((s, i) => (
        <SliceView key={i} s={s} />
      ))}
    </>
  );
}
