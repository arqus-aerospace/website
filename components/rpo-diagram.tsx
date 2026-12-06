"use client";

import { useEffect, useRef } from "react";

/* -------------------------------------------------------------------------- */
/*  Schematic plates for the RPO story: what each scene computes, drawn as     */
/*  geometry in bone with one orange subject. Not to scale, and labelled so    */
/*  beside the canvas. Scenes 1-12 follow the EarthCARE event; "geo" is the    */
/*  Meteosat-12 proximity geometry.                                            */
/* -------------------------------------------------------------------------- */

export type RpoScene = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "geo";

const TAU = Math.PI * 2;
const BONE = "225, 224, 204";
const ORANGE = "#F07427";
const ORANGE_A = (a: number) => `rgba(240, 116, 39, ${a})`;
const bone = (a: number) => `rgba(${BONE}, ${a})`;

/** Text alternatives, one per scene. */
export const RPO_ALT: Record<string, string> = {
  "1": "Schematic: the Earth with EarthCARE's 395 km sun-synchronous orbit and the target marked.",
  "2": "Schematic: 32 Guardian servicers on SSO, LEO, MEO and highly elliptical orbits around the Earth.",
  "3": "Schematic: the 32 servicers screened; about 9 with an empty tank are dimmed and other infeasible ones struck out.",
  "4": "Schematic: GR-21 on its 550 km SSO orbit highlighted as the chosen responder.",
  "5": "Schematic: GR-21's 7-revolution transfer from departure burn B1 to the 50 km sphere around the target and the arrival burn B2.",
  "6": "Schematic: the view changes from Earth-centred to the target's LVLH frame, with R-bar, V-bar and H-bar axes and the 10 km V-bar hold point.",
  "7": "Schematic: the keep-out sphere of 200 m around the target and the approach ellipsoid ten times larger.",
  "8": "Schematic: the walking safety ellipse circling in towards the target, with the four other approaches faint.",
  "9": "Schematic: a cloud of 200 Monte-Carlo dispersion runs around the planned path, against the keep-out sphere.",
  "10": "Schematic: the original plan as a ghost, the failing drift path, and Vulcan's corrected plan.",
  "11": "Schematic: a simulated camera frame with a reticle around a generic box-wing bus.",
  "12": "Schematic: the two-half film layout, LVLH view with ADCS strips on the left and the camera frame with reticle on the right.",
  geo: "Schematic: Meteosat-12 at the origin with a 500 m keep-out sphere, a 5 km approach ellipsoid and V-bar stations at 7.5, 2.5 and 1 km.",
};

