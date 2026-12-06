import Link from "next/link";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
import SiteFrame from "@/components/site/frame";
import { RoleCarousel, SafetyList } from "@/components/site/islands";
import { MAIL, media, render } from "@/lib/site/media";

const ORBS = [
  { src: render.craft, alt: "Illustrative render of a notional inspector spacecraft." },
  { src: render.transfer, alt: "Illustrative render of a notional transfer." },
  { src: render.earth, alt: "Illustrative render of the Earth from orbit." },
  { src: render.camera, alt: "Illustrative render of a notional inspection camera view." },
];

const STEPS = [
  { n: "01", title: "Detect", image: render.detect, alt: "Illustrative render of a faint object against the dark.", text: "An unexpected manoeuvre opens the chain." },
  { n: "02", title: "Pick a responder", image: render.responder, alt: "Illustrative render of a notional servicer chosen from a field of craft.", text: "Screen the fleet on coverage lost, propellant kept, and time to arrive." },
  { n: "03", title: "Fly the transfer", image: render.lambert, alt: "Illustrative render of a notional two-burn transfer.", text: "A two-burn Lambert transfer, with time to react and an arrival window." },
  { n: "04", title: "Switch frames", image: render.frame, alt: "Illustrative render of an approach seen in the target's own frame.", text: "Inside 50 km the view becomes the target's own frame." },
  { n: "05", title: "Review the plan", image: render.review, alt: "Illustrative render of a notional inspector holding beside a target.", text: "Propellant, thrusters, the keep-out sphere, and a failed-burn drift." },
  { n: "06", title: "Inspect", image: render.inspect, alt: "Illustrative render of what a notional servicer would see. The bus is a generic stand-in.", text: "Render what the servicer would see. The craft in the picture is notional." },
];

const SAFETY = [
  { n: "01", q: "What is the keep-out sphere?", a: "A sphere the servicer must never enter. In the workbench it is twice the target's span, and never under 200 m in low orbit or 500 m in geostationary orbit. The EarthCARE demonstration uses 200 m. The Meteosat-12 demonstration uses 500 m. The ISS case uses 250 m." },
  { n: "02", q: "What if a burn fails?", a: "Passive safety assumes every later burn fails. The free drift has to stay outside the keep-out sphere for two orbits." },
  { n: "03", q: "What does the onboard check do?", a: "The onboard computer, called Vulcan in the software, flies the plan again against its own relative navigation. If a check fails, it adds the smallest cross-track change in velocity to one burn so the drift stays outside the sphere. The workbench scales that fix from x1 to x4 until the dispersed runs stay clear too." },
  { n: "04", q: "What else is scored?", a: "Propellant, thruster limits, and the closest approach. Two hundred runs add 2 percent burn error, 1 degree of pointing error and 5 m of navigation error, and report the 99.7th-percentile closest approach." },
  { n: "05", q: "Who may enter the approach ellipsoid?", a: "An ellipsoid ten times the keep-out sphere needs the target operator's go-ahead." },
  { n: "06", q: "Is this connected to a spacecraft?", a: "No. Arqus Mission Control is a prototype for analysis, training and research." },
];

const ROLES = [
  { team: "Avionics", title: "Embedded Systems Engineer", href: "/roles/embedded-systems-engineer", image: render.avionics, pill: "Internship, thesis, working student", alt: "Illustrative render of avionics hardware on a bench." },
  { team: "Mechanical lab", title: "Mechanical Engineer", href: "/roles/mechanical-engineer", image: render.mechanical, pill: "Internship, thesis, working student", alt: "Illustrative render of a mechanical lab bench." },
  { team: "Thermal", title: "Thermal Engineer", href: "/roles/thermal-engineer", image: render.thermal, pill: "Internship, thesis, working student", alt: "Illustrative render of thermal hardware." },
  { team: "Optics lab", title: "Laser & Optics Student", href: "/roles/laser-optics-student", image: render.optics, pill: "Internship, thesis, working student", alt: "Illustrative render of an optics bench." },
  { team: "Space antenna", title: "RF Engineer", href: "https://jobsatlanticvc.recruitee.com/o/rf-engineer-space-antenna-gn-defencetech-venture-munich", image: render.antenna, pill: "Apply", external: true, alt: "Illustrative render of an antenna assembly." },
  { team: "Any team", title: "Unsolicited application", href: "/apply", image: render.workshop, pill: "Apply", alt: "Illustrative render of a workshop bench." },
];

