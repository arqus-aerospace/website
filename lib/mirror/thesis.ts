// The thesis: why space is the new warfighting domain, and why its prime is
// still undecided. Paragraphs carry [n] markers into the source list at the
// end; every number in the text and the charts is in one of those sources.
// Images: public domain except the ESA antenna (CC BY-SA 3.0 IGO); see
// public/assets/thesis/CREDITS.txt.

import type { EssayBlock, EssayHero } from "./types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const T = (f: string) => `${BASE}/assets/thesis/${f}`;

export const THESIS_HERO: EssayHero = {
  kicker: "Thesis",
  title: "The high ground is moving",
  dek: "Land, sea and air each found the companies that would arm them. Orbit has become a battlefield, and it has not found its prime yet.",
  meta: "Arqus Aerospace · Munich · December 2026 · 16 min read",
  img: T("altdorfer-issus-detail.jpg"),
  credit: "Albrecht Altdorfer, The Battle of Alexander at Issus (detail), 1529. Alte Pinakothek, Munich. Public domain.",
  pos: "50% 40%",
};

export const THESIS: EssayBlock[] = [
  {
    k: "lead",
    text: "In 1529, in Munich, the painter Albrecht Altdorfer was asked to paint a battle. He painted the planet instead.",
  },
  {
    k: "p",
    text: "*The Battle of Alexander at Issus* was commissioned by Duke William IV of Bavaria, and it still hangs in Munich, in the Alte Pinakothek. The bottom half is what the Duke paid for: tens of thousands of soldiers, every lance and banner picked out, Alexander charging Darius across the field. But Altdorfer did not stop there. Above the armies the viewpoint keeps rising, past the mountains, past the sea, until the horizon bends. The Mediterranean opens out, Cyprus floats in it, the Nile delta glints at the far edge, and the sun and moon face each other across a curving Earth. Nobody had seen the world like this. Nobody would for more than four hundred years.",
  },
  {
    k: "p",
    text: "Altdorfer understood something that every general since has learned the hard way: whoever holds the higher view decides the fight below. The history of warfare is, in large part, the history of climbing. From the hill to the mast, from the mast to the cockpit, from the cockpit to orbit. Each climb opened a new domain of war, and each new domain was claimed by whoever could build for it at scale.",
  },
  {
    k: "p",
    text: "Land, sea and air have long since been claimed. Their arsenals are mature and their primes are household names. Space is different. It became a theatre of war in our lifetime, it is being contested right now, and the industrial base that will defend it has not been settled. This essay is about that gap: how the earlier domains were won, why orbit has crossed the same line, and why the company that will hold it, in Europe above all, has not been decided.",
  },
  { k: "contents" },

  // ── I. Land ────────────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "land",
    num: "I",
    kicker: "Land",
    title: "The oldest domain",
    img: T("uccello-san-romano.jpg"),
    credit: "Paolo Uccello, The Battle of San Romano, c. 1438–40. National Gallery, London. Public domain.",
    pos: "50% 45%",
  },
  {
    k: "p",
    text: "Land war is as old as settlement. For most of history its rules barely moved: the side with more men, better iron and better ground usually won. The Bayeux Tapestry, embroidered within a decade of 1066, shows the Battle of Hastings at eye level. Norman knights ride in from the left, archers crouch below them, and the dead fill the border. It is war as the soldier saw it, flat and close.",
  },
  {
    k: "figure",
    src: T("bayeux-tapestry-hastings.jpg"),
    alt: "A strip of the Bayeux Tapestry showing Norman horsemen and archers at Hastings",
    caption: "Hastings, 1066, at eye level: knights and archers, nothing above them but the hem of the cloth.",
    credit: "Bayeux Tapestry, scene 51, 1070s. Public domain.",
    size: "wide",
  },
  {
    k: "p",
    text: "Four centuries later Paolo Uccello painted the Battle of San Romano for a Florentine patron, and something had changed. Uccello was obsessed with the new science of perspective. His broken lances lie on the ground in careful lines toward a vanishing point, and the hills behind the battle tilt up so that we can see the whole field at once. The painter has climbed. The viewer now stands where a commander would want to stand.",
  },
  {
    k: "p",
    text: "That is the first lesson of the land domain, and it repeats in every domain after it. The decisive advantage is rarely courage. It is position, information and the industry behind them. Armies that could see further, move faster and be resupplied more reliably beat armies that could not. By the nineteenth century the arsenals of Essen, Woolwich and Le Creusot mattered more to a war's outcome than any single general, and the firms that ran them became the first defence primes.",
  },

  // ── II. Sea ────────────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "sea",
    num: "II",
    kicker: "Sea",
    title: "Whoever builds the fleet",
    img: T("turner-trafalgar.jpg"),
    credit: "J. M. W. Turner, The Battle of Trafalgar, 1822–24. Royal Museums Greenwich. Public domain.",
    pos: "50% 35%",
  },
  {
    k: "p",
    text: "In 480 BC the Persian Empire marched on Greece with an army no city-state could match on land. Athens survived because, a few years earlier, Themistocles had persuaded the city to spend a windfall of silver from the mines at Laurion on ships rather than on its citizens. At Salamis that fleet of triremes trapped the Persian navy in a narrow strait and broke it. The war was decided at sea, and it was decided before the battle, in the shipyards.",
  },
  {
    k: "figure",
    src: T("kaulbach-salamis.jpg"),
    alt: "Kaulbach's painting of the Battle of Salamis, with gods watching from the clouds",
    caption: "Salamis, 480 BC, as the nineteenth century imagined it. The gods watch from above; the shipwrights had already done the deciding.",
    credit: "Wilhelm von Kaulbach, The Battle of Salamis, 1868. Public domain.",
    size: "wide",
  },
  {
    k: "p",
    text: "Two thousand years later the pattern held. At Lepanto in 1571 the Holy League met the Ottoman fleet in the largest galley battle in history. The League's backbone was Venice, and Venice's backbone was the Arsenale, the largest industrial complex in Europe before the Industrial Revolution, where galleys were assembled from standard parts on something close to a production line. Europe did not win Lepanto because its sailors were braver. It won because Venice could build, arm and replace ships faster than anyone else.",
  },

  {
    k: "p",
    text: "By 1805 the sea had become the decisive domain of a global war. At Trafalgar, Nelson's fleet destroyed the combined French and Spanish fleets and secured British command of the oceans for a century. Britain's power did not rest on Nelson alone. It rested on the dockyards of Portsmouth and Chatham, on a supply chain of timber, rope, copper and cannon that reached around the world, and on the ability to keep more ships at sea, for longer, than any rival.",
  },
  {
    k: "p",
    text: "Then the technology changed underneath everyone. Turner painted *The Fighting Temeraire* in 1839. The Temeraire had fought at Trafalgar. In the painting she is a pale ghost being towed to the breakers by a small, black, smoke-belching steam tug. Within a generation sail gave way to steam, wood to iron, and iron to steel. The navies that adapted kept their oceans. The shipbuilders that adapted, Vickers, Armstrong, Krupp's Germaniawerft, became the naval primes of the twentieth century.",
  },

  {
    k: "quote",
    text: "The domain is decided in the shipyard long before it is decided at sea.",
    who: "The lesson of Salamis, Lepanto and Trafalgar",
  },

  // ── III. Air ───────────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "air",
    num: "III",
    kicker: "Air",
    title: "Eight years from Kitty Hawk",
    img: T("b17-formation-contrails.jpg"),
    credit: "B-17F Flying Fortresses, 1943. Sgt. Stanley M. Smith, USAAF. Smithsonian NASM. Public domain.",
    pos: "50% 40%",
  },
  {
    k: "p",
    text: "On 17 December 1903 the Wright Flyer stayed in the air for twelve seconds. Eight years later, on 1 November 1911, an Italian lieutenant named Giulio Gavotti leaned out of a Taube monoplane over an Ottoman camp at Ain Zara, in Libya, and dropped four small grenades by hand. Nobody was hurt. It was the first aerial bombing in history, and it came less than a decade after the first powered flight. [1]",
  },
  {
    k: "pair",
    items: [
      {
        src: T("wright-first-flight-1903.jpg"),
        alt: "The Wright Flyer just off the ground at Kitty Hawk, 1903",
        caption: "17 December 1903: twelve seconds in the air.",
        credit: "John T. Daniels. Library of Congress. Public domain.",
      },
      {
        src: T("spad-xiii-94th-aero-1918.jpg"),
        alt: "Pilots of the US 94th Aero Squadron in front of SPAD XIII fighters, 1918",
        caption: "1918: a fighter squadron, the 94th Aero, in France. Fifteen years after Kitty Hawk.",
        credit: "U.S. Army Air Service. U.S. National Archives. Public domain.",
      },
    ],
  },
  {
    k: "p",
    text: "In 1914 aircraft were scouts. Generals valued them for one thing: the view. Within months both sides were shooting at each other's scouts, then building aircraft whose only job was to stop the enemy from seeing. By 1918 there were fighter squadrons, bomber wings and the first air forces. The air had become a domain in its own right, contested for its own sake, because whoever owned it owned the view of everything beneath it.",
  },
  {
    k: "p",
    text: "The Second World War settled who would build for it. Air power was won in the factories of Seattle, Burbank, Long Beach and Hawthorne, by companies that learned to design and produce aircraft at a rate no one had imagined. Boeing, Lockheed, Douglas and Northrop were small firms in the 1930s. By 1945 they were the arsenal of the air, and the institutions they became still define military aviation today.",
  },
  {
    k: "p",
    text: "There is a pattern in all three domains, and it is the core of this thesis. A domain becomes decisive. A few firms learn to build for it faster and better than anyone else, usually in the first decades of real contest. Those firms become its primes, and the industry then consolidates around them. In 1993 the Pentagon told the defence industry that it could no longer afford them all. In the decade that followed, the number of major American prime contractors fell from fifty-one to five. [34] The primes of land, sea and air were decided long ago.",
  },

  // ── IV. Space ──────────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "space",
    num: "IV",
    kicker: "Space",
    title: "From vantage point to battlefield",
    img: T("iss-earth-limb-night.jpg"),
    credit: "Earth's limb at night from the International Space Station, 2016. NASA. Public domain.",
    pos: "50% 60%",
  },
  {
    k: "p",
    text: "The space age began as a weapons programme. The first object to reach space was a German V-2, a missile built by forced labour to terrorise London and Antwerp. After the war its engineers and its rockets went east and west. In July 1950 a captured V-2 with an American upper stage became the first rocket ever launched from Cape Canaveral. Seven years later, on 4 October 1957, the Soviet Union put Sputnik into orbit, and the higher view Altdorfer had imagined became real.",
  },
  {
    k: "pair",
    items: [
      {
        src: T("v2-bumper8-launch-1950.jpg"),
        alt: "A captured V-2 rocket lifting off from Cape Canaveral in 1950",
        caption: "Bumper 8, 1950: a captured V-2, and the first launch from Cape Canaveral.",
        credit: "NASA / U.S. Army. Public domain.",
      },
      {
        src: T("sputnik-1.jpg"),
        alt: "Sputnik 1, a polished sphere with four long antennas",
        caption: "Sputnik 1, 1957. 58 centimetres across, and the end of the sanctuary that came before it.",
        credit: "NASA / NSSDC. Public domain.",
      },
    ],
  },
  {
    k: "p",
    text: "For thirty years space served war without being a battlefield. Satellites watched missile fields, listened to radio traffic and relayed orders. They were too valuable, too few and too hard to reach to fight over. Then, in 1991, a coalition liberated Kuwait with a GPS constellation of just sixteen satellites, six of them old test units. Tanks navigated a featureless desert, and precision weapons found their targets. It has been called the first space war ever since. [37]",
  },
  {
    k: "p",
    text: "What followed was a steady, quiet transfer of everything to orbit. Navigation, timing, communications, weather, targeting, early warning. The civilian economy moved with it. In the United States an outage of GPS alone would cost about a billion dollars a day. [5] In the United Kingdom a single day without satellite navigation is estimated at £1.4 billion, and a week at £7.6 billion. [6] The European Commission estimates that around ten percent of the European Union's GDP already depends on satellite navigation. [7] Every bank transfer is timestamped from orbit. Every power grid is synchronised by it.",
  },
  { k: "chart", id: "launches", title: "Orbital launch attempts per year, worldwide", note: "2025 set the all-time record: 329 attempts, about 2.4 times the Cold War peak of 139 in 1967.", src: [2] },
  {
    k: "p",
    text: "And then access exploded. For most of the space age the world launched between fifty and a hundred and forty rockets a year. In 2025 it launched three hundred and twenty-nine. [2] Reusable rockets have pushed the cost of reaching low Earth orbit from about sixty-five thousand dollars a kilogram on the Space Shuttle to about fifteen hundred on a Falcon Heavy. [4] On the first of January 2020 there were about 2,300 active satellites in orbit. By late November 2026 there were more than 17,000. [3]",
  },
  { k: "chart", id: "cost", title: "Cost to reach low Earth orbit, US$ per kg (2021 dollars)", note: "Reusable boosters are highlighted. Starship aims far lower still; that target is not yet measured.", src: [4] },
  { k: "chart", id: "active", title: "Active satellites in orbit, 1 January each year", note: "Seven-fold growth since 2020. About two-thirds of today's active satellites belong to a single constellation, Starlink.", src: [3] },
  {
    k: "p",
    text: "Cheap access is good news for everyone, including adversaries. When something becomes this valuable and this crowded, it becomes a target. In December 2019 NATO declared space an operational domain, alongside land, sea, air and cyberspace, and the same month the United States stood up the Space Force. [8] France, the United Kingdom and Germany created space commands of their own. In 2021 the Alliance agreed that attacks to, from or within space could trigger Article 5. [8] The governments had reached the same conclusion as Altdorfer: the higher view had become the decisive one, so it would be fought over.",
  },
  {
    k: "quote",
    text: "Today's war is already being fought in space, and tomorrow's war will begin in space.",
    who: "Emmanuel Macron, opening France's new Space Command in Toulouse, 12 November 2025",
    src: 20,
  },

  // ── V. Contested ───────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "contested",
    num: "V",
    kicker: "Contested",
    title: "It is already happening",
    img: T("nasa-tracked-debris.jpg"),
    credit: "Every tracked object in Earth orbit, 2024. NASA Scientific Visualization Studio. Public domain.",
    pos: "50% 50%",
  },
  {
    k: "p",
    text: "Space warfare is not a scenario. It has a record. In January 2007 China destroyed one of its own weather satellites, Fengyun-1C, with a missile launched from the ground. The impact produced more than 3,400 pieces of tracked debris, the largest debris-creating event in history. [9] In November 2021 Russia did the same to its dead satellite Cosmos 1408 and created more than 1,800 more. [10] Destructive tests by four countries have now produced almost 7,000 catalogued fragments, and some 2,800 of them are still up there, crossing the orbits everyone else depends on. [11]",
  },
  {
    k: "stats",
    items: [
      { value: "3,400+", label: "tracked fragments from one Chinese ASAT test, 2007", src: 9 },
      { value: "1,800+", label: "from Russia's Nudol test on Cosmos 1408, 2021", src: 10 },
      { value: "2,773", label: "pieces of ASAT-test debris still in orbit, 2026", src: 11 },
    ],
  },
  {
    k: "p",
    text: "The more important attacks leave no debris at all. About an hour before Russian tanks crossed into Ukraine on 24 February 2022, a cyberattack disabled tens of thousands of modems on Viasat's KA-SAT network. Ukraine's military communications were the target. Among the collateral damage were some 5,800 wind turbines in Germany that lost remote monitoring for weeks. [12] The first shot of the largest war in Europe since 1945 was fired at a satellite network.",
  },
  {
    k: "p",
    text: "Others are fought at close range, slowly. Russia's Luch/Olymp satellites drift along the geostationary belt and park themselves next to Western communications satellites. In 2017 one of them approached Athena-Fidus, a military satellite France shares with Italy. \"Trying to listen to your neighbours is not only unfriendly,\" said France's defence minister, Florence Parly. \"It's an act of espionage.\" [13] In September 2025 Germany's defence minister, Boris Pistorius, disclosed that two Russian Luch-Olymp satellites were tracking two Intelsat satellites used by the Bundeswehr. [14]",
  },
  {
    k: "figure",
    src: T("gps-iii-satellite.jpg"),
    alt: "A GPS III satellite with its solar arrays above the curve of the Earth",
    caption: "A GPS III satellite. Navigation and timing for most of the world come from a few dozen spacecraft like this one.",
    credit: "U.S. Air Force. Public domain.",
    size: "inset",
  },
  {
    k: "p",
    text: "In low orbit the same game is played faster. In 2024 Russia placed Cosmos 2576 in the same orbital plane as an American reconnaissance satellite, and the Pentagon called it likely a counterspace weapon. [15] In 2025 Cosmos 2588 did the same to another. [16] China's Shijian-21 has docked with a dead satellite and towed it out of the geostationary belt, a capability that works just as well on a live one. [17] In 2024 five Chinese satellites practised coordinated manoeuvres in low orbit, closing on and pulling away from one another. \"That's what we call dogfighting in space,\" said General Michael Guetlein of the US Space Force. [18]",
  },
  {
    k: "p",
    text: "And at the bottom of the gravity well, every day, the signals from orbit are jammed. In the first four months of 2025 alone, about 122,600 flights over northern Europe were affected by GNSS interference, attributed by the Nordic and Baltic states to Russia. [19] Ukraine, meanwhile, has fought for almost five years on more than 50,000 Starlink terminals, about 29,500 of them paid for by Poland. [36] Satellite connectivity has gone from a convenience to a front-line dependency in a single war.",
  },
  {
    k: "quote",
    text: "The conflicts of the future will not be confined to Earth. They will also be openly waged in orbit.",
    who: "Boris Pistorius, German Minister of Defence, 25 September 2025",
    src: 14,
  },
  {
    k: "timeline",
    title: "How each domain became a battlefield",
    items: [
      { date: "480 BC", domain: "Sea", text: "Salamis: a fleet built from Laurion silver saves Athens." },
      { date: "1571", domain: "Sea", text: "Lepanto: the Venetian Arsenal outbuilds the Ottoman fleet." },
      { date: "1805", domain: "Sea", text: "Trafalgar: British command of the oceans for a century." },
      { date: "1911", domain: "Air", text: "Gavotti drops the first bombs from an aircraft, eight years after Kitty Hawk." },
      { date: "1918", domain: "Air", text: "Fighter squadrons and the first independent air force." },
      { date: "1957", domain: "Space", text: "Sputnik: three launch attempts that year." },
      { date: "1991", domain: "Space", text: "Desert Storm, 'the first space war', on sixteen GPS satellites." },
      { date: "2007", domain: "Space", text: "China destroys Fengyun-1C: 3,400+ fragments." },
      { date: "2019", domain: "Space", text: "NATO declares space an operational domain." },
      { date: "2022", domain: "Space", text: "Viasat KA-SAT hacked an hour before the invasion of Ukraine." },
      { date: "2025", domain: "Space", text: "Dogfighting in low orbit; 122,600 flights jammed in four months." },
    ],
  },

  // ── VI. The prime ──────────────────────────────────────────────────────────
  {
    k: "chapter",
    id: "prime",
    num: "VI",
    kicker: "The prime",
    title: "The arsenal of orbit is unbuilt",
    img: T("falcon9-starlink-launch.jpg"),
    credit: "Falcon 9, Starlink 4-43, Vandenberg, 2024. U.S. Space Force photo by Joshua Conti. Public domain.",
    pos: "50% 45%",
  },
  {
    k: "p",
    text: "Look at who arms the older domains and you see the outcome of the pattern. The hundred largest arms companies sold a record $679 billion of weapons and services in 2024. The top of that list is Lockheed Martin, RTX, Northrop Grumman and their peers, companies whose roots go back to the aircraft factories and shipyards of the last century. [21] Their positions in land, sea and air are about as secure as positions in industry get.",
  },
  {
    k: "p",
    text: "Space looks nothing like that. One newcomer dominates access. In 2025 SpaceX flew about half of all the world's launches and put about four-fifths of all the mass that reached orbit. [22] It operates roughly two-thirds of every active satellite. [3] It entered the SIPRI ranking of arms producers for the first time in 2024, with $1.8 billion of military revenue. [21] But launch and connectivity are not the same as defence. The question of who builds the systems that watch, guard and protect what is in orbit has not been answered by anyone.",
  },
  {
    k: "p",
    text: "You can see this in where the money goes. When the US Space Development Agency bought its next missile-tracking satellites in December 2025, roughly $3.5 billion went four ways: to Lockheed Martin, L3Harris, Northrop Grumman and Rocket Lab, a launch startup founded in 2006. [23] Earlier tranches went to York Space Systems, also a newcomer. The incumbents are competing with startups on equal terms. That does not happen in domains whose primes are settled.",
  },
  {
    k: "stats",
    items: [
      { value: "$137bn", label: "government space spending worldwide in 2025, more than half of it for defence", src: 26 },
      { value: "$71bn", label: "US Space Force budget request for FY2027, about double the year before", src: 24 },
      { value: "€35bn", label: "Germany's planned space-security investment to 2030", src: 14 },
    ],
  },
  {
    k: "p",
    text: "And the money is arriving all at once. Governments spent $137 billion on space in 2025, and more of it now goes to defence than to civil programmes. [26] The US Space Force has asked for $71 billion for 2027. [24] The American Golden Dome missile shield alone is estimated by the Congressional Budget Office at up to $1.2 trillion over twenty years, most of it for space-based interceptors. [25] Germany plans to spend €35 billion on space security by 2030. [14] France has added €4.2 billion to its military space budget. [28] ESA's member states have committed a record €22.1 billion. [27] When this much money meets a domain without an established supplier, primes are made.",
  },
  {
    k: "chart",
    id: "states",
    title: "Orbital launches by launching state, 2015–2025",
    note: "Same scale in every panel; the hairline marks 100 launches a year. Europe flew three times in 2023 and three times in 2024, while Ariane 5 retired and Ariane 6 was late.",
    src: [2],
  },
  {
    k: "p",
    text: "Europe is where the question is most open, and most urgent. Europe flew three orbital launches in 2023 and three in 2024, while the United States flew a hundred and nine and then a hundred and forty-four. [2] Its largest space manufacturers are only now merging into one company to reach scale. [30] Its secure constellation, IRIS², is planned for the end of the decade at a cost that has grown from €10.6 to €15.6 billion. [29] Ariane 6 is still working toward the cadence Europe needs. [31] Europe's own officials are blunt about what that means.",
  },
  {
    k: "quote",
    text: "Europe has relied on foreign strategic capabilities for far too long.",
    who: "Josef Aschbacher, Director General of ESA, Brussels, 28 October 2025",
    src: 32,
  },
  {
    k: "p",
    text: "\"We are quite dependent on American services,\" said the European Commissioner for Defence and Space, Andrius Kubilius, in January 2026. [33] Allies who have committed to spend five percent of GDP on defence and resilience by 2035 [38] cannot leave the domain that underpins all the others to suppliers it does not control. That is not anti-American. It is the lesson of Salamis, Lepanto and Trafalgar: the power that cannot build its own fleet does not decide its own wars.",
  },

  // ── VII. What we are building ──────────────────────────────────────────────
  {
    k: "chapter",
    id: "guardian",
    num: "VII",
    kicker: "Arqus",
    title: "A guardian fleet",
    img: T("nasa-starlink-constellation.jpg"),
    credit: "A modern constellation in low Earth orbit, 2024. NASA Scientific Visualization Studio. Public domain.",
    pos: "60% 50%",
  },
  {
    k: "p",
    text: "Every previous domain was won by the side that combined three things: the higher view, the means to act on it, and the industry to produce both at scale. Space needs the same three. Europe needs to know what is happening in orbit as it happens, not days later from someone else's catalogue. It needs the means to protect its satellites from being approached, blinded, jammed or eavesdropped on. And it needs to build those means fast, in volume, and at a cost that makes a fleet possible rather than a handful of exquisite spacecraft.",
  },
  {
    k: "p",
    text: "That is what Arqus is for. We are building a guardian fleet: spacecraft that keep watch over Europe's critical satellites, escort them, and defend them without creating debris. Dazzle an optic rather than destroy it. Deny a spectrum rather than shatter a spacecraft. Make an approach visible, and make it costly. The orbits that the whole world depends on are not a place to win by breaking things.",
  },
  {
    k: "p",
    text: "We build the way the winning shipyards and aircraft factories built. Hardware in the loop from day one. Software-defined payloads that improve after launch. Designs that can be produced in numbers, tested in orbit and iterated in months rather than decades. And we build it in Europe, for the governments that have to defend it.",
  },
  {
    k: "figure",
    src: T("esa-cebreros-antenna.jpg"),
    alt: "ESA's 35 metre deep-space antenna at Cebreros, seen from below against a blue sky",
    caption: "The ground segment is part of the fleet. ESA's 35-metre antenna at Cebreros, Spain.",
    credit: "ESA, CC BY-SA 3.0 IGO (resized).",
    size: "wide",
  },
  {
    k: "p",
    text: "Look again at Altdorfer's painting. Above the battle, hanging from a cord, there is a tablet. It names the victor: Alexander the Great, who defeated Darius. In 1529 that tablet could be filled in because the battle was over.",
  },
  {
    k: "p",
    text: "The battle for orbit is not over. It has barely begun. Above it the tablet is still blank, and the name that goes there will be the name of whoever builds the fleet. We intend it to be a European one.",
  },
  {
    k: "figure",
    src: T("earthrise-apollo8.jpg"),
    alt: "Earthrise: the Earth rising over the grey lunar horizon, Apollo 8",
    caption: "The higher view, finally real. Earthrise, Apollo 8, 24 December 1968.",
    credit: "NASA / Bill Anders. Public domain.",
    size: "inset",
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
      { text: "NATO, NATO's approach to space (2019 operational domain; 2021 Article 5)", url: "https://www.nato.int/cps/en/natohq/topics_175419.htm" },
      { text: "CSET, Mapping Space Debris", url: "https://cset.georgetown.edu/publication/mapping-space-debris/" },
      { text: "Secure World Foundation, Russian Direct-Ascent Anti-Satellite Testing fact sheet", url: "https://www.swfound.org/publications-and-reports/russian-direct-ascent-anti-satellite-testing-fact-sheet" },
      { text: "Secure World Foundation, Global Counterspace Capabilities, April 2026", url: "https://www.swfound.org/counterspace/" },
      { text: "CCDCOE, Viasat KA-SAT attack (2022)", url: "https://cyberlaw.ccdcoe.org/wiki/Viasat_KA-SAT_attack_(2022)" },
      { text: "Defense News, French defense head charges Russia of 'dangerous games in space', 7 September 2018", url: "https://www.defensenews.com/space/2018/09/07/espionage-french-defense-head-charges-russia-of-dangerous-games-in-space" },
      { text: "BMVg, Speech by Boris Pistorius at the BDI Space Congress, 25 September 2025", url: "https://www.bmvg.de/de/aktuelles/englische-rede-pistorius-auf-bdi-weltraumkongress-2025-5996642" },
      { text: "NPR, What to know about Russia's satellite Cosmos 2576, 30 May 2024", url: "https://www.npr.org/2024/05/30/nx-s1-4975741/what-to-know-russia-satellite-space-weapon-cosmos-2576" },
      { text: "Breaking Defense, Russia's new Cosmos satellite orbiting near US sat piques ASAT fears, May 2025", url: "https://breakingdefense.com/2025/05/russias-new-cosmos-satellite-orbiting-near-us-sat-piques-asat-fears/" },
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
      { text: "ESA, Member States commit to largest contributions at Ministerial, November 2025", url: "https://www.esa.int/Newsroom/Press_Releases/ESA_Member_States_commit_to_largest_contributions_at_Ministerial" },
      { text: "Breaking Defense, France announces almost $5B in new military space funding, November 2025", url: "https://breakingdefense.com/2025/11/france-announces-almost-5b-in-new-military-space-funding/" },
      { text: "RCR Wireless, IRIS² takes shape as Europe puts €15.6bn satellite plan into orbit, September 2026", url: "https://rcrwireless.com/20260918/network-infrastructure/iris%C2%B2-takes-shape-as-europe-puts-e15-6bn-satellite-plan-into-orbit" },
      { text: "Breaking Defense, Europe's strategic autonomy push fuels space mega-merger, October 2025", url: "https://breakingdefense.com/2025/10/europes-strategic-autonomy-push-fuels-space-mega-merger/" },
      { text: "SatNews, Ariane 6 turbopump anomaly caps 2026 flight operations, September 2026", url: "https://satnews.com/2026/09/18/ariane-6-turbopump-anomaly-delays-launch-cadence-capping-2026-flight-operations-at-six-missions/" },
      { text: "ESA, Director General address, Brussels, 28 October 2025", url: "https://www.esa.int/About_Us/Corporate_news/ESA_Director_General_address_Brussels_28_October" },
      { text: "Euronews, EU can't replace Musk's Starlink yet, Kubilius tells Euronews, 28 January 2026", url: "https://www.euronews.com/my-europe/2026/01/28/eu-cant-replace-musks-starlink-yet-but-is-on-right-track-kubilius-tells-euronews" },
      { text: "The 'Last Supper' (1993) and defence industry consolidation", url: "https://en.wikipedia.org/wiki/Last_Supper_(defense_industry)" },
      { text: "Space Foundation, The Space Report 2026", url: "https://www.spacefoundation.org/wp-content/uploads/2026/07/SF-GSE-REPORT-2026July-FOR-RELEASE.pdf" },
      { text: "Interfax-Ukraine, Starlink terminals delivered to Ukraine", url: "https://en.interfax.com.ua/news/general/1108485.html" },
      { text: "U.S. Air Force, 30 years later, Desert Storm remains a powerful influence on air, space forces", url: "https://www.af.mil/News/Article-Display/Article/2512938/30-years-later-desert-storm-remains-a-powerful-influence-on-air-space-forces/" },
      { text: "NATO, The Hague Summit Declaration, 25 June 2025", url: "https://www.nato.int/en/about-us/official-texts-and-resources/official-texts/2025/06/25/the-hague-summit-declaration" },
    ],
  },
];
