// /mirror3: the bar, the page, the red footer. The preloader and the smooth
// scroll live in app/mirror3/layout.tsx, so they run once per visit.

import Link from "next/link";
import type { Page } from "@/lib/mirror/types";
import { COMPANY_LINKS, FOOTER, MENU, NAV_LINKS, a } from "@/lib/mirror/content";
import { rebase } from "@/lib/mirror/rebase";
import { Bar, Clock, Observe, Pixels, Progress } from "./motion";
import { Ruler } from "./parts";
import Slices3 from "./slices";

export const ROOT3 = "/mirror3";

function Footer() {
  const f = rebase(FOOTER, ROOT3);
  const [company, work, systems] = f.columns;
  return (
    <footer className="m3-foot">
      <Pixels rows={6} kind="clear" />
      <div className="m3-foot__grid">
        <div className="m3-foot__mail">
          <span className="m3-label">For enquiries &amp; partnerships</span>
          <a href={`mailto:${f.email}`}>{f.email}</a>
          <span className="m3-label">{work.title}</span>
          {work.links.map((l) => (
            <Link key={l.text} href={l.href}>
              {l.text}
            </Link>
          ))}
        </div>
        <div className="m3-foot__units">
          <span>
            <i aria-hidden="true" />
            Arqus Aerospace
            <br />
            GmbH
          </span>
          <span>
            <i aria-hidden="true" />
            Munich,
            <br />
            Germany
          </span>
        </div>
        <nav className="m3-foot__big" aria-label="Systems">
          {systems.links.map((l) => (
            <Link key={l.text} href={l.href}>
              {l.text}
            </Link>
          ))}
        </nav>
        <nav className="m3-foot__side" aria-label="Company">
          {company.links.map((l) => (
            <Link key={l.text} href={l.href}>
              {l.text}
              <i className="m3-arrow" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="m3-foot__word" src={a("/assets/arqus-wordmark-white-cropped.png")} alt="Arqus" />
      <div className="m3-foot__small">
        <span>{f.copyright}. All rights reserved.</span>
        <span>
          {f.smallPrint.map((l) => (
            <Link key={l.text} href={l.href}>
              {l.text}
            </Link>
          ))}
        </span>
        <Clock />
      </div>
      <Ruler from={-25} to={25} step={5} />
    </footer>
  );
}

export default function Shell3({ page, children }: { page?: Page; children?: React.ReactNode }) {
  const careers = rebase(NAV_LINKS, ROOT3)[0];
  return (
    <div className="m3">
      <Bar
        home={ROOT3}
        logo={a("/assets/arqus-wordmark-white-cropped.png")}
        menu={rebase(MENU, ROOT3)}
        company={rebase(COMPANY_LINKS, ROOT3)}
        links={rebase(NAV_LINKS, ROOT3)}
        join={{ text: "Join us", href: careers.href }}
        email={FOOTER.email}
      />
      <Progress />
      <main className="m3-main">{page ? <Slices3 slices={rebase(page.slices, ROOT3)} root={ROOT3} /> : children}</main>
      <Footer />
      <Observe />
      <i className="m3-grain" aria-hidden="true" />
      <p className="m3-proto" role="note">
        Prototype / design study / copy marked “Placeholder” is not final
      </p>
    </div>
  );
}
