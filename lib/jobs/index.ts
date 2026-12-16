// The open roles, for all three sites (live, stealth prototype, /mirror):
// exactly what is on our Ashby board, mirrored into jobs.json once a day by
// scripts/update-jobs.mjs. Each gets a page of its own with the full
// description; Apply goes to the Ashby form.

import board from "./jobs.json";

export type Job = {
  id: string;
  /** Our URL segment: the title, and a few characters of the Ashby id. */
  slug: string;
  title: string;
  team: string;
  /** "Munich · On-site" */
  place: string;
  /** "Full-time" */
  type: string;
  /** Pay, when the posting publishes it. */
  pay: string;
  published: string;
  /** The listing on Ashby. */
  jobUrl: string;
  /** Its application form on Ashby. */
  applyUrl: string;
  /** Sanitized at fetch time. */
  descriptionHtml: string;
};

export const JOBS: Job[] = board.jobs as Job[];
export const JOB_BOARD = board.board;

/** Roles with a page of our own (the ones whose description we mirror). */
export const JOB_PAGES = JOBS.filter((j) => j.descriptionHtml);
export const jobAt = (slug: string) => JOB_PAGES.find((j) => j.slug === slug);

/**
 * Where a role in a list goes: our page when we have one, else straight out.
 * `base` is the roles route of the site doing the listing.
 */
export function jobHref(job: Job, base: string) {
  return job.descriptionHtml ? `${base}/${job.slug}` : job.applyUrl;
}

/**
 * Static export needs at least one path for a dynamic route. With no
 * Ashby roles open we still build one placeholder page, which says so.
 */
export const NO_ROLE = "none";
export const jobParams = () => (JOB_PAGES.length ? JOB_PAGES.map((j) => j.slug) : [NO_ROLE]);

/** "Space antenna · Munich · On-site · Full-time" */
export const jobMeta = (j: Job) => [j.team, j.place, j.type].filter(Boolean).join(" · ");