/** A small seeded generator, so the plates draw the same points every time. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
}

type Ctx = CanvasRenderingContext2D;
type Frame = { w: number; h: number; cx: number; cy: number; S: number };

function label(ctx: Ctx, text: string, x: number, y: number, color = bone(0.6), align: CanvasTextAlign = "left") {
  ctx.font = "500 10px Inter, sans-serif";
  if ("letterSpacing" in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = "0.8px";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text.toUpperCase(), x, y);
}

function circle(ctx: Ctx, x: number, y: number, r: number, stroke: string, dash: number[] = [], width = 1) {
  ctx.setLineDash(dash);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot: number, stroke: string, dash: number[] = [], from = 0, to = TAU) {
  ctx.setLineDash(dash);
  ctx.lineWidth = 1;
  ctx.strokeStyle = stroke;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, from, to);
  ctx.stroke();
  ctx.setLineDash([]);
}

function dot(ctx: Ctx, x: number, y: number, size: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}

function earth(ctx: Ctx, x: number, y: number, r: number, alpha = 1) {
  ctx.fillStyle = "#04050F";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = bone(0.07 * alpha);
  ctx.fill();
  circle(ctx, x, y, r, bone(0.45 * alpha));
}

/** A polyline from a parametric function, drawn up to a fraction of its length. */
function curve(ctx: Ctx, f: (t: number) => [number, number], stroke: string, progress = 1, steps = 240, dash: number[] = [], width = 1) {
  const end = Math.max(1, Math.floor(steps * progress));
  ctx.setLineDash(dash);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.beginPath();
  for (let i = 0; i <= end; i++) {
    const [x, y] = f(i / steps);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

/** A generic box-wing bus: a body and two arrays. */
function boxWing(ctx: Ctx, x: number, y: number, size: number, rot: number, stroke: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(-size * 0.22, -size * 0.22, size * 0.44, size * 0.44);
  ctx.beginPath();
  ctx.moveTo(-size * 0.22, 0);
  ctx.lineTo(-size * 0.34, 0);
  ctx.moveTo(size * 0.22, 0);
  ctx.lineTo(size * 0.34, 0);
  ctx.stroke();
  ctx.strokeRect(-size, -size * 0.14, size * 0.66, size * 0.28);
  ctx.strokeRect(size * 0.34, -size * 0.14, size * 0.66, size * 0.28);
  ctx.restore();
}

/* ---------------------------- the fleet scenes ---------------------------- */

type Sat = { x: number; y: number; kind: "sso" | "leo" | "heo" | "meo"; empty?: boolean; out?: boolean; gr21?: boolean };

function fleet(f: Frame): Sat[] {
  const { cx, cy, S } = f;
  const out: Sat[] = [];
  const r = rng(7);
  // 11 SSO: on a near-polar ring seen edge-on-ish
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.3;
    out.push({ x: cx + Math.cos(a) * S * 0.07, y: cy + Math.sin(a) * S * 0.17, kind: "sso", gr21: i === 2 });
  }
  // 7 LEO: a mid-inclination ring
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.9;
    const px = Math.cos(a) * S * 0.16;
    const py = Math.sin(a) * S * 0.07;
    out.push({ x: cx + px * Math.cos(0.5) - py * Math.sin(0.5), y: cy + px * Math.sin(0.5) + py * Math.cos(0.5), kind: "leo" });
  }
  // 1 MEO: 8,000 km circular
  out.push({ x: cx + S * 0.25 * Math.cos(-2.4), y: cy + S * 0.25 * Math.sin(-2.4), kind: "meo" });
  // 13 HEO, spread over four families of ellipses
  for (let i = 0; i < 13; i++) {
    const fam = i % 4;
    const rot = [-1.2, 0.4, 2.1, 3.3][fam];
    const t = 0.25 + r() * 0.5;
    const [x, y] = heoPoint(f, fam, rot, t);
    out.push({ x, y, kind: "heo" });
  }
  // about 9 with an empty tank after deployment and disposal, and others out of reach
  const empty = [3, 8, 12, 15, 20, 23, 26, 28, 31];
  const reach = [5, 10, 17, 22, 30];
  empty.forEach((k) => (out[k].empty = true));
  reach.forEach((k) => (out[k].out = true));
  return out;
}

const HEO = [
  { a: 0.27, e: 0.62 },
  { a: 0.3, e: 0.7 },
  { a: 0.33, e: 0.48 },
  { a: 0.25, e: 0.66 },
];

function heoPoint(f: Frame, fam: number, rot: number, t: number): [number, number] {
  const { a, e } = HEO[fam];
  const A = a * f.S;
  const B = A * Math.sqrt(1 - e * e);
  const th = t * TAU;
  const x = A * Math.cos(th) - A * e; // focus at the Earth
  const y = B * Math.sin(th);
  return [f.cx + x * Math.cos(rot) - y * Math.sin(rot), f.cy + x * Math.sin(rot) + y * Math.cos(rot)];
}

function fleetOrbits(ctx: Ctx, f: Frame, alpha = 1) {
  const { cx, cy, S } = f;
  ellipse(ctx, cx, cy, S * 0.07, S * 0.17, 0, bone(0.22 * alpha));
  ellipse(ctx, cx, cy, S * 0.16, S * 0.07, 0.5, bone(0.22 * alpha));
  circle(ctx, cx, cy, S * 0.25, bone(0.16 * alpha));
  [-1.2, 0.4, 2.1, 3.3].forEach((rot, fam) => {
    curve(ctx, (t) => heoPoint(f, fam, rot, t), bone(0.16 * alpha), 1, 160);
  });
  circle(ctx, cx, cy, S * 0.4, bone(0.08 * alpha), [2, 4]);
  label(ctx, "GEO", cx + S * 0.4 * Math.cos(-0.5) + 6, cy + S * 0.4 * Math.sin(-0.5), bone(0.4 * alpha));
}

