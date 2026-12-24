// /mirror2: console bar + side rail + sections + footer.

import Link from "next/link";
import type { Page } from "@/lib/mirror/types";
import { COMPANY_LINKS, FOOTER, MENU, NAV_LINKS, a } from "@/lib/mirror/content";
import { rebase } from "@/lib/mirror/rebase";
import { Console, Rail, Reveal } from "./interactive";
import { Marquee, Stamp } from "./parts";
import Slices2 from "./slices";

export const ROOT2 = "/mirror2";
const TICKER = ["Arqus Aerospace", "Building the space arsenal", "Station Munich 48.137°N 11.575°E", "See / Decide / Act", "A guardian fleet in orbit"];

function Footer() {
  const f = rebase(FOOTER, ROOT2);
  return (
    <footer className="m2-foot" data-r="night">
      <Marquee items={["Building the space arsenal", "A guardian fleet in orbit"]} slow />
      <div className="m2-wrap">
        <div className="m2-foot__grid">
          <div className="m2-foot__id">
            <Stamp label="Arqus Aerospace / Munich" code="ARQ" size={120} />
            <a className="m2-foot__mail" href={`mailto:${f.email}`}>
              {f.email}
            </a>
          </div>
          {f.columns.map((c, i) => (
            <div key={c.title} className="m2-foot__col">
              <span className="m2-kick">
                P{i + 1} / {c.title}
              </span>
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="m2-foot__word" src={a("/assets/arqus-wordmark-white-cropped.png")} alt="Arqus" />
        <div className="m2-foot__small">
          <span>{f.copyright}</span>
          <span>
            {f.smallPrint.map((l) => (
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

export default function Shell2({ page, children }: { page?: Page; children?: React.ReactNode }) {
  return (
    <div className="m2">
      <Console
        home={ROOT2}
        logo={a("/assets/arqus-wordmark-white-cropped.png")}
        menu={rebase(MENU, ROOT2)}
        company={rebase(COMPANY_LINKS, ROOT2)}
        links={rebase(NAV_LINKS, ROOT2)}
        ticker={TICKER}
      />
      <Rail />
      <main className="m2-main">{page ? <Slices2 slices={rebase(page.slices, ROOT2)} root={ROOT2} /> : children}</main>
      <Footer />
      <Reveal />
      <p className="m2-proto" role="note">
        Prototype / retro-futurist design / copy marked “Placeholder” is not final
      </p>
    </div>
  );
}
