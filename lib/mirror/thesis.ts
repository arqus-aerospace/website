// The thesis. Built like an argument, not a tour: what has changed, how we got
// here, what the battlefield looks like, what changed technically, who could
// build the answer, a new model, what governments must do, and a call to
// action. Paragraphs carry [n] markers into the source list at the end; every
// number is in one of those sources. "[text](url)" makes an inline link.
// Images: public domain except the ESA antenna (CC BY-SA 3.0 IGO) and our own
// constellation render; see public/assets/thesis/CREDITS.txt.

import type { EssayBlock, EssayHero } from "./types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const T = (f: string) => `${BASE}/assets/thesis/${f}`;

export const THESIS_HERO: EssayHero = {
  kicker: "Thesis",
  title: "The high ground is moving",
  dek: "The democracies depend on orbit and cannot defend it. The industry that should build that defence does not exist yet. We are building it.",
  meta: "Arqus Aerospace · Munich · December 2026 · 20 min read",
  img: T("altdorfer-issus-detail.jpg"),
  credit: "Albrecht Altdorfer, The Battle of Alexander at Issus (detail, retouched), 1529. Alte Pinakothek, Munich. Public domain.",
  pos: "50% 40%",
};

export const THESIS: EssayBlock[] = [
  // ── Introduction ───────────────────────────────────────────────────────────
  {
    k: "lead",
    text: "You used space a dozen times before breakfast today, and you did not notice once.",
  },
  {
    k: "p",
    text: "The mobile network that woke you up keeps its clocks in step with signals from orbit. So does the timestamp on every card payment you made. The forecast you checked was built on satellite data, and the map on your phone knows where you are because of a constellation 20,000 kilometres up. A day without satellite navigation would cost the United Kingdom £1.4 billion. [6] A GPS outage would cost the United States about a billion dollars a day. [5] Around ten percent of the European Union's economic output depends on it. [7] Armies depend on orbit even more: to navigate, to talk, to see, to aim and to warn.",
  },
  {
    k: "p",
    text: "Now look at what is happening up there. In the first four months of 2025, GNSS jamming disrupted about 122,600 flights over northern Europe. [17] An hour before Russian tanks rolled into Ukraine, a cyberattack on a satellite network knocked out tens of thousands of terminals and, as collateral, 5,800 wind turbines in Germany. [11] Russian satellites park beside Western military satellites to listen. [12] [13] Chinese satellites practise what the US Space Force calls dogfighting. [16] None of this is a forecast. All of it has already happened.",
  },
  {
    k: "p",
    text: "And here is the uncomfortable part. If a European government watched a hostile spacecraft close in on one of its satellites tomorrow, it could do almost nothing. It could not send anything to look. It could not escort its satellite. It could not answer. Most democracies are in the same position. They have built their economies and their armed forces on orbit, and they have no way to defend it.",
  },
  {
    k: "p",
    text: "This is not because the problem is impossible. It is because nobody has built the answer. Every earlier domain of war, land, sea and air, found an industry that armed it: a handful of companies that learned to build what the domain demanded, at speed and at scale, and became its primes. Space has become a battlefield, and its prime has not been decided. Pieces exist. The whole chain, the ability to see what is happening in orbit, decide, and act, has not been built by anyone, and certainly not for the democracies outside the United States.",
  },
  {
    k: "p",
    text: "Some will say space should stay a sanctuary and that preparing to defend it makes conflict more likely. The adversaries have already decided otherwise; declining to defend orbit does not keep it peaceful, it only leaves it undefended. Some will say the established defence companies have it covered. They do not, and this essay explains why they are not built to. Some will say Europe cannot build fast. It has not, but that is a choice about how it buys, not a fact about what it can do. We think the prime for space defence will be decided in this decade, and we intend to build it.",
  },
  { k: "contents" },

  // ── 01. Every domain is won the same way ───────────────────────────────────
  {
    k: "chapter",
    id: "pattern",
    num: "01",
    kicker: "History",
    title: "Every domain is won the same way",
    img: T("uccello-san-romano.jpg"),
    credit: "Paolo Uccello, The Battle of San Romano, c. 1438–40. National Gallery, London. Public domain.",
    pos: "50% 45%",
  },
  {
    k: "p",
    text: "Every new domain of war has followed the same arc. Someone climbs higher and sees further than the enemy. A small team builds the machine the establishment said could not be built. Then whoever builds that machine fastest and at scale becomes the domain's prime, and for the next century everyone else buys from them.",
  },
  {
    k: "p",
    text: "In 480 BC Persia marched on Greece with an army no city-state could stop. Athens survived because Themistocles had talked the city into spending a windfall of silver from the mines at Laurion on ships. At Salamis that fleet broke the Persian navy in a narrow strait. The battle was won at sea, but it had been decided earlier, in the shipyards. Two thousand years later the Venetian Arsenale built galleys from standard parts on something close to a production line, and Nelson's victory at Trafalgar rested on the dockyards and supply chains behind him as much as on his tactics.",
  },
  {
    k: "figure",
    src: T("kaulbach-salamis.jpg"),
    alt: "Kaulbach's painting of the Battle of Salamis, with gods watching from the clouds",
    caption: "Salamis, 480 BC, as the nineteenth century imagined it. The shipwrights had done the deciding long before the battle.",
    credit: "Wilhelm von Kaulbach, The Battle of Salamis, 1868. Public domain.",
    size: "wide",
  },
  {
    k: "p",
    text: "The air shows who opens a new domain. In 1898 the US War Department gave $50,000 to Samuel Langley, Secretary of the Smithsonian, to build a flying machine. On 8 December 1903 it was launched from a houseboat on the Potomac and fell straight into the river. [26] Nine days later two bicycle mechanics from Dayton flew at Kitty Hawk, with a wind tunnel they had built themselves and an engine their shop mechanic made because nobody would sell them one light enough. Eight years after that, an Italian lieutenant dropped the first bombs from an aircraft over Libya. [1]",
  },
  {
    k: "pair",
    items: [
      {
        src: T("wright-first-flight-1903.jpg"),
        alt: "The Wright Flyer just off the ground at Kitty Hawk, 1903",
        caption: "17 December 1903: two brothers, no grant, twelve seconds in the air.",
        credit: "John T. Daniels. Library of Congress. Public domain.",
      },
      {
        src: T("sr71-blackbird.jpg"),
        alt: "The SR-71 Blackbird in flight over snow-covered mountains",
        caption: "The SR-71, from a team Kelly Johnson kept deliberately small.",
        credit: "USAF / Judson Brohmer. Public domain.",
      },
    ],
  },
  {
    k: "p",
    text: "Even inside the giants, the leaps came from small teams. In 1943 Kelly Johnson walled off a group of Lockheed engineers in a rented circus tent in Burbank and delivered America's first jet fighter in 143 days. [27] The same Skunk Works built the U-2, the SR-71 and, from an obscure paper by a Soviet physicist on how radar waves bounce off edges, Have Blue, the first aircraft whose shape was decided by radar engineers. [29] Johnson's third rule for the Skunk Works said the number of people connected to a project \"must be restricted in an almost vicious manner.\" [28]",
  },
  {
    k: "point",
    text: "Domains are opened by small teams that build and test faster than anyone else, and claimed by whoever then builds at scale. Large programmes are good at many things; opening a new domain has never been one of them.",
  },

  // ── 02. Built for a sanctuary ──────────────────────────────────────────────
  {
    k: "chapter",
    id: "sanctuary",
    num: "02",
    kicker: "How we got here",
    title: "Built for a sanctuary",
    img: T("v2-bumper8-launch-1950.jpg"),
    credit: "Bumper 8, a captured V-2, the first launch from Cape Canaveral, 1950. NASA / U.S. Army. Public domain.",
    pos: "50% 40%",
  },
  {
    k: "p",
    text: "Space was opened by a weapon. The V-2, the first machine to reach space, was built to terrorise London and Antwerp, and it was built by slaves: more prisoners died assembling it in the tunnels of Mittelbau-Dora than people were killed by it. [30] Its engineers went west and east after the war, and the same technology that served tyranny went on to put people on the Moon. A team can open a domain for anyone. Whom it serves is a choice, and it should be made before the work starts.",
  },
  {
    k: "p",
    text: "Then, for thirty years, space served war without being a battlefield. Satellites watched missile fields and relayed orders, too few and too hard to reach to fight over. In 1991 a coalition liberated Kuwait with a GPS constellation of just sixteen satellites, and it has been called the first space war ever since. [25] After that everything moved to orbit: navigation, timing, communications, weather, targeting, early warning. By 2019 NATO had declared space an operational domain, alongside land, sea, air and cyberspace. [8]",
  },
  {
    k: "figure",
    src: T("sputnik-1.jpg"),
    alt: "Sputnik 1, a polished sphere with four long antennas",
    caption: "Sputnik 1, 1957. 58 centimetres across, and the start of a sanctuary that lasted about thirty years.",
    credit: "NASA / NSSDC. Public domain.",
    size: "inset",
  },
  {
    k: "p",
    text: "The way democracies buy space was designed for that sanctuary. If nobody will attack your satellites, you buy a few of them, make each one exquisite, and take a decade to get it right. You do not need to manoeuvre, inspect, escort or answer. You optimise for cost control and paperwork, because the threat is the launch failure, not the adversary. That logic made sense in 1995. It is now a liability.",
  },
  {
    k: "p",
    text: "Europe added rules of its own. Under ESA's geographical return principle, the agency places contracts in each member state roughly in proportion to what that state contributes. [33] It was designed to keep every country invested, and it did. But it means work is divided by flag before it is divided by merit, and a capability is assembled from national shares rather than bought from whoever builds it best. National defence procurement is often no better: one capability split across separate tenders, run by separate agencies with separate requirements that then have to be reconciled. Nobody in that system is rewarded for speed.",
  },
  {
    k: "p",
    text: "The results are visible. When Ariane 5 retired and Ariane 6 was late, Europe flew three orbital launches in 2023 and three in 2024. [2] Ariane 6's 2026 cadence has been capped at about six flights after an engine anomaly. [35] Europe's secure constellation, IRIS², is now expected at the end of the decade, and its estimated cost has grown from €10.6 to €15.6 billion. [34] ESA's own Director General put it plainly in 2025: \"We still remain too fragmented to guarantee Europe with genuine, comprehensive and autonomous space resilience.\" [42]",
  },
  {
    k: "point",
    text: "The way democracies buy space was built for an orbit nobody would attack. That assumption is gone, and the buying has not changed.",
  },

  // ── 03. The sanctuary is over ──────────────────────────────────────────────
  {
    k: "chapter",
    id: "contested",
    num: "03",
    kicker: "The battlefield",
    title: "The sanctuary is over",
    img: T("nasa-tracked-debris.jpg"),
    credit: "Every tracked object in Earth orbit, 2024. NASA Scientific Visualization Studio. Public domain.",
    pos: "50% 50%",
  },
  {
    k: "p",
    text: "In 2007 China destroyed one of its own weather satellites with a missile and created more than 3,400 pieces of tracked debris, the largest debris event in history. [9] In 2021 Russia did the same and added more than 1,800. [10] Those tests were loud. What has followed is quieter and more dangerous, because it is designed to stay below the threshold of a response.",
  },
  {
    k: "stats",
    items: [
      { value: "3,400+", label: "tracked fragments from one Chinese ASAT test, 2007", src: 9 },
      { value: "122,600", label: "flights hit by GNSS jamming over northern Europe in four months of 2025", src: 17 },
      { value: "5,800", label: "wind turbines in Germany knocked offline by an attack on a satellite network, 2022", src: 11 },
    ],
  },
  {
    k: "p",
    text: "Russian Luch/Olymp satellites drift along the geostationary belt and park beside Western communications satellites. In 2017 one approached a military satellite France shares with Italy; France called it \"an act of espionage.\" [12] In 2025 Germany disclosed that two of them were tracking satellites used by its armed forces. [13] Russia has placed spacecraft in the same orbital planes as American reconnaissance satellites; the Pentagon called one of them likely a counterspace weapon. [14] [41] A Chinese satellite has docked with a dead one and towed it out of the geostationary belt, which works just as well on a live one. [15] In 2024 five Chinese satellites rehearsed coordinated manoeuvres in low orbit that the US Space Force calls dogfighting. [16]",
  },
  {
    k: "quote",
    text: "Today's war is already being fought in space, and tomorrow's war will begin in space.",
    who: "Emmanuel Macron, opening France's Space Command, 12 November 2025",
    src: 18,
  },
  {
    k: "p",
    text: "Against all of this, most democracies have exactly one option: watch. Some can track objects from the ground. Very few can send anything to look closely, and almost none outside the great powers can escort a satellite, warn off an approach or answer a hostile act in orbit. Europe's own Commissioner for Defence and Space has said it directly: \"We are quite dependent on American services.\" [43] Dependence was a comfortable arrangement in the sanctuary. On a battlefield it is a vulnerability.",
  },
  {
    k: "point",
    text: "The threat is not coming; it is here, and it is being tested on us. What most democracies lack is not awareness of the problem but any capability to answer it.",
  },

  // ── 04. What changed ───────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "changed",
    num: "04",
    kicker: "What changed",
    title: "The engineering is ready",
    img: T("falcon9-starlink-launch.jpg"),
    credit: "Falcon 9, Starlink 4-43, Vandenberg, 2024. U.S. Space Force photo by Joshua Conti. Public domain.",
    pos: "50% 45%",
  },
  {
    k: "p",
    text: "On 21 December 2015 a Falcon 9 booster lifted eleven satellites toward orbit, turned around and landed upright a few miles from where it had launched. [31] For decades the industry had explained why that could not be done or could not be worth doing. A company that had nearly gone bankrupt a few years earlier did it anyway, and almost everything in this section follows from it.",
  },
  { k: "chart", id: "launches", title: "Orbital launch attempts per year, worldwide", note: "2025 set the all-time record: 329 attempts, about 2.4 times the Cold War peak of 139 in 1967.", src: [2] },
  {
    k: "p",
    text: "In 2025 the world launched 329 rockets, the most in history. [2] Reaching low Earth orbit cost about $65,000 a kilogram on the Space Shuttle; on a Falcon Heavy it is about $1,500. [4] At the start of 2020 there were about 2,300 active satellites in orbit; by late 2026 there were more than 17,000. [3] Spacecraft are now built on production lines, not in clean rooms one at a time.",
  },
  { k: "chart", id: "cost", title: "Cost to reach low Earth orbit, US$ per kg (2021 dollars)", note: "Reusable boosters in full ink.", src: [4] },
  {
    k: "p",
    text: "The capabilities a defensive fleet needs have arrived at the same time. In 2020 one commercial satellite flew up to another in geostationary orbit, 36,000 kilometres up, docked with it and took over its steering. [32] Phased arrays with no moving parts now steer radio beams electronically, link to several users at once and null out jammers, all reconfigurable in software after launch. Optical systems can track, image and, if needed, dazzle. Onboard computers can plan a rendezvous without waiting for a ground station.",
  },
  { k: "chart", id: "active", title: "Active satellites in orbit, 1 January each year", note: "Seven-fold growth since 2020.", src: [3] },
  {
    k: "point",
    text: "For the first time, a fleet of spacecraft that can watch, escort and defend other spacecraft is affordable to build and launch. The same engineering is available to our adversaries, which is why it has to be built now.",
  },

  // ── 05. Who will build it ──────────────────────────────────────────────────
  {
    k: "chapter",
    id: "prime",
    num: "05",
    kicker: "The industry",
    title: "Who will build it?",
    img: T("gps-iii-satellite.jpg"),
    credit: "GPS III satellite (artist's rendering). U.S. Air Force. Public domain.",
    pos: "50% 50%",
  },
  {
    k: "p",
    text: "The money is arriving. Governments spent $137 billion on space in 2025, and more of it now goes to defence than to civil programmes. [24] The US Space Force has asked for $71 billion for 2027, about double the year before. [22] The Golden Dome missile shield may cost up to $1.2 trillion over twenty years, most of it in orbit. [23] And the contracts are still being split between incumbents and startups on equal terms, which never happens in a domain whose prime is settled. [21] So who will turn that money into a defence?",
  },
  {
    k: "stats",
    items: [
      { value: "$137bn", label: "government space spending worldwide in 2025, more than half of it for defence", src: 24 },
      { value: "$71bn", label: "US Space Force budget request for FY2027, about double the year before", src: 22 },
      { value: "50%", label: "of all launches in 2025 flown by one company that did not exist in 2001", src: 20 },
    ],
  },
  {
    k: "p",
    text: "The established primes, Lockheed Martin, RTX, Northrop Grumman, Boeing, General Dynamics, Airbus, Thales and Leonardo, are serious engineering institutions staffed by people who care about defence, and the hundred largest arms companies sold a record $679 billion in 2024. [19] But they are shaped by the system that pays them: decade-long programmes, exquisite one-off satellites, requirements written years before launch, risk managed out on paper rather than tested out in orbit. That is not a failing of their people. It is a rational response to how they are paid. It is also why they are not the ones who will move fastest in a domain that changes every year.",
  },
  {
    k: "p",
    text: "The new defence companies of the last fifteen years are faster, and right about most of what is wrong with the old way. But their centre of gravity is elsewhere: autonomy, drones, data, launch, connectivity. Then there is a wave of excellent space startups, most of them in the United States, each building one piece. [True Anomaly](https://www.trueanomaly.space) builds autonomous spacecraft that inspect objects in orbit. [38] [Starfish Space](https://www.starfishspace.com) builds spacecraft that dock with and service other satellites. [39] [LeoLabs](https://leolabs.space) tracks objects in low orbit from radars on the ground. [40] We admire all of them.",
  },
  {
    k: "p",
    text: "But look at the whole picture. Seeing what happens in orbit is one company. Deciding what to do about it is another, or a government office. Acting, escorting a satellite, denying a hostile signal, dazzling a sensor, is almost nobody. Nobody builds the full chain, see, decide and act, as one system. And for the democracies outside the United States, nobody builds any of it at the scale they will need.",
  },
  {
    k: "chart",
    id: "states",
    title: "Orbital launches by launching state, 2015–2025",
    note: "Same scale in every panel; the hairline marks 100 launches a year. Access to orbit has become a two-country race.",
    src: [2],
  },
  {
    k: "point",
    text: "The pieces of a space defence exist, scattered across many companies. The prime will be whoever joins them into one chain, from seeing to deciding to acting, and builds it at scale. That position is open.",
  },

  // ── 06. A new model ────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "model",
    num: "06",
    kicker: "A new model",
    title: "A guardian fleet",
    img: T("nasa-starlink-constellation.jpg"),
    credit: "A modern constellation in low Earth orbit, 2024. NASA Scientific Visualization Studio. Public domain.",
    pos: "60% 50%",
  },
  {
    k: "p",
    text: "Arqus exists to build that chain. Here is how we think it should be built, and why.",
  },
  {
    k: "creed",
    title: "How we build",
    items: [
      { title: "The whole chain, as one system", text: "Seeing, deciding and acting fail at the seams between them. We build all three to work together: sensing in orbit, a command picture on the ground, and effectors on the spacecraft." },
      { title: "Defence without debris", text: "Orbits are shared by everyone. We dazzle optics, deny hostile signals and make approaches visible and costly. We do not fill the sky with shrapnel." },
      { title: "Small teams, own the hardware", text: "From Kitty Hawk to Burbank to the first landing booster, the leaps came from small teams close to the hardware. That is how we are organised." },
      { title: "Fly early, fly often", text: "A demonstration in orbit ends more arguments than a study. We test on the bench, in the field and in space, and change the design in months, not years." },
      { title: "Software-defined payloads", text: "A payload that can be reconfigured after launch keeps up with the threat. Our phased arrays are steered and retasked in code." },
      { title: "Built for democracies", text: "We build for every democracy that depends on orbit. Whom a technology serves is a choice. We have made ours." },
    ],
  },
  {
    k: "p",
    text: "The model that follows from those principles is a shared guardian fleet. Instead of every nation buying, launching and running its own handful of protective satellites, one constellation of guardian spacecraft flies on highly elliptical orbits that pass close to the orbits democracies depend on, from low Earth orbit to the geostationary belt. In peacetime the guardians inspect, watch and escort for every customer. In a crisis, a nation can take temporary control of the guardians near its own satellites, under its own authority, and hand them back when the danger has passed. A nation that needs more can take permanent ownership of individual spacecraft.",
  },
  {
    k: "figure",
    src: T("arqus-heo-constellation.jpg"),
    alt: "A constellation of satellites on red elliptical orbits around the Earth",
    caption: "The idea: one fleet on highly elliptical orbits, reaching every regime from low orbit to the geostationary belt, shared between nations and handed to any of them when it is needed.",
    credit: "Concept render, Arqus Aerospace.",
    size: "wide",
  },
  {
    k: "p",
    text: "The precedent exists. In 2022 a Ukrainian foundation bought the full capability of an ICEYE radar satellite that was already in orbit, for the use of Ukraine's government. [36] Since then Poland, the Netherlands, Finland and Portugal have bought radar satellites from the same company as sovereign systems, and Poland had its system in hand less than twelve months after signing. [37] [44] Nations want capability they control, and they want it in months. A shared guardian fleet gives them that for defence, at a fraction of what it would cost each of them alone, and every nation that joins makes the fleet stronger for the others. We go into the orbits, the coverage and the handover in detail in [our study](" + BASE + "/study).",
  },
  {
    k: "point",
    text: "No single democracy can afford to defend its satellites alone, and none should have to. A shared fleet that any of them can command when it matters is how the democracies defend orbit together.",
  },

  // ── 07. What governments must do ───────────────────────────────────────────
  {
    k: "chapter",
    id: "governments",
    num: "07",
    kicker: "What must change",
    title: "What governments must do",
    img: T("esa-cebreros-antenna.jpg"),
    credit: "ESA's Cebreros deep-space antenna. ESA, CC BY-SA 3.0 IGO (resized).",
    pos: "50% 50%",
  },
  {
    k: "p",
    text: "Companies like ours can move fast. We will still fail if the way governments buy does not change with us. The rules were written for a sanctuary. They can be rewritten for a battlefield, and most of what is needed is not money but decisions.",
  },
  {
    k: "creed",
    title: "What we ask",
    items: [
      { title: "Fly before you buy", text: "Hold competitions in orbit, not on paper. Fund demonstrations, judge them on performance, and award a real contract to whoever wins, quickly." },
      { title: "One capability, one buyer", text: "Stop splitting a single capability across agencies and tenders. Name one owner with the authority to decide, and let them decide in months." },
      { title: "Merit before flag", text: "For security programmes, replace geographical return with competition on performance. Spread the industrial benefit by growing the winners, not by dividing the work." },
      { title: "Buy protection as a service", text: "Pay for protection delivered, with the right to take control in a crisis and ownership when needed, instead of owning every satellite from day one." },
      { title: "Make control transferable", text: "Create the legal path for a nation to take temporary command of a spacecraft it does not own, with clear rules on authority, liability and the use of force." },
      { title: "Let us test", text: "Licence close-approach and rendezvous demonstrations in months. You cannot defend an orbit you are not allowed to practise in." },
    ],
  },
  {
    k: "point",
    text: "None of these asks needs a new technology. Each needs someone in government willing to decide, and the decades of the sanctuary have left very few people whose job is to decide quickly.",
  },

  // ── 08. Call to action ─────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "join",
    num: "08",
    kicker: "Call to action",
    title: "This is the room",
    img: T("earthrise-apollo8.jpg"),
    credit: "Earthrise, Apollo 8, 24 December 1968. NASA / Bill Anders. Public domain.",
    pos: "50% 30%",
  },
  {
    k: "p",
    text: "There is a clock on this. The money is committed, the threats are in orbit, and the contracts that will shape space defence for the next fifty years are being written now. If the democracies wait five more years, the prime for space defence will still be decided. It will simply be decided by someone else: an incumbent that treats it as one division among many, or an adversary that treats it as a priority.",
  },
  {
    k: "p",
    text: "If you are an engineer, ask yourself where you would have wanted to be: in the bicycle shop in Dayton in 1903, in the circus tent in Burbank in 1943, in the control room at Cape Canaveral on 21 December 2015. Those rooms were small. Almost nobody in them was famous yet. They were building the thing everyone else said could not be built.",
  },
  {
    k: "p",
    text: "There is no hidden programme that will defend our satellites if a crisis comes. Someone has to build it.",
  },
  {
    k: "lead",
    text: "This is that room. We would like you in it.",
  },
  {
    k: "signature",
    names: ["Marnix Meersman"],
    role: "Arqus Aerospace",
    place: "Munich",
  },

  {
    k: "sources",
    items: [
      { text: "NPR, 100 Years Ago, The First Aerial Bomb Fell Over Libya, 21 March 2011", url: "https://www.npr.org/sections/thetwo-way/2011/03/21/134735395/100-years-ago-the-first-aerial-bomb-fell-over-libya" },
      { text: "J. McDowell, orbital launch attempts by year and state (tab1a), planet4589.org, fetched 8 December 2026", url: "https://planet4589.org/space/stats/launches.html" },
      { text: "J. McDowell, active satellites (stat001), planet4589.org, fetched 8 December 2026", url: "https://planet4589.org/space/stats/active.html" },
      { text: "CSIS Aerospace Security Project, Space Launch to Low Earth Orbit: How Much Does It Cost? (via Our World in Data)", url: "https://ourworldindata.org/grapher/cost-space-launches-low-earth-orbit" },
      { text: "NIST / RTI, Economic Benefits of the Global Positioning System to the U.S. Private Sector, 2019", url: "https://www.nist.gov/news-events/news/2019/10/economic-benefits-global-positioning-system-us-private-sector-study" },
      { text: "London Economics for the UK Government, The economic impact on the UK of a disruption to GNSS, October 2023", url: "https://assets.publishing.service.gov.uk/media/652eb0446b6fbf000db7584e/20231018_London_Economics_Report_GNSS.pdf" },
      { text: "European Commission, Galileo satellite navigation", url: "https://defence-industry-space.ec.europa.eu/eu-space/galileo-satellite-navigation_en" },
      { text: "NATO, NATO's approach to space", url: "https://www.nato.int/cps/en/natohq/topics_175419.htm" },
      { text: "CSET, Mapping Space Debris", url: "https://cset.georgetown.edu/publication/mapping-space-debris/" },
      { text: "Secure World Foundation, Russian Direct-Ascent Anti-Satellite Testing fact sheet", url: "https://www.swfound.org/publications-and-reports/russian-direct-ascent-anti-satellite-testing-fact-sheet" },
      { text: "CCDCOE, Viasat KA-SAT attack (2022)", url: "https://cyberlaw.ccdcoe.org/wiki/Viasat_KA-SAT_attack_(2022)" },
      { text: "Defense News, French defense head charges Russia of 'dangerous games in space', 7 September 2018", url: "https://www.defensenews.com/space/2018/09/07/espionage-french-defense-head-charges-russia-of-dangerous-games-in-space" },
      { text: "BMVg, Speech by Boris Pistorius at the BDI Space Congress, 25 September 2025", url: "https://www.bmvg.de/de/aktuelles/englische-rede-pistorius-auf-bdi-weltraumkongress-2025-5996642" },
      { text: "NPR, What to know about Russia's satellite Cosmos 2576, 30 May 2024", url: "https://www.npr.org/2024/05/30/nx-s1-4975741/what-to-know-russia-satellite-space-weapon-cosmos-2576" },
      { text: "Breaking Defense, China's SJ-21 tugs dead satellite out of GEO belt, January 2022", url: "https://breakingdefense.com/2022/01/chinas-sj-21-tugs-dead-satellite-out-of-geo-belt-trackers/" },
      { text: "DefenseScoop, China 'dogfighting' in space, Gen. Guetlein, 18 March 2025", url: "https://defensescoop.com/2025/03/18/china-dogfighting-space-satellites-gen-guetlein/" },
      { text: "Travel Tomorrow, Russian GPS interference disrupts nearly 123,000 flights in four months, 2025", url: "https://traveltomorrow.com/russian-gps-interference-disrupts-nearly-123000-flights-in-four-months/" },
      { text: "Élysée, Inauguration du Commandement de l'espace à Toulouse, 12 November 2025", url: "https://www.elysee.fr/emmanuel-macron/2025/11/12/inauguration-du-commandement-de-lespace-a-toulouse" },
      { text: "SIPRI, Top 100 arms producers, 1 December 2025", url: "https://www.sipri.org/media/press-release/2025/sipri-top-100-arms-producers-see-combined-revenues-surge-states-rush-modernize-and-expand-arsenals" },
      { text: "Via Satellite, BryceTech: SpaceX accounted for 50% of launches in 2025, 10 April 2026", url: "https://www.satellitetoday.com/launch/2026/04/10/brycetech-report-shows-spacex-accounted-for-50-of-launches-in-2025/" },
      { text: "Breaking Defense, SDA awards four contracts worth $3.5B for missile tracking satellites, December 2025", url: "https://breakingdefense.com/2025/12/space-development-agency-awards-four-contracts-worth-3-5b-for-next-gen-missile-tracking-satellites/" },
      { text: "SpacePolicyOnline, Space Force funding could be record high, 2026", url: "https://spacepolicyonline.com/news/space-force-funding-could-be-record-high-if-congress-agrees/" },
      { text: "Defense One, Golden Dome trillion-dollar cost estimate (CBO), May 2026", url: "https://www.defenseone.com/threats/2026/05/golden-dome-trillion-cost-estimate/413570/" },
      { text: "Novaspace, Global space spending reaches $137B, marking a defense-led era", url: "https://nova.space/press-release/global-space-spending-reaches-137b-marking-a-defense-led-era/" },
      { text: "U.S. Air Force, 30 years later, Desert Storm remains a powerful influence on air, space forces", url: "https://www.af.mil/News/Article-Display/Article/2512938/30-years-later-desert-storm-remains-a-powerful-influence-on-air-space-forces/" },
      { text: "Smithsonian National Air and Space Museum, Langley Aerodrome A", url: "https://si.edu/object/langley-aerodrome:nasm_A19180001000" },
      { text: "Lockheed Martin, The Skunk Works legacy: developing the US's first fighter jet", url: "https://lockheedmartin.com/en-us/who-we-are/business-areas/aeronautics/skunkworks/skunk-works-origin-story.html" },
      { text: "Lockheed Martin, Kelly's 14 Rules", url: "https://sustainability.lockheedmartin.com/content/dam/lockheed-martin/aero/photo/skunkworks/kellys-14-rules.pdf" },
      { text: "U.S. Air Force, Holloman AFB, December 1st is an historic day for stealth fighters", url: "https://www.holloman.af.mil/News/Display/Article/317620/december-1st-is-an-historic-day-for-stealth-fighters/" },
      { text: "Smithsonian National Air and Space Museum, Wonder weapons and slave labor, 2020", url: "https://airandspace.si.edu/stories/editorial/wonder-weapons-and-slave-labor" },
      { text: "U.S. Air Force, 45th Space Wing launches ORBCOMM, lands first stage booster, December 2015", url: "https://www.af.mil/News/Article-Display/Article/637696/45th-sw-launches-orbcomm-lands-first-stage-booster" },
      { text: "Space.com, Two private satellites just docked in space in historic first for orbital servicing (MEV-1), February 2020", url: "https://www.space.com/private-satellites-docking-success-northrop-grumman-mev-1.html" },
      { text: "ESA, Industrial policy and geographical distribution", url: "https://www.esa.int/About_Us/Business_with_ESA/How_to_do/Industrial_policy_and_geographical_distribution" },
      { text: "RCR Wireless, IRIS² takes shape as Europe puts €15.6bn satellite plan into orbit, September 2026", url: "https://rcrwireless.com/20260918/network-infrastructure/iris%C2%B2-takes-shape-as-europe-puts-e15-6bn-satellite-plan-into-orbit" },
      { text: "SatNews, Ariane 6 turbopump anomaly caps 2026 flight operations, September 2026", url: "https://satnews.com/2026/09/18/ariane-6-turbopump-anomaly-delays-launch-cadence-capping-2026-flight-operations-at-six-missions/" },
      { text: "SatNews, Serhiy Prytula Charity Foundation gets full access to ICEYE's systems and buys a satellite, August 2022", url: "https://satnews.com/2022/08/21/serhiy-prytula-charity-foundation-now-has-full-access-to-all-iceyes-systems-as-well-as-purchasing-a-satellite-with-project-funds-from-the-peoples-bayraktar/" },
      { text: "ICEYE, ICEYE delivers MikroSAR system to Polish Armed Forces in under 12 months", url: "https://www.iceye.com/newsroom/press-releases/iceye-delivers-mikrosar-system-to-polish-armed-forces-in-under-12-months" },
      { text: "True Anomaly", url: "https://www.trueanomaly.space" },
      { text: "Starfish Space", url: "https://www.starfishspace.com" },
      { text: "LeoLabs", url: "https://leolabs.space" },
      { text: "Breaking Defense, Russia's new Cosmos satellite orbiting near US sat piques ASAT fears, May 2025", url: "https://breakingdefense.com/2025/05/russias-new-cosmos-satellite-orbiting-near-us-sat-piques-asat-fears/" },
      { text: "ESA, Director General address, Brussels, 28 October 2025", url: "https://www.esa.int/About_Us/Corporate_news/ESA_Director_General_address_Brussels_28_October" },
      { text: "Euronews, EU can't replace Musk's Starlink yet, Kubilius tells Euronews, 28 January 2026", url: "https://www.euronews.com/my-europe/2026/01/28/eu-cant-replace-musks-starlink-yet-but-is-on-right-track-kubilius-tells-euronews" },
      { text: "Defense News, ICEYE sees role as Europe's defense space-intelligence linchpin, 17 November 2025", url: "https://www.defensenews.com/global/europe/2025/11/17/iceye-sees-role-as-europes-defense-space-intelligence-linchpin/" },
    ],
  },
];
