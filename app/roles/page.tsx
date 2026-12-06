import type { Metadata } from "next";
import LaunchShell, { Arrow } from "@/components/launch/shell";
import { OPEN_ROLES, UNSOLICITED_TILE, roleTile } from "@/lib/roles/roles";

// The open roles as a ledger. Postings we write ourselves open their own
// page under /roles; the rest link out to whoever is hiring for them.
export const metadata: Metadata = {
  title: "Open roles",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Roles() {
  const roles = [...OPEN_ROLES.map(roleTile), UNSOLICITED_TILE];
  return (
    <LaunchShell theme="archival">
      <main className="lp-page">
        <h1 className="lp-display lp-display--xl" data-reveal>
          Build the fleet
          <br />
          with us.
        </h1>
        <p className="lp-page__lede" data-reveal>
          On site in Munich. Applications are open to citizens of NATO member states.
        </p>
        <ol className="lp-ledger">
          {roles.map((r) => (
            <li key={r.title}>
              <a
                href={r.external ? r.href : `${BASE}${r.href}`}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="lp-ledger__title">{r.title}</span>
                <span className="lp-ledger__meta">{r.team}</span>
                <span className="lp-ledger__meta">{r.format ?? r.place}</span>
                <Arrow />
              </a>
            </li>
          ))}
        </ol>
      </main>
    </LaunchShell>
  );
}
