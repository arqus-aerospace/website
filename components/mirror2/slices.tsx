// /mirror2: every slice type of the prototype's content, laid out anew.
// The content (lib/mirror/content.ts) is shared with /mirror; nothing of
// /mirror's layout is. See parts.tsx for the two registers.

import type { Slice } from "@/lib/mirror/types";
import { PAGES } from "@/lib/mirror/content";
import news from "@/lib/news/news.json";
import { JOBS, JOB_BOARD, jobHref, jobMeta } from "@/lib/jobs";
import { BACKERS } from "@/components/backers";
import { PhasedArray } from "@/components/mirror/phased-array";
import { Sketch } from "@/components/mirror/ew-sketches";
import Essay from "@/components/mirror/essay";
import { A, Bars, Btn, Burst, Head, Lines, Marquee, Moons, Pic, Rings, Sec, Stamp, Ticks, Wire, pad, reg } from "./parts";
import { Drawers, Film, SpecSheet, TabbedDrawers } from "./interactive";

type NewsItem = { url: string; title: string; source: string; date: string; summary: string; image: string };
const NEWS = news.items as NewsItem[];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const pic = (src: string) => (src.startsWith("/") ? BASE + src : src);
const day = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase() : "";

function Clipping({ n, big }: { n: NewsItem; big?: boolean }) {
  return (
    <a className={`m2-clip${big ? " m2-clip--big" : ""} m2-rv`} href={n.url} target="_blank" rel="noopener noreferrer">
      {n.image && (
        <span className="m2-clip__img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pic(n.image)} alt="" loading="lazy" />
        </span>
      )}
      <span className="m2-clip__meta">
        <em>{day(n.date)}</em> <span>{n.source}</span> <i aria-hidden="true">↗</i>
      </span>
      <span className="m2-clip__title">{n.title}</span>
      {big && n.summary && <span className="m2-clip__sum">{n.summary}</span>}
    </a>
  );
}

