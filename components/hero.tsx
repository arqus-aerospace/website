"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OrbitTheatre, SHIELD_SIZE } from "@/components/ui/orbit-theatre";
import { SCENES } from "@/lib/orbits/scenes";
import { useStepScroll } from "@/components/use-step-scroll";
import Backers from "@/components/backers";
import DockingLogo from "@/components/docking-logo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const LOGO = `${BASE}/assets/arqus-wordmark-white-cropped.png`;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

/** The opening readout: a terminal printout, one dotted leader per line. */
/** The key: one mark means ours everywhere on the page. */
function Key({ threat = false, className = "" }: { threat?: boolean; className?: string }) {
  return (
    <ul className={`arq-key ${className}`} aria-label="Key">
      <li>
        <i className="arq-key__ours" aria-hidden="true" />
        Arqus sentinel
      </li>
      <li>
        <i className={threat ? "arq-key__threat" : "arq-key__other"} aria-hidden="true" />
        {threat ? "Threat" : "Other satellites"}
      </li>
    </ul>
  );
}

const FLEET_READOUT: [string, string][] = [
  ["Sentinels", String(SHIELD_SIZE)],
  ["Reach", "LEO to GEO"],
  ["Orbits", "Highly elliptical"],
  ["Posture", "On watch"],
];

