"use client";

// /mirror3's moving parts. Each one is a small, self-contained version of a
// behaviour studied on the reference: smooth inertial scroll, the preloader,
// the pixel dissolve, the cursor crosshair with its X/Y readout, the dotted
// spotlight, text that scrambles on hover, a marquee that answers the scroll,
// the local clock, and sections that scrub with the scroll. Everything writes
// CSS variables and data attributes; the look lives in mirror3.css.

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Lenis from "lenis";
import type { MenuSection } from "@/lib/mirror/types";

type L = { text: string; href: string };
const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: fine)").matches;

/** Run a function on every scroll and resize, at most once a frame. */
function onScroll(fn: () => void) {
  let raf = 0;
  const go = () => {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        fn();
      });
  };
  fn();
  addEventListener("scroll", go, { passive: true });
  addEventListener("resize", go);
  return () => {
    removeEventListener("scroll", go);
    removeEventListener("resize", go);
    if (raf) cancelAnimationFrame(raf);
  };
}

// ── smooth scroll ───────────────────────────────────────────────────────────

declare global {
  interface Window {
    __m3lenis?: Lenis | null;
  }
}

/** Inertial wheel scrolling, mouse only, as on the reference (a long, soft lerp). */
export function Smooth() {
  useEffect(() => {
    if (still() || !fine()) return;
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 1, anchors: { offset: -64 } });
    window.__m3lenis = lenis;
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.__m3lenis = null;
    };
  }, []);
  return null;
}

// ── preloader ───────────────────────────────────────────────────────────────

/** Plays once when /mirror3 is entered: a counter, a rising film strip, a blur that clears. The animation itself is CSS. */
export function Preloader({ img }: { img: string }) {
  const [gone, setGone] = useState(false);
  useLayoutEffect(() => {
    const done = () => {
      document.documentElement.setAttribute("data-m3-ready", "");
      dispatchEvent(new Event("m3-ready"));
    };
    if (still()) {
      setGone(true);
      done();
      return;
    }
    const t1 = setTimeout(done, 2000);
    const t2 = setTimeout(() => setGone(true), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.documentElement.removeAttribute("data-m3-ready");
    };
  }, []);
  if (gone) return null;
  return (
    <div className="m3-pre" aria-hidden="true">
      <div className="m3-pre__strip">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt="" />
      </div>
      <span className="m3-pre__label">
        Arqus Aerospace
        <br />
        Orbital defence unit
      </span>
      <span className="m3-pre__count" />
      <span className="m3-pre__bar" />
    </div>
  );
}

// ── reveals and scramble ────────────────────────────────────────────────────

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_<>[]+";

/** Scramble an element's text to its own value, left to right. Text-only elements only. */
function scramble(el: HTMLElement, ms = 520) {
  if (el.dataset.scrBusy || el.children.length) return;
  const to = el.dataset.scrText ?? el.textContent ?? "";
  el.dataset.scrText = to;
  el.dataset.scrBusy = "1";
  const t0 = performance.now();
  const step = (now: number) => {
    const k = clamp((now - t0) / ms);
    const fixed = Math.floor(k * to.length);
    let out = to.slice(0, fixed);
    for (let i = fixed; i < to.length; i++) out += to[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = out;
    if (k < 1) requestAnimationFrame(step);
    else {
      el.textContent = to;
      delete el.dataset.scrBusy;
    }
  };
  requestAnimationFrame(step);
}

/** Things marked .m3-io get data-in when they arrive (after the preloader); [data-scr] text scrambles on hover and on arrival. */
export function Observe() {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".m3-io:not([data-in])")];
    const show = (el: HTMLElement) => {
      el.setAttribute("data-in", "");
      if (!still()) el.querySelectorAll<HTMLElement>("[data-scr]").forEach((s) => scramble(s, 700));
      if (!still() && el.hasAttribute("data-scr")) scramble(el, 700);
    };
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            show(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    const start = () => els.forEach((el) => io.observe(el));
    if (document.documentElement.hasAttribute("data-m3-ready")) start();
    else addEventListener("m3-ready", start, { once: true });

    const hover = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest?.("[data-scr]");
      if (t instanceof HTMLElement && !still()) scramble(t);
      const host = (e.target as HTMLElement).closest?.("[data-scr-host]");
      if (host) host.querySelectorAll<HTMLElement>("[data-scr]").forEach((s) => scramble(s));
    };
    document.addEventListener("mouseover", hover);
    return () => {
      io.disconnect();
      removeEventListener("m3-ready", start);
      document.removeEventListener("mouseover", hover);
    };
  }, []);
  return null;
}

