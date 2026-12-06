"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import RpoDiagram, { type RpoScene } from "@/components/rpo-diagram";

/* The EarthCARE demonstration event, scene by scene. Every figure is the
   software's own, from the user's Mission Control description. */

type Scene = { title: string; figures: string[]; body: string[]; caption: string; extra?: "approaches" | "film" };

const RAW_SCENES: Scene[] = [
  {
    title: "The anomaly",
    figures: ["395 km SSO · 97.0°", "Tumbling ≈ 1.8°/s", "T+0 2026-11-06 09:00 UTC"],
    body: [
      "EarthCARE (ESA/JAXA, NORAD 59908) loses attitude telemetry at 08:52 UTC. Ground radar shows it tumbling at about 1.8°/s, solar arrays unknown. ESA asks for a close inspection within 48 hours to choose between recovery and controlled re-entry.",
    ],
    caption: "395 km SSO · 97.0° · 1.8°/s",
  },
  {
    title: "The constellation",
    figures: ["LEO 76.4 % · SSO 96.5 %", "MEO 96.5 % · GEO 100 %", "HEO 92.5 %", "11 SSO · 7 LEO · 13 HEO · 1 MEO"],
    body: [
      "Guardian is a 32-spacecraft design study, GR-01 to GR-32: the best 32-satellite layout from an NSGA-II optimisation scored against 50,864 simulated anomalies. It reaches 91.7 % of them within 48 hours.",
      "Each tank holds up to 3 km/s, less deployment and a disposal reserve, so about 9 of the 32 have nothing left to respond with.",
    ],
    caption: "32 servicers · 91.7 % within 48 h",
  },
  {
    title: "Screening all 32",
    figures: ["6 h to react", "48 h arrival window", "Aim 10 km behind", "J2 corrected"],
    body: [
      "Each servicer is tested for a two-burn, multi-revolution Lambert transfer: 6 h to react, a 48 h arrival window, an aim point 10 km behind the target, corrected for J2 drift.",
      "Servicers that cannot make it drop out with a stated reason: tank empty, no transfer in the 48 h window, or needs X m/s, has Y.",
    ],
    caption: "Two-burn Lambert · 48 h window",
  },
  {
    title: "Choosing the responder",
    figures: ["GR-21 · 550 km SSO", "175 m/s", "−0.7 points of coverage"],
    body: [
      "Not simply the cheapest. Each feasible servicer is scored 50 % on how little fleet coverage it costs, 30 % on the Δv margin it keeps for proximity work and 20 % on how soon it arrives.",
      "GR-21 wins: the cheapest at 175 m/s, and spending it lowers coverage by only 0.7 points.",
    ],
    caption: "GR-21 · 175 m/s · −0.7 points",
  },
  {
    title: "The transfer",
    figures: ["7 revolutions", "721 inertial samples", "Warp 600× / 3,000× / 12,000×"],
    body: [
      "GR-21 flies a 7-revolution transfer. B1 departs after the 6 h reaction time; B2 arrives about 44 hours after the anomaly. The arc is the study's own trajectory, 721 inertial samples ending exactly on the aim point.",
      "Playback slows inside 400 km and stops at 50 km with “Entered 50 km sphere of influence”. T+0 reported · T+6 h uplinked · B1 · 50 km sphere · B2 at the 10 km station.",
    ],
    caption: "B1 at T+6 h · B2 ≈ 44 h",
  },
  {
    title: "Into the target's frame",
    figures: ["R-bar · V-bar · H-bar", "Clohessy–Wiltshire, closed form", "Hold 10 km behind"],
    body: [
      "Inside 50 km the question becomes where the servicer is relative to the target, so the view switches to the target's LVLH frame. R-bar points away from Earth, V-bar along the direction of travel, H-bar across the orbit plane.",
      "Here relative motion follows the Clohessy–Wiltshire equations, which solve in closed form, so the whole plan updates on every slider move. A hold on the V-bar needs no thrust, which makes 10 km behind the natural place to start.",
      "Validation caught an earlier straight-line mapping that drifted about 280 m per orbit; in-track offsets are now time shifts along the real orbit.",
    ],
    caption: "LVLH · 10 km V-bar hold",
  },
  {
    title: "The safety geometry",
    figures: ["KOS 200 m · EarthCARE", "KOS 500 m · Meteosat-12", "AE 10 × KOS"],
    body: [
      "A keep-out sphere the servicer must never enter: 200 m around EarthCARE, 500 m around Meteosat-12. Around it, an approach ellipsoid ten times larger that needs the target operator's go-ahead to enter.",
      "In the workbench the sphere is twice the target's span, never less than 200 m in low orbit or 500 m in GEO; the ISS gets 250 m.",
    ],
    caption: "KOS 200 m · AE 2 km",
  },
  {
    title: "Designing the approach",
    figures: ["Five approaches by intent", "Per-burn R / V / H sliders", "CW solver to a V-bar station"],
    body: [
      "The operator chooses by intent, and each choice becomes an ordinary burn plan to edit burn by burn, with per-burn radial, in-track and cross-track sliders and a CW solver to a chosen V-bar station.",
    ],
    caption: "Walking safety ellipse",
    extra: "approaches",
  },
  {
    title: "The safety review",
    figures: ["200 Monte-Carlo runs", "2 % · 1° · 5 m errors", "99.7th-percentile closest approach"],
    body: [
      "Every check is computed from the plan, so editing a burn changes the verdict: Δv budget, thruster limits, closest approach to the keep-out sphere, and passive safety, where every later burn is assumed to fail and the free drift must stay clear for two orbits.",
      "200 Monte-Carlo runs add 2 % burn error, 1° pointing error and 5 m navigation error and report the 99.7th-percentile closest approach. The workbench adds differential drag, model validity (±45 m over 7 orbits in low orbit, ±25 m over 4 in GEO), lighting at closest approach and approach-ellipsoid entry.",
    ],
    caption: "200 runs · 2 % · 1° · 5 m",
  },
  {
    title: "Handing over to Vulcan",
    figures: ["Camera + lidar in LEO", "Angles-only at GEO, lidar under 5 km", "Fix scaled ×1 to ×4"],
    body: [
      "Vulcan, the servicer's onboard computer as modelled in the software, re-propagates the plan against its own relative navigation and re-runs the checks.",
      "If a check fails, it adds the smallest cross-track Δv to a single burn that keeps every free drift outside the keep-out sphere, an eccentricity/inclination-separated safety ellipse. Cross-track motion is decoupled in the CW equations, so every later burn stays valid. The workbench scales the fix ×1 to ×4 until the Monte-Carlo runs clear too.",
    ],
    caption: "Smallest cross-track Δv · ×1 to ×4",
  },
  {
    title: "Execute and inspect",
    figures: ["Space Camera Simulator", "Stars or Earth behind"],
    body: [
      "The plan is flown and the Space Camera Simulator renders what the servicer's camera sees: EarthCARE tumbling, against stars or the Earth.",
      "The target is a generic box-wing bus sized from public dimensions, not a model of the real spacecraft.",
    ],
    caption: "Box-wing stand-in · tumbling",
  },
  {
    title: "The rendered film",
    figures: ["1920 × 1080 · H.264 · 30 fps", "240 / 720 / 1,440 frames"],
    body: [
      "Any plan becomes an MP4: the console's 3D LVLH view on the left with ADCS strips, the simulated camera frame on the right with a reticle placed from ground truth.",
    ],
    caption: "Two halves · 8, 24 or 48 s",
    extra: "film",
  },
];

