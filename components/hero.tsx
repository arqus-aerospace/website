"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DEPLOY_FROM, OrbitTheatre, SHIELD_SIZE } from "@/components/ui/orbit-theatre";
import { ALL_TRACKED, SCENES } from "@/lib/orbits/scenes";
import { MU, RE } from "@/lib/orbits/astro";
import { useStepScroll } from "@/components/use-step-scroll";
import Backers from "@/components/backers";
import ConstellationCanvas from "@/components/constellation-canvas";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "INC 97.4° · ALT 543 KM" for a scene's lead object, from its real element set. */
function readout(norad: number): string | null {
  const set = ALL_TRACKED.find((o) => o.norad === norad);
  if (!set) return null;
  const n = (set.n * 2 * Math.PI) / 86400; // rad/s
  const a = Math.cbrt(MU / (n * n));
  const alt = Math.round(a - RE);
  return `INC ${set.i.toFixed(1)}° · ALT ${alt.toLocaleString("en-GB")} KM`;
}

/** The story with its accent phrase picked out in orange. */
function Accented({ text, accent }: { text: string; accent?: string }) {
  const at = accent ? text.indexOf(accent) : -1;
  if (!accent || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <em className="arq-accent">{accent}</em>
      {text.slice(at + accent.length)}
    </>
  );
}

