// Rebuilds lib/jobs/jobs.json: the open roles on our Ashby job board.
//
//   npm run jobs            (also runs before every `npm run build`, and in
//                            the deploy workflow, which runs once a day)
//
// Reads Ashby's public posting API (no key needed):
//   https://api.ashbyhq.com/posting-api/job-board/arqus.space
// and keeps, per listed job, what the site shows: title, team, place, type,
// pay if published, the description, and the links to the Ashby listing and
// its application form. The description is mirrored on our own pages; Apply
// always goes to Ashby.
//
// The description HTML is cut down to a short allowlist of tags (paragraphs,
// lists, headings, emphasis, links) with every other tag and attribute
// dropped, so nothing from the board can run script on our site.
//
// It never fails a build: if Ashby cannot be reached or answers with
// something unexpected, the previous jobs.json is kept.
//
// Two more modes, for the 15-minute check (.github/workflows/jobs-check.yml),
// which redeploys only when the board changed:
//   --hash          print the fingerprint of lib/jobs/jobs.json; every deploy
//                   publishes it as /jobs-hash.txt
//   --check <url>   fetch the board, compare with the live fingerprint at
//                   <url>, print changed=true|false
//
// ASHBY_FIXTURE=path/to/board.json reads a saved API answer instead (tests).

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const BOARD = "arqus.space";
const API = `https://api.ashbyhq.com/posting-api/job-board/${BOARD}?includeCompensation=true`;
const OUT = new URL("../lib/jobs/jobs.json", import.meta.url);
const TIMEOUT_MS = 15000;

const TYPES = { FullTime: "Full-time", PartTime: "Part-time", Intern: "Internship", Contract: "Contract", Temporary: "Temporary" };
const WORKPLACE = { OnSite: "On-site", Remote: "Remote", Hybrid: "Hybrid" };

// ── the description, made safe ──────────────────────────────────────────────

const KEEP = new Set(["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h2", "h3", "h4", "blockquote", "a"]);
// headings on the board start at h1; on our pages the job title is the h1
const RENAME = { h1: "h2", h5: "h4", h6: "h4" };
const DROP_WITH_CONTENT = /<(script|style|iframe|object|embed|noscript|template|svg|math|form)\b[\s\S]*?<\/\1\s*>/gi;

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function safeHref(raw) {
  const href = raw.replace(/&amp;/g, "&").trim();
  return /^(https?:|mailto:)/i.test(href) ? href : null;
}

export function sanitize(html = "") {
  let s = String(html).replace(/<!--[\s\S]*?-->/g, "").replace(DROP_WITH_CONTENT, "");
  s = s.replace(/<\s*(\/?)\s*([a-z][a-z0-9]*)\b([^>]*)>/gi, (_, close, rawName, attrs) => {
    const name = RENAME[rawName.toLowerCase()] ?? rawName.toLowerCase();
    if (!KEEP.has(name)) return name === "div" || name === "section" ? (close ? "" : " ") : "";
    if (close) return `</${name}>`;
    if (name === "a") {
      const m = attrs.match(/\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = m && safeHref(m[2] ?? m[3] ?? m[4] ?? "");
      return href ? `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">` : "<a>";
    }
    return name === "br" ? "<br>" : `<${name}>`;
  });
  // empty paragraphs Ashby leaves between blocks
  return s.replace(/<p>(\s|&nbsp;|<br>)*<\/p>/g, "").replace(/\n{3,}/g, "\n\n").trim();
}

// ── one job, as the site needs it ───────────────────────────────────────────

const kebab = (s) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

function place(j) {
  const city = j.address?.postalAddress?.addressLocality;
  const where = j.location || city || "";
  const how = WORKPLACE[j.workplaceType] ?? (j.isRemote ? "Remote" : "");
  return [where, how].filter(Boolean).join(" / ");
}

function toJob(j) {
  const id = String(j.id);
  return {
    id,
    slug: `${kebab(j.title) || "role"}-${id.replace(/[^a-z0-9]/gi, "").slice(0, 6).toLowerCase()}`,
    title: String(j.title).trim(),
    team: j.team || j.department || "",
    place: place(j),
    type: TYPES[j.employmentType] ?? "",
    pay: j.compensation?.compensationTierSummary || j.compensation?.scrapeableCompensationSalarySummary || "",
    published: j.publishedAt || "",
    jobUrl: j.jobUrl,
    applyUrl: j.applyUrl || j.jobUrl,
    descriptionHtml: sanitize(j.descriptionHtml),
  };
}

// ── run ─────────────────────────────────────────────────────────────────────

async function load() {
  if (process.env.ASHBY_FIXTURE) return JSON.parse(await readFile(process.env.ASHBY_FIXTURE, "utf8"));
  const res = await fetch(API, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Ashby answered ${res.status}`);
  return res.json();
}

/** The open roles as the site shows them, fresh from Ashby. Throws if Ashby cannot be read. */
async function fetchJobs() {
  const board = await load();
  if (!Array.isArray(board?.jobs)) throw new Error("no jobs array in the answer");
  return board.jobs
    .filter((j) => j && j.id && j.title && j.isListed !== false && (j.jobUrl || j.applyUrl))
    .map(toJob)
    .sort((a, b) => (b.published || "").localeCompare(a.published || "") || a.title.localeCompare(b.title));
}

/** A fingerprint of the roles: changes when a role is added, edited or closed, not when only the fetch time does. */
const hashJobs = (jobs) => createHash("sha256").update(JSON.stringify(jobs)).digest("hex").slice(0, 16);

/** Default: refresh lib/jobs/jobs.json. */
async function update() {
  let jobs;
  try {
    jobs = await fetchJobs();
  } catch (e) {
    console.warn(`[jobs] kept the previous list: ${e.message}`);
    return;
  }
  const out = { board: `https://jobs.ashbyhq.com/${BOARD}`, fetchedAt: new Date().toISOString(), hash: hashJobs(jobs), jobs };
  await writeFile(OUT, JSON.stringify(out, null, 2) + "\n");
  console.log(`[jobs] ${jobs.length} open role${jobs.length === 1 ? "" : "s"} from Ashby`);
}

/** --hash: print the fingerprint of the saved list (the deploy publishes it as jobs-hash.txt). */
async function printHash() {
  const saved = JSON.parse(await readFile(OUT, "utf8"));
  process.stdout.write(hashJobs(saved.jobs) + "\n");
}

/**
 * --check <url of the live jobs-hash.txt>: is the board different from what
 * is live? Prints changed=true|false (for $GITHUB_OUTPUT). Ashby unreachable:
 * false, nothing to act on. No fingerprint live yet: true, so one deploy
 * publishes it.
 */
async function check(url) {
  let fresh;
  try {
    fresh = hashJobs(await fetchJobs());
  } catch (e) {
    console.warn(`[jobs] could not read Ashby, no change assumed: ${e.message}`);
    console.log("changed=false");
    return;
  }
  let live = "";
  try {
    // a fresh query each time, past the Pages cache
    const res = await fetch(`${url}?t=${Date.now()}`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    if (res.ok) live = (await res.text()).trim();
  } catch {}
  console.warn(`[jobs] Ashby ${fresh}, live ${live || "none"}`);
  console.log(`changed=${fresh !== live}`);
}

const [mode, arg] = process.argv.slice(2);
if (mode === "--hash") await printHash();
else if (mode === "--check") await check(arg);
else await update();
