# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Investors**: judging ambition, the size of the bet and the team.
- **Defence and government buyers**: European ministries, ESA, NATO partners weighing a capability.
- **Press and public**: curious about what Arqus is and why it matters.

Recruits still use the site (open roles at /roles, applications at /apply), but they are not the primary audience of the story.

## Product Purpose

Arqus Aerospace (Munich) is building a fleet of sentinels in orbit for in-orbit defence: Europe's guardian in space. The site exists to make that capability and its necessity obvious, and to start conversations (contact@arqusaerospace.com).

## Positioning

**A fleet, not a satellite.** Arqus works on in-orbit defence. The capability comes from a fleet of roughly 50 spacecraft on highly elliptical, fully dispersed orbits that together reach every regime from LEO to GEO. When something threatens, one sentinel is always close enough to move quickly onto an intercepting trajectory; losing one does not open a gap, and the fleet grows by launching more. It is not an Earth-observation constellation looking down, and not a mega-constellation of hundreds. This must be obvious from the visuals and from bold text.

Framing (inferred, 2026-12-06; the user skipped the question and said "go for it"): **guardian, with teeth**. Lead with protection and order, but make clear the fleet can act, not only watch. Keep specifics vague: no mission names for our own craft, no "inspector spacecraft" wording, no performance figures.

## Operating Context

- Static export (Next.js `output: "export"`), deployed to GitHub Pages from `main` (PR-protected). Work stays local: no pushes, PRs or deploys unless the user asks in the moment (user, 2026-12-06).
- The public home page (/) is deliberately **stealth**: the opening screen, the nav (open roles, contact) and a bare footer. The full site lives at **/full**, reached through a hidden dot in the footer and kept out of search. Redesign work happens at /full only; / stays as it is (user, 2026-12-06).

## Capabilities and Constraints

- Real routes to keep: /, /full, /thesis, /roles and /roles/[slug], /apply, /imprint, /study.
- Job applications are open to citizens of NATO member states (a fact, keep it on careers).
- Fleet size is about 50 (user, 2026-12-06). Orbit specifics, launch dates and performance numbers are not given: do not invent them; illustrative visuals are fine when labelled as such.
- The threat scenes in lib/orbits/scenes.ts name real foreign satellites and owners from public reporting (Kosmos 2576, Shijian-17, Luch/Olymp-K and others). Kept named (inferred default, 2026-12-06), with readings labelled illustrative.

## Brand Commitments

- Name: Arqus (Arqus Aerospace).
- The logo is fixed: the wordmark public/assets/arqus-wordmark-white-cropped.png only. The circle emblem (public/logo) is retired; do not use it. Never retype or redraw the wordmark.
- Brand words from the founders' brand-ideas document: Space Cowboys, Maintaining order, Bold, Precise, Justice.
- Rejected directions: "future medieval" / blackletter (user: ugly); the archival film-print remake was rolled back on 2026-12-06.

## Evidence on Hand

- Brand ideas: "brand ideas.docx" (repo root, untracked): the five words plus HUD/terminal UI, orbital diagrams and modular-type references.
- Design asset kit: design-assets/ (untracked zips): CC0 HUD and print marks, OFL fonts (Tektur, Michroma, Oxanium and others), icon sets, CC0 textures.
- Thesis copy: app/thesis/page.tsx.
- Backers and programmes: components/backers.tsx (ESA BIC Bavaria, EXIST, Bayern Innovativ, NVIDIA Inception, UnternehmerTUM, TUM Venture Labs Aerospace, Tholus Capital, P3A, Atlantic, Prototype, EUDIS Hackathon).
- Press and news: lib/news/news.json. Open roles: lib/roles/roles.ts.
- No customers, contracts or metrics to show. Do not fabricate any.

## Product Principles

1. The fleet is the product: every major chapter reinforces many-over-one.
2. Guardian with teeth: protection and order first, the ability to act always visible.
3. Real proof only: backers, press, roles, and public reporting on threats. Nothing invented.
4. Precise over loud: the claim is bold, the detail is exact and restrained.
