import type { Metadata } from "next";
import Link from "next/link";
import SiteFrame from "@/components/site/frame";
import { OPEN_ROLES, UNSOLICITED_TILE, isPosted, roleTitle } from "@/lib/roles/roles";

export const metadata: Metadata = {
  title: "Open roles",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Roles() {
  return (
    <SiteFrame>
      <main id="content" className="site-sub">
        <div className="site-doc">
          <h1 className="site-h1">Open roles</h1>
          <p className="site-body site-doc__intro">
            On site in Munich. Internship, thesis and working student, as posted. Applications are open to citizens of NATO member states.
          </p>
          <ul className="site-doc__list">
            {OPEN_ROLES.map((role) => {
              const posted = isPosted(role);
              const title = roleTitle(role);
              const href = posted ? `/roles/${role.slug}` : role.applyUrl;
              const format = posted ? role.description.subtitle : "The application leaves this site.";
              const action = posted ? "Read" : "Apply";
              const inner = (
                <>
                  <span className="site-label">{role.team}</span>
                  <span className="site-h3">{title}</span>
                  <span className="site-body">{role.place}</span>
                  <span className="site-body">{format}</span>
                  <span className="site-btn site-btn--secondary">{action}</span>
                </>
              );
              return (
                <li key={title}>
                  {posted ? (
                    <Link href={href}>{inner}</Link>
                  ) : (
                    <a href={href} target="_blank" rel="noreferrer">{inner}</a>
                  )}
                </li>
              );
            })}
            <li>
              <Link href={UNSOLICITED_TILE.href}>
                <span className="site-label">{UNSOLICITED_TILE.team}</span>
                <span className="site-h3">{UNSOLICITED_TILE.title}</span>
                <span className="site-body">{UNSOLICITED_TILE.place}</span>
                <span className="site-body">For a role the posts do not list.</span>
                <span className="site-btn site-btn--secondary">Apply</span>
              </Link>
            </li>
          </ul>
        </div>
      </main>
    </SiteFrame>
  );
}
