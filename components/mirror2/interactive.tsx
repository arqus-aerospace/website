"use client";

// /mirror2's moving parts: the console bar and its switchboard menu, the
// side rail (progress, clock), scroll reveals, the spec sheet, the drawers
// and the film player.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MenuSection } from "@/lib/mirror/types";
import { pad } from "./parts";

type L = { text: string; href: string };

// ── the console bar and the switchboard ────────────────────────────────────

export function Console({ home, logo, menu, company, links, ticker }: { home: string; logo: string; menu: MenuSection[]; company: L[]; links: L[]; ticker: string[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  const run = ticker.map((t) => `${t} ///`).join(" ");
  let n = 0;
  return (
    <>
      <header className="m2-bar">
        <Link href={home} className="m2-bar__mark" aria-label="Arqus, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="Arqus" />
        </Link>
        <div className="m2-bar__ticker" aria-hidden="true">
          <span>{`${run} ${run} `}</span>
          <span>{`${run} ${run} `}</span>
        </div>
        <nav className="m2-bar__links" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.text}
            </Link>
          ))}
          <button type="button" className="m2-bar__menu" aria-expanded={open} aria-controls="m2-board" onClick={() => setOpen((v) => !v)}>
            <span>{open ? "Close" : "Systems"}</span>
            <i aria-hidden="true" data-open={open ? "" : undefined} />
          </button>
        </nav>
      </header>
      <div id="m2-board" className="m2-board" data-r="day" data-open={open ? "" : undefined} hidden={!open}>
        <div className="m2-board__inner">
          <p className="m2-board__title">Switchboard</p>
          <div className="m2-board__grid">
            {menu.map((m) => (
              <div key={m.title} className="m2-board__sec">
                <span className="m2-kick">{m.title}</span>
                <p>{m.description}</p>
                {m.groups.map((g) => (
                  <div key={g.title} className="m2-board__group">
                    <Link href={g.href} className="m2-board__cap" onClick={() => setOpen(false)}>
                      {g.title} →
                    </Link>
                    {g.products.map((p) => (
                      <Link key={p.href} href={p.href} className="m2-board__item" onClick={() => setOpen(false)}>
                        <em>{pad(++n)}</em>
                        <b>{p.title}</b>
                        <small>{p.decal}</small>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            ))}
            <div className="m2-board__sec">
              <span className="m2-kick">Company</span>
              {company.concat(links).map((l) => (
                <Link key={l.href} href={l.href} className="m2-board__item m2-board__item--plain" onClick={() => setOpen(false)}>
                  <em>{pad(++n)}</em>
                  <b>{l.text}</b>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── the side rail ──────────────────────────────────────────────────────────

const SEG = 24;

export function Rail() {
  const [p, setP] = useState(0);
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    const tick = () => setClock(new Date().toISOString().slice(11, 19));
    tick();
    const id = setInterval(tick, 1000);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
      clearInterval(id);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  const lit = Math.round(p * SEG);
  return (
    <aside className="m2-rail" aria-hidden="true">
      <span className="m2-rail__name">Arqus · Orbital defence systems · Munich</span>
      <span className="m2-rail__bar">
        {Array.from({ length: SEG }, (_, i) => (
          <b key={i} data-on={i < lit ? "" : undefined} />
        ))}
      </span>
      <span className="m2-rail__pct">{String(Math.round(p * 100)).padStart(3, "0")}</span>
      <span className="m2-rail__clock">{clock}Z</span>
    </aside>
  );
}

// ── reveals: what starts below the fold slides in when it arrives ──────────

export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>(".m2-rv")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    els.forEach((el) => el.setAttribute("data-wait", ""));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.removeAttribute("data-wait");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

// ── the spec sheet ─────────────────────────────────────────────────────────

type Variant = { title: string; text?: string; specs: { label: string; value: string }[] };

export function SpecSheet({ variants }: { variants: Variant[] }) {
  const [i, setI] = useState(0);
  const v = variants[i];
  return (
    <div className="m2-sheet m2-rv">
      {variants.length > 1 && (
        <div className="m2-sheet__tabs" role="tablist">
          {variants.map((x, k) => (
            <button key={x.title} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}>
              <em>{pad(k + 1)}</em> {x.title}
            </button>
          ))}
        </div>
      )}
      <div className="m2-sheet__body" role="tabpanel">
        <div className="m2-sheet__plate">
          <Schematic />
          <span className="m2-sheet__plate-label">FIG. {pad(i + 1)} · {v.title}</span>
        </div>
        <div>
          <div className="m2-sheet__title">
            <b>{v.title}</b>
            {v.text && <span>{v.text}</span>}
          </div>
          <dl className="m2-sheet__specs">
            {v.specs.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/** A generic spacecraft plate: a bus, two wings, dimension lines. Not a drawing of any real hardware. */
function Schematic() {
  return (
    <svg className="m2-schem" viewBox="0 0 320 220" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <rect x="130" y="70" width="60" height="80" />
        <rect x="140" y="80" width="40" height="24" />
        <circle cx="160" cy="128" r="10" />
        <line x1="130" y1="110" x2="104" y2="110" />
        <line x1="190" y1="110" x2="216" y2="110" />
        {[0, 1, 2].map((k) => (
          <g key={k}>
            <rect x={20 + k * 28} y="86" width="26" height="48" />
            <rect x={218 + k * 28} y="86" width="26" height="48" />
          </g>
        ))}
        <path d="M160,70 L160,40 M150,40 L170,40" />
        <circle cx="160" cy="34" r="6" />
      </g>
      <g stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" fill="none" opacity="0.7">
        <line x1="20" y1="170" x2="300" y2="170" />
        <line x1="20" y1="160" x2="20" y2="180" />
        <line x1="300" y1="160" x2="300" y2="180" />
        <line x1="210" y1="70" x2="250" y2="70" />
        <line x1="210" y1="150" x2="250" y2="150" />
        <line x1="240" y1="70" x2="240" y2="150" />
      </g>
      <g fill="currentColor" fontSize="9" fontFamily="var(--m2-mono), monospace" letterSpacing="1">
        <text x="160" y="190" textAnchor="middle">SPAN · TBD</text>
        <text x="246" y="114">H · TBD</text>
        <text x="20" y="22">PLATE A-1</text>
        <text x="300" y="22" textAnchor="end">SCALE NTS</text>
      </g>
    </svg>
  );
}

// ── drawers ────────────────────────────────────────────────────────────────

type Item = { title: string; text: string };

export function Drawers({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="m2-drawers m2-rv">
      {items.map((it, i) => (
        <li key={it.title} data-open={open === i ? "" : undefined}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <em>{pad(i + 1)}</em>
            <b>{it.title}</b>
            <i aria-hidden="true">{open === i ? "−" : "+"}</i>
          </button>
          <div className="m2-drawers__body">
            <div>
              <p>{it.text}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TabbedDrawers({ tabs }: { tabs: { title: string; items: Item[] }[] }) {
  const [t, setT] = useState(0);
  return (
    <div>
      <div className="m2-switches" role="tablist">
        {tabs.map((x, i) => (
          <button key={x.title} type="button" role="tab" aria-selected={i === t} onClick={() => setT(i)}>
            <i aria-hidden="true" />
            {x.title}
          </button>
        ))}
      </div>
      <Drawers key={t} items={tabs[t].items} />
    </div>
  );
}

// ── the film ───────────────────────────────────────────────────────────────

export function Film({ src, poster, label }: { src: string; poster: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };
  return (
    <>
      <button
        type="button"
        className="m2-play"
        onClick={() => {
          dialog.current?.showModal();
          video.current?.play().catch(() => {});
        }}
      >
        <span className="m2-play__dot" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="12" height="12">
            <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
          </svg>
        </span>
        <span>{label}</span>
      </button>
      <dialog ref={dialog} className="m2-film" aria-label="Arqus film" onClose={() => video.current?.pause()} onClick={(e) => e.target === dialog.current && close()}>
        <video ref={video} src={src} poster={poster} controls playsInline preload="none" />
        <button type="button" className="m2-btn" onClick={close}>
          <span>Close</span>
          <i aria-hidden="true">×</i>
        </button>
      </dialog>
    </>
  );
}
