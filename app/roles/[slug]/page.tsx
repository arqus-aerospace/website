import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StealthNav from "@/components/stealth-nav";
import SiteFooter from "@/components/site-footer";
import { JOB_BOARD, NO_ROLE, jobAt, jobMeta, jobParams } from "@/lib/jobs";

// One open role from the Ashby board: its description mirrored here, Apply
// on Ashby. Out of search, like /roles.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const dynamicParams = false;
export function generateStaticParams() {
  return jobParams().map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = jobAt((await params).slug);
  return {
    title: job ? job.title : "Open roles",
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { canonical: null },
  };
}

export default async function Role({ params }: Props) {
  const { slug } = await params;
  const job = jobAt(slug);
  if (!job && slug !== NO_ROLE) notFound();

  return (
    <main className="arq-roles">
      <StealthNav />
      <article className="arq-section arq-job">
        <a className="arq-job__back" href={`${BASE}/roles`}>
          ← All open roles
        </a>
        {job ? (
          <>
            <span className="arq-section__kicker">{jobMeta(job)}</span>
            <h1 className="arq-section__title">{job.title}</h1>
            {job.pay && <p className="arq-job__pay">{job.pay}</p>}
            <a className="arq-job__apply" href={job.applyUrl} target="_blank" rel="noopener noreferrer">
              Apply →
            </a>
            {/* sanitized when it was fetched: see scripts/update-jobs.mjs */}
            <div className="arq-job__body" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />
            <a className="arq-job__apply" href={job.applyUrl} target="_blank" rel="noopener noreferrer">
              Apply for this role →
            </a>
          </>
        ) : (
          <>
            <span className="arq-section__kicker">Opportunities</span>
            <h1 className="arq-section__title">
              No open <em>roles.</em>
            </h1>
            <p className="arq-section__lede">
              This role is closed, or not yet open. Every open role is on <a href={JOB_BOARD}>our job board</a>.
            </p>
          </>
        )}
      </article>
      <SiteFooter stealth />
      <div className="arq-grain" aria-hidden="true" />
    </main>
  );
}
