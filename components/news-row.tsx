"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * A native horizontal row with two squares that scroll it by one card.
 * The squares disable themselves at either end; scrolling stays the
 * browser's own (smooth, or instant under reduced motion).
 */
export default function NewsRow({ children, controlsId }: { children: ReactNode; controlsId: string }) {
  const rowRef = useRef<HTMLUListElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const read = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, [read]);

  const step = (dir: number) => {
    const el = rowRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".arq-news__card:not(.arq-news__card--lead)") ?? el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const by = ((card as HTMLElement | null)?.offsetWidth ?? el.clientWidth * 0.3) + gap;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * by, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="arq-news__controls" id={controlsId}>
        <button type="button" className="arq-square" onClick={() => step(-1)} disabled={atStart} aria-label="Previous stories">
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <button type="button" className="arq-square" onClick={() => step(1)} disabled={atEnd} aria-label="Next stories">
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <ul ref={rowRef} className="arq-news__row" aria-label="Coverage of Arqus">
        {children}
      </ul>
    </>
  );
}
