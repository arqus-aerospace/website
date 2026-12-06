// The remade home page: a projected film print. Near-black, cream, a didone,
// the company's own logo, and the launch film as the opening.
// The hero and the "Watch the film" dialog play the launch film rendered by
// tools/archive-film into public/assets/launch/<theme>/.
import Link from "next/link";
import { BACKERS } from "@/components/backers";
import news from "@/lib/news/news.json";
import { OPEN_ROLES } from "@/lib/roles/roles";
import FleetScene from "./fleet-scene";
import FilmPlayer from "./film-player";
import LaunchShell, { Arrow, EMAIL, type LaunchTheme } from "./shell";

export type { LaunchTheme };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type NewsItem = { url: string; title: string; source: string; date: string; image: string };
const PRESS = (news.items as NewsItem[]).filter((n) => n.title && n.source !== "LinkedIn").slice(0, 4);

const FRONTIERS = [
  { when: "Two hundred years ago", what: "The seas.", line: "Whoever controlled them controlled trade, power, and the future." },
  { when: "Fifty years ago", what: "The sky.", line: "The US spent roughly $2 trillion on air dominance, because the alternative was losing." },
  { when: "Today", what: "Orbit.", line: "The high ground is moving again. And almost nobody has noticed." },
];

export default function LaunchPage({ theme }: { theme: LaunchTheme }) {
  const film = `${BASE}/assets/launch/${theme}`;

  return (
    <LaunchShell theme={theme}>
      <main>
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <video
            className="lp-hero__film"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={`${film}/poster.jpg`}
            aria-hidden="true"
          >
            <source src={`${film}/hero.webm`} type="video/webm" />
            <source src={`${film}/hero.mp4`} type="video/mp4" />
          </video>
          <div className="lp-hero__shade" aria-hidden="true" />
          <div className="lp-frame" aria-hidden="true">
            <span /><span /><span /><span />
          </div>
          <p className="lp-hero__readout lp-mono" aria-hidden="true">
            <span>Munich</span>
            <span>48.14&deg; N &nbsp;11.58&deg; E</span>
          </p>
          <div className="lp-hero__copy">
            <h1 id="lp-hero-title" className="lp-display lp-display--hero">
              You will never
              <br />
              see us coming.
            </h1>
            <p className="lp-caption">Arqus Aerospace is building Europe&rsquo;s space arsenal: a fleet in orbit.</p>
            <FilmPlayer src={`${film}/film.mp4`} poster={`${film}/poster.jpg`} />
          </div>
          <a href="#thesis" className="lp-scroll" aria-label="Scroll to the thesis">
            <span className="lp-rule lp-rule--v lp-rule--grow" aria-hidden="true" />
          </a>
        </section>

        <section id="thesis" className="lp-section lp-thesis" aria-labelledby="lp-thesis-title">
          <h2 id="lp-thesis-title" className="lp-display lp-thesis__title" data-reveal>
            Every frontier has had its arsenal.
          </h2>
          <ol className="lp-frontiers">
            {FRONTIERS.map((f, i) => (
              <li key={f.what} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="lp-frontiers__when lp-mono">{f.when}</span>
                <span className="lp-display lp-frontiers__what">{f.what}</span>
                <span className="lp-frontiers__line">{f.line}</span>
              </li>
            ))}
          </ol>
          <p className="lp-thesis__close" data-reveal>
            Europe needs dominance in this final frontier. We&rsquo;re building the space arsenal.
          </p>
          <Link href="/thesis" className="lp-link">
            Read the thesis <Arrow />
          </Link>
        </section>

        <div id="fleet">
          <FleetScene />
        </div>

        <section className="lp-section lp-proof" aria-labelledby="lp-backers-title">
          <h2 id="lp-backers-title" className="lp-display lp-proof__title" data-reveal>
            In good company.
          </h2>
          <ul className="lp-backers__grid">
            {BACKERS.map((b) => {
              const img = (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${BASE}/assets/backers/${b.src}`}
                  alt={b.name}
                  data-fx={b.fx}
                  style={{ height: `${Math.min(72, Math.round(b.h * 0.85))}px` }}
                />
              );
              return (
                <li key={b.src}>
                  {b.href ? (
                    <a href={b.href} target="_blank" rel="noopener noreferrer">
                      {img}
                    </a>
                  ) : (
                    img
                  )}
                </li>
              );
            })}
          </ul>

          {PRESS.length ? (
            <ul className="lp-press" aria-label="In the press">
              {PRESS.map((n) => (
                <li key={n.url} data-reveal>
                  <a href={n.url} target="_blank" rel="noopener noreferrer">
                    <span className="lp-press__source lp-mono">{n.source}</span>
                    <span className="lp-press__title">{n.title}</span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section className="lp-section lp-join" aria-labelledby="lp-join-title">
          <h2 id="lp-join-title" className="lp-display" data-reveal>
            Build the fleet with us.
          </h2>
          <div className="lp-join__side" data-reveal>
            <p>
              {OPEN_ROLES.length} open roles in Munich, from embedded systems to optics. Open to citizens of NATO
              member states.
            </p>
            <Link href="/roles" className="lp-link">
              See open roles <Arrow />
            </Link>
          </div>
        </section>

        <section className="lp-close" aria-labelledby="lp-close-title">
          <div className="lp-close__horizon" aria-hidden="true" />
          <h2 id="lp-close-title" className="lp-display lp-display--xl" data-reveal>
            The high ground is moving.
          </h2>
          <a className="lp-button lp-button--solid" href={`mailto:${EMAIL}`}>
            Get in touch
          </a>
        </section>
      </main>
    </LaunchShell>
  );
}
