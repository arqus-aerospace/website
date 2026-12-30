// One open role in the /mirror grammar, for the stealth prototype and the
// Anduril-style careers: a short black head with the title and Apply, then
// the Ashby description on sand. Apply always goes to the Ashby form.

import Link from "next/link";
import { JOB_BOARD, jobType, type Job } from "@/lib/jobs";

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

/**
 * The Ashby description, each h2 with what follows it a section that folds,
 * the first one open. Text before the first h2, or a description without
 * any, is shown as it is. The html was sanitized when it was fetched: see
 * scripts/update-jobs.mjs.
 */
function Description({ html }: { html: string }) {
  const [intro, ...sections] = html.split(/(?=<h2>)/).reduce<string[]>(
    (all, part) => (part.startsWith("<h2>") ? [...all, part] : [all[0] + part, ...all.slice(1)]),
    [""],
  );
  return (
    <div className="mr-job__body">
      {intro.trim() ? <div dangerouslySetInnerHTML={{ __html: intro }} /> : null}
      {sections.map((s, i) => {
        const end = s.indexOf("</h2>");
        return (
          <details key={i} className="mr-fold" open={i === 0}>
            <summary>
              <span className="mr-num">{pad(i + 1)}</span>
              <h2 dangerouslySetInnerHTML={{ __html: s.slice("<h2>".length, end) }} />
              <span className="mr-fold__icon" aria-hidden="true" />
            </summary>
            <div className="mr-fold__body" dangerouslySetInnerHTML={{ __html: s.slice(end + "</h2>".length) }} />
          </details>
        );
      })}
    </div>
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
    ["Type", jobType(job)],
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
            <Description html={job.descriptionHtml} />
            <Apply job={job}>Apply for this role</Apply>
          </div>
        </div>
      </section>
    </>
  );
}
