"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MU, RE, eccentricAnomaly } from "@/lib/orbits/astro";

/* -------------------------------------------------------------------------- */
/*  The hero's symbol: an illustrative constellation of 50 sentinels on five   */
/*  highly elliptical planes around a true-scale Earth. Every point moves by   */
/*  Kepler's equation (fast through perigee, slow at apogee). It is a symbol,  */
/*  not Arqus's flight architecture, and the page labels it so.                */
/* -------------------------------------------------------------------------- */

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

const PLANES = 5;
const PER_PLANE = 10;
const PERIGEE_ALT = 1000; // km
const APOGEE_ALT = 39500; // km
const INC = 63.4 * RAD;
const ARGP = 270 * RAD;
const RP = RE + PERIGEE_ALT;
const RA = RE + APOGEE_ALT;
const A = (RP + RA) / 2;
const E = (RA - RP) / (RA + RP);
const N = Math.sqrt(MU / (A * A * A)); // rad/s
const PERIOD_H = TAU / N / 3600;
/** 720× time warp: one 12 h orbit in a minute. */
const WARP = 720;

/** Reference shells, as altitudes in km. A sphere seen from anywhere is a circle. */
const RINGS = [
  { alt: 2000, label: "LEO 2,000 km" },
  { alt: 20200, label: "MEO 20,200 km" },
  { alt: 35786, label: "GEO 35,786 km" },
];

/** Viewing direction: a little above the equator, turned off the first plane. */
const VIEW_EL = 24 * RAD;
const VIEW_AZ = -20 * RAD;

const BONE = "225, 224, 204";
const ORANGE = "#F07427";
const CANVAS = "#04050F";

type V3 = [number, number, number];

function planeRaan(p: number) {
  return p * 72 * RAD;
}

/** Perifocal (x, y) → inertial, km. */
function toEci(raan: number, xp: number, yp: number): V3 {
  const cO = Math.cos(raan), sO = Math.sin(raan);
  const cw = Math.cos(ARGP), sw = Math.sin(ARGP);
  const ci = Math.cos(INC), si = Math.sin(INC);
  return [
    (cO * cw - sO * sw * ci) * xp + (-cO * sw - sO * cw * ci) * yp,
    (sO * cw + cO * sw * ci) * xp + (-sO * sw + cO * cw * ci) * yp,
    sw * si * xp + cw * si * yp,
  ];
}

/** Position at mean anomaly M, km. */
function positionAt(raan: number, M: number): V3 {
  const Ea = eccentricAnomaly(M, E);
  const xp = A * (Math.cos(Ea) - E);
  const yp = A * Math.sqrt(1 - E * E) * Math.sin(Ea);
  return toEci(raan, xp, yp);
}

/** Inertial → view: screen x (right), screen up, depth towards the viewer. */
function view([x, y, z]: V3): V3 {
  const ca = Math.cos(VIEW_AZ), sa = Math.sin(VIEW_AZ);
  const x1 = ca * x - sa * y;
  const y1 = sa * x + ca * y;
  const ce = Math.cos(VIEW_EL), se = Math.sin(VIEW_EL);
  return [y1, z * ce - x1 * se, x1 * ce + z * se];
}

/** Each plane's path once, in view space (km). */
const PATH_STEPS = 360;
const PATHS: V3[][] = Array.from({ length: PLANES }, (_, p) => {
  const pts: V3[] = [];
  for (let k = 0; k <= PATH_STEPS; k++) {
    const Ea = (k / PATH_STEPS) * TAU;
    const xp = A * (Math.cos(Ea) - E);
    const yp = A * Math.sqrt(1 - E * E) * Math.sin(Ea);
    pts.push(view(toEci(planeRaan(p), xp, yp)));
  }
  return pts;
});

const EXTENT = (() => {
  let up = RE, down = RE, side = RE;
  for (const path of PATHS)
    for (const [x, y] of path) {
      up = Math.max(up, y);
      down = Math.max(down, -y);
      side = Math.max(side, Math.abs(x));
    }
  return { up, down, side };
})();

const fmt = (n: number) => Math.round(n).toLocaleString("en-GB");

function regime(alt: number) {
  if (alt < 2000) return "LEO";
  if (alt < 35586) return "MEO";
  if (alt <= 35986) return "GEO";
  return "Above GEO";
}

export type SatId = { plane: number; slot: number };

const designation = ({ plane, slot }: SatId) => `Sentinel ${plane + 1}-${String(slot + 1).padStart(2, "0")}`;