// ── scrubbed sections ───────────────────────────────────────────────────────

/**
 * A section that knows how far it has been scrolled: --p (0..1) on itself, and
 * with `steps`, data-step plus data-on / data-past on every descendant [data-k].
 * "pin": 0 when its top meets the viewport top, 1 when its bottom meets the
 * viewport bottom (for tall sections with a sticky stage inside).
 * "pass": 0 when its top enters at the bottom, 1 when its bottom leaves at the top.
 * "leave": 0 at top-on-top, 1 when its bottom reaches the viewport top.
 */
export function Scrub({
  id,
  className,
  mode = "pin",
  steps = 0,
  style,
  children,
}: {
  id?: string;
  className?: string;
  mode?: "pin" | "pass" | "leave";
  steps?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = -1;
    return onScroll(() => {
      const r = el.getBoundingClientRect();
      const h = innerHeight;
      const p =
        mode === "pin" ? clamp(-r.top / Math.max(1, r.height - h)) : mode === "leave" ? clamp(-r.top / Math.max(1, r.height)) : clamp((h - r.top) / (h + r.height));
      el.style.setProperty("--p", p.toFixed(4));
      if (steps) {
        const s = Math.min(steps - 1, Math.floor(p * steps));
        if (s !== last) {
          last = s;
          el.setAttribute("data-step", String(s));
          el.querySelectorAll<HTMLElement>("[data-k]").forEach((n) => {
            const k = Number(n.dataset.k);
            n.toggleAttribute("data-on", k === s);
            n.toggleAttribute("data-past", k < s);
          });
        }
      }
    });
  }, [mode, steps]);
  return (
    <section ref={ref} id={id} className={className} style={{ "--p": 0, ...style } as React.CSSProperties}>
      {children}
    </section>
  );
}

// ── the pixel dissolve ──────────────────────────────────────────────────────

/**
 * A grid of squares that fills in (or clears) with its parent's scroll, bottom
 * rows first, with noise and a slow wave across the columns.
 * "cover": squares appear as the parent scrolls away (the hero).
 * "clear": squares start solid and clear as the parent arrives (the footer).
 */
export function Pixels({ cols = 30, rows = 17, kind = "cover" }: { cols?: number; rows?: number; kind?: "cover" | "clear" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const grid = ref.current;
    const host = grid?.parentElement;
    if (!grid || !host) return;
    const cells = [...grid.children] as HTMLElement[];
    const order = cells
      .map((c, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        return { c, score: (rows - 1 - row) * 50 + Math.random() * 300 + Math.sin(col * 0.3) * 30 };
      })
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c);
    let shown = -1;
    if (still()) {
      order.forEach((c) => c.removeAttribute("data-on"));
      return;
    }
    return onScroll(() => {
      const r = host.getBoundingClientRect();
      const p = kind === "cover" ? clamp(-r.top / Math.max(1, r.height)) : clamp((innerHeight - r.top) / innerHeight / 0.65);
      const n = Math.floor(order.length * (kind === "cover" ? p : 1 - p));
      if (n === shown) return;
      shown = n;
      order.forEach((c, i) => c.toggleAttribute("data-on", i < n));
    });
  }, [cols, rows, kind]);
  return (
    <div ref={ref} className={`m3-pixels m3-pixels--${kind}`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => (
        <i key={i} data-on={kind === "clear" ? "" : undefined} />
      ))}
    </div>
  );
}

// ── cursor instruments ──────────────────────────────────────────────────────

