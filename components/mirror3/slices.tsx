// /mirror3: every slice type of the prototype's content, laid out in the
// reference's manner. The content (lib/mirror/content.ts) is shared with
// /mirror and /mirror2; none of their layout is.

import type { Slice } from "@/lib/mirror/types";
import { FOOTER, PAGES, a } from "@/lib/mirror/content";
import news from "@/lib/news/news.json";
import { JOBS, JOB_BOARD, jobHref, jobMeta } from "@/lib/jobs";
import { BACKERS } from "@/components/backers";
import { PhasedArray } from "@/components/mirror/phased-array";
import { Sketch } from "@/components/mirror/ew-sketches";
import Essay from "@/components/mirror/essay";
import { A, Block, Corners, Crosshair, Dial, Go, Kicker, Label, Note, Pic, Rise, Ruler, Scope, pad } from "./parts";
import { Drift, Faq, FilmSwitch, Pixels, Rider, Scrub, Specs, Spot, TabbedFaq, Tracker } from "./motion";

type NewsItem = { url: string; title: string; source: string; date: string; summary: string; image: string };
const NEWS = news.items as NewsItem[];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const pic = (src: string) => (src.startsWith("/") ? BASE + src : src);
const day = (iso: string) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).replace(/\//g, ".") : "");
type CSS = React.CSSProperties;

/** Stills for blocks that carry no picture of their own (the principles). */
const POOL = ["array-limb.jpg", "dish-night.jpg", "laser-beams.jpg", "aurora.jpg", "smallsat-deploy.jpg", "dishes-madrid.jpg"].map((f) => ({
  src: a(`/assets/mirror/${f}`),
  alt: "",
}));

/** A slice's place in the page, as a section code: "S—04". */
const code = (n: number) => `S—${pad(n)}`;

/** The first sentence of a text, and the rest. */
function split(text: string) {
  const m = text.match(/^([\s\S]+?[.!?])\s+([\s\S]+)$/);
  return m && m[1].length < 140 ? [m[1], m[2]] : [text, ""];
}

function Story({ n, big }: { n: NewsItem; big?: boolean }) {
  return (
    <a className={`m3-story${big ? " m3-story--big" : ""} m3-io`} href={n.url} target="_blank" rel="noopener noreferrer" data-scr-host>
      <span className="m3-story__img">
        {n.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pic(n.image)} alt="" loading="lazy" />
        ) : null}
        <i className="m3-pic__tint" aria-hidden="true" />
      </span>
      <span className="m3-story__meta">
        <em data-scr>{day(n.date)}</em>
        <span>{n.source}</span>
        <i className="m3-arrow" aria-hidden="true" />
      </span>
      <b className="m3-story__title">{n.title}</b>
      {big && n.summary && <span className="m3-story__sum">{n.summary}</span>}
    </a>
  );
}

/** The big centred title block used by FAQ, merch, news and the like. */
function Center({ label, title, sub, children }: { label?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="m3-center m3-io">
      {label && <Kicker>{label}</Kicker>}
      <h2 className="m3-mega">
        <Rise text={title} />
      </h2>
      {sub && <p className="m3-para m3-center__sub">{sub}</p>}
      {children}
    </header>
  );
}

