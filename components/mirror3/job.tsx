// /mirror3: one Ashby role, as a spec sheet.

import Link from "next/link";
import { JOB_BOARD, type Job } from "@/lib/jobs";
import { Block, Kicker, Rise } from "./parts";

export default function JobDetail3({ job, back }: { job?: Job; back: string }) {
  return (
    <section className="m3-sec m3-job">
      <div className="m3-wrap">
        <Link className="m3-label m3-job__back" href={back}>
          [ ← All roles ]
        </Link>
        {job ? (
          <>
            <div className="m3-io">
              <Kicker>{job.team || "Open role"}</Kicker>
              <h1 className="m3-big m3-job__title">
                <Rise text={job.title} />
              </h1>
            </div>
            <dl className="m3-specs__rows m3-job__facts">
              {[
                ["Team", job.team],
                ["Location", job.place],
                ["Type", job.type],
                ["Pay", job.pay],
              ]
                .filter(([, v]) => v)
                .map(([k, v], i) => (
                  <div key={k} style={{ "--i": i } as React.CSSProperties}>
                    <dt>
                      <em>[{String(i + 1).padStart(2, "0")}]</em> {k}
                    </dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            <div className="m3-job__apply">
              <Block href={job.applyUrl} solid>
                Apply
              </Block>
            </div>
            <div className="m3-job__body" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />
            <div className="m3-job__apply">
              <Block href={job.applyUrl} solid>
                Apply for this role
              </Block>
            </div>
          </>
        ) : (
          <>
            <h1 className="m3-big m3-job__title">No open roles.</h1>
            <p className="m3-para">
              All positions are currently filled. New roles will appear here as they open.{" "}
              <a href={JOB_BOARD} target="_blank" rel="noopener noreferrer">
                Job board ↗
              </a>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