/** A crosshair that follows the cursor across its parent, with the X/Y readout in the corner. */
export function Tracker() {
  const ref = useRef<HTMLDivElement>(null);
  const x = useRef<HTMLSpanElement>(null);
  const y = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || !fine()) return;
    const move = (e: MouseEvent) => {
      const r = host.getBoundingClientRect();
      const px = Math.round(e.clientX - r.left);
      const py = Math.round(e.clientY - r.top);
      el.style.setProperty("--x", px + "px");
      el.style.setProperty("--y", py + "px");
      el.setAttribute("data-live", "");
      if (x.current) x.current.textContent = String(px).padStart(4, "0");
      if (y.current) y.current.textContent = String(py).padStart(4, "0");
    };
    const leave = () => el.removeAttribute("data-live");
    host.addEventListener("mousemove", move);
    host.addEventListener("mouseleave", leave);
    return () => {
      host.removeEventListener("mousemove", move);
      host.removeEventListener("mouseleave", leave);
    };
  }, []);
  return (
    <div ref={ref} className="m3-track" aria-hidden="true">
      <i className="m3-track__v" />
      <i className="m3-track__h" />
      <i className="m3-track__dot" />
      <span className="m3-track__xy">
        <span>
          X: <b ref={x}>----</b>
        </span>
        <span>
          Y: <b ref={y}>----</b>
        </span>
      </span>
    </div>
  );
}

/** A dotted field that only shows round the cursor, and a short trail of squares behind it. */
export function Spot() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || !fine() || still()) return;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0,
      idle = 0,
      lastTrail = 0;
    const loop = () => {
      cx += (tx - cx) * 0.15;
      cy += (ty - cy) * 0.15;
      el.style.setProperty("--mx", cx + "px");
      el.style.setProperty("--my", cy + "px");
      raf = requestAnimationFrame(loop);
    };
    const move = (e: MouseEvent) => {
      const r = host.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!raf) {
        cx = tx;
        cy = ty;
        raf = requestAnimationFrame(loop);
      }
      el.setAttribute("data-live", "");
      clearTimeout(idle);
      idle = window.setTimeout(() => el.removeAttribute("data-live"), 160);
      const now = performance.now();
      if (now - lastTrail > 28) {
        lastTrail = now;
        const t = document.createElement("i");
        t.className = "m3-spot__trail";
        t.style.left = tx + "px";
        t.style.top = ty + "px";
        el.appendChild(t);
        requestAnimationFrame(() => t.setAttribute("data-go", ""));
        setTimeout(() => t.remove(), 720);
      }
    };
    const leave = () => {
      el.removeAttribute("data-live");
      cancelAnimationFrame(raf);
      raf = 0;
    };
    host.addEventListener("mousemove", move);
    host.addEventListener("mouseleave", leave);
    return () => {
      host.removeEventListener("mousemove", move);
      host.removeEventListener("mouseleave", leave);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
    };
  }, []);
  return <div ref={ref} className="m3-spot" aria-hidden="true" />;
}

/** A horizontal line that eases to the cursor's height over its parent; its children ride on it. */
export function Rider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host || !fine() || still()) return;
    let ty = 0,
      cy = 0,
      raf = 0,
      mouse = innerHeight / 2;
    const move = (e: MouseEvent) => (mouse = e.clientY);
    const loop = () => {
      const r = host.getBoundingClientRect();
      ty = clamp(mouse - r.top - r.height / 2, -r.height / 2 + 24, r.height / 2 - 24);
      cy += (ty - cy) * 0.15;
      el.style.transform = `translateY(${cy.toFixed(1)}px)`;
      raf = requestAnimationFrame(loop);
    };
    document.addEventListener("mousemove", move);
    raf = requestAnimationFrame(loop);
    return () => {
      document.removeEventListener("mousemove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className="m3-rider">
      {children}
    </div>
  );
}

// ── the marquee that answers the scroll ─────────────────────────────────────