/**
 * Figures never break from their units: a thin no-break space between a
 * number and its unit, and ranges such as "×1 to ×4" held on one line.
 */
const UNIT = /(\d) (?=(?:h|km|m|s|m\/s|km\/s|UTC|hours|points|orbits|frames|fps)\b|%)/g;
const nb = (t: string) => t.replace(UNIT, "$1\u202f").replace(/ to ×/g, "\u00a0to\u00a0×");

const SCENES: Scene[] = RAW_SCENES.map((sc) => ({
  ...sc,
  figures: sc.figures.map(nb),
  body: sc.body.map(nb),
  caption: nb(sc.caption),
}));

const APPROACHES: [string, string][] = ([
  ["Imaging", "A walking safety ellipse that circles the target's track without crossing it until every side has been seen."],
  ["Engagement", "Radial hops down the V-bar to a hold with a steady line of sight."],
  ["Fuel-efficient", "Two small tangential burns and a slow drift, the cheapest, but it drifts past if the braking burn fails."],
  ["Lowest risk", "The safety ellipse stopped short, with the largest margin."],
  ["Operator's draft", "Hops between V-bar stations, the last leg flown slowly to save Δv."],
] as [string, string][]).map(([k, v]) => [k, nb(v)]);

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The steps layout: heading, lede and one sticky diagram plate on the left,
 * the twelve scenes on the right. The scene crossing the middle of the
 * viewport is the active one; scroll stays native in both directions.
 */