function WordsPullUp({ text, baseDelay = 0 }: { text: string; baseDelay?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="arq-pull__mask">
            <span className="arq-pull__word" style={{ animationDelay: `${baseDelay + Math.min(i * 0.08, 0.24)}s` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/**
 * The top of the page. First the statement: one headline beside a live,
 * illustrative constellation of 50 sentinels (components/constellation-canvas).
 * Then, on /full, one 3D stage pinned to the screen as a centred plate while three panels, a screen each, scroll
 * over it. Each scroll gesture moves exactly one step (see useStepScroll).
 *
 *   1  the threats: the camera flies to the first, the arrows (or arrow keys)
 *      step through the rest;
 *   2  the close-up: the camera closes in on one of our craft;
 *   3  the shield: back out, while the constellation lights up.
 *
 * `stealth` keeps only the statement: no stage, no steps.
 */
export default function Hero({ stealth = false }: { stealth?: boolean }) {
  const [idx, setIdx] = useState(0);
  const [inThreats, setInThreats] = useState(false);
  // the theatre's first textured frame; until then each panel shows its poster
  const [theatreLive, setTheatreLive] = useState(false);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);

  // The sticky theatre only ever sits behind the panels it overlaps. Mark
  // those as covered, so only their posters give way to the live canvas; the
  // rest keep their still frame (a tall capture or a jump never shows them empty).
  useEffect(() => {
    const wrap = stageWrapRef.current;
    const stage = wrap?.querySelector<HTMLElement>(".arq-stage");
    if (!wrap || !stage) return;
    const panels = [...wrap.querySelectorAll<HTMLElement>(".arq-panel")];
    let frame = 0;
    const mark = () => {
      frame = 0;
      const s = stage.getBoundingClientRect();
      for (const el of panels) {
        const r = el.getBoundingClientRect();
        if (Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) el.dataset.covered = "";
        else delete el.dataset.covered;
      }
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(mark); };
    mark();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [stealth]);
  const [keysOn, setKeysOn] = useState(false);
  const threatsRef = useRef<HTMLElement | null>(null);
  const yearRef = useRef<HTMLSpanElement | null>(null);
  const monthRef = useRef<HTMLSpanElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const drive = useRef<{ zoom: number; shield: number; year?: number; count?: number }>({ zoom: 0, shield: 0 });
  // the statement and three panels, and a fifth step to land on what follows
  useStepScroll(stealth ? 0 : 4);
  const sc = SCENES[idx];
  const reading = readout(sc.norad[0]) ?? sc.note;

  // Which step we are on, from the scroll: the page snaps a screen at a
  // time, so the nearest whole screen is the step. 0 statement, 1 threats,
  // 2 close-up, 3 shield; beyond that the stage has let go.
  useEffect(() => {
    if (stealth) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const step = Math.round(window.scrollY / window.innerHeight);
      setInThreats(step >= 1);
      setKeysOn(step === 1);
      drive.current.zoom = step >= 2 ? 1 : 0;
      drive.current.shield = step >= 3 ? 1 : 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [stealth]);

  // the rollout caption follows the theatre as it plays
  useEffect(() => {
    if (stealth) return;
    let raf = 0;
    let shownYear = -1;
    let shownMonth = -1;
    let shownCount = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const at = drive.current.year ?? DEPLOY_FROM;
      const year = Math.floor(at);
      const month = Math.min(11, Math.floor((at - year) * 12));
      const count = drive.current.count ?? 0;
      if (year !== shownYear && yearRef.current) {
        shownYear = year;
        yearRef.current.textContent = String(year);
      }
      if (month !== shownMonth && monthRef.current) {
        shownMonth = month;
        monthRef.current.textContent = MONTHS[month];
      }
      if (count !== shownCount && countRef.current) {
        shownCount = count;
        countRef.current.textContent = pad(count, 3);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stealth]);

  // ?track=N opens on that threat
  useEffect(() => {
    if (stealth) return;
    const asked = Number(new URLSearchParams(window.location.search).get("track"));
    if (asked >= 1 && asked <= SCENES.length) {
      setIdx(asked - 1);
      threatsRef.current?.scrollIntoView();
    }
  }, [stealth]);

  const go = useCallback((d: number) => {
    setIdx((i) => (i + d + SCENES.length) % SCENES.length);
  }, []);

  // arrow keys, while the threats panel is the one on screen
  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn, go]);

  return (
    <div id="top">
      {/* the statement, beside the live constellation */}
      <section className="arq-hero" aria-labelledby="hero-title" data-stealth={stealth ? "" : undefined}>
        <ConstellationCanvas className="arq-hero__field" />

        <div className="arq-hero__copy">
          <p className="arq-label arq-label--accent arq-enter" style={{ animationDelay: "0.05s" }}>
            Space domain awareness · Europe
          </p>
          <h1 className="arq-display arq-hero__title" id="hero-title">
            <span className="arq-hero__line">
              <WordsPullUp text="Europe's guardian" baseDelay={0.12} />
            </span>{" "}
            <span className="arq-hero__line">
              <span className="arq-pull__mask">
                <span className="arq-pull__word arq-italic" style={{ animationDelay: "0.33s" }}>
                  in orbit.
                </span>
              </span>
            </span>
          </h1>
          {stealth ? null : (
            <p className="arq-hero__statement arq-enter" style={{ animationDelay: "0.5s" }}>
              Satellites now shadow, stalk and grapple one another. Arqus gives Europe the eyes to see it first, so it
              can be met calmly and early.
            </p>
          )}
          <div className="arq-hero__actions arq-enter" style={{ animationDelay: "0.58s" }}>
            <a className="arq-btn arq-btn--primary" href="#contact">
              Contact Arqus
              <ArrowRight size={16} aria-hidden="true" className="arq-arrow" />
            </a>
            {stealth ? null : (
              <a className="arq-btn arq-btn--secondary" href="#threats">
                See the threats
              </a>
            )}
          </div>
        </div>

        {/* the foot strip: what it is, who backs us, and its status */}
        <div className="arq-hero__foot arq-enter" style={{ animationDelay: "0.9s" }}>
          <p className="arq-hero__cap">
            <span className="arq-label">50 sentinels · 5 planes · LEO to GEO</span>
            <span className="arq-label arq-hero__hint arq-hero__hint--fine">Hover or tab to a satellite for its orbit</span>
            <span className="arq-label arq-hero__hint arq-hero__hint--coarse">Tap a satellite for its orbit</span>
          </p>
          <Backers />
          <p className="arq-label arq-label--accent arq-hero__cap arq-hero__cap--status">Illustrative constellation</p>
        </div>
      </section>

      {stealth ? null : (
        <div ref={stageWrapRef} className="arq-stagewrap" data-live={theatreLive ? "" : undefined}>
          <div className="arq-stage">
            <div className="arq-plate" data-reveal="plate">
              <OrbitTheatre
                className="arq-plate__theatre"
                textureBase={`${BASE}/assets/earth`}
                stage={inThreats ? idx : -1}
                drive={drive}
                narrowBelow={360}
                duotone
                onReady={() => setTheatreLive(true)}
              />
            </div>
          </div>

          {/* 1 — the threats, one scenario at a time */}
          <section id="threats" ref={threatsRef} className="arq-panel" aria-labelledby="threats-title">
            <div className="arq-head">
              <div className="arq-head__title" data-reveal="rise">
                <span className="arq-label arq-label--accent">
                  The threat · <span className="arq-tab">{pad(idx + 1)} / {pad(SCENES.length)}</span>
                </span>
                <h2 key={idx} className="arq-h1 arq-swap" id="threats-title">
                  {sc.trend}
                </h2>
              </div>
              <div className="arq-head__lede" data-reveal="rise" data-reveal-delay="80">
                <p key={idx} className="arq-lede arq-swap" aria-live="polite">
                  <span className="sr-only">{sc.trend}. </span>
                  <Accented text={sc.story} accent={sc.accent} />
                </p>
                <div className="arq-threats__controls">
                  <button type="button" className="arq-square" onClick={() => go(-1)} aria-label="Previous threat">
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                  <ol className="arq-threats__ticks">
                    {SCENES.map((s, i) => (
                      <li key={s.name}>
                        <button
                          type="button"
                          className="arq-threats__tick"
                          aria-label={`${s.trend}: ${s.name}`}
                          aria-current={i === idx ? "true" : undefined}
                          onClick={() => setIdx(i)}
                        />
                      </li>
                    ))}
                  </ol>
                  <button type="button" className="arq-square" onClick={() => go(1)} aria-label="Next threat">
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
            {/* a still of this panel's theatre frame, until WebGL draws (and if it never can) */}
            <span className="arq-panel__poster" aria-hidden="true" style={{ backgroundImage: `url(${BASE}/assets/theatre/poster-threats.jpg)` }} />
            <span className="arq-cross" aria-hidden="true" data-reveal="sequence" data-reveal-delay="120" />
            <div className="arq-plate__caps" data-reveal="sequence" data-reveal-delay="120">
              <p key={idx} className="arq-label arq-plate__cap arq-swap">{reading}</p>
              <p className="arq-label arq-label--accent arq-plate__cap">Placeholder copy · threat readings are illustrative</p>
            </div>
          </section>

          {/* 2 — the close-up on one of ours */}
          <section id="sentinel" className="arq-panel" aria-labelledby="sentinel-title">
            <div className="arq-head">
              <div className="arq-head__title" data-reveal="rise">
                <span className="arq-label arq-label--accent">Arqus · Sentinel</span>
                <h2 className="arq-h1" id="sentinel-title">
                  Up close.
                </h2>
              </div>
              <div className="arq-head__lede" data-reveal="rise" data-reveal-delay="80">
                <p className="arq-lede">
                  Each sentinel holds station beside what it watches, sees what it does, and{" "}
                  <em className="arq-accent">tells you before it matters</em>.
                </p>
              </div>
            </div>
            {/* a still of this panel's theatre frame, until WebGL draws (and if it never can) */}
            <span className="arq-panel__poster" aria-hidden="true" style={{ backgroundImage: `url(${BASE}/assets/theatre/poster-sentinel.jpg)` }} />
            <span className="arq-cross" aria-hidden="true" data-reveal="sequence" data-reveal-delay="120" />
            <div className="arq-plate__caps" data-reveal="sequence" data-reveal-delay="120">
              <p className="arq-label arq-plate__cap">Hold 2.0 km · Rel vel 0.1 m/s</p>
              <p className="arq-label arq-label--accent arq-plate__cap">Stand-in model · our spacecraft is not shown</p>
            </div>
          </section>

          {/* 3 — the shield */}
          <section id="shield" className="arq-panel" aria-labelledby="shield-title">
            <div className="arq-head">
              <div className="arq-head__title" data-reveal="rise">
                <span className="arq-label arq-label--accent">The constellation</span>
                <h2 className="arq-h1" id="shield-title">
                  A shield,
                  <br />
                  not a satellite.
                </h2>
              </div>
              <div className="arq-head__lede" data-reveal="rise" data-reveal-delay="80">
                <p className="arq-lede">
                  One sentinel watches one target. A constellation of them, in every orbit from low Earth to
                  geostationary, watches <em className="arq-accent">all of it, all of the time</em>.
                </p>
              </div>
            </div>
            {/* a still of this panel's theatre frame, until WebGL draws (and if it never can) */}
            <span className="arq-panel__poster" aria-hidden="true" style={{ backgroundImage: `url(${BASE}/assets/theatre/poster-shield.jpg)` }} />
            <span className="arq-cross" aria-hidden="true" data-reveal="sequence" data-reveal-delay="120" />
            <div className="arq-plate__caps" data-reveal="sequence" data-reveal-delay="120">
              <p className="arq-label arq-plate__cap arq-tab" aria-hidden="true">
                <span ref={monthRef}>Jan</span> <span ref={yearRef}>{DEPLOY_FROM}</span> · <span ref={countRef}>000</span> /{" "}
                {SHIELD_SIZE} in orbit
              </p>
              <p className="arq-label arq-label--accent arq-plate__cap">
                Placeholder copy · rollout and constellation are illustrative
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
