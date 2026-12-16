// One open role in the /mirror grammar, for the stealth prototype and the
// Anduril-style careers: a short black head with the title and Apply, then
// the Ashby description on sand. Apply always goes to the Ashby form.

import Link from "next/link";
import { JOB_BOARD, type Job } from "@/lib/jobs";

const pad = (n: number) => String(n).padStart(2, "0");

function Apply({ job, children }: { job: Job; children: React.ReactNode }) {
  return (
    <a className="mr-btn" href={job.applyUrl} target="_blank" rel="noopener noreferrer">
      {children}{" "}
      <span className="mr-arr" aria-hidden="true">
        →
      </span>
    </a>
  );
}

/** `back` is the roles list this page came from. `job` undefined: the placeholder for no open roles. */
export function JobDetail({ job, back }: { job?: Job; back: string }) {
  if (!job) {
    return (
      <section className="mr-band mr-pagehero" data-tone="black">
        <div className="mr-wrap">
          <Link className="mr-eyebrow mr-job__back" href={back}>
            ← All open roles
          </Link>
          <h1 className="mr-display">No open roles</h1>
          <p className="mr-lede">
            This role is closed, or not yet open. Every open role is on{" "}
            <a className="mr-job__link" href={JOB_BOARD}>
              our job board
            </a>
            .
          </p>
        </div>
      </section>
    );
  }
  const facts = [
    ["Team", job.team],
    ["Location", job.place],
    ["Type", job.type],
    ["Pay", job.pay],
  ].filter(([, v]) => v);

  return (
    <>
      <section className="mr-band mr-pagehero mr-job__head" data-tone="black">
        <div className="mr-wrap">
          <Link className="mr-eyebrow mr-job__back" href={back}>
            ← All open roles
          </Link>
          <h1 className="mr-display">{job.title}</h1>
          <dl className="mr-job__facts">
            {facts.map(([k, v], i) => (
              <div key={k}>
                <dt className="mr-num">
                  {pad(i + 1)} <i>/</i> {k}
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <Apply job={job}>Apply</Apply>
        </div>
      </section>
      <section className="mr-band" data-tone="sand">
        <div className="mr-wrap mr-split">
          <span className="mr-eyebrow">The role</span>
          <div>
            {/* sanitized when it was fetched: see scripts/update-jobs.mjs */}
            <div className="mr-job__body" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />
            <Apply job={job}>Apply for this role</Apply>
          </div>
        </div>
      </section>
    </>
  );
}

/** The roles as a numbered index; `href` decides where each one goes. */
export function JobIndex({ jobs, href }: { jobs: Job[]; href: (j: Job) => string }) {
  if (!jobs.length) return <p className="mr-lede">All positions are currently filled. New roles will appear here as they open.</p>;
  return (
    <ul className="mr-index">
      {jobs.map((j, i) => {
        const to = href(j);
        const out = /^https?:/.test(to);
        const inner = (
          <>
            <span className="mr-num">{pad(i + 1)}</span>
            <span className="mr-index__title">{j.title}</span>
            <span className="mr-index__sub">{[j.team, j.place, j.type].filter(Boolean).join(" / ")}</span>
            <span className="mr-arr" aria-hidden="true">
              {out ? "↗" : "→"}
            </span>
          </>
        );
        return (
          <li key={j.id}>
            {out ? (
              <a href={to} target="_blank" rel="noopener noreferrer">
                {inner}
              </a>
            ) : (
              <Link href={to}>{inner}</Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
