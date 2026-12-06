"use client";

import { useEffect, useRef, useState } from "react";

// One spacecraft against a fleet, told on a turning globe. Scroll moves through
// four steps; the canvas adds or removes spacecraft and the coverage figure is
// computed from the simulation each frame (share of points on the globe inside
// at least one spacecraft's footprint). The constellation is illustrative: a
// Walker-style shell chosen to read well, not Arqus's flight architecture.

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const DOTS = 2400;
const PLANES = 8;
const PER_PLANE = 12;
const INC = 53 * RAD;
const FOOTPRINT = 21 * RAD; // Earth-central half-angle of one footprint
const COS_FP = Math.cos(FOOTPRINT);
const ORBIT_R = 1.16; // orbit radius drawn, in globe radii

type Step = { count: number; lost: boolean; title: string; body: string };

export const FLEET_STEPS: Step[] = [
  {
    count: 1,
    lost: false,
    title: "One spacecraft sees a sliver.",
    body: "However capable, a single satellite watches one patch of Earth at a time and leaves the rest of the world dark.",
  },
  {
    count: 48,
    lost: false,
    title: "A fleet sees the world.",
    body: "Spread across orbital planes, many spacecraft hold the whole globe in view at once.",
  },
  {
    count: 48,
    lost: true,
    title: "Lose one. The fleet holds.",
    body: "No single point of failure. Take a spacecraft away and the coverage barely moves.",
  },
  {
    count: 96,
    lost: false,
    title: "Scale by launching more.",
    body: "Capability grows by adding spacecraft, not by redesigning one. That is how a fleet goes global, fast.",
  },
];

type V3 = [number, number, number];

function fibonacciSphere(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const t = g * i;
    out[i * 3] = Math.cos(t) * r;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(t) * r;
  }
  return out;
}

/** Order spacecraft so the first ones are spread across planes and phases. */
function launchOrder(): { plane: number; slot: number }[] {
  const order: { plane: number; slot: number }[] = [];
  for (let k = 0; k < PER_PLANE; k++) {
    const slot = (k * 5) % PER_PLANE; // stride through the plane
    for (let p = 0; p < PLANES; p++) order.push({ plane: (p * 3) % PLANES, slot });
  }
  return order;
}

/** Position of a spacecraft on its circular orbit, unit sphere frame. */
function satPos(plane: number, slot: number, t: number): V3 {
  const raan = (plane / PLANES) * TAU;
  const phase = (slot / PER_PLANE) * TAU + (plane / PLANES) * (TAU / PER_PLANE) * 0.5 + t;
  const xo = Math.cos(phase);
  const yo = Math.sin(phase);
  // rotate by inclination about x, then by RAAN about the polar (y) axis
  const x1 = xo;
  const y1 = yo * Math.sin(INC);
  const z1 = yo * Math.cos(INC);
  return [x1 * Math.cos(raan) + z1 * Math.sin(raan), y1, -x1 * Math.sin(raan) + z1 * Math.cos(raan)];
}