function sceneFleet(ctx: Ctx, f: Frame, step: 2 | 3 | 4) {
  const { cx, cy, S } = f;
  fleetOrbits(ctx, f);
  earth(ctx, cx, cy, S * 0.055);
  const target = { x: cx + Math.cos(-1.1) * S * 0.07, y: cy + Math.sin(-1.1) * S * 0.17 };
  for (const s of fleet(f)) {
    if (step >= 3 && s.empty) {
      dot(ctx, s.x, s.y, 3, bone(0.15));
      continue;
    }
    if (step >= 3 && s.out) {
      ctx.strokeStyle = bone(0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - 3.5, s.y - 3.5);
      ctx.lineTo(s.x + 3.5, s.y + 3.5);
      ctx.moveTo(s.x + 3.5, s.y - 3.5);
      ctx.lineTo(s.x - 3.5, s.y + 3.5);
      ctx.stroke();
      continue;
    }
    if (step === 4 && s.gr21) continue;
    dot(ctx, s.x, s.y, 3, bone(step === 4 ? 0.35 : 0.85));
  }
  if (step === 4) {
    const g = fleet(f).find((s) => s.gr21)!;
    dot(ctx, g.x, g.y, 6, ORANGE);
    ctx.strokeStyle = ORANGE;
    ctx.strokeRect(Math.round(g.x) - 7.5, Math.round(g.y) - 7.5, 15, 15);
    label(ctx, "GR-21 · 550 km SSO", g.x + 14, g.y, ORANGE_A(0.95));
    circle(ctx, target.x, target.y, 4, bone(0.6));
    label(ctx, "EarthCARE", target.x + 10, target.y, bone(0.55));
  } else {
    dot(ctx, target.x, target.y, 6, ORANGE);
    label(ctx, "EarthCARE", target.x + 10, target.y, ORANGE_A(0.9));
  }
  if (step === 3) {
    label(ctx, "▪ tank empty   × no transfer in 48 h", cx, cy + S * 0.47, bone(0.5), "center");
  }
}

/* --------------------------- the transfer scenes -------------------------- */

const TARGET_ANGLE = -0.55;

function transferGeometry(f: Frame) {
  const { cx, cy, S } = f;
  const rT = S * 0.3;
  const target = { x: cx + Math.cos(TARGET_ANGLE) * rT, y: cy + Math.sin(TARGET_ANGLE) * rT };
  return { rT, target };
}

/** Seven revolutions spiralling from GR-21's orbit down to the aim point. */
function spiral(f: Frame, t: number): [number, number] {
  const { cx, cy, S } = f;
  const start = TARGET_ANGLE + 0.9;
  const ang = start + t * (7 * TAU - 0.9 + 0.12);
  const r = S * (0.375 - 0.071 * t);
  return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
}

function sceneTransfer(ctx: Ctx, f: Frame, p: number) {
  const { cx, cy, S } = f;
  const { rT, target } = transferGeometry(f);
  earth(ctx, cx, cy, S * 0.17);
  circle(ctx, cx, cy, rT, bone(0.35));
  circle(ctx, cx, cy, S * 0.375, bone(0.16), [2, 4]);
  label(ctx, "EarthCARE 395 km", cx - rT * 0.72, cy + rT * 0.78, bone(0.5), "right");
  label(ctx, "GR-21 550 km", cx - S * 0.31, cy - S * 0.27, bone(0.42), "right");
  curve(ctx, (t) => spiral(f, t), ORANGE_A(0.9), p, 900);
  const [bx, by] = spiral(f, 0);
  dot(ctx, bx, by, 5, bone(0.85));
  label(ctx, "B1 · T+6 h", bx + 10, by - 4, bone(0.7));
  const sphere = S * 0.045;
  circle(ctx, target.x, target.y, sphere, bone(0.55), [2, 3]);
  dot(ctx, target.x, target.y, 4, bone(0.9));
  label(ctx, "50 km sphere", target.x + sphere + 8, target.y + 2, bone(0.6));
  if (p >= 1) {
    const [ex, ey] = spiral(f, 1);
    dot(ctx, ex, ey, 6, ORANGE);
    label(ctx, "B2 · 10 km station", ex + 10, ey + 14, ORANGE_A(0.95));
  }
}

/* ----------------------------- the LVLH scenes ---------------------------- */