function View({ s, n, root }: { s: Slice; n: number; root: string }) {
  switch (s.type) {
    // ── home ──────────────────────────────────────────────────────────────
    case "homeHero":
      return (
        <section className="m3-hero">
          <Pic media={s.media} grade="mono" className="m3-hero__media" />
          <i className="m3-hero__shade" aria-hidden="true" />
          <Tracker />
          <Pixels />
          <span className="m3-hero__scroll" aria-hidden="true">
            ++
            <br />
            Scroll
          </span>
          <div className="m3-hero__foot m3-io">
            <Kicker>Arqus Aerospace · Orbital defence</Kicker>
            <h1 className="m3-hero__title">
              <Rise text={s.title} />
            </h1>
          </div>
          <div className="m3-hero__side m3-io">
            {s.lede && <p className="m3-para">{s.lede}</p>}
            {s.film && <FilmSwitch {...s.film} label="Film" />}
          </div>
        </section>
      );

    case "featuredAnnouncement":
      return (
        <section className="m3-brigade">
          <Pic media={s.media} grade="mono" className="m3-brigade__media" />
          <i className="m3-brigade__shade" aria-hidden="true" />
          <div className="m3-brigade__top m3-io">
            <p className="m3-para">{s.tagline}</p>
            <div className="m3-brigade__title">
              <Kicker>{s.eyebrow}</Kicker>
              <h2 className="m3-big">
                <Rise text={s.title} />
              </h2>
              <Go href={s.cta.href}>{s.cta.text}</Go>
            </div>
          </div>
          <Ruler from={0} to={1.4} step={0.1} fmt={(v) => v.toFixed(3)} />
        </section>
      );

    case "featuredProducts":
      return (
        <Scrub className="m3-seq" steps={s.cards.length} style={{ "--count": s.cards.length } as CSS}>
          <div className="m3-seq__stage">
            <Label className="m3-seq__label">Systems</Label>
            <div className="m3-seq__frames">
              {s.cards.map((c, i) => (
                <A key={c.title} href={c.href} className="m3-seq__frame" aria-label={c.title}>
                  <span data-k={i} data-on={i === 0 ? "" : undefined}>
                    <Pic media={c.media} grade="raw" />
                  </span>
                </A>
              ))}
            </div>
            <div className="m3-seq__line">
              {s.cards.map((c, i) => (
                <div key={c.title} className="m3-seq__row" data-k={i} data-on={i === 0 ? "" : undefined}>
                  <A href={c.href} className="m3-seq__name">
                    {c.title}
                  </A>
                  <span className="m3-seq__kind">{i === 0 ? "Sensing constellation" : i === 1 ? "Directed energy" : i === 2 ? "Spectrum effector" : "Command & control"}</span>
                  <span className="m3-seq__spec">{c.tagline}.</span>
                  <span className="m3-seq__count">
                    <b>{pad(i + 1)}</b> / {pad(s.cards.length)}
                  </span>
                </div>
              ))}
              <i className="m3-seq__plus" aria-hidden="true" />
            </div>
          </div>
        </Scrub>
      );

    case "arsenalList":
      return (
        <section className="m3-sec m3-list">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.title}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <ul className="m3-rows m3-io">
              {s.items.map((it, i) => (
                <li key={it.title} style={{ "--i": i } as CSS}>
                  <A href={it.href} className="m3-row" data-scr-host>
                    <em>[{pad(i + 1)}]</em>
                    <b>{it.title}</b>
                    <span data-scr>{it.subtitle}</span>
                    <i className="m3-arrow" aria-hidden="true" />
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "backers":
      return (
        <section className="m3-sec m3-backers">
          <Center label={s.eyebrow} title={s.title} sub={s.text} />
          <Drift speed={0.5}>
            {BACKERS.map((b) => {
              const logo = (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${BASE}/assets/backers/${b.src}`} alt={b.name} style={{ height: Math.round(b.h * 0.8) }} data-fx={b.fx} loading="lazy" />
              );
              return (
                <span key={b.src} className="m3-backers__logo">
                  {b.href ? (
                    <a href={b.href} target="_blank" rel="noopener noreferrer" title={b.name} tabIndex={-1}>
                      {logo}
                    </a>
                  ) : (
                    logo
                  )}
                </span>
              );
            })}
          </Drift>
          <ul className="m3-sr">
            {BACKERS.map((b) => (
              <li key={b.src}>{b.href ? <a href={b.href}>{b.name}</a> : b.name}</li>
            ))}
          </ul>
        </section>
      );

    case "newsFeatured": {
      const items = NEWS.slice(0, s.count);
      return (
        <section className="m3-sec m3-news">
          <div className="m3-wrap">
            <div className="m3-news__head m3-io">
              <div>
                <Kicker>Dispatches</Kicker>
                <h2 className="m3-big">
                  <Rise text={s.title} />
                </h2>
              </div>
              <Go href={s.cta.href}>{s.cta.text}</Go>
            </div>
            <div className="m3-news__grid">
              {items.map((x, i) => (
                <Story key={x.url} n={x} big={i === 0} />
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "mediaLinks":
      return (
        <section className="m3-pair">
          {s.cards.map((c, i) => (
            <A key={c.label} href={c.cta.href} className="m3-pair__card m3-io" data-scr-host>
              <span className="m3-pair__top">
                <em>[{pad(i + 1)}]</em>
                <span data-scr>{c.label}</span>
              </span>
              <b>
                {c.title.split("\n").map((l, k) => (
                  <span key={k}>{l}</span>
                ))}
              </b>
              <span className="m3-pair__cta">
                <span data-scr>{c.cta.text}</span>
                <i className="m3-arrow" aria-hidden="true" />
              </span>
              <Corners />
            </A>
          ))}
        </section>
      );

    // ── shared blocks ─────────────────────────────────────────────────────
    case "spacer":
      return <div className={`m3-spacer m3-spacer--${s.size}`} aria-hidden="true" />;

    case "statement": {
      const words = s.lines.join(" ").split(/\s+/).filter(Boolean);
      const dim = words.length > 2 ? Math.floor(words.length / 2) - (words.length % 2 ? 0 : 1) : -1;
      return (
        <Scrub className="m3-goal" mode="pin">
          <div className="m3-goal__stage">
            <Crosshair />
            <p className="m3-goal__words" style={{ "--count": words.length } as CSS}>
              {words.map((w, i) => (
                <span key={i} style={{ "--i": i } as CSS} data-dim={i === dim ? "" : undefined}>
                  {w}
                </span>
              ))}
            </p>
            <span className="m3-goal__code m3-label">
              {code(n)} · {s.lines.join(" ")}
            </span>
          </div>
        </Scrub>
      );
    }

    case "headline": {
      const [lead, rest] = split(s.text);
      const long = lead.length > 90;
      return (
        <section className="m3-about">
          <Scope />
          <Spot />
          <div className="m3-about__in m3-io">
            <Label>{s.eyebrow}</Label>
            <Note a="Who we" b="are" />
            <div className="m3-about__frame">
              <span className="m3-about__c1" aria-hidden="true" />
              <span className="m3-about__c2" aria-hidden="true" />
              <p className={`m3-about__text${long ? " m3-about__text--long" : ""}`}>
                <Rise text={lead} red={2} />
              </p>
            </div>
            {rest && <p className="m3-para m3-about__sub">{rest}</p>}
            {s.cta && <Go href={s.cta.href}>{s.cta.text}</Go>}
          </div>
        </section>
      );
    }

    case "qualities":
      return (
        <Scrub className="m3-desig" steps={s.items.length} style={{ "--count": s.items.length } as CSS}>
          <div className="m3-desig__stage">
            <div className="m3-desig__left">
              {s.items.map((q, i) => (
                <span key={q.title} className="m3-desig__img" data-k={i} data-on={i === 0 ? "" : undefined}>
                  <Pic media={POOL[i % POOL.length]} grade="red" />
                </span>
              ))}
              <Dial count={s.items.length} />
              <div className="m3-desig__title">
                <Kicker>Guiding principles</Kicker>
                <h2 className="m3-big">{s.title}</h2>
              </div>
            </div>
            <div className="m3-desig__right">
              <i className="m3-desig__glow" aria-hidden="true" />
              <ol className="m3-desig__list">
                {s.items.map((q, i) => (
                  <li key={q.title} data-k={i} data-on={i === 0 ? "" : undefined}>
                    <em>[{pad(i + 1)}]</em>
                    <div>
                      <h3>{q.title}</h3>
                      <div className="m3-desig__body">
                        <div>
                          <p className="m3-para">{q.text}</p>
                          <span className="m3-desig__thumb">
                            <Pic media={POOL[(i + 3) % POOL.length]} grade="red" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Scrub>
      );

    case "accordion":
      return (
        <section className="m3-sec m3-faqsec">
          <Center label="Frequently asked" title={s.title} />
          <div className="m3-wrap">
            <Faq items={s.items} />
          </div>
        </section>
      );

    case "tabbedAccordion":
      return (
        <section className="m3-sec m3-faqsec">
          <Center label="File" title={s.title} />
          <div className="m3-wrap">
            <TabbedFaq tabs={s.tabs} />
          </div>
        </section>
      );

    case "twoColumn": {
      const long = s.right.join(" ").length > 420;
      return (
        <section className="m3-sec m3-two">
          <div className="m3-wrap m3-two__grid m3-io">
            <div className="m3-two__left">
              <Label>{code(n)}</Label>
              <h2 className="m3-big">
                <Rise text={s.left} />
              </h2>
            </div>
            <div className={`m3-two__right${long ? " m3-two__right--long" : ""}`}>
              {s.right.map((p, i) => (
                <p key={i} className="m3-para">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>
      );
    }

    // ── product ───────────────────────────────────────────────────────────
    case "productHeader":
      return (
        <section className="m3-hero m3-hero--page">
          <Pic media={s.media} grade="mono" className="m3-hero__media" />
          <i className="m3-hero__shade" aria-hidden="true" />
          <Tracker />
          <Pixels />
          <span className="m3-hero__scroll" aria-hidden="true">
            [{s.decal.code}]
            <br />
            Scroll
          </span>
          <div className="m3-hero__foot m3-io">
            <Kicker>
              {s.decal.label} / [{s.decal.code}]
            </Kicker>
            <h1 className="m3-hero__title">
              <Rise text={s.title} />
            </h1>
          </div>
          {s.summary && (
            <div className="m3-hero__side m3-io">
              <p className="m3-para">{s.summary}</p>
            </div>
          )}
        </section>
      );

    case "variations":
      return (
        <section className="m3-sec m3-specsec">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.title}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <Specs variants={s.variants} />
          </div>
        </section>
      );

    case "related": {
      const pages = s.hrefs.map((h) => PAGES.find((p) => p.path === h)).filter((p) => !!p);
      return (
        <section className="m3-sec m3-list">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.title}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <ul className="m3-rows m3-io">
              {pages.map((p, i) => (
                <li key={p.path} style={{ "--i": i } as CSS}>
                  <A href={`${root}/${p.path}`} className="m3-row" data-scr-host>
                    <em>[{pad(i + 1)}]</em>
                    <b>{p.title}</b>
                    <span data-scr>{p.description}</span>
                    <i className="m3-arrow" aria-hidden="true" />
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    // ── capability ────────────────────────────────────────────────────────
    case "capabilityHeader":
      return (
        <section className="m3-hero m3-hero--page">
          {s.media ? <Pic media={s.media} grade="mono" className="m3-hero__media" /> : <Scope />}
          <i className="m3-hero__shade" aria-hidden="true" />
          <Tracker />
          <Pixels />
          <span className="m3-hero__scroll" aria-hidden="true">
            ++
            <br />
            Scroll
          </span>
          <div className="m3-hero__foot m3-io">
            <Kicker>{s.eyebrow}</Kicker>
            <h1 className="m3-hero__title">
              <Rise text={s.title} />
            </h1>
          </div>
          <div className="m3-hero__side m3-io">
            <p className="m3-para">{s.summary}</p>
          </div>
        </section>
      );

    case "capabilityRow":
      return (
        <section className="m3-threat" data-align={s.align}>
          <A href={s.href} className="m3-threat__media m3-io" aria-label={s.title}>
            <Pic media={s.media} grade="mono" />
            <Corners />
          </A>
          <div className="m3-threat__line m3-io" data-scr-host>
            <A href={s.href} className="m3-threat__name">
              {s.title}
            </A>
            <span className="m3-threat__kind" data-scr>
              {s.decal.label}
            </span>
            <p className="m3-threat__spec">{s.text}</p>
            <span className="m3-threat__code">[{s.decal.code}]</span>
            <i className="m3-seq__plus" aria-hidden="true" />
          </div>
        </section>
      );

    // ── company ───────────────────────────────────────────────────────────
    case "pageHero":
      return (
        <section className="m3-about m3-about--hero">
          <Scope />
          <Spot />
          <Tracker />
          <div className="m3-about__in m3-io">
            <Label>{s.eyebrow}</Label>
            <h1 className="m3-mega">
              <Rise text={s.title} />
            </h1>
            <span className="m3-label m3-about__coords">48.137°N · 11.575°E · Munich</span>
          </div>
        </section>
      );

    case "careerHero":
      return (
        <section className="m3-brigade m3-brigade--career">
          <Pic media={s.media} grade="mono" className="m3-brigade__media" />
          <i className="m3-brigade__shade" aria-hidden="true" />
          <Tracker />
          <div className="m3-brigade__top m3-io">
            <p className="m3-para">
              Munich
              <br />
              48.137°N · 11.575°E
            </p>
            <div className="m3-brigade__title">
              <Kicker>{s.eyebrow}</Kicker>
              <h1 className="m3-big">
                <Rise text={s.title} />
              </h1>
              <Go href={s.cta.href}>{s.cta.text}</Go>
            </div>
          </div>
          <Ruler from={-25} to={25} step={5} />
        </section>
      );

    case "roles":
      return (
        <section id="roles" className="m3-sec m3-faqsec">
          <Center label="Open positions" title={s.title} sub={JOBS.length ? `${pad(JOBS.length)} open role${JOBS.length === 1 ? "" : "s"}. Updated from our job board.` : undefined} />
          <div className="m3-wrap">
            {JOBS.length ? (
              <ul className="m3-rows m3-io">
                {JOBS.map((j, i) => (
                  <li key={j.id} style={{ "--i": i } as CSS}>
                    <A href={jobHref(j, `${root}/careers`)} className="m3-row" data-scr-host>
                      <em>[{pad(i + 1)}]</em>
                      <b>{j.title}</b>
                      <span data-scr>{jobMeta(j)}</span>
                      <i className="m3-arrow" aria-hidden="true" />
                    </A>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m3-para m3-empty">
                All positions are currently filled. New roles will appear here as they open.{" "}
                <a href={JOB_BOARD} target="_blank" rel="noopener noreferrer">
                  Job board ↗
                </a>
              </p>
            )}
          </div>
        </section>
      );

    case "locations":
      return (
        <section className="m3-sec m3-list">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.title}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <ul className="m3-rows m3-rows--static m3-io">
              {s.places.map((p, i) => (
                <li key={p.city} style={{ "--i": i } as CSS}>
                  <div className="m3-row">
                    <em>[{pad(i + 1)}]</em>
                    <b>{p.city}</b>
                    <span>
                      {p.country} · {p.note}
                    </span>
                    <i className="m3-ring" aria-hidden="true" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "newsroomHeader": {
      const lead = NEWS[0];
      return (
        <>
          <section className="m3-about m3-about--hero">
            <Scope />
            <Spot />
            <Tracker />
            <div className="m3-about__in m3-io">
              <Label>{s.eyebrow}</Label>
              <h1 className="m3-mega">
                <Rise text={s.title} />
              </h1>
              <span className="m3-label m3-about__coords">{NEWS.length} dispatches · latest {lead ? day(lead.date) : "—"}</span>
            </div>
          </section>
          {lead && (
            <section className="m3-sec m3-news m3-news--lead">
              <div className="m3-wrap">
                <Story n={lead} big />
              </div>
            </section>
          )}
        </>
      );
    }

    case "newsList":
      return (
        <section className="m3-sec m3-news">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.title}</Label>
              <span className="m3-label">{pad(NEWS.length - 1)} items</span>
            </div>
            <div className="m3-news__grid m3-news__grid--all">
              {NEWS.slice(1).map((x) => (
                <Story key={x.url} n={x} />
              ))}
            </div>
          </div>
        </section>
      );

    case "contactForm":
      return (
        <Scrub id={s.id} className="m3-cta">
          <div className="m3-cta__stage">
            {/* the same layout twice, so the title sits in one place on both grounds; only the title shows on slate */}
            <div className="m3-cta__layer m3-cta__layer--slate" aria-hidden="true">
              <span className="m3-label m3-cta__eyebrow">[ {s.eyebrow} ]</span>
              <p className="m3-cta__title">{s.title}</p>
              <p className="m3-para m3-cta__text">{s.text}</p>
              <div className="m3-cta__btns">
                <span className="m3-block">
                  <span>Write to us</span>
                </span>
                <span className="m3-block">
                  <span>{s.cta.text}</span>
                </span>
              </div>
            </div>
            <div className="m3-cta__layer m3-cta__layer--red">
              <span className="m3-label m3-cta__eyebrow">[ {s.eyebrow} ]</span>
              <h2 className="m3-cta__title">{s.title}</h2>
              <p className="m3-para m3-cta__text">{s.text}</p>
              <div className="m3-cta__btns">
                <Block href={`mailto:${FOOTER.email}`}>Write to us</Block>
                <Block href={s.cta.href} solid>
                  {s.cta.text}
                </Block>
              </div>
            </div>
          </div>
        </Scrub>
      );

    case "merch":
      return (
        <section className="m3-sec m3-merch">
          <Center label="Support the mission" title="Our kit" sub={s.note} />
          <div className="m3-merch__stage">
            <ul className="m3-merch__grid">
              {s.items.map((m, i) => (
                <li key={m.title} className="m3-io" style={{ "--i": i } as CSS}>
                  {m.media ? (
                    <Pic media={m.media} grade="mono" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="m3-merch__mark" src={a("/assets/arqus-wordmark-white-cropped.png")} alt="" />
                  )}
                  <em>[{pad(i + 1)}]</em>
                  <b>{m.title}</b>
                  <span>{m.kind}</span>
                </li>
              ))}
            </ul>
            <Rider>
              <span className="m3-tag">{s.items.length} pieces</span>
              <A href={s.cta.href} className="m3-tag m3-tag--go">
                {s.cta.text} ↗
              </A>
              <span className="m3-tag">Drop&apos; 01</span>
            </Rider>
          </div>
        </section>
      );

    case "sketches":
      return (
        <section className="m3-sec m3-cards">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.eyebrow}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <h2 className="m3-big m3-cards__title m3-io">
              <Rise text={s.title} />
            </h2>
            <ul className="m3-cards__grid">
              {s.items.map((it, i) => (
                <li key={it.title} className="m3-io" style={{ "--i": i } as CSS}>
                  <span className="m3-cards__top">
                    <em>[{pad(i + 1)}]</em>
                    <span>{it.sub}</span>
                  </span>
                  <span className="m3-cards__fig">
                    <Sketch id={it.sketch} title={it.title} />
                  </span>
                  <h3>{it.title}</h3>
                  <p className="m3-para">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "phasedArray":
      return (
        <section className="m3-sec m3-pa">
          <div className="m3-wrap">
            <div className="m3-list__head m3-io">
              <Label>{s.eyebrow}</Label>
              <span className="m3-label">{code(n)}</span>
            </div>
            <h2 className="m3-big m3-cards__title m3-io">
              <Rise text={s.title} />
            </h2>
            <div className="m3-pa__grid">
              <div className="m3-pa__stage mr-root" data-tone="black">
                <span className="m3-label m3-pa__tag">Scope · 4 × 4 array</span>
                <PhasedArray />
                <Corners />
              </div>
              <ul className="m3-pa__facts m3-io">
                {s.facts.map((x, i) => (
                  <li key={x.title}>
                    <em>[{pad(i + 1)}]</em>
                    <b>{x.title}</b>
                    <span className="m3-para">{x.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      );

    case "gallery":
      return (
        <section className="m3-sec m3-gallery">
          <div className="m3-wrap">
            {s.note && <p className="m3-para m3-gallery__note">{s.note}</p>}
            {s.groups.map((g) => (
              <div key={g.title} className="m3-gallery__group">
                <div className="m3-list__head">
                  <Label>{g.title}</Label>
                  <span className="m3-label">{pad(g.items.length)} frames</span>
                </div>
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
        </section>
      );

    case "essay":
      // the long read keeps its reading layout, in this site's type and colours
      return (
        <div className="mr-root m3-essay">
          <Essay hero={s.hero} blocks={s.blocks} />
        </div>
      );
  }
}

export default function Slices3({ slices, root }: { slices: Slice[]; root: string }) {
  let n = 0;
  return (
    <>
      {slices.map((s, i) => (
        <View key={i} s={s} n={s.type === "spacer" ? n : ++n} root={root} />
      ))}
    </>
  );
}
