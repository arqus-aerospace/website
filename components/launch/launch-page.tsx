// The remade home page, in two directions that share one structure and one
// set of real copy, so they can be compared like for like:
//   archival  — Arsenals-like: near-black, cream hairlines, a didone, sparse.
//   medieval  — "future medieval": blackletter display, one red, manuscript
//               rules, roman numerals.
// The hero is the archival launch film (tools/archive-film), published to
// public/assets/launch/<theme>/. Until it is rendered the hero falls back to
// a dark grained field.
import Link from "next/link";
import { BACKERS } from "@/components/backers";
import { OPEN_ROLES, UNSOLICITED_TILE, roleTile } from "@/lib/roles/roles";
import LaunchMotion from "./launch-motion";
import "./launch.css";

export type LaunchTheme = "archival" | "medieval";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const EMAIL = "contact@arqusaerospace.com";
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

function Index({ theme, n, label }: { theme: LaunchTheme; n: number; label: string }) {
  const num = theme === "medieval" ? ROMAN[n - 1] : String(n).padStart(2, "0");
  return (
    <p className="lp-index" data-reveal>
      <span className="lp-index__n">{num}</span>
      <span className="lp-rule lp-rule--short" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}

function Ornament() {
  // A cross-pattée fleuron between hairlines; medieval only.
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

export default function LaunchPage({ theme }: { theme: LaunchTheme }) {
  const roles = [...OPEN_ROLES.map(roleTile), UNSOLICITED_TILE];
  const film = `${BASE}/assets/launch/${theme}`;
  const medieval = theme === "medieval";

  return (
    <div className="lp" data-theme={theme}>
      <header className="lp-nav">
        <Link href="/" className="lp-nav__mark" aria-label="Arqus Aerospace, home">
          Arqus
        </Link>
        <span className="lp-rule lp-rule--v" aria-hidden="true" />
        <nav aria-label="Main">
          <ul>
            <li><Link href="/thesis">Thesis</Link></li>
            <li><a href="#roles">Careers</a></li>
            <li><a href={`mailto:${EMAIL}`}>Contact</a></li>
          </ul>
        </nav>
      </header>

      <main>
        {/* Hero: the film, full bleed, with one line over it. */}
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <video
            className="lp-hero__film"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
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
            <p className="lp-caption">
              Arqus Aerospace. Munich, Europe. Building the space arsenal.
            </p>
          </div>
          <a href="#thesis" className="lp-scroll">
            <span>Scroll to explore</span>
            <span className="lp-rule lp-rule--v lp-rule--grow" aria-hidden="true" />
          </a>
        </section>

        {/* I. Thesis: the manifesto, in the company's own words. */}
        <section id="thesis" className="lp-section lp-manifesto" aria-labelledby="lp-thesis-title">
          <Index theme={theme} n={1} label="Our thesis" />
          <h2 id="lp-thesis-title" className="lp-display" data-reveal>
            Building the
            <br />
            space arsenal.
          </h2>
          <div className="lp-prose" data-reveal>
            <p className={medieval ? "lp-dropcap" : undefined}>
              Two hundred years ago, whoever controlled the seas controlled trade, power, and the
              future. Fifty years ago, the same was true of airspace, and the US spent roughly
              $2&nbsp;trillion on air dominance because the alternative was losing. Today, that
              high ground is moving to orbit. And almost nobody has noticed.
            </p>
            <p className="lp-strong">
              Europe needs dominance in this final frontier. We&rsquo;re building the space
              arsenal.
            </p>
            <Link href="/thesis" className="lp-link">
              Read the thesis <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        {medieval ? <Ornament /> : null}

        {/* II. What Arqus is, in one line. */}
        <section className="lp-section lp-statement" aria-labelledby="lp-mission-title">
          <Index theme={theme} n={2} label="The mission" />
          <h2 id="lp-mission-title" className="lp-display lp-display--xl" data-reveal>
            Europe&rsquo;s guardian
            <br />
            in orbit.
          </h2>
          <p className="lp-lede" data-reveal>
            Arqus Aerospace watches what moves in space, so Europe can act early and calmly.
          </p>
        </section>

        {/* III. Backers, as their own marks. */}
        <section className="lp-section lp-backers" aria-labelledby="lp-backers-title">
          <Index theme={theme} n={3} label="Backed by" />
          <h2 id="lp-backers-title" className="sr-only">
            Backers and programmes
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
        </section>

        {medieval ? <Ornament /> : null}

        {/* IV. Open roles, as a ledger. */}
        <section id="roles" className="lp-section lp-roles" aria-labelledby="lp-roles-title">
          <Index theme={theme} n={4} label="Careers" />
          <h2 id="lp-roles-title" className="lp-display" data-reveal>
            {medieval ? "Join the order." : "Build it with us."}
          </h2>
          <p className="lp-lede" data-reveal>
            On site in Munich. Applications are open to citizens of NATO member states.
          </p>
          <ol className="lp-ledger">
            {roles.map((r) => (
              <li key={r.title} data-reveal>
                <a
                  href={r.external ? r.href : `${BASE}${r.href}`}
                  {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className="lp-ledger__title">{r.title}</span>
                  <span className="lp-ledger__meta">{r.team}</span>
                  <span className="lp-ledger__meta">{r.place}</span>
                  <span className="lp-ledger__go" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </section>

        {/* Close. */}
        <section className="lp-close" aria-labelledby="lp-close-title">
          <h2 id="lp-close-title" className="lp-display lp-display--xl" data-reveal>
            {medieval ? "Hold the high ground." : "The high ground is moving."}
          </h2>
          <a className="lp-button" href={`mailto:${EMAIL}`}>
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
