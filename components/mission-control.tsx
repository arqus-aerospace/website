// Arqus Mission Control: the numbers, the GEO event and the workbench, the
// sensor simulation and the film. Every figure is from the user's product
// description (the code, the validation report and the brief). The RPO story
// (components/rpo-story.tsx) and the validation list (components/validation.tsx)
// sit between them.

import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import DuotoneImage from "@/components/duotone-image";
import RpoDiagram from "@/components/rpo-diagram";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const FILM_URL = "https://youtu.be/CqUinTKB7t0";

/* thin no-break spaces keep figures in one piece */
const NB = " ";

const STATS = [
  { value: "32", unit: "", label: "Servicers in the Guardian design study" },
  { value: `91.7${NB}%`, unit: "", label: `Of 50,864 simulated anomalies reached within 48${NB}h` },
  { value: "50", unit: "", label: `Proximity cases flown against Orekit${NB}13` },
  { value: "44", unit: "", label: "Real CelesTrak targets in the RPO Workbench" },
];

export function MissionControl() {
  return (
    <section id="mission-control" className="arq-section arq-mc" aria-labelledby="mc-title">
      <ul className="arq-mc__stats">
        {STATS.map((s, i) => (
          <li key={s.label} className="arq-mc__stat" data-reveal="sequence" data-reveal-index={i}>
            <span className="arq-figure">{s.value}</span>
            <span className="arq-mc__statlabel">{s.label}</span>
          </li>
        ))}
      </ul>
      <hr className="arq-rule" />
      <div className="arq-mc__band">
        <div className="arq-mc__aside" data-reveal="rise">
          <span className="arq-label arq-label--accent">Arqus Mission Control</span>
          <p className="arq-small">Prototype · browser-based SDA and RPO planning</p>
        </div>
        <div className="arq-mc__main">
          <h2 className="arq-h2" id="mc-title" data-reveal="rise">
            Computed, not <span className="arq-italic">animated.</span>
          </h2>
          <p className="arq-mc__statement" data-reveal="rise" data-reveal-delay="80">
            <strong className="arq-mc__lead">Arqus Mission Control runs in the browser and follows one chain:</strong> detect
            an unexpected manoeuvre, choose a responder, fly the transfer, plan the approach, review it on the ground and
            on board, and render what the camera will see.
          </p>
          <p className="arq-mc__body" data-reveal="rise" data-reveal-delay="120">
            Every trajectory is computed from the models, not drawn along a scripted path. It is a prototype for mission
            analysis, feasibility studies, operator training and research, and it is{" "}
            <em className="arq-accent">not connected to a spacecraft</em>.
          </p>
          <a className="arq-label arq-textlink" href="#rpo">
            Follow the EarthCARE event
            <ArrowRight size={14} aria-hidden="true" className="arq-arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}

const HOLDS = [
  { km: 20, label: `20${NB}km` },
  { km: 10, label: `10${NB}km`, on: true },
  { km: 5, label: `5${NB}km` },
  { km: 2, label: `2${NB}km` },
];

export function GeoWorkbench() {
  return (
    <section id="geo" className="arq-section arq-geo" aria-labelledby="geo-title">
      <div className="arq-geo__grid">
        <article className="arq-geo__event" data-reveal="plate">
          <div className="arq-geo__copy">
            <span className="arq-label arq-label--accent">Second demonstration event · GEO</span>
            <p className="arq-small">
              Meteosat-12 (MTG-I1), EUMETSAT, at 0° E. Primary telemetry silent since 07:40 UTC, drifting 0.02° in
              longitude, an uncatalogued object reported nearby. Inspection requested within 48{NB}h.
            </p>
            <h2 className="arq-display arq-geo__title" id="geo-title">
              Meteosat-12
            </h2>
          </div>
          <div className="arq-geo__diagram">
            <RpoDiagram scene="geo" className="arq-geo__canvas" centerY={0.4} />
          </div>
          <div className="arq-caps arq-geo__caps">
            <span className="arq-label">
              KOS 500{NB}m · AE 5{NB}km · stations <span className="arq-nowrap">7.5 / 2.5 / 1{NB}km</span>
            </span>
            <span className="arq-label arq-label--accent">Demonstration event · schematic</span>
          </div>
        </article>

        <article className="arq-card arq-geo__responder" data-reveal="sequence" data-reveal-index={1}>
          <span className="arq-label">Cheapest responder</span>
          <p className="arq-figure arq-figure--h1">GR-05</p>
          <p className="arq-small">500 × 35,786{NB}km at 25°</p>
          <span className="arq-label arq-geo__k">Transfer</span>
          <p className="arq-figure arq-figure--h2">≈{NB}1.74{NB}km/s</p>
          <p className="arq-small">1 revolution · arrives after ≈{NB}31{NB}h</p>
          <p className="arq-geo__foot">GEO events are reached from the high apogees.</p>
        </article>

        <div className="arq-geo__side">
          <article className="arq-card arq-geo__targets" data-reveal="sequence" data-reveal-index={2}>
            <div className="arq-geo__ring" aria-hidden="true">
              <span className="arq-figure">44</span>
            </div>
            <h3 className="arq-h3">Real CelesTrak targets</h3>
            <p className="arq-small">
              The ISS, Hubble, EarthCARE, Sentinel-1A, MTG-I1 and more. Propagated with SGP4 and rotated from TEME to
              J2000, so lighting, eclipses and the Earth behind the target are real.
            </p>
          </article>
          <article className="arq-card arq-geo__holds" data-reveal="sequence" data-reveal-index={3}>
            <h3 className="arq-label">RPO Workbench · starting hold</h3>
            <p className="arq-small">
              Plans export as JSON (arqus.rpo-plan/1); burn tables as CSV with a UTC epoch and LVLH Δv per burn. The
              workbench reopens as you left it.
            </p>
            <ul className="arq-bars" aria-label="Starting holds behind the target on the V-bar">
              {HOLDS.map((h) => (
                <li key={h.km} data-on={h.on ? "" : undefined}>
                  <span className="arq-bars__track">
                    <span className="arq-bars__bar" style={{ height: `${(h.km / 20) * 100}%` }} />
                  </span>
                  <span className="arq-label">
                    {h.label}
                    {h.on ? <span className="sr-only"> (default)</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

export function SensorSim() {
  return (
    <section id="sensors" className="arq-section arq-sensor" aria-labelledby="sensor-title">
      <div className="arq-sensor__top">
        <span className="arq-label arq-label--accent" data-reveal="rise">
          Sensor simulation
        </span>
        <h2 className="arq-h2" id="sensor-title" data-reveal="rise">
          Render what the <span className="arq-italic">camera will see.</span>
        </h2>
      </div>
      <figure className="arq-sensor__media arq-frame" data-reveal="plate">
        <DuotoneImage
          src={`${BASE}/assets/film/camera-frame-iss-00289.png`}
          alt="A frame from the Space Camera Simulator: the sunlit ISS against black space, rendered at 4.7 km."
        />
        <span className="arq-frame__cross" aria-hidden="true" />
        <figcaption className="arq-caps">
          <span className="arq-label">Sony IMX900 · 90{NB}mm · ISS at 4.7{NB}km</span>
          <span className="arq-label arq-label--accent">Simulated frame · not a photograph</span>
        </figcaption>
      </figure>
      <div className="arq-sensor__right">
        <p className="arq-sensor__statement" data-reveal="rise">
          <strong>Physically based.</strong> A C++20 renderer on CUDA or CPU returns each frame with per-pixel ground
          truth: where the target lands, how many pixels it covers and whether it is lit. The detector model adds quantum
          efficiency, point-spread function, shot, read and dark noise, hot pixels, radiation events and raw 12-bit
          output.
        </p>
        <div className="arq-sensor__cards">
          <article className="arq-card arq-sensor__fig" data-reveal="sequence" data-reveal-index={0}>
            <span className="arq-figure">12</span>
            <span className="arq-label arq-sensor__idx">01</span>
          </article>
          <article className="arq-card arq-sensor__fig" data-reveal="sequence" data-reveal-index={1}>
            <span className="arq-figure">8–14{NB}µm</span>
            <span className="arq-label arq-sensor__idx">02</span>
          </article>
          <article className="arq-card arq-sensor__detail" data-reveal="sequence" data-reveal-index={2}>
            <h3 className="arq-label">Spectral bands, 400–1,000 nm</h3>
            <p className="arq-small">
              Hipparcos stars, SPICE DE440 ephemerides, a WGS 84 Earth with a libRadtran-validated atmosphere and a
              Hapke Moon calibrated to LIME. Example camera: Sony IMX900.
            </p>
          </article>
          <article className="arq-card arq-sensor__detail" data-reveal="sequence" data-reveal-index={3}>
            <h3 className="arq-label">Long-wave infrared, FLIR Boson 640</h3>
            <p className="arq-small">
              Surfaces from −150 °C on space-facing blankets to +90 °C on sunlit arrays.{" "}
              <em className="arq-accent">Indicative pending validation.</em>
            </p>
          </article>
        </div>
        <p className="arq-small arq-sensor__note" data-reveal="rise">
          Demonstration targets such as EarthCARE are generic box-wing buses sized from public dimensions, not models of
          the real spacecraft.
        </p>
      </div>
    </section>
  );
}

export function Film() {
  return (
    <section id="film" className="arq-section arq-film" aria-labelledby="film-title">
      <div className="arq-film__left">
        <div data-reveal="rise">
          <span className="arq-label arq-label--accent">The film</span>
          <h2 className="arq-h2" id="film-title">
            Rendered from <span className="arq-italic">the plan.</span>
          </h2>
          <p className="arq-lede">
            Any plan becomes an MP4: 1920{NB}×{NB}1080, H.264, 30 fps, in 240, 720 or 1,440{NB}frames (8, 24 or 48 s).
          </p>
        </div>
        <a
          className="arq-film__poster"
          href={FILM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch GR-21's approach to EarthCARE (opens YouTube)"
          data-reveal="plate"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${BASE}/assets/film/gr21-earthcare-poster.jpg`}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
          />
          <span className="arq-film__play" aria-hidden="true">
            <Play size={22} strokeWidth={2} fill="currentColor" />
          </span>
        </a>
        <div className="arq-film__row" data-reveal="sequence">
          <p className="arq-film__rowtitle">
            <a href={FILM_URL} target="_blank" rel="noopener noreferrer" className="arq-textlink arq-film__watch">
              Watch the film on YouTube
              <ArrowUpRight size={16} aria-hidden="true" className="arq-arrow" />
            </a>
          </p>
          <p className="arq-label">GR-21 → EarthCARE · planned trajectory · relative motion · camera simulator</p>
        </div>
      </div>
      <div className="arq-film__cards">
        <article className="arq-card arq-film__card" data-reveal="sequence" data-reveal-index={0}>
          <span className="arq-label arq-label--accent">Composition</span>
          <p className="arq-small">
            On the left, the console&apos;s own 3D LVLH view, captured frame by frame in headless Chrome, with ADCS strips
            for range, boresight angle and body rate. On the right, the simulated camera frame with a reticle placed from
            the simulator&apos;s ground truth and a TARGET IN EARTH&apos;S SHADOW banner during eclipse. The header carries the
            title, mission clock and plan phase.
          </p>
          <span className="arq-label arq-film__cardfoot">Two halves · one frame</span>
        </article>
        <article className="arq-card arq-film__card" data-reveal="sequence" data-reveal-index={1}>
          <span className="arq-label arq-label--accent">Pipeline</span>
          <p className="arq-small">
            Each frame goes through the GPU sensor simulator, about 0.6–6 s per frame depending on resolution, while the
            3D view is captured in parallel. A Python composer lays out both halves and pipes them into ffmpeg. Jobs
            queue, survive a closed tab and resume where they stopped. A full film takes an hour or more.
          </p>
          <span className="arq-label arq-film__cardfoot">Queued · resumable</span>
        </article>
      </div>
    </section>
  );
}