/** The target's frame: origin at the target, V-bar to the left (direction of travel), R-bar up. */
function axes(ctx: Ctx, f: Frame, p = 1, alpha = 1) {
  const { cx, cy, S } = f;
  const L = S * 0.46 * Math.min(1, p);
  ctx.strokeStyle = bone(0.45 * alpha);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + L, cy);
  ctx.lineTo(cx - L, cy);
  ctx.moveTo(cx, cy + L * 0.8);
  ctx.lineTo(cx, cy - L * 0.8);
  ctx.stroke();
  // H-bar runs into the page: drawn as a short oblique axis
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(cx - L * 0.32, cy + L * 0.32);
  ctx.lineTo(cx + L * 0.32, cy - L * 0.32);
  ctx.stroke();
  ctx.setLineDash([]);
  if (p > 0.85) {
    const a = alpha * Math.min(1, (p - 0.85) / 0.15);
    label(ctx, "V-bar", cx - L, cy - 10, bone(0.65 * a));
    label(ctx, "R-bar", cx + 8, cy - L * 0.8 + 4, bone(0.65 * a));
    label(ctx, "H-bar", cx + L * 0.32 + 6, cy - L * 0.32 - 6, bone(0.55 * a));
  }
}

function target(ctx: Ctx, f: Frame, alpha = 1) {
  boxWing(ctx, f.cx, f.cy, f.S * 0.035, 0, bone(0.8 * alpha));
}

function sceneFrameChange(ctx: Ctx, f: Frame, p: number) {
  const { cx, cy, S } = f;
  const { target: t } = transferGeometry(f);
  // the Earth-centred view eases onto the target and fades to 15%
  const zoomT = Math.min(1, p / 0.7);
  const k = 1 + zoomT * zoomT * 2.2;
  const fade = 1 - 0.85 * Math.min(1, p / 0.6);
  ctx.save();
  ctx.globalAlpha *= fade;
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.translate(-(cx + (t.x - cx) * zoomT), -(cy + (t.y - cy) * zoomT));
  earth(ctx, cx, cy, S * 0.17);
  circle(ctx, cx, cy, transferGeometry(f).rT, bone(0.35));
  ctx.restore();
  const axP = Math.max(0, (p - 0.35) / 0.65);
  if (axP > 0) {
    axes(ctx, f, axP);
    target(ctx, f, axP);
    // the approach from the 50 km sphere, re-expressed in LVLH: a drift that settles on the hold
    const hold = { x: cx - S * 0.36, y: cy };
    curve(
      ctx,
      (u) => {
        const s = 1 - u;
        const x = hold.x - S * 0.12 * s + S * 0.04 * Math.sin(u * TAU * 2) * s;
        const y = hold.y - S * 0.3 * s * s - S * 0.035 * (1 - Math.cos(u * TAU * 2)) * s;
        return [x, y];
      },
      bone(0.4),
      axP,
      200,
      [3, 3],
    );
    if (axP >= 1) {
      dot(ctx, hold.x, hold.y, 6, ORANGE);
      label(ctx, "Hold · 10 km behind", hold.x, hold.y + 16, ORANGE_A(0.95));
    }
  }
}

function keepOut(f: Frame) {
  return { kos: f.S * 0.09, ae: f.S * 0.3 };
}

function sceneSafety(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const { kos, ae } = keepOut(f);
  axes(ctx, f, 1, 0.6);
  ellipse(ctx, cx, cy, ae, ae * 0.82, 0, bone(0.45), [4, 4]);
  label(ctx, "Approach ellipsoid · 2 km", cx + ae * 0.72, cy + ae * 0.82 * 0.72 + 12, bone(0.6));
  circle(ctx, cx, cy, kos, ORANGE, [], 1.25);
  label(ctx, "Keep-out sphere · 200 m", cx + kos + 10, cy + kos + 6, ORANGE_A(0.95));
  target(ctx, f);
  dot(ctx, cx - S * 0.43, cy, 4, bone(0.7));
  label(ctx, "10 km hold", cx - S * 0.43, cy + 14, bone(0.55));
}

/** A walking safety ellipse: a 2:1 in-plane ellipse whose centre drifts in along the V-bar. */
function walkingEllipse(f: Frame, from: number, to: number, turns: number) {
  const { cx, cy, S } = f;
  const b = S * 0.085;
  return (t: number): [number, number] => {
    const c = from + (to - from) * t;
    const th = t * turns * TAU;
    return [cx - S * c + 2 * b * Math.sin(th), cy - b * Math.cos(th)];
  };
}

