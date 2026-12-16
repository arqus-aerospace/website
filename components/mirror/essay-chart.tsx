"use client";

// The thesis charts. One ink (bone) on black; emphasis is full strength,
// context is dimmed, so no categorical palette is needed and nothing relies
// on colour alone. Every chart has a hover readout and a data table. Bars grow
// and the line draws once, when the figure scrolls in (mirror.css).

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ChartId } from "@/lib/mirror/types";
import { ACTIVE, BY_STATE, BY_STATE_YEARS, COST, LAUNCHES } from "@/lib/mirror/thesis-data";

const fmt = (n: number) => n.toLocaleString("en-GB");

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(960);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

type Tip = { x: number; y: number; text: ReactNode } | null;

function Frame({ children, tip, table }: { children: ReactNode; tip: Tip; table: ReactNode }) {
  return (
    <>
      <div className="mr-chart__plot">
        {children}
        {tip && (
          <div className="mr-chart__tip" style={{ left: tip.x, top: tip.y }} role="status">
            {tip.text}
          </div>
        )}
      </div>
      <details className="mr-chart__data">
        <summary>Show the data</summary>
        <div className="mr-chart__tablewrap">{table}</div>
      </details>
    </>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{typeof c === "number" ? fmt(c) : c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Launch attempts per year, 1957–2025: thin bars, the peak and the record in full ink. */
function Launches() {
  const [ref, w] = useWidth();
  const [hi, setHi] = useState<number | null>(null);
  const h = w < 600 ? 260 : 360;
  const m = { l: 36, r: 12, t: 28, b: 26 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const n = LAUNCHES.length, max = 350;
  const bw = iw / n;
  const x = (i: number) => m.l + i * bw;
  const y = (v: number) => m.t + ih - (v / max) * ih;
  const strong = (yr: number) => yr === 1967 || yr === 2025;
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.floor((e.clientX - r.left - m.l) / bw);
    setHi(i >= 0 && i < n ? i : null);
  };
  const tip: Tip = hi === null ? null : { x: x(hi) + bw / 2, y: y(LAUNCHES[hi][1]) - 8, text: <><b>{LAUNCHES[hi][0]}</b> {LAUNCHES[hi][1]} launches</> };
  return (
    <div ref={ref}>
      <Frame tip={tip} table={<Table head={["Year", "Launch attempts"]} rows={LAUNCHES.map(([a, b]) => [String(a), b])} />}>
        <svg width={w} height={h} onPointerMove={pick} onPointerLeave={() => setHi(null)} role="img" aria-label="Bar chart of orbital launch attempts per year from 1957 to 2025, peaking at 139 in 1967 and reaching a record 329 in 2025.">
          {[100, 200, 300].map((v) => (
            <g key={v}>
              <line x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} className="mr-chart__grid" />
              <text x={m.l - 8} y={y(v) + 4} className="mr-chart__axis" textAnchor="end">{v}</text>
            </g>
          ))}
          {LAUNCHES.map(([yr, v], i) => (
            <rect key={yr} className="bar" x={x(i) + 1} y={y(v)} width={Math.max(1, bw - 2)} height={y(0) - y(v)} rx={Math.min(2, bw / 4)}
              data-strong={strong(yr) || hi === i || undefined} style={{ transitionDelay: `${i * 8}ms` }} />
          ))}
          <line x1={m.l} x2={w - m.r} y1={y(0)} y2={y(0)} className="mr-chart__base" />
          {LAUNCHES.map(([yr], i) => (yr % 10 === 0 ? <text key={yr} x={x(i) + bw / 2} y={h - 6} className="mr-chart__axis" textAnchor="middle">{yr}</text> : null))}
          <text x={x(10) + bw / 2} y={y(139) - 8} className="mr-chart__label" textAnchor="middle">139 · 1967</text>
          <text x={x(n - 1) + bw / 2} y={y(329) - 8} className="mr-chart__label" textAnchor="end">329 · 2025</text>
        </svg>
      </Frame>
    </div>
  );
}

/** Active satellites, a line with a light fill; the latest count labelled. */
function Active() {
  const [ref, w] = useWidth();
  const [hi, setHi] = useState<number | null>(null);
  const pts: [number, number][] = [...ACTIVE, [2026.9, 17317]];
  const h = w < 600 ? 240 : 320;
  const m = { l: 52, r: w < 600 ? 64 : 96, t: 24, b: 26 };
  const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const x0 = 2001, x1 = 2027, max = 18000;
  const x = (yr: number) => m.l + ((yr - x0) / (x1 - x0)) * iw;
  const y = (v: number) => m.t + ih - (v / max) * ih;
  const d = pts.map(([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`).join("");
  const area = `${d}L${x(pts[pts.length - 1][0])},${y(0)}L${x(x0)},${y(0)}Z`;
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const yr = x0 + ((e.clientX - r.left - m.l) / iw) * (x1 - x0);
    let best = 0;
    pts.forEach(([a], i) => Math.abs(a - yr) < Math.abs(pts[best][0] - yr) && (best = i));
    setHi(best);
  };
  const label = (i: number) => (i === pts.length - 1 ? "26 Nov 2026" : `1 Jan ${pts[i][0]}`);
  const tip: Tip = hi === null ? null : { x: x(pts[hi][0]), y: y(pts[hi][1]) - 12, text: <><b>{label(hi)}</b> {fmt(pts[hi][1])}</> };
  const last = pts[pts.length - 1];
  return (
    <div ref={ref}>
      <Frame tip={tip} table={<Table head={["Date", "Active satellites"]} rows={pts.map((p, i) => [label(i), p[1]])} />}>
        <svg width={w} height={h} onPointerMove={pick} onPointerLeave={() => setHi(null)} role="img" aria-label="Line chart of active satellites in orbit, from 781 in 2001 to 17,317 in November 2026, rising steeply after 2019.">
          {[5000, 10000, 15000].map((v) => (
            <g key={v}>
              <line x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} className="mr-chart__grid" />
              <text x={m.l - 8} y={y(v) + 4} className="mr-chart__axis" textAnchor="end">{fmt(v)}</text>
            </g>
          ))}
          <path d={area} className="mr-chart__area" />
          <path d={d} className="mr-chart__line line" pathLength={1} />
          <line x1={m.l} x2={w - m.r} y1={y(0)} y2={y(0)} className="mr-chart__base" />
          {[2005, 2010, 2015, 2020, 2025].map((yr) => (
            <text key={yr} x={x(yr)} y={h - 6} className="mr-chart__axis" textAnchor="middle">{yr}</text>
          ))}
          {hi !== null && <line x1={x(pts[hi][0])} x2={x(pts[hi][0])} y1={m.t} y2={y(0)} className="mr-chart__cross" />}
          {hi !== null && <circle cx={x(pts[hi][0])} cy={y(pts[hi][1])} r={5} className="mr-chart__dot" />}
          <circle cx={x(last[0])} cy={y(last[1])} r={4} className="mr-chart__dot" />
          <text x={x(last[0]) + 10} y={y(last[1]) + 4} className="mr-chart__label">{fmt(last[1])}</text>
          <text x={x(2020) - 6} y={y(2285) - 10} className="mr-chart__label" textAnchor="end">{fmt(2285)} · 2020</text>
        </svg>
      </Frame>
    </div>
  );
}

/** Cost per kg to LEO: horizontal bars, reusable boosters in full ink. */
function Cost() {
  const [ref, w] = useWidth();
  const [hi, setHi] = useState<number | null>(null);
  const row = 34;
  const nameW = w < 600 ? 104 : 150;
  const m = { l: nameW, r: 84, t: 6, b: 6 };
  const h = m.t + m.b + COST.length * row;
  const iw = w - m.l - m.r;
  const max = 66000;
  const tip: Tip = hi === null ? null : { x: m.l + (COST[hi].usd / max) * iw, y: m.t + hi * row, text: <><b>{COST[hi].name}</b> first flight {COST[hi].year}</> };
  return (
    <div ref={ref}>
      <Frame tip={tip} table={<Table head={["Vehicle", "First flight", "US$ per kg (2021 $)"]} rows={COST.map((c) => [c.name, String(c.year), c.usd])} />}>
        <svg width={w} height={h} role="img" aria-label="Bar chart of launch cost per kilogram to low Earth orbit, from 65,400 dollars on the Space Shuttle to 1,500 dollars on Falcon Heavy.">
          {COST.map((c, i) => {
            const yy = m.t + i * row;
            const bw = Math.max(2, (c.usd / max) * iw);
            return (
              <g key={c.name} onPointerEnter={() => setHi(i)} onPointerLeave={() => setHi(null)}>
                <rect x={0} y={yy} width={w} height={row} fill="transparent" />
                <text x={m.l - 12} y={yy + row / 2 + 4} className="mr-chart__name" textAnchor="end">{c.name}</text>
                <rect className="bar bar--h" x={m.l} y={yy + 8} width={bw} height={row - 16} rx={2} data-strong={c.reusable || hi === i || undefined} style={{ transitionDelay: `${i * 50}ms` }} />
                <text x={m.l + bw + 8} y={yy + row / 2 + 4} className="mr-chart__label">${fmt(c.usd)}</text>
              </g>
            );
          })}
        </svg>
      </Frame>
    </div>
  );
}

/** Launches by state: small multiples on one shared scale; 2025 in full ink. */
function States() {
  const [ref, w] = useWidth();
  const [hi, setHi] = useState<{ s: number; i: number } | null>(null);
  const cols = w < 640 ? 2 : 4;
  const gap = 20;
  const pw = (w - gap * (cols - 1)) / cols;
  const ph = 170;
  const m = { l: 4, r: 4, t: 34, b: 22 };
  const iw = pw - m.l - m.r, ih = ph - m.t - m.b;
  const max = 190, n = BY_STATE_YEARS.length, bw = iw / n;
  const rowsN = Math.ceil(BY_STATE.length / cols);
  const H = rowsN * ph + (rowsN - 1) * gap;
  const tip: Tip = hi === null ? null : (() => {
    const col = hi.s % cols, rr = Math.floor(hi.s / cols);
    const v = BY_STATE[hi.s].values[hi.i];
    return { x: col * (pw + gap) + m.l + hi.i * bw + bw / 2, y: rr * (ph + gap) + m.t + ih - (v / max) * ih - 8, text: <><b>{BY_STATE[hi.s].name}, {BY_STATE_YEARS[hi.i]}</b> {v}</> };
  })();
  return (
    <div ref={ref}>
      <Frame tip={tip} table={<Table head={["Year", ...BY_STATE.map((s) => s.name)]} rows={BY_STATE_YEARS.map((yr, i) => [String(yr), ...BY_STATE.map((s) => s.values[i])])} />}>
        <svg width={w} height={H} role="img" aria-label="Four small bar charts of orbital launches per year from 2015 to 2025: the United States rises to 181, China to 92, Russia stays near 17, and Europe falls to 3 in 2023 and 2024.">
          {BY_STATE.map((s, si) => {
            const ox = (si % cols) * (pw + gap), oy = Math.floor(si / cols) * (ph + gap);
            const y = (v: number) => m.t + ih - (v / max) * ih;
            return (
              <g key={s.name} transform={`translate(${ox} ${oy})`}>
                <text x={m.l} y={14} className="mr-chart__name">{s.name}</text>
                <line x1={m.l} x2={pw - m.r} y1={y(100)} y2={y(100)} className="mr-chart__grid" />
                {s.values.map((v, i) => (
                  <g key={i} onPointerEnter={() => setHi({ s: si, i })} onPointerLeave={() => setHi(null)}>
                    <rect x={m.l + i * bw} y={m.t} width={bw} height={ih} fill="transparent" />
                    <rect className="bar" x={m.l + i * bw + 1} y={y(v)} width={bw - 2} height={y(0) - y(v)} rx={2}
                      data-strong={i === n - 1 || (hi?.s === si && hi.i === i) || undefined} style={{ transitionDelay: `${si * 80 + i * 20}ms` }} />
                  </g>
                ))}
                <line x1={m.l} x2={pw - m.r} y1={y(0)} y2={y(0)} className="mr-chart__base" />
                <text x={m.l} y={ph - 4} className="mr-chart__axis">2015</text>
                <text x={pw - m.r} y={ph - 4} className="mr-chart__axis" textAnchor="end">2025</text>
                <text x={pw - m.r} y={Math.min(y(s.values[n - 1]) - 6, m.t + ih - 6)} className="mr-chart__label" textAnchor="end">{s.values[n - 1]}</text>
              </g>
            );
          })}
        </svg>
      </Frame>
    </div>
  );
}

export function EssayChart({ id }: { id: ChartId }) {
  return (
    <div className="mr-chart">
      {id === "launches" && <Launches />}
      {id === "active" && <Active />}
      {id === "cost" && <Cost />}
      {id === "states" && <States />}
    </div>
  );
}
