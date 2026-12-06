# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Investors**: judging ambition, the size of the bet and the team.
- **Defence and government buyers**: European ministries, ESA, NATO partners weighing a capability.
- **Press and public**: often arriving from the launch film.

Recruits still use the site (open roles live at /roles), but they are not the primary audience of the home page.

## Product Purpose

Arqus Aerospace (Munich) is building Europe's space arsenal: a fleet of sentinels in orbit for in-orbit defence. The site exists to make that ambition feel inevitable and to start conversations (contact@arqusaerospace.com).

## Positioning

**A fleet, not a satellite.** Arqus works on in-orbit defence. The capability comes from a fleet of roughly 50 spacecraft on highly elliptical, fully dispersed orbits that together reach every regime from LEO to GEO. When something threatens, one sentinel is always close enough to move quickly onto an intercepting trajectory; losing one does not open a gap, and the fleet grows by launching more. It is not an Earth-observation constellation looking down. This must be obvious from the visuals and from bold text.

Framing leans on "the space arsenal" (from the thesis: seas → airspace → orbit; Europe needs dominance in this final frontier). Keep specifics vague beyond this: no mission names, no "inspector spacecraft" wording, no performance figures.

## Operating Context

- The home page is the frame for the launch film: archival/stock footage, grain, text-only captions, no voiceover (tools/archive-film).
- Static export (Next.js `output: "export"`), deployed to GitHub Pages from `main`. Previews are local only until the user says otherwise.

## Capabilities and Constraints

- Real routes to keep: /thesis, /roles and /roles/[slug], /apply, /imprint.
- Job applications are open to citizens of NATO member states (a fact, keep it on careers).
- Fleet size is about 50 (user, 2026-12-06). Orbit specifics, launch dates and performance numbers are not given: do not invent them; illustrative visuals are fine when labelled as such.

## Brand Commitments

- Name: Arqus (Arqus Aerospace). Wordmark in public/assets; the old emblem in public/logo is retired.
- Signature line: "You will never see us coming."
- The logo is fixed: the wordmark public/assets/arqus-wordmark-white-cropped.png only. The circle emblem (public/logo) is retired; do not use it. Never retype or redraw the wordmark.
- Direction: archival film print (didone, cream on near-black). Future medieval was tried and rejected (user: the blackletter is ugly).

## Evidence on Hand

- Thesis copy: app/thesis/page.tsx.
- Backers and programmes: components/backers.tsx (ESA BIC Bavaria, EXIST, Bayern Innovativ, NVIDIA Inception, UnternehmerTUM, TUM Venture Labs Aerospace, Tholus Capital, P3A, Atlantic, Prototype, EUDIS Hackathon).
- Press and news: lib/news/news.json.
- Open roles: lib/roles/roles.ts.
- No customers, contracts or metrics to show. Do not fabricate any.

## Product Principles

1. The fleet is the product: every major section reinforces many-over-one.
2. Ambition stated plainly in big words; detail stays restrained.
3. Real proof only: backers, press, roles. Nothing invented.
4. The film sets the tone; the page should feel like it continues the film.