function WordsPullUp({
  text,
  baseDelay = 0,
}: {
  text: string;
  baseDelay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className="arq-pull">
      {words.map((w, i) => {
        const isLast = i === words.length - 1;
        return (
          <span
            key={i}
            className="arq-pull__mask"
            style={{ marginRight: isLast ? 0 : "0.22em" }}
          >
            <span
              className="arq-pull__word"
              style={{ animationDelay: `${baseDelay + i * 0.08}s` }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * The top of the page: one 3D stage pinned to the screen while four panels,
 * a screen each, scroll over it. Each scroll gesture moves exactly one step
 * (see useStepScroll), so there is nothing in between. The story leads with
 * the fleet:
 *
 *   1  the fleet: straight out to the far view, all fifty sentinels up on
 *      their long ellipses round the Earth, with the terminal readout;
 *   2  the threats: the camera flies to the first, the arrows (or arrow keys)
 *      step through the rest;
 *   3  within reach: the camera closes in on one of ours round the current
 *      target, until the dot is a spacecraft;
 *   4  the fleet again, assembled from nothing: losing one opens no gap, and
 *      it grows by launching more.
 *
 * Landing on a step plays its move; leaving plays it back. Past them the
 * stage lets go.
 *
 * `stealth` keeps the original opening only (the statement over the wide
 * Earth): no steps, no cue, the stage never moves on. The public home page
 * uses it; the fleet-led story lives at /full.
 */
export default function Hero({ stealth = false }: { stealth?: boolean }) {
  const [idx, setIdx] = useState(0);
  const [inThreats, setInThreats] = useState(false);
  const [keysOn, setKeysOn] = useState(false);
  const threatsRef = useRef<HTMLElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const drive = useRef<{ zoom: number; shield: number; fleet?: number; year?: number; count?: number }>({
    zoom: 0,
    shield: 0,
    fleet: stealth ? 0 : 1,
  });
  // four steps on the stage, and a fifth to land on whatever follows it
  useStepScroll(stealth ? 0 : 4);
  const sc = SCENES[idx];

  // Which step we are on, from the scroll: the page snaps a screen at a
  // time, so the nearest whole screen is the step. 0 fleet, 1 threats,
  // 2 within reach, 3 the fleet assembling; beyond that the stage has let go.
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

  // the count follows the fleet as the theatre assembles it
  useEffect(() => {
    let raf = 0;
    let shownCount = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const count = drive.current.count ?? 0;
      if (count !== shownCount && countRef.current) {
        shownCount = count;
        countRef.current.textContent = pad(count, 3);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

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
    <div className="arq-stagewrap" id="top">
      <div className="arq-hero arq-stage">
        <div className="arq-hero__frame">
          <OrbitTheatre
            className="absolute inset-0"
            textureBase={`${BASE}/assets/earth`}
            stage={inThreats ? idx : -1}
            drive={drive}
          />
          <div className="arq-hero__veil" aria-hidden="true" />
          {stealth ? null : (
            <div className="arq-frame" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}
        </div>
      </div>

      {stealth ? (
        /* 1 — the statement, as on the public home page */
        <section className="arq-panel" aria-label="Arqus Aerospace">
          <div className="arq-hero__bottom arq-hero__copy">
            <DockingLogo src={LOGO} dock={!stealth} />
            <h1 className="arq-hero__slogan">
              <WordsPullUp text="Europe's guardian" baseDelay={0.35} />
              <br />
              <span className="arq-pull__mask">
                <span
                  className="arq-pull__word arq-hero__title-italic"
                  style={{ animationDelay: "0.55s" }}
                >
                  in orbit.
                </span>
              </span>
            </h1>
            {stealth ? null : (
              <p className="arq-hero__statement">
                Space is no longer a safe haven. Satellites now shadow, stalk and grapple one another in
                orbit. Arqus gives Europe the eyes to see it first, so it can be met calmly and early,
                before anything escalates. (Placeholder.)
              </p>
            )}
          </div>
          <Backers />
          {stealth ? null : (
            <span className="arq-hero__cue" aria-hidden="true">
              Scroll
            </span>
          )}
        </section>
      ) : (
        /* 1 — the fleet */
        <section className="arq-panel arq-fleet" aria-labelledby="arq-fleet-title">
          <div className="arq-hud arq-fleet__readout" aria-label="The fleet, at a glance">
            <dl className="arq-readout">
              {FLEET_READOUT.map(([k, v]) => (
                <div key={k} className="arq-readout__row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <Key />
            <p className="arq-tag">Illustrative orbits</p>
          </div>
          <div className="arq-hero__bottom arq-hero__copy">
            <DockingLogo src={LOGO} dock />
            <h1 id="arq-fleet-title" className="arq-hero__slogan">
              <WordsPullUp text="Europe's guardian" baseDelay={0.35} />
              <br />
              <span className="arq-pull__mask">
                <span className="arq-pull__word arq-hero__title-italic" style={{ animationDelay: "0.55s" }}>
                  in orbit.
                </span>
              </span>
            </h1>
            <p className="arq-hero__statement">
              Fifty sentinels on long, crossing orbits, from low Earth out past geostationary. Not a
              single satellite to dodge, but a fleet that keeps order: wherever something moves, one
              of them is already close.
            </p>
            <Key className="arq-key--phone" />
          </div>
          <Backers />
          <span className="arq-hero__cue" aria-hidden="true">
            Scroll
          </span>
        </section>
      )}

      {stealth ? null : (
        <>
          {/* 2 — the threats, one scenario at a time */}
          <section id="threats" ref={threatsRef} className="arq-panel arq-threats" aria-label="Threats">
            <div className="arq-hero__bottom arq-hero__copy">
              <div key={idx} className="arq-threats__body" aria-live="polite">
                <h2 className="arq-threats__title">{sc.trend}</h2>
                <p className="arq-threats__story">{sc.story}</p>
              </div>
              <div className="arq-threats__controls">
                <button type="button" className="arq-threats__arrow" onClick={() => go(-1)} aria-label="Previous threat">
                  <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <ol className="arq-threats__ticks">
                  {SCENES.map((s, i) => (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-label={`${s.trend}: ${s.name}`}
                        aria-current={i === idx ? "true" : undefined}
                        onClick={() => setIdx(i)}
                        style={{ "--tick": s.color } as React.CSSProperties}
                      />
                    </li>
                  ))}
                </ol>
                <button type="button" className="arq-threats__arrow" onClick={() => go(1)} aria-label="Next threat">
                  <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <span className="arq-threats__count" aria-live="polite">
                  {pad(idx + 1)} / {pad(SCENES.length)}
                </span>
              </div>
              <Key threat />
              <p className="arq-tag arq-tag--quiet">Public reporting · readings illustrative</p>
            </div>
          </section>

          {/* 3 — the close-up on one of ours */}
          <section id="sentinel" className="arq-panel" aria-label="Within reach">
            <div className="arq-hero__bottom arq-hero__copy">
              <h2 className="arq-threats__title">Within reach.</h2>
              <p className="arq-threats__story">
                Every cyan light around that target is one of ours. When it moves, the nearest
                sentinel is already close enough to turn and meet it.
              </p>
              <p className="arq-tag arq-tag--quiet">Stand-in model · our spacecraft is not shown</p>
            </div>
          </section>

          {/* 4 — the fleet, assembled from nothing */}
          <section id="shield" className="arq-panel" aria-label="The fleet grows">
            <div className="arq-hud arq-shield__clock" aria-hidden="true">
              <span className="arq-shield__count">
                <span ref={countRef}>000</span>
                <span className="arq-shield__of">/ {pad(SHIELD_SIZE, 3)}</span>
              </span>
              <span className="arq-tag">Sentinels in orbit</span>
              <Key />
            </div>
            <div className="arq-hero__bottom arq-hero__copy">
              <h2 className="arq-threats__title">
                Lose one. <br />
                The next is there.
              </h2>
              <p className="arq-threats__story">
                No single point of failure. Take a sentinel away and the others close the gap, and the
                fleet grows by launching more.
              </p>
              <p className="arq-tag arq-tag--quiet">Illustrative orbits · not flight architecture</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