function hops(f: Frame, stations: number[]) {
  const { cx, cy, S } = f;
  return (t: number): [number, number] => {
    const n = stations.length - 1;
    const seg = Math.min(n - 1, Math.floor(t * n));
    const u = t * n - seg;
    const a = stations[seg];
    const b = stations[seg + 1];
    const x = cx - S * (a + (b - a) * u);
    const y = cy - Math.sin(u * Math.PI) * S * 0.06 * (a - b) * 3;
    return [x, y];
  };
}

function sceneApproaches(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const { kos } = keepOut(f);
  axes(ctx, f, 1, 0.45);
  circle(ctx, cx, cy, kos, bone(0.4));
  // the four others, faint
  curve(ctx, hops(f, [0.42, 0.2, 0.08]), bone(0.2));
  curve(ctx, (t) => [cx - S * (0.42 - 0.34 * t), cy + S * 0.05 * Math.sin(t * Math.PI)], bone(0.18), 1, 120, [2, 4]);
  curve(ctx, walkingEllipse(f, 0.42, 0.24, 2), bone(0.16), 1, 300);
  curve(ctx, hops(f, [0.42, 0.14, 0.042, 0.02]), bone(0.2), 1, 240, [4, 3]);
  // imaging: the walking safety ellipse, in orange
  curve(ctx, walkingEllipse(f, 0.42, 0, 3), ORANGE_A(0.95), 1, 600, [], 1.25);
  target(ctx, f);
  label(ctx, "Imaging · walking safety ellipse", cx - S * 0.46, cy - S * 0.2, ORANGE_A(0.95));
  label(ctx, "Engagement · fuel-efficient · lowest risk · draft", cx - S * 0.46, cy + S * 0.2, bone(0.45));
}

function sceneDispersion(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const { kos } = keepOut(f);
  axes(ctx, f, 1, 0.45);
  const path = hops(f, [0.42, 0.2, 0.13]);
  const r = rng(200);
  for (let i = 0; i < 200; i++) {
    const t = r();
    const [x, y] = path(t);
    const spread = S * (0.008 + 0.05 * t);
    dot(ctx, x + gauss(r) * spread, y + gauss(r) * spread * 0.8, 2, bone(0.55));
  }
  curve(ctx, path, bone(0.75));
  circle(ctx, cx, cy, kos, ORANGE, [], 1.25);
  label(ctx, "Keep-out sphere", cx + kos + 8, cy + kos + 4, ORANGE_A(0.95));
  label(ctx, "200 runs · 2 % · 1° · 5 m", cx - S * 0.46, cy - S * 0.22, bone(0.55));
  target(ctx, f);
}

function sceneVulcan(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const { kos } = keepOut(f);
  axes(ctx, f, 1, 0.4);
  circle(ctx, cx, cy, kos, bone(0.5));
  const draft = hops(f, [0.42, 0.14, 0.05]);
  curve(ctx, draft, bone(0.25), 1, 240, [3, 4]);
  // the free drift after a failed burn: it crosses the keep-out sphere
  const [dx, dy] = draft(1);
  curve(ctx, (t) => [dx + S * 0.13 * t, dy + S * 0.02 * Math.sin(t * Math.PI)], bone(0.7), 1, 60, [2, 3]);
  ctx.strokeStyle = bone(0.85);
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - kos * 0.2 - 4);
  ctx.lineTo(cx + 4, cy - kos * 0.2 + 4);
  ctx.moveTo(cx + 4, cy - kos * 0.2 - 4);
  ctx.lineTo(cx - 4, cy - kos * 0.2 + 4);
  ctx.stroke();
  label(ctx, "Free drift enters KOS", cx + S * 0.1, cy - S * 0.07, bone(0.65));
  // the corrected plan: the same stations, with a cross-track safety ellipse that never closes on the target
  const corrected = hops(f, [0.42, 0.14, 0.09]);
  curve(ctx, corrected, ORANGE_A(0.95), 1, 240, [], 1.25);
  ellipse(ctx, cx - S * 0.02, cy, S * 0.16, S * 0.12, 0, ORANGE_A(0.95));
  label(ctx, "Corrected · e/i-separated", cx - S * 0.46, cy + S * 0.2, ORANGE_A(0.95));
  label(ctx, "Ghost · original plan", cx - S * 0.46, cy - S * 0.17, bone(0.45));
  target(ctx, f);
}

