"use client";

// The site's motion, in one place:
//  - scramble(): text rolls through digits and settles left to right, the way
//    a split-flap or a telemetry readout does. Used on the nav, the mega
//    menu as it opens, and numbers on hover. Never on scroll: that was too busy.
//  - <MotionLayer/>: reveals blocks as they scroll in (CSS does the moving,
//    see mirror.css "motion"), and hands hover scrambles out by delegation so
//    the server-rendered slices need no client code.
// Everything is off under prefers-reduced-motion: the inline script in the
// mirror layout only arms the reveal when motion is allowed.

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const DIGITS = "0123456789";
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Run = { cancel: () => void };
const running = new WeakMap<Element, Run>();

/** Roll an element's text through digits, then settle it, left to right. */
export function scramble(el: Element | null | undefined, { duration = 520, delay = 0 } = {}) {
  if (!el || reduced()) return;
  running.get(el)?.cancel();

  const nodes: Text[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if ((n as Text).data.trim()) nodes.push(n as Text);
  if (!nodes.length) return;
  const orig = nodes.map((n) => n.data);
  const total = orig.reduce((s, t) => s + t.length, 0);

  // hold the box still while the glyphs change width
  const box = el as HTMLElement;
  const disp = getComputedStyle(box).display;
  const lock = disp !== "inline" && disp !== "contents";
  const prevMin = box.style.minWidth;
  if (lock) box.style.minWidth = `${box.getBoundingClientRect().width}px`;

  let raf = 0;
  let last = -1;
  const t0 = performance.now() + delay;
  const restore = () => {
    nodes.forEach((n, i) => n.data !== orig[i] && (n.data = orig[i]));
    if (lock) box.style.minWidth = prevMin;
    running.delete(el);
  };
  const frame = (now: number) => {
    const t = now - t0;
    if (t >= duration) return restore();
    raf = requestAnimationFrame(frame);
    if (t < 0) return;
    const tick = Math.floor(t / 45); // ~22 changes a second: a roll, not a blur
    if (tick === last) return;
    last = tick;
    let k = 0;
    nodes.forEach((n, ni) => {
      let s = "";
      for (const ch of orig[ni]) {
        // each character settles at its own time, earlier on the left
        const settle = (0.35 + 0.65 * (k / Math.max(1, total - 1))) * duration;
        s += ch === " " || ch === "/" || ch === "·" || t >= settle ? ch : DIGITS[(Math.random() * 10) | 0];
        k++;
      }
      n.data = s;
    });
  };
  raf = requestAnimationFrame(frame);
  running.set(el, {
    cancel: () => {
      cancelAnimationFrame(raf);
      restore();
    },
  });
}

/** Scramble a list in a short cascade. */
export function cascade(els: Iterable<Element>, { step = 45, duration = 520, from = 0 } = {}) {
  let i = 0;
  for (const el of els) scramble(el, { duration, delay: from + Math.min(i++, 14) * step });
}

// What reveals on scroll (keep in step with the selector in mirror.css).
const REVEAL = [
  ".mr-hero__copy > :not(dialog)", ".mr-announce__copy > *", ".mr-caphead__grid > *", ".mr-band .mr-h2", ".mr-band .mr-display", ".mr-statement .mr-line", ".mr-lede", ".mr-card", ".mr-row__media", ".mr-pa__stage", ".mr-index", ".mr-qualities", ".mr-acc", ".mr-places", ".mr-merch", ".mr-backers", ".mr-newsgrid", ".mr-newslist", ".mr-pa__facts", ".mr-prose", ".mr-medialink", ".mr-contact", ".mr-gallery", ".mr-var",
  ".mr-es__herocopy > *", ".mr-es__chapcopy > *", ".mr-es__fig", ".mr-es__pair", ".mr-es__quote", ".mr-es__stats", ".mr-es__chart", ".mr-es__timeline", ".mr-es__toc", ".mr-es__creed", ".mr-es__point",
].join(",");
// Hover: what rolls inside what
const HOVER: [string, string | null][] = [
  [".mr-nav__item", null],
  [".mr-tabs button", null],
  [".mr-card", ".mr-card__num"],
  [".mr-index a", ".mr-num"],
  [".mr-acc button", ".mr-num"],
  [".mr-news", ".mr-news__meta"],
  [".mr-mega li a", "small"],
];

export function MotionLayer() {
  const path = usePathname();

  // reveal on scroll
  useEffect(() => {
    (window as unknown as { __mrMotion?: boolean }).__mrMotion = true;
    const root = document.documentElement;
    if (!root.hasAttribute("data-mr-motion")) return;
    const io = new IntersectionObserver(
      (entries) => {
        // already above the screen (scroll restored on back, a jump, a flick):
        // just show it, there is nothing to watch arrive
        entries.forEach((e) => {
          if (e.isIntersecting || e.boundingClientRect.bottom > 0) return;
          io.unobserve(e.target);
          e.target.setAttribute("data-in", "done");
        });
        const hits = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        hits.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        hits.forEach((el, i) => reveal(el, i));
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    function reveal(el: HTMLElement, i: number) {
          io.unobserve(el);
          const d = Math.min(i, 4) * 60;
          el.style.setProperty("--rv-d", `${d}ms`);
          el.setAttribute("data-in", "1");
          const done = () => {
            el.setAttribute("data-in", "done");
            el.style.removeProperty("--rv-d");
          };
          // only its own animation: a child finishing first must not cut it short
          const end = (e: AnimationEvent) => e.target === el && (el.removeEventListener("animationend", end), done());
          el.addEventListener("animationend", end);
          setTimeout(done, d + 1200); // in case the animation never ran
    }
    // at the very bottom nothing more can cross the line: show what is left in view
    const atEnd = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      let i = 0;
      document.querySelectorAll<HTMLElement>(`.mr-root :is(${REVEAL}):not([data-in])`).forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) reveal(el, i++);
      });
    };
    window.addEventListener("scroll", atEnd, { passive: true });
    const scan = () => document.querySelectorAll(`.mr-root :is(${REVEAL})`).forEach((el) => !el.hasAttribute("data-in") && io.observe(el));
    scan();
    // slices that mount later (client-only parts)
    const mo = new MutationObserver(() => scan());
    const main = document.querySelector(".mr-root main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", atEnd);
    };
  }, [path]);

  // hover scrambles, by delegation
  useEffect(() => {
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const t = e.target as Element | null;
      for (const [host, inner] of HOVER) {
        const h = t?.closest?.(host);
        if (!h || !h.closest(".mr-root")) continue;
        const from = e.relatedTarget as Node | null;
        if (from && h.contains(from)) return; // moving within it
        const target = inner ? h.querySelector(inner) : h;
        // a nav item's label lives in a span of its own when it has one
        scramble(target, { duration: inner ? 420 : 380 });
        return;
      }
    };
    document.addEventListener("pointerover", over);
    return () => document.removeEventListener("pointerover", over);
  }, []);

  return null;
}

/** Armed before first paint, so nothing flashes: see the mirror layout. */
export const ARM_MOTION = `(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.setAttribute('data-mr-motion','');setTimeout(function(){if(!window.__mrMotion)d.removeAttribute('data-mr-motion')},4000)}}catch(e){}})();`;
