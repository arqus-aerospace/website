"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { icon, MAIL } from "@/lib/site/media";

const LINKS = [
  { label: "The chain", href: "/#mission-chain" },
  { label: "The fleet", href: "/#guardian-fleet" },
  { label: "Roles", href: "/roles" },
  { label: "News", href: "/#in-the-news" },
] as const;

export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(!overlay);
  const panelId = useId();
  const menuRef = useRef<HTMLButtonElement>(null);
  const firstRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!overlay) return;
    const hero = document.getElementById("hero");
    if (!hero) return;
    const watcher = new IntersectionObserver(
      ([entry]) => setSolid(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-72px 0px 0px 0px" },
    );
    watcher.observe(hero);
    return () => watcher.disconnect();
  }, [overlay]);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1100px)");
    const close = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    if (!open) return;
    firstRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const closeToMenu = () => {
    setOpen(false);
    menuRef.current?.focus();
  };

  const barSolid = solid || open;

  return (
    <header className={`site-header${overlay ? " site-header--overlay" : ""}${barSolid ? " is-solid" : ""}`}>
      <div className="site-header__bar">
        <Link className="site-header__brand" href="/">
          <img src={icon} alt="" width={28} height={29} />
          <span>Arqus</span>
        </Link>
        <span className="site-header__place site-label">Munich</span>
        <nav className="site-header__links" aria-label="Pages">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <a className="site-btn site-btn--primary" href={MAIL}>
            Contact <ArrowRight aria-hidden="true" size={18} />
          </a>
        </nav>
        <button
          ref={menuRef}
          className="site-btn site-btn--secondary site-header__menu"
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => (open ? closeToMenu() : setOpen(true))}
        >
          {open ? <X aria-hidden="true" size={18} /> : <Menu aria-hidden="true" size={18} />}
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div className="site-header__panel" id={panelId} hidden={!open}>
        <nav aria-label="Pages">
          {LINKS.map((link, index) => (
            <Link
              key={link.href}
              ref={index === 0 ? firstRef : undefined}
              href={link.href}
              onClick={closeToMenu}
            >
              {link.label}
            </Link>
          ))}
          <a className="site-btn site-btn--primary" href={MAIL} onClick={closeToMenu}>
            Contact <ArrowRight aria-hidden="true" size={18} />
          </a>
        </nav>
      </div>
    </header>
  );
}
