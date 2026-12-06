// The remade home page, in two renditions of one structure and one set of
// real copy, so they can be compared like for like:
//   archival  — a projected film print: near-black, cream, a didone.
//   medieval  — the same print, illuminated: blackletter, one red, manuscript rules.
// The hero and the "Watch the film" dialog play the launch film rendered by
// tools/archive-film into public/assets/launch/<theme>/.
import Link from "next/link";
import { BACKERS } from "@/components/backers";
import news from "@/lib/news/news.json";
import { OPEN_ROLES } from "@/lib/roles/roles";
import FleetScene from "./fleet-scene";
import FilmPlayer from "./film-player";
import LaunchMotion from "./launch-motion";
import "./launch.css";

export type LaunchTheme = "archival" | "medieval";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const EMAIL = "contact@arqusaerospace.com";

type NewsItem = { url: string; title: string; source: string; date: string; image: string };
const PRESS = (news.items as NewsItem[]).filter((n) => n.title && n.source !== "LinkedIn").slice(0, 4);

function Arrow() {
  return (
    <svg className="lp-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Ornament() {
  // A cross-pattée fleuron between double rules; the medieval rendition only.
  return (
    <div className="lp-ornament" aria-hidden="true">
      <span className="lp-rule" />
      <svg viewBox="0 0 24 24" width="18" height="18">
        <path
          fill="currentColor"
          d="M10 2h4l-1 6.2L19.8 7 22 10v4l-2.2 3-6.8-1.2L14 22h-4l1-6.2L4.2 17 2 14v-4l2.2-3 6.8 1.2z"
        />
      </svg>
      <span className="lp-rule" />
    </div>
  );
}

const FRONTIERS = [
  { when: "Two hundred years ago", what: "The seas.", line: "Whoever controlled them controlled trade, power, and the future." },
  { when: "Fifty years ago", what: "The sky.", line: "The US spent roughly $2 trillion on air dominance, because the alternative was losing." },
  { when: "Today", what: "Orbit.", line: "The high ground is moving again. And almost nobody has noticed." },
];

export default function LaunchPage({ theme }: { theme: LaunchTheme }) {
  const film = `${BASE}/assets/launch/${theme}`;
  const medieval = theme === "medieval";

  return (
    <div className="lp" data-theme={theme}>
      <header className="lp-nav">
        <Link href={medieval ? "/medieval" : "/"} className="lp-nav__mark" aria-label="Arqus Aerospace, home">
          Arqus
        </Link>
        <span className="lp-rule lp-rule--v" aria-hidden="true" />
        <nav aria-label="Main">
          <ul>
            <li><Link href="/thesis">Thesis</Link></li>
            <li><a href="#fleet">The fleet</a></li>
            <li><Link href="/roles">Careers</Link></li>
          </ul>
        </nav>
        <a className="lp-nav__contact" href={`mailto:${EMAIL}`}>
          Contact
        </a>
      </header>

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
                <span className="lp-frontiers__when">{f.when}</span>
                <span className="lp-display lp-frontiers__what">{f.what}</span>
                <span className="lp-frontiers__line">{f.line}</span>
              </li>
            ))}
          </ol>
          <p className={`lp-thesis__close${medieval ? " lp-dropcap" : ""}`} data-reveal>
            Europe needs dominance in this final frontier. We&rsquo;re building the space arsenal.
          </p>
          <Link href="/thesis" className="lp-link">
            Read the thesis <Arrow />
          </Link>
        </section>

        {medieval ? <Ornament /> : null}

        <div id="fleet">
          <FleetScene />
        </div>

        {medieval ? <Ornament /> : null}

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
                    <span className="lp-press__source">{n.source}</span>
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
            {medieval ? "Join the order." : "Build the fleet with us."}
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
          <h2 id="lp-close-title" className="lp-display lp-display--xl" data-reveal>
            {medieval ? "Hold the high ground." : "The high ground is moving."}
          </h2>
          <a className="lp-button lp-button--solid" href={`mailto:${EMAIL}`}>
            Get in touch
          </a>
        </section>
      </main>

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