export default function RpoStory() {
  const [active, setActive] = useState(1);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.scene));
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  const sc = SCENES[active - 1];

  return (
    <section id="rpo" className="arq-section arq-rpo" aria-labelledby="rpo-title">
      <div className="arq-rpo__head" data-reveal="rise">
        <span className="arq-label arq-label--accent">The RPO story</span>
        <h2 className="arq-h2" id="rpo-title">
          From anomaly to approach, <span className="arq-italic">in twelve computed scenes.</span>
        </h2>
        <p className="arq-lede">
          A demonstration event computed end to end by the software. EarthCARE is a public target chosen for the exercise;{" "}
          <em className="arq-accent">the anomaly is a scenario</em>, not a real ESA event.
        </p>
      </div>

      <div className="arq-rpo__stage">
        <figure className="arq-rpo__plate" data-reveal="plate">
          <RpoDiagram scene={active as RpoScene} className="arq-rpo__canvas" />
          <span className="arq-rpo__index" aria-hidden="true">
            {pad(active)}
          </span>
          <figcaption className="arq-caps arq-rpo__caps">
            <span className="arq-label">
              <span className="sr-only">Scene {active}: </span>
              {sc.caption}
            </span>
            <span className="arq-label arq-label--accent">Schematic · not to scale</span>
          </figcaption>
        </figure>
      </div>

      <ol className="arq-rpo__rows">
        {SCENES.map((s, i) => (
          <li
            key={s.title}
            id={`rpo-${pad(i + 1)}`}
            ref={(el) => {
              rows.current[i] = el;
            }}
            data-scene={i + 1}
            data-active={active === i + 1 ? "" : undefined}
            className="arq-rpo__row"
          >
            <span className="arq-rpo__num" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <ul className="arq-rpo__figs" aria-label="Key figures">
              {s.figures.map((f) => (
                <li key={f} className="arq-label">
                  {f}
                </li>
              ))}
            </ul>
            <div className="arq-rpo__text" data-reveal="rise">
              <h3 className="arq-h3">
                <span className="sr-only">Scene {i + 1}: </span>
                {s.title}
              </h3>
              {s.body.map((b) => (
                <p key={b} className="arq-body">
                  {b}
                </p>
              ))}
              {s.extra === "approaches" ? (
                <dl className="arq-rpo__approaches">
                  {APPROACHES.map(([k, v]) => (
                    <div key={k}>
                      <dt className="arq-label">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {s.extra === "film" ? (
                <a className="arq-label arq-textlink arq-textlink--accent" href="#film">
                  See how the film is made
                  <ArrowRight size={14} aria-hidden="true" className="arq-arrow" />
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
