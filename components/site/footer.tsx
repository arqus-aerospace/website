import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { icon, MAIL, media, render } from "@/lib/site/media";

const WORK = [
  { label: "The chain", href: "/#mission-chain" },
  { label: "The fleet", href: "/#guardian-fleet" },
  { label: "EarthCARE demonstration", href: "/#earthcare-demo" },
  { label: "Meteosat-12 demonstration", href: "/#meteosat-demo" },
  { label: "Safety", href: "/#plan-safety" },
  { label: "Orekit checks", href: "/#orekit-proof" },
];

const COMPANY = [
  { label: "Roles", href: "/roles" },
  { label: "Apply", href: "/apply" },
  { label: "News", href: "/#in-the-news" },
  { label: "Imprint", href: "/imprint" },
  { label: "Thesis", href: "/thesis" },
  { label: "Study", href: "/study" },
];

const BACKERS: { name: string; src: string; href?: string; invert?: boolean }[] = [
  { name: "ESA Business Incubation Centre Bavaria", src: media("/assets/site/marks/backer-esa-bic.png"), href: "https://www.esa-bic.de/", invert: true },
  { name: "EXIST, Federal Ministry for Economic Affairs and Energy", src: media("/assets/site/marks/backer-exist.png"), href: "https://www.exist.de/", invert: true },
  { name: "Bayern Innovativ", src: media("/assets/backers/bayern-innovativ.png"), href: "https://www.bayern-innovativ.de/" },
  { name: "NVIDIA Inception Program", src: media("/assets/backers/nvidia-inception.png"), href: "https://www.nvidia.com/en-us/startups/" },
  { name: "UnternehmerTUM", src: media("/assets/site/marks/backer-unternehmertum.png"), href: "https://www.unternehmertum.de/", invert: true },
  { name: "TUM Venture Labs Aerospace", src: media("/assets/backers/tum-venture-labs-aerospace.png"), href: "https://www.tum-venture-labs.de/", invert: true },
  { name: "Tholus Capital", src: media("/assets/site/marks/backer-tholus.png"), href: "https://www.tholuscapital.com/" },
  { name: "P3A", src: media("/assets/backers/p3a.png"), href: "https://www.p3a.com/", invert: true },
  { name: "Atlantic", src: media("/assets/site/marks/backer-atlantic.png"), href: "https://atlantic.vc/" },
  { name: "Prototype", src: media("/assets/backers/prototype.png") },
  { name: "EUDIS Hackathon", src: media("/assets/site/marks/backer-eudis.png"), href: "https://eudis-hackathon.eu/" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__paper">
        <figure className="site-footer__shot site-footer__shot--left">
          <img src={render.footerLeft} alt="Notional inspector spacecraft, close." />
          <figcaption className="site-label">Illustrative render</figcaption>
        </figure>
        <figure className="site-footer__shot site-footer__shot--right">
          <img src={render.footerRight} alt="Notional inspector spacecraft above the Earth." />
          <figcaption className="site-label">Illustrative render</figcaption>
        </figure>
        <div className="site-footer__intro">
          <p className="site-label">
            Arqus · Munich
            <span className="site-rule" />
          </p>
          <h2 className="site-h2">
            Inspector spacecraft.
            <span>The software that flies them.</span>
          </h2>
          <a className="site-btn site-btn--primary" href={MAIL}>
            Contact <ArrowRight aria-hidden="true" size={18} />
          </a>
        </div>
      </div>
      <div className="site-footer__ink">
        <img className="site-footer__orbit" src={render.footerOrbit} alt="" />
        <div className="site-wrap site-footer__grid">
          <div>
            <p className="site-footer__brand">
              <img src={icon} alt="" width={28} height={29} />
              <span>Arqus</span>
            </p>
            <p>Arqus GmbH, Landsberger Str. 366, 80687 Munich, Germany.</p>
            <p><a href={MAIL}>contact@arqusaerospace.com</a></p>
            <ul className="site-backers">
              {BACKERS.map((backer) => (
                <li key={backer.name}>
                  {backer.href ? (
                    <a href={backer.href} target="_blank" rel="noreferrer" aria-label={backer.name}>
                      <img src={backer.src} alt="" data-invert={backer.invert ? "true" : undefined} />
                    </a>
                  ) : (
                    <img src={backer.src} alt={backer.name} data-invert={backer.invert ? "true" : undefined} />
                  )}
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="The work">
            <p className="site-label">The work</p>
            <ul>
              {WORK.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
          <nav aria-label="The company">
            <p className="site-label">The company</p>
            <ul>
              {COMPANY.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