function sceneCamera(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const fw = S * 0.86;
  const fh = fw * 0.66;
  const x0 = cx - fw / 2;
  const y0 = cy - fh / 2;
  const r = rng(11);
  for (let i = 0; i < 70; i++) dot(ctx, x0 + r() * fw, y0 + r() * fh, r() > 0.85 ? 2 : 1, bone(0.25 + r() * 0.4));
  ctx.strokeStyle = bone(0.4);
  ctx.lineWidth = 1;
  ctx.strokeRect(x0, y0, fw, fh);
  const c = 14;
  ctx.strokeStyle = bone(0.75);
  for (const [x, y, sx, sy] of [
    [x0, y0, 1, 1],
    [x0 + fw, y0, -1, 1],
    [x0, y0 + fh, 1, -1],
    [x0 + fw, y0 + fh, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x + sx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * c);
    ctx.stroke();
  }
  boxWing(ctx, cx, cy, S * 0.13, -0.42, bone(0.8));
  const rr = S * 0.17;
  circle(ctx, cx, cy, rr, ORANGE, [], 1.25);
  ctx.strokeStyle = ORANGE;
  ctx.beginPath();
  for (const a of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    ctx.moveTo(cx + Math.cos(a) * (rr - 6), cy + Math.sin(a) * (rr - 6));
    ctx.lineTo(cx + Math.cos(a) * (rr + 8), cy + Math.sin(a) * (rr + 8));
  }
  ctx.stroke();
  label(ctx, "Tumbling · about 1.8°/s", x0 + 10, y0 + fh - 12, bone(0.6));
  label(ctx, "Box-wing stand-in", x0 + fw - 10, y0 + 14, bone(0.5), "right");
}

function sceneFilm(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const fw = S * 0.94;
  const fh = (fw * 9) / 16;
  const x0 = cx - fw / 2;
  const y0 = cy - fh / 2;
  const head = fh * 0.1;
  ctx.strokeStyle = bone(0.45);
  ctx.lineWidth = 1;
  ctx.strokeRect(x0, y0, fw, fh);
  ctx.beginPath();
  ctx.moveTo(x0, y0 + head);
  ctx.lineTo(x0 + fw, y0 + head);
  ctx.moveTo(cx, y0 + head);
  ctx.lineTo(cx, y0 + fh);
  ctx.stroke();
  label(ctx, "Title · T+ clock · plan phase", x0 + 6, y0 + head / 2, bone(0.55));
  // left: the LVLH view and three ADCS strips
  const lx = x0 + fw * 0.25;
  const ly = y0 + head + (fh - head) * 0.34;
  ctx.strokeStyle = bone(0.35);
  ctx.beginPath();
  ctx.moveTo(x0 + 8, ly);
  ctx.lineTo(cx - 8, ly);
  ctx.moveTo(lx, y0 + head + 8);
  ctx.lineTo(lx, ly + (fh - head) * 0.22);
  ctx.stroke();
  ellipse(ctx, lx, ly, fw * 0.09, fw * 0.045, 0, bone(0.6));
  const stripTop = y0 + head + (fh - head) * 0.62;
  const stripH = ((fh - head) * 0.36) / 3;
  const r = rng(5);
  for (let i = 0; i < 3; i++) {
    const sy = stripTop + i * stripH;
    ctx.strokeStyle = bone(0.18);
    ctx.strokeRect(x0 + 6, sy + 2, fw / 2 - 12, stripH - 4);
    let v = 0.5;
    curve(
      ctx,
      (t) => {
        v = Math.max(0.1, Math.min(0.9, v + (r() - 0.5) * 0.08));
        return [x0 + 8 + t * (fw / 2 - 16), sy + 2 + (stripH - 4) * (i === 0 ? 0.2 + 0.6 * t : v)];
      },
      bone(0.5),
      1,
      60,
    );
  }
  label(ctx, "Range · boresight · rate", x0 + 6, y0 + fh + 12, bone(0.5));
  // right: the camera frame, its reticle and the eclipse banner
  const rx = cx + fw / 4;
  const ry = y0 + head + (fh - head) / 2;
  boxWing(ctx, rx, ry, fw * 0.05, 0.3, bone(0.6));
  circle(ctx, rx, ry, fw * 0.085, ORANGE, [], 1.25);
  ctx.strokeStyle = bone(0.5);
  ctx.strokeRect(rx - fw * 0.17, y0 + fh - (fh - head) * 0.2, fw * 0.34, (fh - head) * 0.11);
  label(ctx, "Target in Earth's shadow", rx, y0 + fh - (fh - head) * 0.145, bone(0.7), "center");
  label(ctx, "1920 × 1080 · H.264 · 30 fps", x0 + fw, y0 + fh + 12, bone(0.5), "right");
}

function sceneGeo(ctx: Ctx, f: Frame) {
  const { cx, cy, S } = f;
  const L = S * 0.48;
  ctx.strokeStyle = bone(0.45);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx + L * 0.4, cy);
  ctx.lineTo(cx - L, cy);
  ctx.moveTo(cx, cy - L * 0.62);
  ctx.lineTo(cx, cy + L * 0.62);
  ctx.stroke();
  label(ctx, "V-bar", cx - L, cy - 12, bone(0.6));
  label(ctx, "R-bar", cx + 8, cy - L * 0.62 + 4, bone(0.6));
  const ae = S * 0.32;
  ellipse(ctx, cx, cy, ae, ae * 0.84, 0, bone(0.45), [4, 4]);
  label(ctx, "AE 5 km", cx + ae * 0.6, cy - ae * 0.84 * 0.8 - 8, bone(0.6));
  const kos = S * 0.065;
  circle(ctx, cx, cy, kos, bone(0.7));
  label(ctx, "KOS 500 m", cx + kos + 8, cy + kos + 6, bone(0.65));
  boxWing(ctx, cx, cy, S * 0.03, 0, bone(0.8));
  // V-bar stations, behind the target
  const stations = [
    { km: "7.5 km", x: 0.44, first: true, dy: 16 },
    { km: "2.5 km", x: 0.24, dy: 16 },
    { km: "1 km", x: 0.12, dy: -16 },
  ];
  for (const s of stations) {
    const x = cx - S * s.x;
    if (s.first) {
      dot(ctx, x, cy, 7, ORANGE);
      label(ctx, s.km, x, cy + 16, ORANGE_A(0.95), "center");
      label(ctx, "GR-05", x, cy + 30, ORANGE_A(0.95), "center");
    } else {
      dot(ctx, x, cy, 5, bone(0.85));
      label(ctx, s.km, x, cy + s.dy, bone(0.65), "center");
    }
  }
}

