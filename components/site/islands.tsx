"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export type SafetyItem = { n: string; q: string; a: string };

export function SafetyList({ items }: { items: SafetyItem[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const toggle = (index: number) => {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };
  return (
    <div className="site-faq" data-reveal="rise" data-reveal-delay="80">
      {items.map((item, index) => {
        const expanded = open.has(index);
        return (
          <div className="site-faq__row" key={item.n}>
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => toggle(index)}
              >
                <span className="site-faq__n">{item.n}</span>
                <span className="site-faq__q">{item.q}</span>
                <ChevronDown className="site-faq__chevron" aria-hidden="true" size={20} />
              </button>
            </h3>
            {expanded ? <p className="site-body">{item.a}</p> : null}
          </div>
        );
      })}
    </div>
  );
}

export function RoleCarousel({ children, count }: { children: ReactNode; count: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const step = (dir: number) => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>("[data-role-card]");
    if (!el || !card) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    const delta = card.getBoundingClientRect().width + gap;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * delta, behavior: reduced ? "auto" : "smooth" });
  };

  const onScroll = () => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>("[data-role-card]");
    if (!el || !card) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    const width = card.getBoundingClientRect().width + gap;
    if (width <= 0) return;
    setIndex(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / width))));
  };

  return (
    <>
      <div className="site-roles__controls">
        <button className="site-btn site-btn--secondary site-btn--icon" type="button" aria-label="Previous role" onClick={() => step(-1)}>
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <button className="site-btn site-btn--secondary site-btn--icon" type="button" aria-label="Next role" onClick={() => step(1)}>
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="site-roles__scroller" ref={scroller} onScroll={onScroll}>
        {children}
      </div>
      <div className="site-roles__dots">
        {Array.from({ length: count }, (_, dot) => (
          <button
            key={dot}
            type="button"
            aria-label={`Show role ${dot + 1}`}
            aria-current={dot === index}
            onClick={() => {
              const el = scroller.current;
              const card = el?.querySelector<HTMLElement>("[data-role-card]");
              if (!el || !card) return;
              const gap = Number.parseFloat(getComputedStyle(el).columnGap || "0") || 0;
              const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              el.scrollTo({ left: dot * (card.getBoundingClientRect().width + gap), behavior: reduced ? "auto" : "smooth" });
            }}
          />
        ))}
      </div>
    </>
  );
}