function View({ s, n, root }: { s: Slice; n: number; root: string }) {
  switch (s.type) {
    // ── home ──────────────────────────────────────────────────────────────
    case "homeHero":
      return (
        <Sec r="day" className="m2-poster">
          <div className="m2-wrap">
            <h1 className="m2-poster__title">{s.title}</h1>
            <div className="m2-poster__grid">
              <div className="m2-box m2-poster__est">
                <span className="m2-kick">Est. Munich</span>
                <b>48.137°N</b>
                <b>11.575°E</b>
              </div>
              <div className="m2-box m2-poster__lede">
                {s.lede && <p>{s.lede}</p>}
                {s.film && <Film {...s.film} />}
              </div>
              <div className="m2-box m2-poster__mini">
                <Burst />
                <span className="m2-kick">Orbital defence</span>
                <b>See · Decide · Act</b>
              </div>
              <div className="m2-box m2-poster__moons">
                <Moons />
              </div>
              <div className="m2-box m2-poster__win">
                <Pic media={s.media} />
                <span className="m2-poster__fig">Fig. 01 · the limb, from orbit</span>
              </div>
            </div>
          </div>
        </Sec>
      );

    case "featuredAnnouncement":
      return (
        <Sec r="night" className="m2-launch">
          <div className="m2-wrap">
            <Head n={n} kicker={s.eyebrow} />
            <div className="m2-launch__grid">
              <div className="m2-panel m2-launch__model m2-rv">
                <span className="m2-panel__tag">Model · {s.title}</span>
                <Wire capsule />
                <Bars label="Assembly" lit={10} />
              </div>
              <div className="m2-panel m2-launch__film m2-rv">
                <Pic media={s.media} />
                <span className="m2-rec">● REC</span>
                <span className="m2-cross" aria-hidden="true" />
              </div>
              <div className="m2-launch__copy m2-rv">
                <h2 className="m2-mega">{s.title}</h2>
                <p className="m2-launch__tag">{s.tagline}</p>
                <Btn href={s.cta.href}>{s.cta.text}</Btn>
              </div>
            </div>
          </div>
        </Sec>
      );

    case "featuredProducts":
      return (
        <Sec r="night" className="m2-carts">
          <div className="m2-wrap">
            <Head n={n} title="The arsenal" kicker="Systems" />
            <div className="m2-carts__row m2-rv">
              {s.cards.map((c, i) => (
                <A key={c.title} href={c.href} className="m2-cart">
                  <Pic media={c.media} />
                  <span className="m2-cart__shade" />
                  <span className="m2-cart__num">{pad(i + 1)}</span>
                  <span className="m2-cart__spine">{c.title}</span>
                  <span className="m2-cart__body">
                    <b>{c.title}</b>
                    <span>{c.tagline}</span>
                    <i aria-hidden="true">Open &gt;&gt;&gt;</i>
                  </span>
                </A>
              ))}
            </div>
          </div>
        </Sec>
      );

    case "arsenalList":
      return (
        <Sec r={reg(s.tone)} className="m2-term">
          <div className="m2-wrap">
            <div className="m2-term__screen m2-rv">
              <p className="m2-term__prompt">
                <span>arqus:~$</span> ls /{s.title.toLowerCase()}
                <i className="m2-caret" aria-hidden="true" />
              </p>
              <ul>
                {s.items.map((it, i) => (
                  <li key={it.title}>
                    <A href={it.href}>
                      <em>{pad(i + 1)}</em>
                      <b>{it.title}</b>
                      <i className="m2-leader" aria-hidden="true" />
                      <span>{it.subtitle}</span>
                      <strong aria-hidden="true">↵</strong>
                    </A>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Sec>
      );

    case "backers":
      return (
        <Sec r={reg(s.tone)} className="m2-backers">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker={s.eyebrow} />
            {s.text && <p className="m2-note m2-rv">{s.text}</p>}
            <ul className="m2-backers__grid m2-rv">
              {BACKERS.map((b, i) => {
                const logo = (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`${BASE}/assets/backers/${b.src}`} alt={b.name} style={{ height: Math.round(b.h * 0.95) }} data-fx={b.fx} loading="lazy" />
                );
                return (
                  <li key={b.src}>
                    <em>B-{pad(i + 1)}</em>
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
        </Sec>
      );

    case "newsFeatured": {
      const [lead, ...rest] = NEWS.slice(0, s.count);
      return (
        <Sec r="night" className="m2-dispatch">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Dispatch">
              <Btn href={s.cta.href} ghost>
                {s.cta.text}
              </Btn>
            </Head>
            {lead && (
              <div className="m2-dispatch__grid">
                <Clipping n={lead} big />
                <div className="m2-dispatch__side">
                  {rest.map((x) => (
                    <Clipping key={x.url} n={x} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </Sec>
      );
    }

    case "mediaLinks":
      return (
        <Sec r="night" className="m2-tickets">
          <div className="m2-wrap m2-tickets__row">
            {s.cards.map((c) => (
              <A key={c.label} href={c.cta.href} className="m2-ticket m2-rv">
                <span className="m2-ticket__main" data-r={reg(c.tone)}>
                  <span className="m2-kick">{c.label}</span>
                  <b>
                    {c.title.split("\n").map((l, i) => (
                      <span key={i}>{l}</span>
                    ))}
                  </b>
                  <span className="m2-ticket__cta">
                    {c.cta.text} <i aria-hidden="true">&gt;&gt;&gt;</i>
                  </span>
                </span>
                <span className="m2-ticket__stub" data-r={reg(c.tone)} aria-hidden="true">
                  <span className="m2-ticket__code" />
                  <em>ARQ · {c.label.replace(/\s/g, "")}</em>
                </span>
              </A>
            ))}
          </div>
        </Sec>
      );

    // ── shared blocks ─────────────────────────────────────────────────────
    case "spacer":
      return null;

    case "statement":
      return (
        <Sec r={reg(s.tone)} className="m2-statement">
          <Marquee items={s.lines} />
          <div className="m2-wrap">
            <p className="m2-statement__text m2-rv">
              <Lines lines={s.lines} />
            </p>
          </div>
        </Sec>
      );

    case "headline":
      return (
        <Sec r={reg(s.tone)} className="m2-transmit">
          <div className="m2-wrap">
            <div className="m2-transmit__card m2-rv" data-long={s.text.length > 220 ? "" : undefined}>
              <span className="m2-transmit__tab">{s.eyebrow}</span>
              <p>{s.text}</p>
              {s.cta && <Btn href={s.cta.href}>{s.cta.text}</Btn>}
            </div>
          </div>
        </Sec>
      );

    case "qualities":
      return (
        <Sec r={reg(s.tone)} className="m2-mods">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Modules" />
            <ol className="m2-mods__grid m2-rv" style={{ "--cols": Math.min(s.items.length, 4) } as React.CSSProperties}>
              {s.items.map((q, i) => (
                <li key={q.title}>
                  <span className="m2-mods__top">
                    <em>MOD-{pad(i + 1)}</em>
                    <span className="m2-led" aria-hidden="true" />
                  </span>
                  <span className="m2-mods__dial" aria-hidden="true">
                    <svg viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" pathLength="100" />
                      <circle cx="50" cy="50" r="42" pathLength="100" style={{ strokeDashoffset: 100 - ((i + 1) / s.items.length) * 100 }} />
                    </svg>
                    <b>{pad(i + 1)}</b>
                  </span>
                  <h3>{q.title}</h3>
                  <p>{q.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Sec>
      );

    case "accordion":
      return (
        <Sec r={reg(s.tone)}>
          <div className="m2-wrap m2-split">
            <Head n={n} title={s.title} kicker="File" />
            <Drawers items={s.items} />
          </div>
        </Sec>
      );

    case "tabbedAccordion":
      return (
        <Sec r={reg(s.tone)}>
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="File" />
            <TabbedDrawers tabs={s.tabs} />
          </div>
        </Sec>
      );

    case "twoColumn":
      return (
        <Sec r={reg(s.tone)} className="m2-manual">
          <div className="m2-wrap m2-manual__grid m2-rv">
            <span className="m2-manual__side">{s.left}</span>
            <div className="m2-manual__text">
              {s.right.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </Sec>
      );

    // ── product ───────────────────────────────────────────────────────────
    case "productHeader":
      return (
        <Sec r="night" className="m2-product">
          <div className="m2-wrap">
            <div className="m2-product__top">
              <Stamp label={s.decal.label} code={s.decal.code} />
              <h1 className="m2-giant">
                <Lines lines={[s.title]} />
              </h1>
            </div>
            <div className="m2-product__win">
              <Pic media={s.media} />
              <span className="m2-rec">● Live · {s.decal.code}</span>
              <span className="m2-cross" aria-hidden="true" />
              <span className="m2-product__tc" aria-hidden="true">
                T+00:00:00 · AZ 214.6 · EL 31.2
              </span>
              {s.summary && <p className="m2-product__sum">{s.summary}</p>}
            </div>
          </div>
        </Sec>
      );

    case "variations":
      return (
        <Sec r={reg(s.tone)} className="m2-specsec">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Data sheet" />
            <SpecSheet variants={s.variants} />
          </div>
        </Sec>
      );

    case "related": {
      const pages = s.hrefs.map((h) => PAGES.find((p) => p.path === h)).filter((p) => !!p);
      return (
        <Sec r={reg(s.tone)} className="m2-next">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Next" />
            <div className="m2-next__row m2-rv">
              {pages.map((p, i) => (
                <A key={p.path} href={`${root}/${p.path}`} className="m2-pill">
                  <em>{pad(i + 1)}</em>
                  <b>{p.title}</b>
                  <span>{p.description}</span>
                  <i aria-hidden="true">→</i>
                </A>
              ))}
            </div>
          </div>
        </Sec>
      );
    }

    // ── capability ────────────────────────────────────────────────────────
    case "capabilityHeader":
      return (
        <Sec r="night" className="m2-cap">
          <i className="m2-floor" aria-hidden="true" />
          <div className="m2-wrap m2-cap__grid">
            <div className="m2-cap__copy">
              <span className="m2-kick m2-kick--acc">{s.eyebrow}</span>
              <h1 className="m2-giant">
                <Lines lines={[s.title]} />
              </h1>
              <p className="m2-cap__sum">{s.summary}</p>
            </div>
            {s.media && (
              <div className="m2-port">
                <span className="m2-port__glass">
                  <Pic media={s.media} />
                </span>
                <Ticks />
                <Burst className="m2-port__glint" />
              </div>
            )}
          </div>
        </Sec>
      );

    case "capabilityRow":
      return (
        <Sec r={reg(s.tone)} className="m2-dossier">
          <div className="m2-wrap m2-dossier__grid m2-rv" data-align={s.align}>
            <A href={s.href} className="m2-dossier__win" aria-label={s.title}>
              <Pic media={s.media} />
            </A>
            <div className="m2-dossier__copy">
              <span className="m2-dossier__code">[{s.decal.code}]</span>
              <span className="m2-kick m2-kick--acc">{s.decal.label}</span>
              <h2 className="m2-h2 m2-h2--big">{s.title}</h2>
              <p>{s.text}</p>
              <Btn href={s.href} ghost>
                Open file
              </Btn>
            </div>
          </div>
        </Sec>
      );

    // ── company ───────────────────────────────────────────────────────────
    case "pageHero":
      return (
        <Sec r="day" className="m2-poster m2-poster--page">
          <div className="m2-wrap">
            <h1 className="m2-poster__title">{s.title}</h1>
            <div className="m2-poster__row">
              <div className="m2-box">
                <span className="m2-kick">Section</span>
                <b>{s.eyebrow}</b>
              </div>
              <div className="m2-box">
                <span className="m2-kick">Station</span>
                <b>Munich · 48.137°N</b>
              </div>
              <div className="m2-box m2-poster__planet" aria-hidden="true">
                <i />
                <Burst />
              </div>
            </div>
          </div>
        </Sec>
      );

    case "careerHero":
      return (
        <Sec r="night" className="m2-career">
          <i className="m2-floor" aria-hidden="true" />
          <div className="m2-wrap m2-career__grid">
            <div>
              <span className="m2-kick m2-kick--acc">{s.eyebrow}</span>
              <h1 className="m2-giant">
                <Lines lines={s.title.split(/\s(?=\S+\s\S+$)/)} />
              </h1>
              <Btn href={s.cta.href}>{s.cta.text}</Btn>
            </div>
            <div className="m2-arch">
              <Pic media={s.media} />
            </div>
          </div>
        </Sec>
      );

    case "roles":
      return (
        <Sec r={reg(s.tone)} id="roles" className="m2-roles">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Positions" />
            <div className="m2-term__screen m2-rv">
              <p className="m2-term__prompt">
                <span>arqus:~$</span> roles --open
                <i className="m2-caret" aria-hidden="true" />
              </p>
              {JOBS.length ? (
                <ul>
                  {JOBS.map((j, i) => (
                    <li key={j.id}>
                      <A href={jobHref(j, `${root}/careers`)}>
                        <em>{pad(i + 1)}</em>
                        <b>{j.title}</b>
                        <i className="m2-leader" aria-hidden="true" />
                        <span>{jobMeta(j)}</span>
                        <strong aria-hidden="true">↵</strong>
                      </A>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m2-term__out">
                  All positions are currently filled. New roles will appear here as they open.{" "}
                  <a href={JOB_BOARD} target="_blank" rel="noopener noreferrer">
                    Job board ↗
                  </a>
                </p>
              )}
            </div>
          </div>
        </Sec>
      );

    case "locations":
      return (
        <Sec r={reg(s.tone)} className="m2-stations">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Stations" />
            <ul className="m2-stations__grid m2-rv">
              {s.places.map((p, i) => (
                <li key={p.city}>
                  <em>STN-{pad(i + 1)}</em>
                  <Rings />
                  <b>{p.city}</b>
                  <span>
                    {p.country} · {p.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Sec>
      );

    case "newsroomHeader": {
      const lead = NEWS[0];
      return (
        <Sec r="day" className="m2-poster m2-poster--page">
          <div className="m2-wrap">
            <h1 className="m2-poster__title">{s.title}</h1>
            <div className="m2-poster__row m2-poster__row--news">
              <div className="m2-box">
                <span className="m2-kick">Section</span>
                <b>{s.eyebrow}</b>
                <Moons n={3} />
              </div>
              {lead && <Clipping n={lead} big />}
            </div>
          </div>
        </Sec>
      );
    }

    case "newsList":
      return (
        <Sec r="day" className="m2-clips">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker="Archive" />
            <div className="m2-clips__grid">
              {NEWS.slice(1).map((x) => (
                <Clipping key={x.url} n={x} />
              ))}
            </div>
          </div>
        </Sec>
      );

    case "contactForm":
      return (
        <Sec r={reg(s.tone)} id={s.id} className="m2-contact">
          <div className="m2-wrap m2-contact__grid m2-rv">
            <Rings />
            <div>
              <span className="m2-kick m2-kick--acc">{s.eyebrow}</span>
              <h2 className="m2-h2 m2-h2--big">{s.title}</h2>
              <p>{s.text}</p>
              <Btn href={s.cta.href}>{s.cta.text}</Btn>
            </div>
          </div>
        </Sec>
      );

    case "merch":
      return (
        <Sec r={reg(s.tone)} className="m2-kit">
          <div className="m2-wrap">
            <Head n={n} title="Kit" kicker="Armory">
              <Btn href={s.cta.href} ghost>
                {s.cta.text}
              </Btn>
            </Head>
            <p className="m2-note m2-rv">{s.note}</p>
            <ul className="m2-kit__grid m2-rv">
              {s.items.map((m, i) => (
                <li key={m.title} data-r={reg(m.tone)}>
                  <Stamp label={m.kind} code={pad(i + 1)} size={112} />
                  <b>{m.title}</b>
                  <span>{m.kind} · Soon</span>
                </li>
              ))}
            </ul>
          </div>
        </Sec>
      );

    case "sketches":
      return (
        <Sec r={reg(s.tone)}>
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker={s.eyebrow} />
            <ul className="m2-mods__grid" style={{ "--cols": 3 } as React.CSSProperties}>
              {s.items.map((it) => (
                <li key={it.title}>
                  <Sketch id={it.sketch} title={it.title} />
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Sec>
      );

    case "phasedArray":
      return (
        <Sec r={reg(s.tone)} className="m2-pa">
          <div className="m2-wrap">
            <Head n={n} title={s.title} kicker={s.eyebrow} />
            <div className="m2-pa__grid">
              <div className="m2-panel m2-pa__stage mr-root" data-tone="black">
                <span className="m2-panel__tag">Scope · 4 × 4 array</span>
                <PhasedArray />
              </div>
              <ul className="m2-pa__facts m2-rv">
                {s.facts.map((x, i) => (
                  <li key={x.title}>
                    <em>{pad(i + 1)}</em>
                    <b>{x.title}</b>
                    <span>{x.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Sec>
      );

    case "gallery":
      return (
        <Sec r={reg(s.tone)} className="m2-gallery">
          <div className="m2-wrap">
            {s.note && <p className="m2-note">{s.note}</p>}
            {s.groups.map((g) => (
              <div key={g.title} className="m2-gallery__group">
                <span className="m2-kick m2-kick--acc">{g.title}</span>
                <ul data-ratio={g.ratio}>
                  {g.items.map((it) => (
                    <li key={it.src}>
                      {it.src.endsWith(".mp4") ? (
                        <video src={it.src} controls playsInline preload="metadata" style={{ aspectRatio: g.ratio }} />
                      ) : (
                        <a href={it.src} target="_blank" rel="noopener noreferrer">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={it.src} alt={it.caption} loading="lazy" style={{ aspectRatio: g.ratio }} />
                        </a>
                      )}
                      <em>{it.time}</em>
                      <p>{it.caption}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Sec>
      );

    case "essay":
      // the long read keeps its own reading layout, in this site's type and colours
      return (
        <div className="mr-root m2-essay">
          <Essay hero={s.hero} blocks={s.blocks} />
        </div>
      );
  }
}

export default function Slices2({ slices, root }: { slices: Slice[]; root: string }) {
  let n = 0;
  return (
    <>
      {slices.map((s, i) => (
        <View key={i} s={s} n={s.type === "spacer" ? n : ++n} root={root} />
      ))}
    </>
  );
}