function drawScene(ctx: Ctx, f: Frame, scene: RpoScene, p: number) {
  switch (scene) {
    case 1: {
      const { cx, cy, S } = f;
      const R = S * 0.3;
      earth(ctx, cx, cy, R);
      const rx = R * 1.062 * 0.34;
      const ry = R * 1.062;
      // the far half of the orbit passes behind the disc
      ellipse(ctx, cx, cy, rx, ry, 0.14, bone(0.55), [], -Math.PI / 2, Math.PI / 2);
      ellipse(ctx, cx, cy, rx, ry, 0.14, bone(0.12), [], Math.PI / 2, (3 * Math.PI) / 2);
      const a = -0.9;
      const px = cx + rx * Math.cos(a) * Math.cos(0.14) - ry * Math.sin(a) * Math.sin(0.14);
      const py = cy + rx * Math.cos(a) * Math.sin(0.14) + ry * Math.sin(a) * Math.cos(0.14);
      dot(ctx, px, py, 6, ORANGE);
      ctx.strokeStyle = ORANGE;
      ctx.strokeRect(Math.round(px) - 7.5, Math.round(py) - 7.5, 15, 15);
      label(ctx, "EarthCARE · NORAD 59908", px + 14, py - 4, ORANGE_A(0.95));
      label(ctx, "Attitude lost 08:52 UTC", px + 14, py + 10, bone(0.6));
      label(ctx, "395 km SSO · 97.0°", cx, cy + R + 22, bone(0.55), "center");
      return;
    }
    case 2:
    case 3:
    case 4:
      return sceneFleet(ctx, f, scene);
    case 5:
      return sceneTransfer(ctx, f, p);
    case 6:
      return sceneFrameChange(ctx, f, p);
    case 7:
      return sceneSafety(ctx, f);
    case 8:
      return sceneApproaches(ctx, f);
    case 9:
      return sceneDispersion(ctx, f);
    case 10:
      return sceneVulcan(ctx, f);
    case 11:
      return sceneCamera(ctx, f);
    case 12:
      return sceneFilm(ctx, f);
    case "geo":
      return sceneGeo(ctx, f);
  }
}

