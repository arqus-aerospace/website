// The long-form essay: hero, contents, chapters opening on full-bleed
// paintings, a reading column, figures, quotes, stats, charts, a timeline and
// numbered sources. Server-rendered; the charts and the progress bar are the
// only client parts.

import type { ReactNode } from "react";
import type { EssayBlock, EssayHero } from "@/lib/mirror/types";
import { EssayChart } from "./essay-chart";
import { ReadingProgress } from "./reading-progress";

/** "[3]" → a superscript link into the sources; "*x*" → emphasis; "[text](url)" → a link. */
function rich(text: string): ReactNode[] {
  return text.split(/(\[\d+\]|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link)
      return (
        <a key={i} href={link[2]} className="mr-es__link">
          {link[1]}
        </a>
      );
    const n = /^\[(\d+)\]$/.exec(part);
    if (n)
      return (
        <sup key={i} className="mr-es__ref">
          <a href={`#src-${n[1]}`} aria-label={`Source ${n[1]}`}>
            {n[1]}
          </a>
        </sup>
      );
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function Credit({ children }: { children: ReactNode }) {
  return <span className="mr-es__credit">{children}</span>;
}

export default function Essay({ hero, blocks }: { hero: EssayHero; blocks: EssayBlock[] }) {
  const chapters = blocks.filter((b): b is Extract<EssayBlock, { k: "chapter" }> => b.k === "chapter");
  return (
    <article className="mr-es" data-tone="black">
      <ReadingProgress />
      <header className="mr-es__hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mr-fill" src={hero.img} alt="" style={{ objectPosition: hero.pos }} />
        <div className="mr-es__shade" />
        <div className="mr-wrap mr-es__herocopy">
          <span className="mr-eyebrow">{hero.kicker}</span>
          <h1 className="mr-display">{hero.title}</h1>
          <p className="mr-lede">{hero.dek}</p>
          <span className="mr-es__meta">{hero.meta}</span>
        </div>
        <Credit>{hero.credit}</Credit>
      </header>

      {blocks.map((b, i) => {
        switch (b.k) {
          case "lead":
            return (
              <div key={i} className="mr-es__col">
                <p className="mr-es__lead">{rich(b.text)}</p>
              </div>
            );
          case "p":
            return (
              <div key={i} className="mr-es__col">
                <p className="mr-es__p">{rich(b.text)}</p>
              </div>
            );
          case "h":
            return (
              <div key={i} className="mr-es__col">
                <h3 className="mr-es__h">{b.text}</h3>
              </div>
            );
          case "contents":
            return (
              <nav key={i} className="mr-es__col mr-es__toc" aria-label="Chapters">
                <span className="mr-eyebrow">Contents</span>
                <ol>
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`}>
                        <span className="mr-num">{c.num}</span>
                        <span className="mr-es__tockick">{c.kicker}</span>
                        <span className="mr-es__toctitle">{c.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            );
          case "chapter":
            return (
              <section key={i} id={b.id} className="mr-es__chapter">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="mr-fill" src={b.img} alt="" loading="lazy" decoding="async" style={{ objectPosition: b.pos }} />
                <div className="mr-es__shade" />
                <div className="mr-wrap mr-es__chapcopy">
                  <span className="mr-es__num">{b.num}</span>
                  <span className="mr-eyebrow">{b.kicker}</span>
                  <h2 className="mr-display">{b.title}</h2>
                </div>
                <Credit>{b.credit}</Credit>
              </section>
            );
          case "figure":
            return (
              <figure key={i} className={`mr-es__fig mr-es__fig--${b.size}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.alt} loading="lazy" decoding="async" style={{ objectPosition: b.pos }} />
                <figcaption>
                  {b.caption} <Credit>{b.credit}</Credit>
                </figcaption>
              </figure>
            );
          case "pair":
            return (
              <div key={i} className="mr-es__pair">
                {b.items.map((it) => (
                  <figure key={it.src} className="mr-es__fig">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.src} alt={it.alt} loading="lazy" decoding="async" />
                    <figcaption>
                      {it.caption} <Credit>{it.credit}</Credit>
                    </figcaption>
                  </figure>
                ))}
              </div>
            );
          case "quote":
            return (
              <blockquote key={i} className="mr-es__quote">
                <p>“{b.text}”</p>
                <footer>
                  {b.who}
                  {b.src && rich(` [${b.src}]`)}
                </footer>
              </blockquote>
            );
          case "stats":
            return (
              <ul key={i} className="mr-es__stats">
                {b.items.map((s) => (
                  <li key={s.value}>
                    <span className="mr-es__stat">{s.value}</span>
                    <span className="mr-es__statlabel">
                      {s.label}
                      {s.src && rich(` [${s.src}]`)}
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "chart":
            return (
              <figure key={i} className="mr-es__chart">
                <figcaption className="mr-es__charthead">
                  <span className="mr-eyebrow">Figure</span>
                  <span className="mr-es__charttitle">{b.title}</span>
                </figcaption>
                <EssayChart id={b.id} />
                <p className="mr-es__chartnote">
                  {b.note} {rich(b.src.map((n) => `[${n}]`).join(" "))}
                </p>
              </figure>
            );
          case "timeline":
            return (
              <section key={i} className="mr-es__timeline" aria-label={b.title}>
                <span className="mr-eyebrow">{b.title}</span>
                <ol>
                  {b.items.map((t) => (
                    <li key={t.date} data-domain={t.domain}>
                      <span className="mr-es__tdate">{t.date}</span>
                      <span className="mr-es__tdom">{t.domain}</span>
                      <span className="mr-es__ttext">{t.text}</span>
                    </li>
                  ))}
                </ol>
              </section>
            );
          case "point":
            return (
              <aside key={i} className="mr-es__col mr-es__point">
                <span className="mr-eyebrow">The point</span>
                <p>{rich(b.text)}</p>
              </aside>
            );
          case "creed":
            return (
              <section key={i} className="mr-es__creed" aria-label={b.title}>
                <span className="mr-eyebrow">{b.title}</span>
                <ol>
                  {b.items.map((c, j) => (
                    <li key={c.title}>
                      <span className="mr-num">{String(j + 1).padStart(2, "0")}</span>
                      <h3>{c.title}</h3>
                      <p>{rich(c.text)}</p>
                    </li>
                  ))}
                </ol>
              </section>
            );
          case "signature":
            return (
              <div key={i} className="mr-es__col mr-es__sign">
                <span className="mr-es__signnames">{b.names.join(" · ")}</span>
                <span className="mr-eyebrow">
                  {b.role} <i>/</i> {b.place}
                </span>
              </div>
            );
          case "sources":
            return (
              <section key={i} className="mr-es__col mr-es__sources" aria-label="Sources">
                <span className="mr-eyebrow">Sources</span>
                <ol>
                  {b.items.map((s, j) => (
                    <li key={j} id={`src-${j + 1}`}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.text}
                      </a>
                    </li>
                  ))}
                </ol>
                <p className="mr-muted mr-es__imgnote">
                  Images: public domain from Wikimedia Commons, NASA, the U.S. Air Force, the U.S. Space Force and museum collections, except
                  the Cebreros antenna (ESA, CC BY-SA 3.0 IGO). Full credits in /assets/thesis/CREDITS.txt.
                </p>
              </section>
            );
        }
      })}
    </article>
  );
}
