"use client";

import { useEffect, useRef, useState } from "react";
import { MU, RE, eccentricAnomaly } from "@/lib/orbits/astro";

// The fleet argument, told in orbit rather than over the map. Fifty
// sentinels on highly elliptical, dispersed orbits sweep every regime from
// LEO to GEO; when something threatens, one of them is always close enough
// to turn onto an intercept. Scroll moves through four steps. Every position
// follows Kepler's equation and the "nearest" distance is measured from the
// simulation each frame. The orbits are illustrative, not flight architecture.

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

// Fully dispersed: ten planes of five, each plane its own tilt and its own
// apogee direction, so apogees fall all around the sky between LEO and GEO.
const PLANES = 10;
const PER_PLANE = 5;
const PLANE_INC = [8, 20, 35].map((d) => d * RAD);
const PLANE_ARGP = [0, 72, 144, 216, 288].map((d) => d * RAD);
const PERIGEE_ALT = 1000; // km
const APOGEE_ALT = 39500; // km
const RP = RE + PERIGEE_ALT;
const RA = RE + APOGEE_ALT;
const A = (RP + RA) / 2;
const E = (RA - RP) / (RA + RP);
const N = Math.sqrt(MU / (A * A * A)); // rad/s
const WARP = 900; // one ~12 h orbit in about 48 s
const GEO_R = RE + 35786;
const LEO_R = RE + 2000;

const VIEW_EL = 22 * RAD;
const VIEW_AZ = -24 * RAD;

type V3 = [number, number, number];

const raanOf = (plane: number) => plane * (360 / PLANES) * RAD;

type Step = { count: number; threat: boolean; lost: boolean; title: string; body: string };

export const FLEET_STEPS: Step[] = [
  {
    count: 1,
    threat: true,
    lost: false,
    title: "One satellite guards one orbit.",
    body: "A single spacecraft, however capable, is in the wrong place most of the time. Whatever moves elsewhere moves unanswered.",
  },
  {
    count: 50,
    threat: false,
    lost: false,
    title: "Fifty span LEO to GEO.",
    body: "Highly elliptical orbits, fully dispersed. Each sentinel sweeps from low orbit out past geostationary and back, so together they hold every regime.",
  },
  {
    count: 50,
    threat: true,
    lost: false,
    title: "One is always within reach.",
    body: "When something moves, the nearest sentinel is already close, ready to turn onto an intercepting trajectory.",
  },
  {
    count: 50,
    threat: true,
    lost: true,
    title: "Lose one. The next is already there.",
    body: "No single point of failure. Take a sentinel away and another closes in, and growing the fleet is only a matter of launching more.",
  },
];

function toEci(plane: number, xp: number, yp: number): V3 {
  const raan = raanOf(plane);
  const inc = PLANE_INC[plane % PLANE_INC.length];
  const argp = PLANE_ARGP[plane % PLANE_ARGP.length];
  const cO = Math.cos(raan), sO = Math.sin(raan);
  const cw = Math.cos(argp), sw = Math.sin(argp);
  const ci = Math.cos(inc), si = Math.sin(inc);
  return [
    (cO * cw - sO * sw * ci) * xp + (-cO * sw - sO * cw * ci) * yp,
    (sO * cw + cO * sw * ci) * xp + (-sO * sw + cO * cw * ci) * yp,
    sw * si * xp + cw * si * yp,
  ];
}

function satPosition(plane: number, slot: number, t: number): V3 {
  const M = (slot * (360 / PER_PLANE) + plane * 7.2) * RAD + N * t;
  const Ea = eccentricAnomaly(M, E);
  return toEci(plane, A * (Math.cos(Ea) - E), A * Math.sqrt(1 - E * E) * Math.sin(Ea));
}

/** Inertial → view: screen right, screen up, depth toward the viewer. */
function view([x, y, z]: V3): V3 {
  const ca = Math.cos(VIEW_AZ), sa = Math.sin(VIEW_AZ);
  const x1 = ca * x - sa * y;
  const y1 = sa * x + ca * y;
  const ce = Math.cos(VIEW_EL), se = Math.sin(VIEW_EL);
  return [y1, z * ce - x1 * se, x1 * ce + z * se];
}