/** Mean anomaly of a satellite at simulated time t (s). */
const meanAnomaly = ({ plane, slot }: SatId, t: number) => (slot * 36 + plane * 7.2) * RAD + N * t;

type Layout = { w: number; h: number; cx: number; cy: number; s: number; compact: boolean };

/**
 * The canvas, its tooltip and its keyboard model. One focusable group:
 * Tab in, Left/Right through a plane, Up/Down between planes, Escape out.
 * Hover picks the nearest satellite within 16px, a tap within 24px.
 */
export default function ConstellationCanvas({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const nowRef = useRef<HTMLSpanElement | null>(null);
  const regimeRef = useRef<HTMLSpanElement | null>(null);

  const [selected, setSelected] = useState<SatId | null>(null);
  const [live, setLive] = useState("");
  const selectedRef = useRef<SatId | null>(null);
  const pinnedRef = useRef(false);
  const requestRef = useRef<() => void>(() => {});
  const screenRef = useRef<{ x: number; y: number; id: SatId; front: boolean }[]>([]);
  const simRef = useRef(0);

  const select = useCallback((id: SatId | null, pin = false) => {
    selectedRef.current = id;
    pinnedRef.current = id ? pin : false;
    setSelected(id);
    requestRef.current();
  }, []);

  // the readout for a newly chosen satellite, once, for screen readers
  useEffect(() => {
    if (!selected) {
      setLive("");
      return;
    }
    const alt = Math.hypot(...positionAt(planeRaan(selected.plane), meanAnomaly(selected, simRef.current))) - RE;
    setLive(
      `${designation(selected)}: perigee ${fmt(PERIGEE_ALT)} km, apogee ${fmt(APOGEE_ALT)} km, inclination 63.4°, period ${PERIOD_H.toFixed(1)} h, now ${fmt(alt)} km, ${regime(alt)}.`,
    );
  }, [selected]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let layout: Layout = { w: 0, h: 0, cx: 0, cy: 0, s: 1, compact: false };
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let drawStart = -1;
    let lastTip = 0;
    let tipFor = "";

    const measure = () => {
      const r = wrap.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const compact = w < 768;
      const medium = !compact && w < 1200;
      // where the Earth sits, and how much room the orbits have around it
      const fx = compact ? 0.5 : medium ? 0.66 : 0.62;
      // compact: the Earth sits where the envelope above and below balance,
      // leaving room under the rings for their labels
      const fy = compact ? (12 + (h - 40) * (EXTENT.up / (EXTENT.up + EXTENT.down))) / h : 0.55;
      const cx = w * fx;
      const cy = h * fy;
      const up = compact ? cy - 12 : cy - Math.max(100, h * 0.11);
      const down = h - cy - (compact ? 28 : h * 0.12);
      const side = compact ? w * 0.4 : Math.min(w * (fx - 0.47), w * (1 - fx) - 24);
      const s = Math.min(up / EXTENT.up, down / EXTENT.down, side / EXTENT.side);
      layout = { w, h, cx, cy, s, compact };
    };

    const project = (v: V3) => ({ x: layout.cx + v[0] * layout.s, y: layout.cy - v[1] * layout.s, d: v[2] });

    const draw = (now: number) => {
      const { w, h, cx, cy, s } = layout;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const sel = selectedRef.current;
      const t = simRef.current;
      const earthR = RE * s;

      // the load sequence: rings, then plane by plane, then the satellites
      const since = reduced.matches || drawStart < 0 ? 1e9 : now - drawStart;
      const ringAlpha = Math.min(1, since / 300);
      const planeProgress = (p: number) => Math.max(0, Math.min(1, (since - 150 - p * 120) / 420));
      const satAlpha = Math.max(0, Math.min(1, (since - 900) / 300));

      // reference shells
      ctx.lineWidth = 1;
      ctx.font = "500 10px Inter, sans-serif";
      ctx.textBaseline = "bottom";
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.8px";
      for (const ring of RINGS) {
        const r = (RE + ring.alt) * s;
        ctx.strokeStyle = `rgba(${BONE}, ${0.1 * ringAlpha})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.stroke();
        if (r > earthR * 2) {
          ctx.fillStyle = `rgba(${BONE}, ${0.42 * ringAlpha})`;
          // compact: the outer rings run past the field, so they share one key below
          if (!layout.compact) {
            const a = -Math.PI / 2 + 0.62;
            ctx.fillText(ring.label.toUpperCase(), cx + Math.cos(a) * r + 6, cy + Math.sin(a) * r - 2);
          }
        }
      }
      if (layout.compact) {
        // the ring key, in the strip kept clear under the orbit envelope
        ctx.fillStyle = `rgba(${BONE}, ${0.42 * ringAlpha})`;
        ctx.textAlign = "center";
        ctx.fillText(
          RINGS.filter((ring) => (RE + ring.alt) * s > earthR * 2).map((ring) => ring.label.toUpperCase()).join("  ·  "),
          cx,
          h - 6,
        );
        ctx.textAlign = "left";
      }

      // orbit paths: the half behind the Earth first, then the disc, then the half in front
      const pathPass = (front: boolean) => {
        for (let p = 0; p < PLANES; p++) {
          const prog = planeProgress(p);
          if (prog <= 0) continue;
          const active = sel?.plane === p;
          ctx.strokeStyle = active ? "rgba(240, 116, 39, 0.7)" : `rgba(${BONE}, 0.2)`;
          ctx.lineWidth = active ? 1.25 : 1;
          const path = PATHS[p];
          const end = Math.floor(prog * PATH_STEPS);
          ctx.beginPath();
          let open = false;
          for (let k = 0; k <= end; k++) {
            const pt = project(path[k]);
            const hidden = pt.d < 0 && Math.hypot(pt.x - cx, pt.y - cy) < earthR;
            const mine = front ? !hidden : hidden;
            if (!mine) {
              open = false;
              continue;
            }
            if (!open) {
              ctx.moveTo(pt.x, pt.y);
              open = true;
            } else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        }
      };
      pathPass(false);

      // the Earth, at true scale against the orbits
      ctx.fillStyle = CANVAS;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(${BONE}, 0.07)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${BONE}, 0.42)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // the plate's crosshair, through the Earth's centre
      ctx.strokeStyle = `rgba(${BONE}, 0.3)`;
      ctx.beginPath();
      ctx.moveTo(Math.round(cx) - 14, Math.round(cy) + 0.5);
      ctx.lineTo(Math.round(cx) + 14, Math.round(cy) + 0.5);
      ctx.moveTo(Math.round(cx) + 0.5, Math.round(cy) - 14);
      ctx.lineTo(Math.round(cx) + 0.5, Math.round(cy) + 14);
      ctx.stroke();

      pathPass(true);

      // the satellites
      const shown: { x: number; y: number; id: SatId; front: boolean }[] = [];
      let selPoint: { x: number; y: number } | null = null;
      let selAlt = 0;
      for (let p = 0; p < PLANES; p++) {
        for (let k = 0; k < PER_PLANE; k++) {
          const id = { plane: p, slot: k };
          const eci = positionAt(planeRaan(p), meanAnomaly(id, t));
          const pt = project(view(eci));
          const behind = pt.d < 0 && Math.hypot(pt.x - cx, pt.y - cy) < earthR;
          shown.push({ x: pt.x, y: pt.y, id, front: !behind });
          const isSel = sel && sel.plane === p && sel.slot === k;
          if (isSel) {
            selPoint = { x: pt.x, y: pt.y };
            selAlt = Math.hypot(...eci) - RE;
            continue;
          }
          ctx.fillStyle = `rgba(${BONE}, ${(behind ? 0.18 : 0.88) * satAlpha})`;
          ctx.fillRect(Math.round(pt.x) - 1.5, Math.round(pt.y) - 1.5, 3, 3);
        }
      }
      if (sel && selPoint) {
        ctx.fillStyle = ORANGE;
        ctx.fillRect(Math.round(selPoint.x) - 3, Math.round(selPoint.y) - 3, 6, 6);
        ctx.strokeStyle = ORANGE;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(selPoint.x) - 7.5, Math.round(selPoint.y) - 7.5, 15, 15);
      }
      screenRef.current = satAlpha > 0.5 ? shown : [];

      // the tooltip follows its satellite; the live altitude updates ten times a second
      const tip = tipRef.current;
      if (tip && sel && selPoint) {
        const key = designation(sel);
        if (now - lastTip > 100 || key !== tipFor) {
          tipFor = key;
          lastTip = now;
          if (nowRef.current) nowRef.current.textContent = `${fmt(selAlt)} km`;
          if (regimeRef.current) regimeRef.current.textContent = regime(selAlt);
        }
        if (w >= 480) {
          const tw = tip.offsetWidth;
          const th = tip.offsetHeight;
          let x = selPoint.x + 16;
          let y = selPoint.y - th - 12;
          if (x + tw > w - 12) x = selPoint.x - tw - 16;
          if (y < 76) y = selPoint.y + 16;
          if (y + th > h - 12) y = h - th - 12;
          tip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        } else tip.style.transform = "";
      }
    };

    const running = () => visible && document.visibilityState === "visible" && !reduced.matches;

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (running()) simRef.current += dt * WARP;
      draw(now);
      if (running()) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    requestRef.current = request;

    measure();
    drawStart = performance.now();
    request();

    const ro = new ResizeObserver(() => {
      measure();
      request();
    });
    ro.observe(wrap);

    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              if (visible) request();
            },
            { threshold: 0 },
          )
        : null;
    io?.observe(wrap);

    const onVisibility = () => {
      if (document.visibilityState === "visible") request();
    };
    const onPreference = () => request();
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onPreference);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onPreference);
      requestRef.current = () => {};
    };
  }, []);

  /** The nearest satellite to a point on the canvas, within a radius. */
  const nearest = (clientX: number, clientY: number, radius: number): SatId | null => {
    const r = canvasRef.current?.getBoundingClientRect();
    if (!r) return null;
    const x = clientX - r.left;
    const y = clientY - r.top;
    let best: SatId | null = null;
    let bestD = radius;
    for (const s of screenRef.current) {
      if (!s.front) continue;
      const d = Math.hypot(s.x - x, s.y - y);
      if (d <= bestD) {
        bestD = d;
        best = s.id;
      }
    }
    return best;
  };

  const down = useRef<{ x: number; y: number } | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || pinnedRef.current) return;
    const hit = nearest(e.clientX, e.clientY, 16);
    const cur = selectedRef.current;
    if (hit?.plane !== cur?.plane || hit?.slot !== cur?.slot) select(hit);
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && !pinnedRef.current) select(null);
  };
  const onPointerDown = (e: React.PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    const hit = nearest(e.clientX, e.clientY, e.pointerType === "mouse" ? 16 : 24);
    select(hit, Boolean(hit));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const cur = selectedRef.current ?? { plane: 0, slot: 0 };
    let next: SatId | null = null;
    if (e.key === "ArrowRight") next = { plane: cur.plane, slot: (cur.slot + 1) % PER_PLANE };
    else if (e.key === "ArrowLeft") next = { plane: cur.plane, slot: (cur.slot + PER_PLANE - 1) % PER_PLANE };
    else if (e.key === "ArrowDown") next = { plane: (cur.plane + 1) % PLANES, slot: cur.slot };
    else if (e.key === "ArrowUp") next = { plane: (cur.plane + PLANES - 1) % PLANES, slot: cur.slot };
    else if (e.key === "Escape") {
      if (selectedRef.current) {
        e.preventDefault();
        e.stopPropagation();
        select(null);
      }
      return;
    } else return;
    // the arrows belong to the constellation while it has focus, not to the page
    e.preventDefault();
    e.stopPropagation();
    if (!selectedRef.current) next = { plane: 0, slot: 0 };
    select(next, true);
  };

  return (
    <div ref={wrapRef} className={`arq-constellation ${className}`}>
      <div
        className="arq-constellation__field"
        role="group"
        aria-label="Illustrative constellation, 50 satellites"
        aria-describedby="constellation-help"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          // a keyboard arrival starts on the first satellite; a click picks its own
          if (!selectedRef.current && e.currentTarget.matches(":focus-visible")) select({ plane: 0, slot: 0 }, true);
        }}
        onBlur={() => {
          if (pinnedRef.current) select(null);
        }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <canvas ref={canvasRef} className="arq-constellation__canvas" aria-hidden="true" />
      </div>
      <p id="constellation-help" className="sr-only">
        Use the arrow keys to move between satellites: left and right within a plane, up and down between planes. Escape
        clears the selection.
      </p>
      <div
        ref={tipRef}
        className="arq-orbit-tip"
        data-open={selected ? "" : undefined}
        aria-hidden="true"
      >
        {selected ? (
          <>
            <span className="arq-orbit-tip__name">{designation(selected)}</span>
            <dl className="arq-orbit-tip__grid">
              <dt>Perigee</dt>
              <dd>{fmt(PERIGEE_ALT)} km</dd>
              <dt>Apogee</dt>
              <dd>{fmt(APOGEE_ALT)} km</dd>
              <dt>Inclination</dt>
              <dd>63.4°</dd>
              <dt>Period</dt>
              <dd>{PERIOD_H.toFixed(1)} h</dd>
              <dt>Now</dt>
              <dd>
                <span ref={nowRef}>—</span>
              </dd>
              <dt>Regime</dt>
              <dd>
                <span ref={regimeRef}>—</span>
              </dd>
            </dl>
          </>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