export default function FleetScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [hud, setHud] = useState({ count: 1, coverage: 0 });
  const stepRef = useRef(0);
  const stepEls = useRef<(HTMLDivElement | null)[]>([]);

  // Which step is in the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.step);
            stepRef.current = i;
            setStep(i);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepEls.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = fibonacciSphere(DOTS);
    const order = launchOrder();
    const covered = new Uint8Array(DOTS);
    const styles = getComputedStyle(canvas);
    const ink = styles.getPropertyValue("--ink").trim() || "#f0ebde";
    const lit = styles.getPropertyValue("--fleet-lit").trim() || ink;
    const lostColor = styles.getPropertyValue("--fleet-lost").trim() || "#db2425";

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let shown = 1; // eased spacecraft count
    let lostFade = 0;
    let last = performance.now();
    let spin = 0.6;
    let orbitT = 0;
    let hudTick = 0;
    // with reduced motion the loop stops once settled; restart it on change
    const restart = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    // resizing clears the canvas, so draw again (matters when the loop is idle)
    const ro = new ResizeObserver(() => {
      resize();
      restart();
    });
    ro.observe(canvas);

    // view: tilt the globe toward the viewer, spin about its polar axis
    const tilt = -18 * RAD;
    // start turned so the first spacecraft, ahead in its orbit, faces the viewer
    {
      const first = satPos(order[0].plane, order[0].slot, orbitT + 0.6);
      spin = Math.atan2(-first[0], first[2]);
    }
    const project = (v: V3, R: number, cx: number, cy: number) => {
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const x = v[0] * cs + v[2] * sn;
      const z0 = -v[0] * sn + v[2] * cs;
      const y = v[1] * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z = v[1] * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x * R, y: cy - y * R, z };
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = FLEET_STEPS[stepRef.current];
      if (!reduce) {
        spin += dt * 0.12;
        orbitT += dt * 0.18;
      }
      const k = reduce ? 1 : 1 - Math.pow(0.02, dt);
      shown += (target.count - shown) * k;
      if (Math.abs(target.count - shown) < 0.02) shown = target.count;
      lostFade += ((target.lost ? 1 : 0) - lostFade) * k;

      const n = Math.max(1, Math.round(shown));
      const lostIdx = 7; // a spacecraft in the middle of the pack
      const sats: { p: V3; alive: boolean; idx: number }[] = [];
      for (let i = 0; i < n; i++) {
        const o = order[i];
        sats.push({ p: satPos(o.plane, o.slot, orbitT), alive: !(target.lost && i === lostIdx), idx: i });
      }

      // coverage
      covered.fill(0);
      let count = 0;
      for (let d = 0; d < DOTS; d++) {
        const dx = dots[d * 3], dy = dots[d * 3 + 1], dz = dots[d * 3 + 2];
        for (let s = 0; s < sats.length; s++) {
          if (!sats[s].alive) continue;
          const p = sats[s].p;
          if (dx * p[0] + dy * p[1] + dz * p[2] > COS_FP) {
            covered[d] = 1;
            count++;
            break;
          }
        }
      }

      // draw
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.4;
      const cx = w / 2;
      const cy = h / 2;

      // limb
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();

      // globe dots, front hemisphere only
      const ds = Math.max(1.1, R / 170);
      for (let d = 0; d < DOTS; d++) {
        const q = project([dots[d * 3], dots[d * 3 + 1], dots[d * 3 + 2]], R, cx, cy);
        if (q.z < 0) continue;
        const edge = 0.35 + 0.65 * q.z;
        if (covered[d]) {
          ctx.fillStyle = lit;
          ctx.globalAlpha = 0.95 * edge;
          ctx.fillRect(q.x - ds, q.y - ds, ds * 2, ds * 2);
        } else {
          ctx.fillStyle = ink;
          ctx.globalAlpha = 0.16 * edge;
          ctx.fillRect(q.x - ds * 0.6, q.y - ds * 0.6, ds * 1.2, ds * 1.2);
        }
      }

      // spacecraft: back ones dim behind, front ones bright with a nadir line
      for (const s of sats) {
        const q = project([s.p[0] * ORBIT_R, s.p[1] * ORBIT_R, s.p[2] * ORBIT_R], R, cx, cy);
        const behind = q.z < 0 && Math.hypot(q.x - cx, q.y - cy) < R;
        if (behind) continue;
        const a = q.z < 0 ? 0.35 : 1;
        if (!s.alive) {
          ctx.strokeStyle = lostColor;
          ctx.globalAlpha = lostFade;
          ctx.lineWidth = 1.6;
          const r = 7;
          ctx.beginPath();
          ctx.moveTo(q.x - r, q.y - r);
          ctx.lineTo(q.x + r, q.y + r);
          ctx.moveTo(q.x + r, q.y - r);
          ctx.lineTo(q.x - r, q.y + r);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(q.x, q.y, 13, 0, TAU);
          ctx.stroke();
          continue;
        }
        if (q.z >= 0) {
          const g = project(s.p, R, cx, cy);
          ctx.strokeStyle = ink;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(g.x, g.y);
          ctx.stroke();
        }
        ctx.fillStyle = ink;
        ctx.globalAlpha = a;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(Math.PI / 4);
        const size = n === 1 ? 5 : 2.6;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (++hudTick % 6 === 0 || reduce) {
        setHud({ count: n - (target.lost ? 1 : 0), coverage: Math.round((count / DOTS) * 100) });
      }
      if (!reduce || Math.abs(target.count - shown) > 0) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("lp-fleet-step", restart);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("lp-fleet-step", restart);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new Event("lp-fleet-step"));
  }, [step]);

  return (
    <section className="lp-fleet" aria-labelledby="lp-fleet-title">
      <h2 id="lp-fleet-title" className="lp-display lp-fleet__head">
        A fleet, not a satellite.
      </h2>
      <div className="lp-fleet__body">
        <div className="lp-fleet__stage">
          <canvas
            ref={canvasRef}
            className="lp-fleet__canvas"
            role="img"
            aria-label={`Illustration: ${hud.count} spacecraft keep ${hud.coverage}% of the globe in view.`}
          />
          <dl className="lp-fleet__hud" aria-live="polite">
            <div>
              <dt>Spacecraft</dt>
              <dd>{hud.count}</dd>
            </div>
            <div>
              <dt>Globe in view</dt>
              <dd>{hud.coverage}%</dd>
            </div>
          </dl>
          <p className="lp-fleet__note">Illustrative constellation, not flight architecture.</p>
        </div>
        <ol className="lp-fleet__steps">
          {FLEET_STEPS.map((s, i) => (
            <li key={s.title}>
              <div
                ref={(el) => {
                  stepEls.current[i] = el;
                }}
                data-step={i}
                className={`lp-fleet__step${i === step ? " is-active" : ""}`}
              >
                <h3 className="lp-display lp-fleet__title">{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
