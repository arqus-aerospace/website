// Small animated line sketches, one per Pulse capability: bone lines on black,
// red only for what is hostile or denied. Pure SVG + CSS (in mirror.css,
// .sk-*), no script, still under reduced motion.

import type { ReactNode } from "react";
import type { SketchId } from "@/lib/mirror/types";

const W = 320;
const H = 200;

/** Pulse: a small panel with its 4×4 grid, facing down. */
function Pulse({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const cells = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) cells.push(<rect key={`${i}${j}`} x={-11 + i * 5.5} y={-11 + j * 5.5} width={4} height={4} className="sk-cell" />);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-13} y={-13} width={26} height={26} className="sk-panel" />
      {cells}
    </g>
  );
}

/** A generic satellite: a box with two wings. */
function Sat({ x, y, hostile = false }: { x: number; y: number; hostile?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} className={hostile ? "sk-red" : undefined}>
      <rect x={-5} y={-5} width={10} height={10} className="sk-line" />
      <rect x={-19} y={-2.5} width={11} height={5} className="sk-line" />
      <rect x={8} y={-2.5} width={11} height={5} className="sk-line" />
    </g>
  );
}

/** A ground terminal: a little dish on a stand. */
function Node({ x, y, hostile = false, label }: { x: number; y: number; hostile?: boolean; label?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className={hostile ? "sk-red" : undefined}>
      <path d="M-8 0 A8 8 0 0 0 8 0 Z" className="sk-line" transform="rotate(180)" />
      <line x1={0} y1={0} x2={0} y2={8} className="sk-line" />
      <line x1={-5} y1={8} x2={5} y2={8} className="sk-line" />
      {label && (
        <text x={0} y={22} className="sk-label" textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

/** A beam: a narrow wedge from (x1,y1) to (x2,y2), with energy flowing along it. */
function Beam({ x1, y1, x2, y2, w = 9, red = false, className = "" }: { x1: number; y1: number; x2: number; y2: number; w?: number; red?: boolean; className?: string }) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  const nx = (-dy / L) * w, ny = (dx / L) * w;
  return (
    <g className={`${red ? "sk-red" : ""} ${className}`}>
      <path d={`M${x1} ${y1} L${x2 + nx} ${y2 + ny} L${x2 - nx} ${y2 - ny} Z`} className="sk-wedge" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="sk-flow" />
    </g>
  );
}

const ground = <path d={`M0 ${H - 22} Q${W / 2} ${H - 40} ${W} ${H - 22}`} className="sk-ground" />;

const SKETCHES: Record<SketchId, ReactNode> = {
  // a link to node A is jammed; the beam nulls it and hops to node B
  redundant: (
    <>
      {ground}
      <Pulse x={160} y={34} />
      <Beam x1={160} y1={48} x2={84} y2={150} className="sk-hopA" />
      <Beam x1={160} y1={48} x2={236} y2={150} className="sk-hopB" />
      <Node x={84} y={156} label="A" />
      <Node x={236} y={156} label="B" />
      <g className="sk-jam">
        <Node x={40} y={146} hostile />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={40} cy={138} r={8} className="sk-ring sk-red" style={{ animationDelay: `${k * 0.5}s` }} />
        ))}
      </g>
    </>
  ),
  // a hostile satellite's downlink, denied by a narrow beam on its receiver
  denial: (
    <>
      {ground}
      <Sat x={250} y={40} hostile />
      <line x1={250} y1={50} x2={226} y2={146} className="sk-dash sk-red sk-cut" />
      <Node x={226} y={152} hostile />
      <Pulse x={70} y={44} />
      <Beam x1={84} y1={54} x2={222} y2={142} w={6} className="sk-pulse" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={226} cy={142} r={6} className="sk-ring" style={{ animationDelay: `${k * 0.4}s` }} />
      ))}
      <text x={226} y={184} className="sk-label sk-red" textAnchor="middle">LINK DENIED</text>
    </>
  ),
  // a true signal and a convincing false one; the receiver's fix walks away
  spoofing: (
    <>
      {ground}
      <Sat x={240} y={34} />
      <line x1={240} y1={44} x2={160} y2={148} className="sk-flow" />
      <Pulse x={74} y={40} />
      <line x1={84} y1={52} x2={160} y2={148} className="sk-flow sk-red" />
      <Node x={160} y={154} />
      <circle cx={160} cy={150} r={3} className="sk-dot" />
      <circle cx={160} cy={150} r={3} className="sk-dot sk-red sk-drift" />
      <text x={160} y={186} className="sk-label" textAnchor="middle">TRUE · FALSE FIX</text>
    </>
  ),
  // listening: bearings to each emitter, and the spectrum they make
  sensing: (
    <>
      {ground}
      <Pulse x={160} y={32} />
      {[
        [62, 150, 0],
        [140, 146, 0.7],
        [248, 150, 1.4],
      ].map(([x, y, d]) => (
        <g key={x}>
          <line x1={160} y1={46} x2={x} y2={y} className="sk-dash sk-bearing" style={{ animationDelay: `${d}s` }} />
          <circle cx={x} cy={y} r={3} className="sk-dot" />
          <circle cx={x} cy={y} r={5} className="sk-ring" style={{ animationDelay: `${d}s` }} />
        </g>
      ))}
      <g transform="translate(96 76)">
        {[4, 7, 3, 16, 5, 4, 9, 22, 6, 3, 5, 12, 4, 3, 6, 4].map((h, i) => (
          <rect key={i} x={i * 8} y={-h} width={5} height={h} className="sk-bar" style={{ animationDelay: `${(i % 5) * 0.23}s` }} />
        ))}
        <line x1={0} y1={0} x2={128} y2={0} className="sk-line" />
      </g>
    </>
  ),
  // two hostile terminals talk; a side beam quietly copies the link
  eavesdrop: (
    <>
      {ground}
      <Sat x={160} y={84} hostile />
      <line x1={152} y1={92} x2={70} y2={148} className="sk-flow sk-red" />
      <line x1={168} y1={92} x2={250} y2={148} className="sk-flow sk-red" />
      <Node x={66} y={154} hostile />
      <Node x={254} y={154} hostile />
      <Pulse x={160} y={26} />
      <Beam x1={160} y1={40} x2={160} y2={78} w={7} />
      <path d="M176 26 q6 -6 12 0 t12 0 t12 0 t12 0" className="sk-line sk-copy" />
      <text x={238} y={30} className="sk-label">COPY</text>
    </>
  ),
  // up to eight beams at once, each to a far-apart point
  beams: (
    <>
      {ground}
      <Pulse x={160} y={30} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = 24 + i * 38.9;
        const y = H - 30 - 18 * Math.sin((Math.PI * (x / W)));
        return (
          <g key={i}>
            <Beam x1={160} y1={44} x2={x} y2={y} w={4} className="sk-each" />
            <circle cx={x} cy={y} r={2.5} className="sk-dot" />
          </g>
        );
      })}
      <text x={160} y={H - 4} className="sk-label" textAnchor="middle">8 BEAMS · 1 APERTURE</text>
    </>
  ),
  // navigation satellites above; inside the footprint, their signals do not arrive
  gnss: (
    <>
      <path d={`M0 ${H - 30} Q${W / 2} ${H - 80} ${W} ${H - 30}`} className="sk-ground" />
      <ellipse cx={170} cy={H - 56} rx={78} ry={14} className="sk-foot sk-red" />
      <Pulse x={170} y={26} s={0.9} />
      <path d={`M170 38 L92 ${H - 56} L248 ${H - 56} Z`} className="sk-wedge sk-red sk-pulse" />
      {[
        [30, 30],
        [290, 40],
        [70, 64],
        [262, 78],
      ].map(([x, y], i) => {
        const tx = x < 160 ? 120 : 220;
        return (
          <g key={i}>
            <Sat x={x} y={y} />
            <line x1={x} y1={y + 6} x2={tx} y2={H - 62} className="sk-dash sk-gnss" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        );
      })}
      <text x={170} y={H - 10} className="sk-label sk-red" textAnchor="middle">GNSS DENIED · CONTINENT SCALE</text>
    </>
  ),
};

export function Sketch({ id, title }: { id: SketchId; title: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="sk" role="img" aria-label={title}>
      {SKETCHES[id]}
    </svg>
  );
}
