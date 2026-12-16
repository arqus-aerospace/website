"use client";

// The parts that need state: the mega menu, the accordions, the
// configuration tabs. Everything else is plain server-rendered markup.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MenuSection } from "@/lib/mirror/types";
import { cascade } from "./motion";

const pad = (n: number) => String(n).padStart(2, "0");

// ── nav ─────────────────────────────────────────────────────────────────────

/**
 * Their header: wordmark left, domains + company in the middle, contact
 * right. Transparent over the first slice, solid once you scroll. Hovering a
 * domain opens a full-width panel: a description on the left, then each
 * capability with the products under it.
 */
export function MegaNav({
  menu,
  company,
  links,
  home,
  logo,
  tone,
}: {
  menu: MenuSection[];
  company: { text: string; href: string }[];
  /** Top-level items that are plain links, between the menus and Company. */
  links: { text: string; href: string }[];
  home: string;
  logo: string;
  tone: "light" | "dark";
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [solid, setSolid] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [tucked, setTucked] = useState(false);
  const mega = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      // out of the way while reading down, back as soon as you scroll up
      if (Math.abs(y - last) > 6) setTucked(y > last && y > 320);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // a panel opening: its names roll in, in a short cascade
  useEffect(() => {
    if (open !== null) cascade(mega.current?.querySelectorAll(".mr-eyebrow, .mr-mega__cap b, .mr-mega li span, .mr-mega li small") ?? [], { step: 35, from: 40 });
  }, [open]);
  useEffect(() => {
    if (mobile) cascade(drawer.current?.querySelectorAll(".mr-eyebrow, a") ?? [], { step: 30, from: 60 });
  }, [mobile]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setMobile(false));
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const panels = [...menu.map((m) => m.title), "Company"];
  const dark = solid || open !== null || mobile ? "light" : tone;

  return (
    <header
      className="mr-nav"
      data-tone={dark}
      data-solid={solid || open !== null || mobile || undefined}
      data-tucked={(tucked && open === null && !mobile) || undefined}
      onMouseLeave={() => setOpen(null)}
    >
      <div className="mr-nav__bar">
        <Link href={home} className="mr-nav__mark" aria-label="Arqus Aerospace, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" />
        </Link>
        <nav className="mr-nav__items" aria-label="Main">
          {panels.slice(0, menu.length).map((t, i) => (
            <button
              key={t}
              type="button"
              className="mr-nav__item"
              aria-expanded={open === i}
              onMouseEnter={() => setOpen(i)}
              onFocus={() => setOpen(i)}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {t}
            </button>
          ))}
          {links.map((l) => (
            <Link key={l.text} href={l.href} className="mr-nav__item" onMouseEnter={() => setOpen(null)} onFocus={() => setOpen(null)}>
              {l.text}
            </Link>
          ))}
          <button
            type="button"
            className="mr-nav__item"
            aria-expanded={open === menu.length}
            onMouseEnter={() => setOpen(menu.length)}
            onFocus={() => setOpen(menu.length)}
            onClick={() => setOpen(open === menu.length ? null : menu.length)}
          >
            Company
          </button>
        </nav>
        <a className="mr-btn mr-btn--small" href="mailto:contact@arqusaerospace.com">
          Contact
        </a>
        <button
          type="button"
          className="mr-nav__burger"
          aria-expanded={mobile}
          aria-label="Menu"
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? "Close" : "Menu"}
        </button>
      </div>

      {open !== null && (
        <div className="mr-mega" role="region" aria-label={panels[open]} ref={mega}>
          {open < menu.length ? (
            <div className="mr-mega__inner" key={open}>
              <div className="mr-mega__about">
                <span className="mr-eyebrow">{menu[open].title}</span>
                <p>{menu[open].description}</p>
              </div>
              {menu[open].groups.map((g) => (
                <div key={g.title} className="mr-mega__group">
                  <Link href={g.href} className="mr-mega__cap" onClick={() => setOpen(null)}>
                    <b>{g.title}</b> <span className="mr-arr" aria-hidden="true">→</span>
                  </Link>
                  <ul>
                    {g.products.map((p) => (
                      <li key={p.title}>
                        <Link href={p.href} onClick={() => setOpen(null)}>
                          <span>{p.title}</span>
                          <small>{p.decal}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="mr-mega__inner" key="company">
              <div className="mr-mega__about">
                <span className="mr-eyebrow">Arqus Aerospace</span>
                <p>A guardian fleet in orbit. Based in Munich.</p>
              </div>
              <ul className="mr-mega__group">
                {company.map((l) => (
                  <li key={l.text}>
                    <Link href={l.href} onClick={() => setOpen(null)}>
                      <span>{l.text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {mobile && (
        <div className="mr-mobile" ref={drawer}>
          {menu.map((m) => (
            <div key={m.title}>
              <span className="mr-eyebrow">{m.title}</span>
              {m.groups.flatMap((g) => [
                <Link key={g.title} href={g.href} className="mr-mobile__cap" onClick={() => setMobile(false)}>
                  {g.title}
                </Link>,
                ...g.products.map((p) => (
                  <Link key={p.title} href={p.href} onClick={() => setMobile(false)}>
                    {p.title}
                  </Link>
                )),
              ])}
            </div>
          ))}
          <div>
            {links.map((l) => (
              <Link key={l.text} href={l.href} onClick={() => setMobile(false)}>
                {l.text}
              </Link>
            ))}
          </div>
          <div>
            <span className="mr-eyebrow">Company</span>
            {company.map((l) => (
              <Link key={l.text} href={l.href} onClick={() => setMobile(false)}>
                {l.text}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

// ── accordions ──────────────────────────────────────────────────────────────

export function Accordion({ items }: { items: { title: string; text: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="mr-acc">
      {items.map((it, i) => (
        <li key={it.title} data-open={open === i || undefined}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span className="mr-num">{pad(i + 1)}</span>
            <span className="mr-acc__title">{it.title}</span>
            <span className="mr-acc__icon" aria-hidden="true" />
          </button>
          <div className="mr-acc__body" inert={open !== i}>
            <div>
              <p>{it.text}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Tabs across the top (countries, on their careers page), an accordion under each. */
export function TabbedAccordion({ tabs }: { tabs: { title: string; items: { title: string; text: string }[] }[] }) {
  const [tab, setTab] = useState(0);
  return (
    <div>
      <div className="mr-tabs" role="tablist">
        {tabs.map((t, i) => (
          <button key={t.title} role="tab" type="button" aria-selected={tab === i} onClick={() => setTab(i)}>
            {t.title}
          </button>
        ))}
      </div>
      <Accordion key={tab} items={tabs[tab].items} />
    </div>
  );
}

/** A product's configurations: pick one, read its spec table. */
export function Variations({
  variants,
}: {
  variants: { title: string; text?: string; specs: { label: string; value: string }[] }[];
}) {
  const [v, setV] = useState(0);
  const cur = variants[v];
  return (
    <div className="mr-var">
      <div className="mr-tabs" role="tablist">
        {variants.map((x, i) => (
          <button key={x.title} role="tab" type="button" aria-selected={v === i} onClick={() => setV(i)}>
            {x.title}
          </button>
        ))}
      </div>
      <div className="mr-var__body" key={v}>
        <div>
          <h3 className="mr-h3">{cur.title}</h3>
          {cur.text && <p className="mr-muted">{cur.text}</p>}
        </div>
        <dl className="mr-specs">
          {cur.specs.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

// ── the launch film ─────────────────────────────────────────────────────────

/** "Watch the film": the captioned launch film in a full-screen native dialog. */
export function FilmButton({ src, poster, label }: { src: string; poster: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const open = () => {
    dialog.current?.showModal();
    video.current?.play().catch(() => {});
  };
  const close = () => {
    video.current?.pause();
    dialog.current?.close();
  };
  return (
    <>
      <button type="button" className="mr-btn mr-btn--ghost mr-film__open" onClick={open}>
        <svg className="mr-film__icon" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
          <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
        </svg>
        {label}
      </button>
      <dialog
        ref={dialog}
        className="mr-film"
        aria-label="Arqus launch film"
        onClose={() => video.current?.pause()}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <video ref={video} src={src} poster={poster} controls playsInline preload="none" />
        <button type="button" className="mr-film__close" onClick={close}>
          Close
        </button>
      </dialog>
    </>
  );
}