/** Scenes that draw themselves in, and for how long. */
const DRAW_MS: Partial<Record<string, number>> = { "5": 800, "6": 800 };
const FADE_MS = 500;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The plate's canvas. Changing `scene` cross-fades to the new geometry in
 * 500ms; scenes 5 and 6 then draw in over 800ms. Reduced motion swaps
 * straight to each final frame. Nothing runs between transitions.
 *
 * Every mount, resize and scene change paints synchronously, so the bitmap
 * is never left empty while it waits for an animation frame (resizing a
 * canvas clears it). A transition that is cut short, by the plate leaving
 * the screen or by a throttled frame clock, settles on the complete final
 * frame instead of stopping half faded.
 */
export default function RpoDiagram({ scene, className = "", centerY = 0.46 }: { scene: RpoScene; className?: string; centerY?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const state = useRef<{ from: RpoScene | null; to: RpoScene; t0: number }>({ from: null, to: scene, t0: -1 });
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const s = state.current;
    if (s.to === scene) return;
    s.from = s.to;
    s.to = scene;
    s.t0 = performance.now();
    kick.current();
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // A small CPU-backed canvas: the browser never evicts its bitmap the way
    // it can drop GPU canvases far down a long page or a tall capture.
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = true;
    let frame: Frame = { w: 1, h: 1, cx: 0, cy: 0, S: 1 };
    let dpr = 1;

    const measure = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const S = Math.min(w * 0.96, h * 0.86);
      frame = { w, h, cx: w / 2, cy: h * centerY, S };
    };

    let ticked = false;
    const render = (now: number) => {
      raf = 0;
      ticked = true;
      const s = state.current;
      const { w, h } = frame;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const instant = reduced.matches || s.t0 < 0;
      const since = instant ? 1e9 : now - s.t0;
      const fade = easeInOut(Math.min(1, since / FADE_MS));
      const drawMs = DRAW_MS[String(s.to)];
      const p = drawMs ? Math.min(1, Math.max(0, (since - FADE_MS * 0.4) / drawMs)) : 1;
      // The incoming scene is always drawn at full strength; only the
      // outgoing one fades away over it, so no frame is ever empty.
      drawScene(ctx, frame, s.to, drawMs ? easeInOut(p) : 1);
      if (s.from !== null && fade < 1) {
        ctx.globalAlpha = 1 - fade;
        drawScene(ctx, frame, s.from, 1);
        ctx.globalAlpha = 1;
      }
      const done = fade >= 1 && p >= 1;
      if (done) return;
      if (visible) raf = requestAnimationFrame(render);
      else settle();
    };

    /** Skip the rest of a transition and paint its final frame. */
    const settle = () => {
      state.current.t0 = -1;
      state.current.from = null;
      cancelAnimationFrame(raf);
      render(performance.now());
    };

    /**
     * Paint now, then let any transition continue on the frame clock. If
     * that clock is throttled, a timer lands the final frame once the
     * transition should have ended (identical to what the clock would draw).
     */
    let guard = 0;
    let watch = 0;
    const paint = () => {
      cancelAnimationFrame(raf);
      render(performance.now());
      ticked = false;
      clearTimeout(guard);
      clearTimeout(watch);
      guard = window.setTimeout(() => {
        if (state.current.t0 >= 0) settle();
      }, FADE_MS + 1000);
      // no frame clock at all (hidden or captured page): finish now
      watch = window.setTimeout(() => {
        if (!ticked && state.current.t0 >= 0) settle();
      }, 150);
    };
    kick.current = visible ? paint : settle;

    measure();
    settle();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(canvas);
    const onRestored = () => settle();
    canvas.addEventListener("contextrestored", onRestored);
    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            kick.current = visible ? paint : settle;
            if (visible) paint();
            else settle();
          })
        : null;
    io?.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(guard);
      clearTimeout(watch);
      canvas.removeEventListener("contextrestored", onRestored);
      ro.disconnect();
      io?.disconnect();
      kick.current = () => {};
    };
  }, [centerY]);

  return <canvas ref={canvasRef} className={className} role="img" aria-label={RPO_ALT[String(scene)]} />;
}