const NEWS: { date: string; source: string; title: string; href: string; image?: string; wide?: boolean }[] = [
  { date: "12 Oct 2026", source: "LinkedIn", title: "Mashup of my epic conversation with Marnix Meersman, Arqus Aerospace", href: "https://www.linkedin.com/posts/virajacharya_mashup-of-my-epic-conversation-with-marnix-ugcPost-7515398300926173184-pnr2/", image: media("/assets/news/1fcaf881ca445a73.jpg"), wide: true },
  { date: "2 Sep 2026", source: "joinmares.com", title: "Arqus Aerospace definiert Dual-Use-Strategie mit TUM für Verteidigung", href: "https://joinmares.com/artikel/arqus-aerospace-definiert-dual-use-strategie-mit-tum-fuer-verteidigung", image: media("/assets/site/news/joinmares-2026-09-02.jpg") },
  { date: "1 Sep 2026", source: "TUM Entrepreneurship Research Institute", title: "Project Study @ Arqus Aerospace: Founder's Associate/Rewriting the Economics of Defence", href: "https://www.ie.mgt.tum.de/en/ent/news/news-single-view/article/project-study-arqus-aerospace-founders-associate-rewriting-the-economics-of-defence/" },
  { date: "24 Jun 2026", source: "LinkedIn", title: "Looking forward to speaking tomorrow at CometLab Noordwijk. Arqus Aerospace is just over 3 months old. In that…", href: "https://www.linkedin.com/posts/marnixmeersman_looking-forward-to-speaking-tomorrow-at-cometlab-share-7475563290547396608-C4mq/", image: media("/assets/news/cee259e6cb967b26.jpg") },
  { date: "17 Jun 2026", source: "LinkedIn", title: "EUDIS Hackathon - EU-wide Winners", href: "https://www.linkedin.com/feed/update/urn:li:activity:7472971510169845760", image: media("/assets/news/b947e2d7085d874e.png") },
  { date: "", source: "heartbeat.cherry.vc", title: "Heartbeat by Cherry Ventures: Munich", href: "https://heartbeat.cherry.vc/where/munich", image: media("/assets/news/df423076aa14a776.png") },
  { date: "", source: "bayern-innovativ.de", title: "Arqus GmbH", href: "https://www.bayern-innovativ.de/en/kompetenzen/techhub-svi-competencies/arqus-gmbh/", image: media("/assets/news/0281fb856a452d60.jpg") },
  { date: "", source: "Creditreform", title: "Arqus GmbH, München | Firmenauskunft - Creditreform", href: "https://firmeneintrag.creditreform.de/80687/8171455114/ARQUS_GMBH" },
  { date: "", source: "defensetech4eu.com", title: "Arqus GmbH (i.G.) / Arqus Aerospace", href: "https://www.defensetech4eu.com/companies/90fdc8?category_id=50998" },
  { date: "", source: "GitHub", title: "Arqus", href: "https://github.com/arqus-aerospace", image: media("/assets/site/marks/news-github.png") },
];

const REASONS = [
  { n: "01", title: "Missions", text: "A flight, a study, or a question about an approach." },
  { n: "02", title: "Partnerships", text: "Agencies, operators, and research groups." },
  { n: "03", title: "The software", text: "Arqus Mission Control, the prototype for planning an inspection." },
  { n: "04", title: "A role", text: "Internship, thesis, working student, or work the posts do not list." },
];

function ContactLink({ className = "site-btn site-btn--primary" }: { className?: string }) {
  return (
    <a className={className} href={MAIL}>
      Contact <ArrowRight aria-hidden="true" size={18} />
    </a>
  );
}

