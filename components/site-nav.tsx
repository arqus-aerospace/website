"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ICON = `${BASE}/logo/logo_only.png`;
const WORDMARK = `${BASE}/assets/arqus-wordmark-white-cropped.png`;

/** `short` is what a medium screen shows; the full label stays the accessible name. */
export type NavItem = { label: string; href: string; short?: string };

/** The full site's sections, in page order. */
export const FULL_ITEMS: NavItem[] = [
  { label: "Threats", href: "#threats" },
  { label: "Mission Control", href: "#mission-control", short: "Control" },
  { label: "Roles", href: "#opportunities" },
  { label: "News", href: "#news" },
];

/**
 * The bar: the Arqus lockup left, the segmented console group centred and
 * Contact Arqus right. Fixed and transparent over the hero; after 24px of
 * scroll it gains a canvas backing and a bone rule. The segment for the
 * section in view carries the orange tick. Below 900px the segments fold
 * into a Menu square that opens a panel; Contact stays beside it.
 */
export default function SiteNav({
  items = FULL_ITEMS,
  logoHref = "#top",
  contactHref = "#contact",
}: {
  items?: NavItem[];
  logoHref?: string;
  contactHref?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 24);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  // which in-page section is on screen
  useEffect(() => {
    const ids = items.filter((it) => it.href.startsWith("#")).map((it) => it.href.slice(1));
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length || typeof IntersectionObserver !== "function") return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        setCurrent(ids.find((id) => seen.get(id)) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  // the menu panel closes on Escape and on a tap outside, handing focus back
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || menuButton.current?.contains(t)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const foldable = items.length > 1;

  return (
    <header className="arq-nav" data-scrolled={scrolled ? "" : undefined} data-foldable={foldable ? "" : undefined}>
      <a className="arq-nav__mark" href={logoHref} aria-label="Arqus Aerospace, home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="arq-nav__icon" src={ICON} alt="" width={630} height={630} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="arq-nav__word" src={WORDMARK} alt="" width={2003} height={696} />
      </a>
      <nav className="arq-nav__bar" aria-label="Main">
        {items.map((it) => (
          <a
            key={it.href}
            className="arq-nav__cell"
            href={it.href}
            aria-label={it.short ? it.label : undefined}
            aria-current={current && it.href === `#${current}` ? "location" : undefined}
          >
            {it.short ? (
              <>
                <span className="arq-nav__long">{it.label}</span>
                <span className="arq-nav__short" aria-hidden="true">
                  {it.short}
                </span>
              </>
            ) : (
              it.label
            )}
          </a>
        ))}
      </nav>
      <div className="arq-nav__end">
        <a className="arq-btn arq-btn--primary arq-nav__cta" href={contactHref} aria-label="Contact Arqus">
          <span className="arq-nav__ctalong">Contact Arqus</span>
          <span className="arq-nav__ctashort" aria-hidden="true">
            Contact
          </span>
          <ArrowRight size={14} aria-hidden="true" className="arq-arrow" />
        </a>
        <button
          ref={menuButton}
          type="button"
          className="arq-square arq-nav__menu"
          aria-expanded={open}
          aria-controls="arq-nav-panel"
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>
      <div ref={panel} id="arq-nav-panel" className="arq-nav__panel" data-open={open ? "" : undefined} hidden={!open}>
        {items.map((it) => (
          <a key={it.href} className="arq-nav__row" href={it.href} onClick={() => setOpen(false)}>
            {it.label}
          </a>
        ))}
      </div>
    </header>
  );
}
