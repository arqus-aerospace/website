"use client";

// The open roles as numbered lists under a department and job type filter:
// positions on top, internships and theses in a section of their own below.

import Link from "next/link";
import { useState } from "react";
import { isStudentJob, jobHref, jobMeta, jobType, type Job } from "@/lib/jobs";

const pad = (n: number) => String(n).padStart(2, "0");
const fullTime = (j: Job) => jobType(j) === "Full-time";
/** What there is to pick from: each value once, blanks left out. */
const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort();

function Pick({ label, all, values, value, onChange }: {
  label: string; all: string; values: string[]; value: string; onChange: (value: string) => void;
}) {
  return (
    <label>
      <span className="mr-num">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}

function Row({ job, n, to }: { job: Job; n: number; to: string }) {
  const out = /^https?:/.test(to);
  const inner = (
    <>
      <span className="mr-num">{pad(n)}</span>
      <span className="mr-index__title">{job.title}</span>
      <span className="mr-index__sub">{jobMeta(job)}</span>
      <span className="mr-arr" aria-hidden="true">
        {out ? "↗" : "→"}
      </span>
    </>
  );
  return (
    <li>
      {out ? (
        <a href={to} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <Link href={to}>{inner}</Link>
      )}
    </li>
  );
}

/** `base` is the roles route the list links into. */
export function JobIndex({ jobs, base }: { jobs: Job[]; base: string }) {
  const [team, setTeam] = useState("");
  const [type, setType] = useState("");
  if (!jobs.length) return <p className="mr-lede">All positions are currently filled. New roles will appear here as they open.</p>;

  const shown = jobs.filter((j) => (!team || j.team === team) && (!type || jobType(j) === type));
  const groups = [
    { title: "Positions", jobs: shown.filter((j) => !isStudentJob(j)).sort((a, b) => Number(fullTime(b)) - Number(fullTime(a))) },
    { title: "Internships and master theses", jobs: shown.filter(isStudentJob) },
  ];

  return (
    <>
      <div className="mr-filter" role="group" aria-label="Filter roles">
        <Pick label="Department" all="All departments" values={options(jobs.map((j) => j.team))} value={team} onChange={setTeam} />
        <Pick label="Job type" all="All job types" values={options(jobs.map(jobType))} value={type} onChange={setType} />
        {team || type ? (
          <button type="button" onClick={() => { setTeam(""); setType(""); }}>
            Clear filter
          </button>
        ) : null}
      </div>
      <div role="status">{shown.length ? null : <p className="mr-lede" data-in="done">No open roles match this filter.</p>}</div>
      {/* hidden rather than unmounted, so the scroll reveal keeps its hold on both */}
      {groups.map((g) => (
        <section key={g.title} className="mr-rolegroup" hidden={!g.jobs.length}>
          <h2 className="mr-h2">{g.title}</h2>
          <ul className="mr-index">
            {g.jobs.map((j, i) => (
              <Row key={j.id} job={j} n={i + 1} to={jobHref(j, base)} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
