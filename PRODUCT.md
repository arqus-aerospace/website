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

Arqus Aerospace (Munich) is building Europe's space arsenal: a constellation of spacecraft that watches what moves in orbit, so Europe can act early. The site exists to make that ambition feel inevitable and to start conversations (contact@arqusaerospace.com).

## Positioning

**A fleet, not a satellite.** The capability comes from the constellation: many spacecraft working as one cover the globe, survive the loss of any single one, and scale quickly by adding more. A single exquisite spacecraft cannot. This must be obvious from the visuals and from bold text, not buried in prose.

Framing leans on "the space arsenal" (from the thesis: seas → airspace → orbit; Europe needs dominance in this final frontier). "Europe's guardian in orbit" is secondary.

## Operating Context

- The home page is the frame for the launch film: archival/stock footage, grain, text-only captions, no voiceover (tools/archive-film).
- Static export (Next.js `output: "export"`), deployed to GitHub Pages from `main`. Previews are local only until the user says otherwise.

## Capabilities and Constraints

- Real routes to keep: /thesis, /roles and /roles/[slug], /apply, /imprint.
- Job applications are open to citizens of NATO member states (a fact, keep it on careers).
- Constellation size, orbit, launch dates and performance numbers are **undecided / not given**. Do not invent specific figures; illustrative visuals are fine if they are not presented as specs.

## Brand Commitments

- Name: Arqus (Arqus Aerospace). Existing marks in public/logo (icon.png, logo_only.png).
- Signature line: "You will never see us coming."
- Two directions are being compared: archival (didone, cream on near-black) and future medieval (blackletter, one red).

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