export default function HomePage() {
  const lead = NEWS.filter((item) => item.wide || NEWS.indexOf(item) < 3);
  const narrowLead = lead.filter((item) => !item.wide);
  const wide = lead.find((item) => item.wide)!;
  const rest = NEWS.filter((item) => !lead.includes(item));

  return (
    <SiteFrame overlay>
      <main id="content">
        <section className="site-hero" id="hero">
          <img className="site-hero__photo" src={render.hero} alt="Illustrative render of a notional inspector spacecraft in orbit." />
          <div className="site-hero__stack">
            <p className="site-label site-hero__anim">
              Arqus · Munich
              <span className="site-rule" />
            </p>
            <h1 className="site-display">
              <span className="site-hero__anim" style={{ animationDelay: "80ms" }}>You Will Never</span>
              <span className="site-hero__anim" style={{ animationDelay: "160ms" }}>See Us Coming</span>
            </h1>
            <p className="site-body site-hero__anim site-measure" style={{ animationDelay: "240ms" }}>
              Inspector spacecraft, and the software that plans their missions.
            </p>
            <div className="site-hero__anim" style={{ animationDelay: "320ms" }}>
              <ContactLink />
            </div>
          </div>
          <ul className="site-hero__facts site-hero__anim" style={{ animationDelay: "400ms" }}>
            <li><strong>Illustrative render</strong><span>Notional craft</span></li>
            <li><strong>Prototype</strong><span>Mission software</span></li>
            <li><strong>Munich</strong><span>Germany</span></li>
          </ul>
        </section>

        <section className="site-section" id="what-this-is" aria-labelledby="what-title">
          <div className="site-wrap">
            <h2 className="site-h1 site-statement" id="what-title">
              <span data-reveal="rise">
                Arqus
                <span className="site-orbs">
                  {ORBS.map((orb) => (
                    <img key={orb.src} src={orb.src} alt={orb.alt} />
                  ))}
                </span>
                builds
              </span>
              <span data-reveal="rise" data-reveal-delay="60">inspector spacecraft</span>
              <span data-reveal="rise" data-reveal-delay="120">and the software</span>
              <span data-reveal="rise" data-reveal-delay="180">that flies them from Munich.</span>
            </h2>
          </div>
        </section>

        <section className="site-section" id="behaviours" aria-labelledby="behaviour-title">
          <div className="site-wrap">
            <div className="site-split">
              <h2 className="site-h1" id="behaviour-title">Shadowing, stalking<br />and grappling.</h2>
              <p className="site-body">Three behaviours Arqus already names. Each picture is an illustrative render.</p>
              <Link className="site-btn site-btn--secondary" href="/#mission-chain">Follow the chain</Link>
            </div>
            <div className="site-bento">
              <article className="site-narrow" data-reveal="media">
                <img src={render.shadowing} alt="Illustrative render of one spacecraft shadowing another in the same orbit." />
                <p className="site-label">Behaviour</p>
                <h3 className="site-h3">Shadowing</h3>
                <p className="site-body">A second spacecraft keeps the same orbit and stays close enough to watch.</p>
              </article>
              <article className="site-narrow" data-reveal="media" data-reveal-delay="80">
                <img src={render.stalking} alt="Illustrative render of a spacecraft parked beside another." />
                <p className="site-label">Behaviour</p>
                <h3 className="site-h3">Stalking</h3>
                <p className="site-body">A spacecraft moves across the neighbourhood and parks beside another for a long time.</p>
              </article>
              <article className="site-bleed site-bleed--wide" data-reveal="media" data-reveal-delay="160">
                <img src={render.grappling} alt="Illustrative render of a notional servicer grappling a plain target." />
                <div className="site-bleed__copy">
                  <h3 className="site-h2 site-h2--paper">Grappling</h3>
                  <p>A spacecraft takes hold of another and can move it.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="site-section" id="mission-chain" aria-labelledby="chain-title">
          <div className="site-wrap site-chain">
            <div data-reveal="rise">
              <p className="site-label">The sequence<span className="site-rule" /></p>
              <h2 className="site-h1 site-chain__title" id="chain-title">
                <span>From a manoeuvre</span>
                <span>to an inspection</span>
                <span>in six moves.</span>
              </h2>
              <p className="site-body site-measure">This is the sequence in Arqus Mission Control. It is a prototype for mission analysis, training and research. It is not connected to a spacecraft.</p>
              <img className="site-chain__portrait" src={render.approach} alt="Illustrative render of a notional inspector on approach." />
            </div>
            <ol className="site-steps">
              {STEPS.map((step, index) => (
                <li key={step.n} data-reveal="rise" data-reveal-delay={String(index * 40)}>
                  <span className="site-steps__n">{step.n}</span>
                  <img src={step.image} alt={step.alt} />
                  <div>
                    <h3 className="site-h3">{step.title}</h3>
                    <p className="site-body">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="site-section" id="guardian-fleet" aria-labelledby="fleet-title">
          <div className="site-wrap site-fleet">
            <article className="site-bleed site-fleet__media" data-reveal="media" data-reveal-duration="700">
              <img src={render.fleet} alt="Illustrative render of a design study: Earth and one ring of notional spacecraft." />
              <div className="site-bleed__stack">
                <p className="site-label">Design study</p>
                <h2 className="site-h1 site-h1--paper" id="fleet-title">Guardian</h2>
                <p>11 sun-synchronous, 7 low orbit, 13 highly elliptical, 1 medium orbit.</p>
                <p>A 32-spacecraft design study, GR-01 to GR-32. The picture is an illustrative render of that study.</p>
                <a href="#earthcare-demo">See the low-orbit demonstration</a>
              </div>
            </article>
            <article className="site-card">
              <p className="site-display">91.7%</p>
              <p className="site-body">91.7% of 50,864 simulated anomalies are reached within 48 hours. Best 32-satellite layout from an NSGA-II study.</p>
              <ul className="site-cover">
                <li>Low orbit 76.4%.</li>
                <li>Sun-synchronous 96.5%.</li>
                <li>Medium orbit 96.5%.</li>
                <li>Geostationary 100%.</li>
                <li>Highly elliptical 92.5%.</li>
              </ul>
            </article>
            <div className="site-fleet__side">
              <article className="site-card site-card--center">
                <p className="site-ring"><span className="site-display">32</span></p>
                <p className="site-body">Servicers in the study.</p>
              </article>
              <article className="site-card">
                <p className="site-display">9</p>
                <p className="site-body">About 9 of the 32 have no propellant left to respond. Each tank holds up to 3 km/s before deployment and a disposal reserve.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="site-section site-show" id="earthcare-demo" aria-labelledby="earthcare-title">
          <div className="site-wrap">
            <div className="site-still" data-reveal="media" data-reveal-duration="720">
              <img src={render.earthcare} alt="Demonstration scenario render: a notional inspector and a generic box-wing bus. Not a real ESA spacecraft." />
              <a className="site-play" href="https://youtu.be/CqUinTKB7t0" target="_blank" rel="noreferrer">
                <Play aria-hidden="true" size={28} />
                <span className="site-sr">Play the demonstration</span>
              </a>
              <div className="site-still__title">
                <h2 className="site-h2 site-h2--paper" id="earthcare-title">EarthCARE</h2>
                <p className="site-label">Demonstration scenario</p>
              </div>
            </div>
            <p className="site-body site-caption">
              A tumbling spacecraft, servicer GR-21, held 10 km behind the target. The anomaly is a scenario, not a real ESA event.
              Telemetry lost at 08:52 UTC. Tumbling at about 1.8 degrees per second. GR-21 wins at 175 m/s and costs 0.7 points of coverage. Seven revolutions, arrival about 44 hours after the anomaly. The bus in the picture is a generic stand-in.
            </p>
          </div>
        </section>

        <section className="site-section site-show" id="meteosat-demo" aria-labelledby="meteosat-title">
          <div className="site-wrap">
            <div className="site-still">
              <img src={render.meteosat} alt="Demonstration scenario still: two notional craft of the same family. Neither is Meteosat-12." />
              <div className="site-still__title" data-reveal="rise">
                <h2 className="site-h2 site-h2--paper" id="meteosat-title">Meteosat-12</h2>
                <p className="site-label">Demonstration scenario</p>
              </div>
            </div>
            <p className="site-body site-caption" data-reveal="rise" data-reveal-delay="80">
              Telemetry silent since 07:40 UTC, drifting 0.02 degrees at 0 degrees east. An uncatalogued object is part of the scenario.
              Servicer GR-05, about 1.74 km/s, one revolution, arrival after about 31 hours. Keep-out 500 m. Approach ellipsoid 5 km. Stations at 7.5, 2.5 and 1 km. This is a still of the demonstration.
            </p>
          </div>
        </section>

        <section className="site-section" id="plan-safety" aria-labelledby="safety-title">
          <div className="site-wrap site-safety">
            <div className="site-safety__media">
              <img className="site-safety__photo" src={render.safety} alt="Illustrative render of a notional inspector holding outside a target." />
              <aside className="site-card site-safety__ask">
                <h3 className="site-h3">Still have a question?</h3>
                <p className="site-body"><a href={MAIL}>contact@arqusaerospace.com</a></p>
                <ContactLink />
              </aside>
            </div>
            <div className="site-safety__copy" data-reveal="rise">
              <p className="site-label">Safety<span className="site-rule" /></p>
              <h2 className="site-h1" id="safety-title">How a plan<br />is judged.</h2>
              <p className="site-body">The checks the software already runs.</p>
            </div>
            <SafetyList items={SAFETY} />
          </div>
        </section>

        <section className="site-section" id="orekit-proof" aria-labelledby="orekit-title">
          <div className="site-wrap">
            <ul className="site-stats">
              {[
                ["2 mm", "SGP4 against Orekit, 29 cases, at or under 2 mm."],
                ["17 m", "Target ephemeris over 24 hours, against SGP4 in GCRF. It was 634 km before the fix."],
                ["45 m", "Closest approach under full force: at or under 45 m in low orbit and 25 m in geostationary orbit."],
                ["48 of 50", "Passive-safety verdicts that agree with the full-force run."],
              ].map(([figure, label], index) => (
                <li key={figure} data-reveal="rise" data-reveal-delay={String(index * 60)}>
                  <p className="site-display">{figure}</p>
                  <p>{label}</p>
                </li>
              ))}
            </ul>
            <div className="site-proof" data-reveal="rise">
              <div>
                <h2 className="site-h2">Orekit 13</h2>
                <p className="site-body">Checked against Orekit 13. Fifty proximity cases cover the ISS, EarthCARE, Sentinel-1A, Hubble and Meteosat-12.</p>
                <a className="site-btn site-btn--secondary" href="mailto:contact@arqusaerospace.com?subject=Validation%20report">
                  Contact <ArrowRight aria-hidden="true" size={18} />
                </a>
              </div>
              <div>
                <h2 className="site-h1" id="orekit-title">J2 is not in the relative-motion model.</h2>
                <p className="site-body site-measure">
                  Against NASA&apos;s ISS ephemeris, public GP data is about 6 km off after 24 hours. Eclipse times stay biased by 1 to 9 seconds because the model uses a spherical Earth. The infrared channel is not yet validated. The other two plans disagree next to the ISS: the servicer drifts about 250 m per orbit along-track, which this relative model leaves out. The review estimates 2.68 km against 2.57 km in Orekit over ten orbits and rejects a plan whose margin that drift would use up.
                </p>
                <p className="site-body site-measure">
                  Also checked, and not given a fifth number: sun direction within 32 arcseconds of DE440, eclipse entry and exit at or under 9.5 seconds, RK4 with J2 at 6.9 m over 24 hours, and two-body V-bar holds within 0.02 to 0.14 percent of range.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="site-section" id="open-roles" aria-labelledby="roles-title">
          <div className="site-wrap">
            <div className="site-roles__head">
              <h2 className="site-h1" id="roles-title">Open roles</h2>
              <p className="site-body">On site in Munich. Internship, thesis and working student, as posted. Applications are open to citizens of NATO member states.</p>
              <RoleCarousel count={ROLES.length}>
                {ROLES.map((role, index) => {
                  const card = (
                    <>
                      <img src={role.image} alt={role.alt} />
                      <span className="site-label">{role.team}</span>
                      <span className="site-role__foot">
                        <span className="site-h3">Illustrative render</span>
                        <span className="site-btn site-btn--secondary">{role.pill}</span>
                      </span>
                    </>
                  );
                  return role.external ? (
                    <a data-role-card="true" data-reveal="media" data-reveal-delay={String(Math.min(index, 2) * 80)} key={role.href} className="site-role" href={role.href} target="_blank" rel="noreferrer" aria-label={role.title}>
                      {card}
                    </a>
                  ) : (
                    <Link data-role-card="true" data-reveal="media" data-reveal-delay={String(Math.min(index, 2) * 80)} key={role.href} className="site-role" href={role.href} aria-label={role.title}>
                      {card}
                    </Link>
                  );
                })}
              </RoleCarousel>
            </div>
            <div className="site-roles__more">
              <h3 className="site-h2">On site in Munich.</h3>
              <Link className="site-btn site-btn--secondary" href="/roles">See open roles</Link>
            </div>
          </div>
        </section>

        <section className="site-section" id="in-the-news" aria-labelledby="news-title">
          <div className="site-wrap">
            <div className="site-split site-split--news">
              <h2 className="site-h1" id="news-title">Coverage<br />of Arqus.</h2>
              <p className="site-body">Stored press items, newest first. Each card opens the original.</p>
            </div>
            <div className="site-news site-news--lead">
              {narrowLead.map((item, index) => (
                <NewsCard key={item.href} item={item} delay={index * 80} />
              ))}
              <NewsCard item={wide} delay={160} />
            </div>
            <div className="site-news">
              {rest.map((item) => (
                <NewsCard key={item.href} item={item} />
              ))}
            </div>
          </div>
        </section>

        <section className="site-section" id="write-to-us" aria-labelledby="write-title">
          <div className="site-wrap">
            <div className="site-banner" data-reveal="media" data-reveal-duration="720">
              <img src={render.contact} alt="Illustrative render of a notional inspector spacecraft." />
              <div className="site-banner__copy">
                <p className="site-label">Munich<span className="site-rule" /></p>
                <h2 className="site-h1 site-h1--paper" id="write-title">Write to us<br />from Munich.</h2>
                <p>Missions, partnerships, the software, or a role.</p>
                <ContactLink />
              </div>
              <p className="site-label site-banner__mark">Illustrative render</p>
            </div>
            <div className="site-reasons__head">
              <div>
                <p className="site-label">Contact</p>
                <h3 className="site-h2">What you can write about</h3>
              </div>
              <a className="site-btn site-btn--secondary" href={MAIL}>
                Contact <ArrowRight aria-hidden="true" size={18} />
              </a>
            </div>
            <ul className="site-reasons">
              {REASONS.map((reason) => (
                <li key={reason.n}>
                  <span>{reason.n}</span>
                  <h3 className="site-h3">{reason.title}</h3>
                  <p className="site-body">{reason.text}</p>
                  <ChevronDown className="site-reasons__mark" aria-hidden="true" size={22} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}

function NewsCard({
  item,
  delay,
}: {
  item: (typeof NEWS)[number];
  delay?: number;
}) {
  const label = [item.date, item.source].filter(Boolean).join(" · ");
  const body = (
    <>
      {item.wide ? (
        <>
          {item.image ? <img src={item.image} alt="" /> : null}
          <span className="site-bleed__copy">
            <span className="site-label">{label}</span>
            <span className="site-h2 site-h2--paper">{item.title}</span>
          </span>
        </>
      ) : (
        <>
          <span className="site-thumb">
            {item.image ? <img src={item.image} alt="" /> : <span className="site-label">{item.source}</span>}
          </span>
          <span className="site-label">{label}</span>
          <span className="site-h3">{item.title}</span>
        </>
      )}
    </>
  );
  const reveal = delay === undefined ? { "data-reveal": "media" } : { "data-reveal": "media", "data-reveal-delay": String(delay) };
  return (
    <a
      {...reveal}
      className={item.wide ? "site-bleed site-bleed--wide site-news__wide" : "site-narrow site-news__narrow"}
      href={item.href}
      target="_blank"
      rel="noreferrer"
    >
      {body}
    </a>
  );
}
