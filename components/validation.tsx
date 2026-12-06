"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

/* The Orekit 13 results, as reported in the user's validation section. */

const NB = " ";

const CHECKS: { check: string; result: string; detail: string }[] = [
  { check: "SGP4 implementation", result: `≤${NB}2 mm vs Orekit (29 cases)`, detail: "Reference: Vallado's SGP4 verification set." },
  { check: "Target ephemeris, 24 h", result: `17 m vs SGP4 in GCRF`, detail: "Was 634 km before the fixes." },
  { check: "Sun direction", result: `within 32″ of DE440`, detail: "Was 1,339″." },
  { check: "Eclipse entry and exit", result: `≤${NB}9.5 s`, detail: "Was 83 s; the remaining 1–9 s bias comes from the spherical Earth." },
  { check: "RK4 J2 transfer propagator, 24 h", result: "6.9 m", detail: "Integrated with the console's RK4 core over a day." },
  { check: "CW V-bar holds, 10 orbits, two-body", result: `0.02–0.14${NB}% of range`, detail: "Free holds at 0.5, 2, 5, 10 and 20 km." },
  {
    check: "CW closest-approach error, full force",
    result: `≤${NB}45 m LEO, ≤${NB}25 m GEO`,
    detail: "Full force: 21×21 gravity field, drag, Sun and Moon gravity, solar radiation pressure.",
  },
  {
    check: "Passive-safety verdicts",
    result: "48 of 50 plans agree with full force",
    detail:
      "Both disagreements are next to the ISS: the servicer's higher ballistic coefficient makes it drift about 250 m per orbit along-track, which CW does not model. The review now estimates it (2.68 km predicted vs 2.57 km in Orekit over ten orbits) and rejects plans whose margin it would use up.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function Validation() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (i: number) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section id="validation" className="arq-section arq-val" aria-labelledby="val-title">
      <div className="arq-val__left">
        <div data-reveal="rise">
          <span className="arq-label arq-label--accent">Validation</span>
          <h2 className="arq-h2" id="val-title">
            Checked against <span className="arq-italic">Orekit 13.</span>
          </h2>
          <p className="arq-lede">
            The console&apos;s own production code computes each case. The same cases are flown in Orekit 13, the open-source
            flight-dynamics library ESA and CNES use operationally, and judged against limits fixed before the run. 50
            proximity cases cover the ISS, EarthCARE, Sentinel-1A, Hubble and Meteosat-12, and the reference values are
            frozen into the automated tests, so <em className="arq-accent">every commit is checked</em>.
          </p>
        </div>
      </div>

      <ol className="arq-val__rows">
        {CHECKS.map((c, i) => {
          const isOpen = open.has(i);
          const id = `val-detail-${i + 1}`;
          return (
            <li key={c.check} className="arq-val__row" data-reveal="sequence" data-reveal-index={Math.min(i, 3)}>
              <span className="arq-label arq-label--accent">{pad(i + 1)}</span>
              <div className="arq-val__line">
                <h3 className="arq-val__check">{c.check}</h3>
                <p className="arq-val__result">{c.result}</p>
                <button
                  type="button"
                  className="arq-square arq-val__toggle"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => toggle(i)}
                >
                  <ChevronDown size={16} aria-hidden="true" />
                  <span className="sr-only">{isOpen ? "Hide" : "Show"} detail for {c.check}</span>
                </button>
              </div>
              <div className="arq-val__detail" id={id} data-open={isOpen ? "" : undefined}>
                <p className="arq-small">{c.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="arq-val__cards">
        <article className="arq-card" data-reveal="plate">
          <h3 className="arq-label arq-label--accent">Four errors found and fixed</h3>
          <ul className="arq-val__list">
            <li>
              <span>SGP4 output used as inertial</span>
              <span className="arq-label">634 km → 17 m</span>
            </li>
            <li>
              <span>Sun in the frame of date</span>
              <span className="arq-label">1,339″ → 32″</span>
            </li>
            <li>
              <span>Wrong propagation theory for catalogue targets</span>
              <span className="arq-label">Fixed</span>
            </li>
            <li>
              <span>Chaser placed off the target&apos;s orbit</span>
              <span className="arq-label">≈ 280 m per orbit</span>
            </li>
          </ul>
        </article>
        <article className="arq-card" data-reveal="plate" data-reveal-delay="80">
          <h3 className="arq-label arq-label--accent">Known limits</h3>
          <p className="arq-small">
            J2 is not in the relative-motion model. Against NASA&apos;s ISS ephemeris, public GP data is about 6 km off after
            24 h. Eclipse times are biased by 1–9 s because the console uses a spherical Earth. The infrared channel is not
            yet validated.
          </p>
          <p className="arq-small">
            Planned: the Schweighart–Sedwick J2 model with drag, operator ephemerides as target input, infrared validation
            and a live catalogue feed.
          </p>
          <a className="arq-btn arq-btn--secondary" href="mailto:contact@arqusaerospace.com?subject=Validation%20report">
            Ask for the validation report
          </a>
        </article>
      </div>
    </section>
  );
}
