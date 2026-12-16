// Nav + slices + footer: what every prototype page is.

import Link from "next/link";
import type { Page } from "@/lib/mirror/types";
import { COMPANY_LINKS, FOOTER, MENU, NAV_LINKS, a, r } from "@/lib/mirror/content";
import { MegaNav } from "./interactive";
import { MotionLayer } from "./motion";
import Slices from "./slices";

function Footer() {
  return (
    <footer className="mr-footer" data-tone="black">
      <div className="mr-wrap">
        <div className="mr-footer__top">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mr-footer__word" src={a("/assets/arqus-wordmark-white-cropped.png")} alt="Arqus" />
            <p className="mr-muted">A guardian fleet in orbit.</p>
            <a className="mr-footer__mail" href={`mailto:${FOOTER.email}`}>
              {FOOTER.email}
            </a>
          </div>
          {FOOTER.columns.map((c) => (
            <div key={c.title}>
              <span className="mr-eyebrow">{c.title}</span>
              <ul>
                {c.links.map((l) => (
                  <li key={l.text}>
                    <Link href={l.href}>{l.text}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mr-footer__small">
          <span>{FOOTER.copyright}</span>
          <span>
            {FOOTER.smallPrint.map((l) => (
              <Link key={l.text} href={l.href}>
                {l.text}
              </Link>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}

/** A content page (its slices), or anything else under the same nav and footer. */
export default function Shell({ page, nav = "light", children }: { page?: Page; nav?: Page["nav"]; children?: React.ReactNode }) {
  return (
    <div className="mr-root">
      <MegaNav
        menu={MENU}
        company={COMPANY_LINKS}
        links={NAV_LINKS}
        home={r()}
        logo={a("/assets/arqus-wordmark-white-cropped.png")}
        tone={page?.nav ?? nav}
      />
      <main>
        {page ? <Slices slices={page.slices} /> : children}
      </main>
      <Footer />
      <MotionLayer />
      <p className="mr-proto" role="note">
        Prototype · structure after anduril.com · copy marked “Placeholder” is not final
      </p>
    </div>
  );
}
