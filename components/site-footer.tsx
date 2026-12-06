import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const EMAIL = "contact@arqusaerospace.com";

/** The two stand-in cutouts flanking the call to talk. Never Arqus hardware. */
const FRAMES = [
  { key: "l", src: "sentinel-a-hubble.png", w: 2570, h: 1880 },
  { key: "r", src: "sentinel-b-oast.png", w: 1257, h: 1083 },
];

const SITE_LINKS = [
  { label: "Threats", href: "#threats" },
  { label: "Mission Control", href: "#mission-control" },
  { label: "Roles", href: "#opportunities" },
  { label: "News", href: "#news" },
];

/**
 * The close of every page: the call to talk to Arqus between two rotated
 * frames of stand-in hardware, then the brand block, the link columns and
 * the official wordmark, full bleed. Stealth leaves out the site column and
 * keeps the hidden way in.
 */
export default function SiteFooter({ stealth = false }: { stealth?: boolean }) {
  const company = [
    { label: "Imprint", href: `${BASE}/imprint`, show: true },
    { label: "Thesis", href: `${BASE}/thesis`, show: !stealth },
    { label: "Study", href: `${BASE}/study`, show: !stealth },
    { label: "Careers", href: `mailto:${EMAIL}?subject=Careers`, show: !stealth },
  ].filter((l) => l.show);

  return (
    <footer className="arq-end">
      <section id="contact" className="arq-contact" aria-labelledby="contact-title">
        <div className="arq-contact__copy" data-reveal="rise">
          <span className="arq-label arq-label--accent">Contact</span>
          <h2 className="arq-display" id="contact-title">
            Talk to <span className="arq-italic">Arqus.</span>
          </h2>
          <p className="arq-contact__body">Write to us about missions, partnerships, the software or a role.</p>
          <a className="arq-btn arq-btn--primary arq-contact__cta" href={`mailto:${EMAIL}`}>
            Contact Arqus
            <ArrowRight size={16} aria-hidden="true" className="arq-arrow" />
          </a>
        </div>

        <div className="arq-contact__frames">
          {FRAMES.map((f, i) => (
            <figure key={f.key} className={`arq-contact__frame arq-contact__frame--${f.key}`}>
              <div className="arq-contact__tilt">
                <div className="arq-contact__box" data-reveal="plate" data-reveal-delay={i ? 80 : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${BASE}/assets/duotone/${f.src}`} alt="" width={f.w} height={f.h} loading="lazy" />
                </div>
                <figcaption className="arq-label arq-label--accent">Stand-in hardware</figcaption>
              </div>
            </figure>
          ))}
        </div>

        <div className="arq-contact__sign">
          <a className="arq-contact__mail" href={`mailto:${EMAIL}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="arq-contact__icon" src={`${BASE}/logo/logo_only.png`} alt="" width={630} height={630} />
            <span>{EMAIL}</span>
          </a>
          <p className="arq-label arq-contact__place">
            <span>Munich</span>
            <span>Europe</span>
          </p>
        </div>
      </section>

      <div className="arq-foot">
        <div className="arq-foot__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="arq-foot__word" src={`${BASE}/assets/arqus-wordmark-white-cropped.png`} alt="Arqus Aerospace" width={2003} height={696} />
          <p className="arq-small">Space domain awareness for Europe. Munich.</p>
          <a className="arq-textlink arq-foot__mail" href={`mailto:${EMAIL}`}>
            <Mail size={16} aria-hidden="true" />
            {EMAIL}
          </a>
        </div>
        {stealth ? null : (
          <nav className="arq-foot__col" aria-label="Site">
            <span className="arq-label arq-label--accent">Site</span>
            <ul>
              {SITE_LINKS.map((l) => (
                <li key={l.href}>
                  <a className="arq-foot__link" href={l.href}>
                    {l.label}
                    <ArrowUpRight size={14} aria-hidden="true" className="arq-arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav className="arq-foot__col" aria-label="Company">
          <span className="arq-label arq-label--accent">Company</span>
          <ul>
            {company.map((l) => (
              <li key={l.label}>
                <a className="arq-foot__link" href={l.href}>
                  {l.label}
                  <ArrowUpRight size={14} aria-hidden="true" className="arq-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="arq-label arq-foot__meta">©2026 Arqus Aerospace · Munich</p>
      </div>

      <div className="arq-foot__wordmark">
        <span
          className="arq-foot__mark"
          role="img"
          aria-label="Arqus"
          style={{ "--wordmark": `url("${BASE}/assets/arqus-wordmark-white-cropped.png")` } as React.CSSProperties}
        />
        {/* the way in: one more dot, bottom right */}
        {stealth ? <a className="arq-secret" href={`${BASE}/full`} aria-label="Enter" /> : null}
      </div>
    </footer>
  );
}
