// /mirror2: one Ashby role, as a data card.

import Link from "next/link";
import { JOB_BOARD, type Job } from "@/lib/jobs";
import { Btn, Sec } from "./parts";

export default function JobDetail2({ job, back }: { job?: Job; back: string }) {
  return (
    <Sec r="night" className="m2-job">
      <div className="m2-wrap">
        <Link className="m2-kick m2-job__back" href={back}>
          ← All roles
        </Link>
        {job ? (
          <>
            <h1 className="m2-giant m2-job__title">{job.title}</h1>
            <dl className="m2-sheet__specs m2-job__facts">
              {[
                ["Team", job.team],
                ["Location", job.place],
                ["Type", job.type],
                ["Pay", job.pay],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            <Btn href={job.applyUrl}>Apply</Btn>
            <div className="m2-job__body" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />
            <Btn href={job.applyUrl}>Apply for this role</Btn>
          </>
        ) : (
          <>
            <h1 className="m2-giant m2-job__title">No open roles.</h1>
            <p className="m2-note">
              All positions are currently filled. New roles will appear here as they open.{" "}
              <a href={JOB_BOARD} target="_blank" rel="noopener noreferrer">
                Job board ↗
              </a>
            </p>
          </>
        )}
      </div>
    </Sec>
  );
}