const PATHS: V3[][] = Array.from({ length: PLANES }, (_, p) =>
  Array.from({ length: 241 }, (_, k) => {
    const Ea = (k / 240) * TAU;
    return view(toEci(p, A * (Math.cos(Ea) - E), A * Math.sqrt(1 - E * E) * Math.sin(Ea)));
  }),
);

const ring = (r: number): V3[] =>
  Array.from({ length: 181 }, (_, k) => view([r * Math.cos((k / 180) * TAU), r * Math.sin((k / 180) * TAU), 0]));
const GEO_RING = ring(GEO_R);
const LEO_RING = ring(LEO_R);

/** The first sentinels shown are spread across planes. */
const ORDER = Array.from({ length: PLANES * PER_PLANE }, (_, i) => ({ plane: i % PLANES, slot: Math.floor(i / PLANES) }));

const round100 = (n: number) => Math.round(n / 100) * 100;
const sentinelId = (i: number) => `SN-${String(i + 1).padStart(2, "0")}`;

type Row = { id: string; km: number; state: "intercept" | "lost" | "standby" };
type Hud = { count: number; nearest: number | null; rows: Row[] };

export default function FleetScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [hud, setHud] = useState<Hud>({ count: 1, nearest: null, rows: [] });
  const stepRef = useRef(0);
  const stepEls = useRef<(HTMLDivElement | null)[]>([]);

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
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(canvas);
    const ink = css.getPropertyValue("--ink").trim() || "#f0ebde";
    const threatColor = css.getPropertyValue("--fleet-threat").trim() || "#e8553f";
    const bg = css.getPropertyValue("--bg").trim() || "#0d0d0c";
    const font = css.getPropertyValue("--mono").trim() || "monospace";

    let raf = 0;
    let w = 0, h = 0, dpr = 1;
    let shown = 1;
    let threatFade = 0;
    let lostFade = 0;
    let arc = 0; // intercept line draw progress, 0..1
    let lastChaser = -1;
    let simT = 3.2 * 3600; // seconds into the simulation
    let last = performance.now();
    let tick = 0;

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
    const ro = new ResizeObserver(() => {
      resize();
      restart();
    });
    ro.observe(canvas);

    // A threat holding station in GEO, drifting with it.
    const threatAt = (t: number): V3 => {
      const a = 200 * RAD + (TAU / 86164) * t;
      return [GEO_R * Math.cos(a), GEO_R * Math.sin(a), 0];
    };

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = FLEET_STEPS[stepRef.current];
      if (!reduce) simT += dt * WARP;
      const k = reduce ? 1 : 1 - Math.pow(0.03, dt);
      shown += (target.count - shown) * k;
      if (Math.abs(target.count - shown) < 0.05) shown = target.count;
      threatFade += ((target.threat ? 1 : 0) - threatFade) * k;
      lostFade += ((target.lost ? 1 : 0) - lostFade) * k;

      const n = Math.max(1, Math.round(shown));
      const sats = ORDER.slice(0, n).map((o) => satPosition(o.plane, o.slot, simT));
      const threat = threatAt(simT);

      // nearest and runner-up to the threat
      let best = -1, second = -1, bd = Infinity, sd = Infinity;
      sats.forEach((p, i) => {
        const d = Math.hypot(p[0] - threat[0], p[1] - threat[1], p[2] - threat[2]);
        if (d < bd) {
          second = best; sd = bd; best = i; bd = d;
        } else if (d < sd) {
          second = i; sd = d;
        }
      });
      const lostIdx = target.lost ? best : -1;
      const chaser = target.lost ? second : best;
      const chaseDist = target.lost ? sd : bd;
      if (chaser !== lastChaser) {
        arc = 0;
        lastChaser = chaser;
      }
      arc = reduce ? 1 : Math.min(1, arc + dt * 0.8);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      const s = (Math.min(w, h) * 0.47) / RA;
      const cx = w / 2;
      const cy = h * 0.46;
      const P = (v: V3) => {
        const q = view(v);
        return { x: cx + q[0] * s, y: cy - q[1] * s, z: q[2] };
      };
      const line = (pts: V3[], alpha: number, dash: number[] = []) => {
        ctx!.setLineDash(dash);
        ctx!.globalAlpha = alpha;
        ctx!.beginPath();
        pts.forEach((q, i) => (i ? ctx!.lineTo(cx + q[0] * s, cy - q[1] * s) : ctx!.moveTo(cx + q[0] * s, cy - q[1] * s)));
        ctx!.stroke();
        ctx!.setLineDash([]);
      };

      // instrument grid: a few vertical hairlines, as on a plotting table
      // A callout: an elbow leader from the object to a small boxed label,
      // outlined or inverted, set in the pixel mono.
      const tag = (x: number, y: number, text: string, color: string, solid: boolean, side: number) => {
        ctx!.font = `11px ${font}`;
        const tw = ctx!.measureText(text).width + 12;
        // flip to the other side rather than run off the canvas
        if (side < 0 && x - 36 - tw < 4) side = 1;
        else if (side > 0 && x + 36 + tw > w - 4) side = -1;
        const ex = x + side * 22, ey = y - 22;
        const bx = side > 0 ? ex + 14 : ex - 14 - tw;
        ctx!.strokeStyle = color;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(x + side * 7, y - 7);
        ctx!.lineTo(ex, ey);
        ctx!.lineTo(ex + side * 14, ey);
        ctx!.stroke();
        if (solid) {
          ctx!.fillStyle = color;
          ctx!.fillRect(bx, ey - 9, tw, 18);
          ctx!.fillStyle = bg;
        } else {
          ctx!.strokeRect(bx + 0.5, ey - 8.5, tw - 1, 17);
          ctx!.fillStyle = color;
        }
        ctx!.textBaseline = "middle";
        ctx!.fillText(text, bx + 6, ey + 1);
        ctx!.textBaseline = "alphabetic";
      };

      ctx!.strokeStyle = ink;
      ctx!.lineWidth = 1;
      ctx!.globalAlpha = 0.07;
      ctx!.beginPath();
      for (const f of [0.08, 0.3, 0.335, 0.62, 0.86, 0.875]) {
        const x = Math.round(w * f) + 0.5;
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, h);
      }
      ctx!.stroke();

      line(GEO_RING, 0.3, [2, 5]);
      line(LEO_RING, 0.3, [2, 5]);
      const planesShown = n === 1 ? 1 : PLANES;
      for (let p = 0; p < planesShown; p++) line(PATHS[p], n === 1 ? 0.4 : 0.12);

      // Earth, to scale
      ctx!.fillStyle = ink;
      ctx!.globalAlpha = 0.9;
      ctx!.beginPath();
      ctx!.arc(cx, cy, RE * s, 0, TAU);
      ctx!.fill();

      ctx!.globalAlpha = 0.6;
      ctx!.font = `11px ${font}`;
      ctx!.textBaseline = "alphabetic";
      const gl = P([GEO_R * Math.cos(-0.55), GEO_R * Math.sin(-0.55), 0]);
      ctx!.fillText("GEO", gl.x + 6, gl.y);
      const ll = P([LEO_R * Math.cos(-0.9), LEO_R * Math.sin(-0.9), 0]);
      ctx!.fillText("LEO", ll.x + 6, ll.y + 4);

      // the threat
      const tq = P(threat);
      if (threatFade > 0.01) {
        ctx!.strokeStyle = threatColor;
        ctx!.fillStyle = threatColor;
        ctx!.globalAlpha = threatFade;
        ctx!.beginPath();
        ctx!.arc(tq.x, tq.y, 4, 0, TAU);
        ctx!.fill();
        const pulse = reduce ? 0.5 : (now / 1400) % 1;
        ctx!.globalAlpha = threatFade * (1 - pulse);
        ctx!.beginPath();
        ctx!.arc(tq.x, tq.y, 6 + pulse * 22, 0, TAU);
        ctx!.stroke();
        ctx!.globalAlpha = threatFade;
        tag(tq.x, tq.y, "UNKNOWN OBJECT", threatColor, false, -1);
      }

      // sentinels
      sats.forEach((p, i) => {
        const q = P(p);
        if (q.z < 0 && Math.hypot(q.x - cx, q.y - cy) < RE * s) return; // behind Earth
        if (i === lostIdx) {
          ctx!.strokeStyle = threatColor;
          ctx!.globalAlpha = lostFade;
          ctx!.lineWidth = 1.5;
          ctx!.beginPath();
          ctx!.moveTo(q.x - 6, q.y - 6);
          ctx!.lineTo(q.x + 6, q.y + 6);
          ctx!.moveTo(q.x + 6, q.y - 6);
          ctx!.lineTo(q.x - 6, q.y + 6);
          ctx!.stroke();
          ctx!.lineWidth = 1;
          ctx!.globalAlpha = lostFade;
          tag(q.x, q.y, "SIGNAL LOST", threatColor, false, 1);
          return;
        }
        const hot = threatFade > 0.01 && i === chaser;
        ctx!.fillStyle = ink;
        ctx!.globalAlpha = hot || n === 1 ? 1 : 0.85;
        ctx!.save();
        ctx!.translate(q.x, q.y);
        ctx!.rotate(Math.PI / 4);
        const r = hot || n === 1 ? 4.5 : 2.4;
        ctx!.fillRect(-r, -r, r * 2, r * 2);
        ctx!.restore();
        if (hot) {
          ctx!.strokeStyle = ink;
          ctx!.globalAlpha = threatFade;
          ctx!.beginPath();
          ctx!.arc(q.x, q.y, 11, 0, TAU);
          ctx!.stroke();
          // the intercept: a bowed dashed line drawn out toward the threat
          const mx = (q.x + tq.x) / 2 + (tq.y - q.y) * 0.18;
          const my = (q.y + tq.y) / 2 - (tq.x - q.x) * 0.18;
          ctx!.setLineDash([5, 5]);
          ctx!.globalAlpha = threatFade * 0.9;
          ctx!.beginPath();
          ctx!.moveTo(q.x, q.y);
          const steps = 40;
          for (let j = 1; j <= steps * arc; j++) {
            const u = j / steps;
            ctx!.lineTo(
              (1 - u) * (1 - u) * q.x + 2 * (1 - u) * u * mx + u * u * tq.x,
              (1 - u) * (1 - u) * q.y + 2 * (1 - u) * u * my + u * u * tq.y,
            );
          }
          ctx!.stroke();
          ctx!.setLineDash([]);
          ctx!.globalAlpha = threatFade;
          tag(q.x, q.y, `${sentinelId(i)} INTERCEPT`, ink, true, 1);
        }
      });
      ctx!.globalAlpha = 1;

      if (++tick % 8 === 0 || reduce) {
        let rows: Row[] = [];
        if (target.threat && n > 1) {
          rows = sats
            .map((p, i) => ({ i, d: Math.hypot(p[0] - threat[0], p[1] - threat[1], p[2] - threat[2]) }))
            .sort((a, b) => a.d - b.d)
            .slice(0, 4)
            .map(({ i, d }) => ({
              id: sentinelId(i),
              km: round100(d),
              state: i === lostIdx ? "lost" : i === chaser ? "intercept" : "standby",
            }));
        }
        setHud({ count: n - (target.lost ? 1 : 0), nearest: target.threat ? round100(chaseDist) : null, rows });
      }
      const settled = shown === target.count && Math.abs(threatFade - (target.threat ? 1 : 0)) < 0.01;
      if (!reduce || !settled) raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    document.fonts?.ready.then(restart);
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
            aria-label={`Illustration: ${hud.count} sentinels on elliptical orbits between LEO and GEO${
              hud.nearest !== null ? `; the nearest is ${hud.nearest.toLocaleString("en-GB")} km from the threat` : ""
            }.`}
          />
          <dl className="lp-fleet__hud" aria-live="polite">
            <div>
              <dt>Sentinels</dt>
              <dd>{hud.count}</dd>
            </div>
            <div>
              <dt>Nearest to threat</dt>
              <dd>
                {hud.nearest !== null ? (
                  <>
                    {hud.nearest.toLocaleString("en-GB")}
                    <small> km</small>
                  </>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
          {hud.rows.length ? (
            <ol className="lp-ledger-hud" aria-label="Nearest sentinels to the threat">
              {hud.rows.map((r) => (
                <li key={r.id} data-state={r.state}>
                  <span>{r.id}</span>
                  <span className="lp-ledger-hud__dots" aria-hidden="true" />
                  <span>{r.km.toLocaleString("en-GB")} KM</span>
                  <span className="lp-ledger-hud__state">{r.state === "intercept" ? "INTERCEPT" : r.state === "lost" ? "LOST" : "STANDBY"}</span>
                </li>
              ))}
            </ol>
          ) : null}
          <p className="lp-fleet__note">Illustrative orbits, not flight architecture.</p>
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