/** Drifts left at rest; scrolling speeds it up, scrolling back reverses it. */
export function Drift({ children, speed = 0.6 }: { children: React.ReactNode; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = ref.current;
    if (!track || still()) return;
    let pos = 0,
      v = speed,
      dir = -1,
      lastY = scrollY,
      lastT = performance.now(),
      raf = 0;
    const loop = () => {
      v += (speed - v) * 0.02;
      pos += v * dir;
      const half = track.scrollWidth / 2;
      if (pos <= -half) pos += half;
      if (pos >= 0) pos -= half;
      track.style.transform = `translate3d(${pos.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    const scroll = () => {
      const now = performance.now();
      const dy = scrollY - lastY;
      if (dy) dir = dy > 0 ? -1 : 1;
      const s = Math.abs(dy) / Math.max(now - lastT, 1);
      v += (speed + s * 4 - v) * 0.1;
      lastY = scrollY;
      lastT = now;
    };
    addEventListener("scroll", scroll, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(raf);
    };
  }, [speed]);
  return (
    <div className="m3-drift">
      <div ref={ref} className="m3-drift__track">
        <div className="m3-drift__set">{children}</div>
        <div className="m3-drift__set" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── time ────────────────────────────────────────────────────────────────────

/** "SUN 21:16:40 (CET)", Munich time. */
export function Clock() {
  const [t, setT] = useState("--- --:--:-- (---)");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZoneName: "short" });
    const tick = () => {
      const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
      setT(`${String(p.weekday).toUpperCase()} ${p.hour}:${p.minute}:${p.second} (${p.timeZoneName === "GMT+1" ? "CET" : p.timeZoneName === "GMT+2" ? "CEST" : p.timeZoneName})`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="m3-clock">{t}</span>;
}

/** The thin red tick on the left edge that rides down with the page. */
export function Progress() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(
    () =>
      onScroll(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        ref.current?.style.setProperty("--p", String(max > 0 ? clamp(scrollY / max) : 0));
      }),
    [],
  );
  return <span ref={ref} className="m3-progress" aria-hidden="true" />;
}

// ── the bar and the menu ────────────────────────────────────────────────────

export function Bar({ home, logo, menu, company, links, join, email }: { home: string; logo: string; menu: MenuSection[]; company: L[]; links: L[]; join: L; email: string }) {
  const [open, setOpen] = useState(false);
  const [red, setRed] = useState(false);
  useEffect(() => {
    setRed(localStorage.getItem("m3-red") === "1");
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-m3-red", red);
    localStorage.setItem("m3-red", red ? "1" : "0");
    return () => document.documentElement.removeAttribute("data-m3-red");
  }, [red]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    window.__m3lenis?.stop();
    return () => {
      document.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
      window.__m3lenis?.start();
    };
  }, [open]);
  const close = () => setOpen(false);
  let n = 0;
  return (
    <>
      <header className="m3-bar" data-open={open ? "" : undefined}>
        <Link href={home} className="m3-bar__mark" aria-label="Arqus, home" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="Arqus" />
        </Link>
        <nav className="m3-bar__nav" aria-label="Main">
          {menu.map((m) => (
            <Link key={m.title} href={m.groups[0]?.href ?? home} data-scr>
              {m.title}
            </Link>
          ))}
          {links.concat(company.slice(0, 2)).map((l) => (
            <Link key={l.href} href={l.href} data-scr>
              {l.text}
            </Link>
          ))}
        </nav>
        <div className="m3-bar__right">
          <button type="button" className="m3-bar__red" aria-pressed={red} onClick={() => setRed((v) => !v)}>
            <span data-scr>Red mode</span>
            <i className="m3-plus" data-on={red ? "" : undefined} aria-hidden="true" />
          </button>
          <Link href={join.href} className="m3-bar__join" onClick={close}>
            <span data-scr>{join.text}</span>
            <i className="m3-arrow" aria-hidden="true" />
          </Link>
          <button type="button" className="m3-bar__menu" aria-expanded={open} aria-controls="m3-menu" onClick={() => setOpen((v) => !v)}>
            <span>{open ? "Close" : "Menu"}</span>
            <i className="m3-plus" data-on={open ? "" : undefined} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div id="m3-menu" className="m3-menu" data-open={open ? "" : undefined} hidden={!open}>
        <div className="m3-menu__inner">
          {menu.map((m) => (
            <div key={m.title} className="m3-menu__col">
              <span className="m3-label">[ {m.title} ]</span>
              {m.groups.map((g) => (
                <div key={g.title} className="m3-menu__group">
                  <Link href={g.href} className="m3-menu__big" onClick={close}>
                    {g.title}
                  </Link>
                  {g.products.map((p) => (
                    <Link key={p.href} href={p.href} className="m3-menu__row" onClick={close} data-scr-host>
                      <em>[{pad(++n)}]</em>
                      <b>{p.title}</b>
                      <small data-scr>{p.decal}</small>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          ))}
          <div className="m3-menu__col">
            <span className="m3-label">[ Company ]</span>
            {company.concat(links).map((l) => (
              <Link key={l.href} href={l.href} className="m3-menu__big" onClick={close}>
                {l.text}
              </Link>
            ))}
          </div>
        </div>
        <div className="m3-menu__foot">
          <a href={`mailto:${email}`}>{email}</a>
          <Clock />
        </div>
      </div>
    </>
  );
}

// ── drawers (the FAQ rows) ──────────────────────────────────────────────────

type Item = { title: string; text: string };

export function Faq({ items, first = 0 }: { items: Item[]; first?: number | null }) {
  const [open, setOpen] = useState<number | null>(first);
  return (
    <ul className="m3-faq m3-io">
      {items.map((it, i) => (
        <li key={it.title} data-open={open === i ? "" : undefined}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <em>[{pad(i + 1)}]</em>
            <b>{it.title}</b>
            <i className="m3-ring" aria-hidden="true" />
          </button>
          <div className="m3-faq__body">
            <div>
              <p>{it.text}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TabbedFaq({ tabs }: { tabs: { title: string; items: Item[] }[] }) {
  const [t, setT] = useState(0);
  return (
    <div>
      <div className="m3-tabs" role="tablist">
        {tabs.map((x, i) => (
          <button key={x.title} type="button" role="tab" aria-selected={i === t} onClick={() => setT(i)}>
            [{pad(i + 1)}] {x.title}
          </button>
        ))}
      </div>
      <Faq key={t} items={tabs[t].items} />
    </div>
  );
}

// ── the spec sheet ──────────────────────────────────────────────────────────

type Variant = { title: string; text?: string; specs: { label: string; value: string }[] };

export function Specs({ variants }: { variants: Variant[] }) {
  const [i, setI] = useState(0);
  const v = variants[i];
  return (
    <div className="m3-specs m3-io">
      {variants.length > 1 && (
        <div className="m3-tabs" role="tablist">
          {variants.map((x, k) => (
            <button key={x.title} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)}>
              [{pad(k + 1)}] {x.title}
            </button>
          ))}
        </div>
      )}
      <div className="m3-specs__head" role="tabpanel">
        <b>{v.title}</b>
        {v.text && <span>{v.text}</span>}
        <em>
          <span>{pad(i + 1)}</span> / {pad(variants.length)}
        </em>
      </div>
      <dl className="m3-specs__rows" key={i}>
        {v.specs.map((s, k) => (
          <div key={s.label} style={{ "--i": k } as React.CSSProperties} data-scr-host>
            <dt>
              <em>[{pad(k + 1)}]</em> {s.label}
            </dt>
            <dd data-scr>{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// ── the film switch ─────────────────────────────────────────────────────────

/** "FILM  OFF ━━━ ON": turning it on opens the film full-screen; closing it turns it off again. */
export function FilmSwitch({ src, poster, label }: { src: string; poster: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };
  return (
    <>
      <button
        type="button"
        className="m3-switch"
        aria-pressed={on}
        aria-label={label}
        onClick={() => {
          setOn(true);
          dialog.current?.showModal();
          video.current?.play().catch(() => {});
        }}
      >
        <span className="m3-switch__name">{label}</span>
        <span className="m3-switch__track" data-on={on ? "" : undefined} />
        <span className="m3-switch__opts">
          <b data-on={!on ? "" : undefined}>Off</b>
          <b data-on={on ? "" : undefined}>On</b>
        </span>
      </button>
      <dialog
        ref={dialog}
        className="m3-film"
        aria-label="Arqus film"
        onClose={() => {
          video.current?.pause();
          setOn(false);
        }}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <video ref={video} src={src} poster={poster} controls playsInline preload="none" />
        <button type="button" className="m3-film__close" onClick={close}>
          [ Close ]
        </button>
      </dialog>
    </>
  );
}
