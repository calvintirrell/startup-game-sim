import { useState, useEffect, useRef } from "react";

// ---------- CONFIG ----------

const ERAS = [
  { name: "DogWalkr", tagline: "Dog walking, simplified.", emoji: "🐕", color: "#E8590C", label: "Pre-seed" },
  { name: "WalkNow", tagline: "On-demand everything. Starting with dogs.", emoji: "⚡", color: "#12B886", label: "Seed" },
  { name: "Walkplace", tagline: "The two-sided marketplace for canine logistics.", emoji: "🏪", color: "#7048E8", label: "Series A" },
  { name: "$WOOF", tagline: "Decentralized dog walks. On-chain. Trustless.", emoji: "🪙", color: "#F59F00", label: "Series B" },
  { name: "Walkmind", tagline: "AI-powered walk optimization at planetary scale.", emoji: "🧠", color: "#1C7ED6", label: "Series C" },
  { name: "AgentPaw", tagline: "The dogs walk themselves. Agentically.", emoji: "🤖", color: "#BE4BDB", label: "Series D" },
  { name: "K9-X", tagline: "Autonomous canine logistics for the warfighter.", emoji: "🎖️", color: "#5C7C2F", label: "Series E" },
];

// cash injected and new monthly burn when raising INTO era index
const ROUNDS = [
  null,
  { cash: 1_500_000, burn: 350_000, hypeReq: 50 },
  { cash: 5_000_000, burn: 1_200_000, hypeReq: 55 },
  { cash: 12_000_000, burn: 3_500_000, hypeReq: 60 },
  { cash: 30_000_000, burn: 9_000_000, hypeReq: 65 },
  { cash: 75_000_000, burn: 25_000_000, hypeReq: 70 },
  { cash: 200_000_000, burn: 70_000_000, hypeReq: 75 },
];

const PIVOT_FLAVORS = [
  [
    { title: "Uber for Dog Walking", desc: "On-demand walks. Surge pricing when it rains.", type: "safe" },
    { title: "Uber for Everything", desc: "Dogs today, groceries tomorrow, organs eventually.", type: "hype" },
    { title: "Uber for Funerals", desc: "The board had questions. You had answers. Bad ones.", type: "unhinged" },
  ],
  [
    { title: "Two-Sided Marketplace", desc: "Walkers meet dogs. You take 40%.", type: "safe" },
    { title: "Marketplace + Social Network", desc: "Dogs can now follow other dogs.", type: "hype" },
    { title: "Dating App for Dog Owners", desc: "The dogs were never the product. Loneliness was.", type: "unhinged" },
  ],
  [
    { title: "Web3 Loyalty Points", desc: "$WOOF token. It's a security. Don't say that out loud.", type: "safe" },
    { title: "Dog Walks as NFTs", desc: "Own the walk. Forever. On the blockchain.", type: "hype" },
    { title: "DAO-Governed Dog Ownership", desc: "4,000 people co-own one golden retriever named Kevin.", type: "unhinged" },
  ],
  [
    { title: "AI Walk Optimization", desc: "Machine learning picks the route. It's Dijkstra with a pitch deck.", type: "safe" },
    { title: "Foundation Model for Dogs", desc: "DogGPT. It hallucinates squirrels.", type: "hype" },
    { title: "Upload Your Dog to the Cloud", desc: "Legal said no. You heard 'not yet.'", type: "unhinged" },
  ],
  [
    { title: "Agentic Workflows", desc: "AI agents schedule the walks. Sometimes they schedule 40,000.", type: "safe" },
    { title: "Fully Autonomous Dogs", desc: "The dogs walk themselves. You charge a subscription.", type: "hype" },
    { title: "Agents Hiring Agents", desc: "No humans or dogs remain in the loop. Revenue is theoretical.", type: "unhinged" },
  ],
  [
    { title: "Dual-Use Canine Logistics", desc: "Defense contracts. The margins are incredible. The ethics are pending.", type: "safe" },
    { title: "Robot Dog Swarms", desc: "Congress is interested. So is Skynet.", type: "hype" },
    { title: "Orbital Dog Delivery", desc: "Kinetic kibble from low Earth orbit. The general laughed, then didn't.", type: "unhinged" },
  ],
];

const EVENTS = [
  {
    text: "TechCrunch wants a comment on your competitor's fraud indictment.",
    a: { label: "\"We compete on integrity.\"", fx: { hype: 8 }, log: "You went viral for basic decency." },
    b: { label: "No comment", fx: { sanity: 5 }, log: "You stayed quiet. Peaceful." },
  },
  {
    text: "Your CTO wants to rewrite everything in Rust.",
    a: { label: "Approve the rewrite", fx: { traction: -12, sanity: 6 }, log: "Nothing shipped for a while. The code is beautiful." },
    b: { label: "Refuse", fx: { hype: -3, log: 1 }, log: "Your CTO left to start a database company." },
  },
  {
    text: "An a16z partner liked your tweet.",
    a: { label: "Screenshot it immediately", fx: { hype: 12 }, log: "The like has been framed." },
    b: { label: "Play it cool", fx: { sanity: 4 }, log: "You played it cool. Nobody noticed." },
  },
  {
    text: "Your one paying customer churned. They were 80% of revenue.",
    a: { label: "Beg them to stay", fx: { traction: -8, sanity: -8 }, log: "They stayed. For a 90% discount." },
    b: { label: "Announce you're 'refocusing on PLG'", fx: { hype: 7, traction: -15 }, log: "Investors applauded the discipline." },
  },
  {
    text: "A golden retriever used your app during a Fortune 500 earnings call. It's everywhere.",
    a: { label: "Ride the wave", fx: { hype: 15, traction: 8 }, log: "The dog has an agent now." },
    b: { label: "Issue a formal statement", fx: { hype: -5 }, log: "The statement used the word 'synergies.' The moment died." },
  },
  {
    text: "Your head of growth suggests buying a Super Bowl ad.",
    a: { label: "Do it", fx: { hype: 18, cashPct: -0.25, sanity: -6 }, log: "The ad ran. It had a QR code. It rained." },
    b: { label: "Absolutely not", fx: { sanity: 5 }, log: "Fiscal restraint. Weird flex, but okay." },
  },
  {
    text: "Forbes wants you for '30 Under 30.' You are not under 30.",
    a: { label: "Lie", fx: { hype: 10, sanity: -7 }, log: "You are now 29 in three databases." },
    b: { label: "Decline honestly", fx: { sanity: 6 }, log: "Integrity. It won't trend." },
  },
  {
    text: "An engineer discovered the recommendation algorithm has been random for 8 months. Metrics are unchanged.",
    a: { label: "Bury it", fx: { sanity: -10, hype: 3 }, log: "The algorithm remains 'proprietary.'" },
    b: { label: "Blog about it transparently", fx: { hype: 9, traction: -5 }, log: "HN loved it. Your enterprise customers did not." },
  },
  {
    text: "Your competitor just raised a round 4x bigger than yours.",
    a: { label: "Tweet 'we're just getting started 🚀'", fx: { hype: 6, sanity: -5 }, log: "The tweet performed. Your therapist is booked." },
    b: { label: "Call your lead investor, panicking", fx: { hype: -4, sanity: -3 }, log: "They said 'stay the course.' They were on a boat." },
  },
  {
    text: "HR reports the team morale survey came back. It's one word: 'why.'",
    a: { label: "Pizza party", fx: { sanity: -4, traction: -3 }, log: "The pizza was Hawaiian. Morale declined further." },
    b: { label: "Actually listen", fx: { sanity: 8, hype: -2 }, log: "You listened. It was mostly about the pizza." },
  },
];

const HEADLINES = [
  "Rival startup Fetchly raises $400M Series F to 'reimagine sticks'",
  "Opinion: Why every company is secretly a dog company",
  "VC firm launches $2B fund exclusively for pivots",
  "Startup founder sleeps 9 hours, board demands explanation",
  "Study: 94% of 'AI-powered' apps are a spreadsheet and vibes",
  "Exclusive: Kevin the DAO retriever seeks new governance model",
  "Q3 report: burn rates up, revenue 'a construct'",
  "Analyst: 'Acquihire' now officially a love language",
  "Defense department confirms interest in 'anything with a demo'",
  "Founder announces journey has just begun, again, for the sixth time",
];

export const fmtMoney = (n) => {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
  return `${sign}$${Math.round(abs)}`;
};

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// action label tiers by sanity
const ACTION_DEFS = [
  { id: "ship", cd: 4, labels: ["Ship Feature", "Ship something", "ship it i guess"], desc: "+Traction, +Burn" },
  { id: "tweet", cd: 3, labels: ["Post on X", "Post on X again", "scream into the feed"], desc: "+Hype (usually)" },
  { id: "podcast", cd: 7, labels: ["Do a Podcast", "Another podcast", "3-hour podcast, no edits"], desc: "++Hype, -Sanity" },
  { id: "layoffs", cd: 10, labels: ["Layoffs", "More layoffs", "who even works here"], desc: "-Burn, -Traction, +Hype" },
  { id: "founder", cd: 9, labels: ["Founder Mode", "FOUNDER MODE", "F O U N D E R  M O D E"], desc: "+Everything, --Sanity" },
];

const INITIAL = {
  screen: "intro", // intro | play | over
  era: 0,
  cash: 300_000,
  burn: 45_000, // monthly
  traction: 12,
  hype: 20,
  sanity: 100,
  fraud: 0,
  fraudWarned: false,
  seconds: 0,
  profitStreak: 0,
  zombieOffered: false,
  totalRaised: 300_000,
  totalBurned: 0,
  names: ["DogWalkr"],
  log: ["Incorporated in Delaware. It begins."],
  cooldowns: {},
  lastEvent: 0,
  modal: null, // {type: 'pivot'|'event'|'zombie', ...}
  ending: null, // {id, title, blurb, post}
  rebrandFlash: false,
};

export default function StartupPivotSimulator() {
  const [g, setG] = useState(INITIAL);
  const gRef = useRef(g);
  gRef.current = g;

  // ---------- GAME LOOP ----------
  useEffect(() => {
    if (g.screen !== "play") return;
    const iv = setInterval(() => {
      setG((s) => {
        if (s.screen !== "play" || s.ending) return s;
        const dt = 0.25;
        const revenue = (s.traction / 100) * s.burn * 0.7;
        const netMonthly = s.burn - revenue;
        const drain = (netMonthly / 30) * dt; // month = 30 real seconds
        let cash = s.cash - drain;
        let totalBurned = s.totalBurned + Math.max(0, drain);
        let traction = clamp(s.traction - 0.2 * dt, 0, 100);
        let hype = clamp(s.hype - 0.35 * dt, 0, 100);
        let sanity = clamp(s.sanity + 0.3 * dt, 0, 100);
        let seconds = s.seconds + dt;

        // fraud heat
        let fraud = s.fraud;
        if (hype > 70 && traction < 20) fraud += 1.2 * dt;
        else fraud = Math.max(0, fraud - 0.6 * dt);

        // profit streak (zombie path)
        let profitStreak = netMonthly <= 0 ? s.profitStreak + dt : 0;

        let next = { ...s, cash, totalBurned, traction, hype, sanity, seconds, fraud, profitStreak };

        // endings
        if (cash <= 0) return withEnding(next, "broke");
        if (sanity <= 0) return withEnding(next, "burnout");
        if (fraud >= 35) return withEnding(next, "fraud");

        // fraud warning event
        if (fraud >= 20 && !s.fraudWarned && !s.modal) {
          next.fraudWarned = true;
          next.modal = {
            type: "event",
            event: {
              text: "Your CFO quietly asks where the users are. The hype says millions. The database says 214.",
              a: { label: "\"Growth is a mindset.\"", fx: { hype: 5, sanity: -8 }, log: "The CFO updated their LinkedIn." },
              b: { label: "Actually fix the product", fx: { hype: -15, traction: 10 }, log: "You told the truth. Hype took the hit." },
            },
          };
          return next;
        }

        // zombie offer
        if (profitStreak >= 45 && !s.zombieOffered && !s.modal) {
          next.zombieOffered = true;
          next.modal = { type: "zombie" };
          return next;
        }

        // random events
        if (!s.modal && seconds - s.lastEvent > 22 && Math.random() < 0.012) {
          next.lastEvent = seconds;
          next.modal = { type: "event", event: EVENTS[Math.floor(Math.random() * EVENTS.length)] };
        }

        return next;
      });
    }, 250);
    return () => clearInterval(iv);
  }, [g.screen]);

  // ---------- ENDINGS ----------
  function withEnding(s, id) {
    const mins = Math.max(1, Math.round(s.seconds / 60));
    const journey = s.names.join(" → ");
    const E = {
      broke: {
        title: "Out of Money",
        blurb: "The bank account hit zero. Your landlord has questions. Your investors have already moved on to a stealth robotics company.",
        post: `Some personal news.\n\nAfter ${mins} incredible ${mins === 1 ? "minute" : "minutes"}, ${s.names[s.names.length - 1]} is winding down. We raised ${fmtMoney(s.totalRaised)}, burned ${fmtMoney(s.totalBurned)}, and learned so much.\n\nThe journey: ${journey}.\n\nTo our team: you were the real product. To our investors: the wire transfer is not coming back.\n\nWhat's next for me? Rest. Then probably a podcast.\n\n#grateful #journey #buildinpublic`,
      },
      burnout: {
        title: "Founder Burnout",
        blurb: "You left to start a meditation app. It will pivot to AI within the quarter.",
        post: `I'm stepping back.\n\nSomewhere between "${s.names[0]}" and "${s.names[s.names.length - 1]}", I lost the plot. ${fmtMoney(s.totalBurned)} burned. Zero walks personally taken.\n\nI'm founding a mindfulness startup. It's called Stillness. There will be a token.\n\n#wellness #founderjourney`,
      },
      fraud: {
        title: "The SEC Would Like a Word",
        blurb: `Hype: astronomical. Users: 214. The indictment uses the phrase "materially misleading" 40 times. Your Wikipedia page now has a "Controversies" section longer than the article.`,
        post: `On the advice of counsel, I cannot comment on ongoing proceedings.\n\nWhat I CAN say is that ${s.names[s.names.length - 1]} was always about the mission.\n\n(This post was drafted by my attorney. He billed 0.4 hours for it.)\n\n#innovation #allegedly`,
      },
      acquihire: {
        title: "Acquihired 🎉",
        blurb: `Google bought the team. The product shuts down Friday. Common shareholders receive $0.00 and a heartfelt email.`,
        post: `HUGE news: ${s.names[s.names.length - 1]} is joining Google!\n\nOur ${mins}-minute journey (${journey}) taught us that the real exit was the friends we made along the way. Because financially there was no exit.\n\nThe product sunsets Friday. Kevin the retriever has been offered an L4 role.\n\n#acquired #newchapter`,
      },
      acquired: {
        title: "Acquired. Actually Acquired.",
        blurb: `A real company paid real money for real traction. Nobody in your group chat believes you.`,
        post: `Today ${s.names[s.names.length - 1]} was acquired. A real acquisition. With money.\n\nWe raised ${fmtMoney(s.totalRaised)}, pivoted ${s.names.length - 1} times (${journey}), and somehow built something people wanted.\n\nMostly the dogs. People wanted the dogs.\n\n#exit #startups`,
      },
      ipo: {
        title: "IPO 🔔",
        blurb: `You rang the bell. The stock popped 40%, then the lockup expired. But that's a problem for Future You.`,
        post: `Today I rang the opening bell for ${s.names[s.names.length - 1]} ($WALK).\n\nFrom ${s.names[0]} to the NYSE in ${mins} minutes. They said it couldn't be done. They were mostly right, but here we are.\n\nTo everyone who believed: thank you. To everyone who didn't: the ticker is $WALK.\n\n#IPO #bellringing`,
      },
      zombie: {
        title: "A Profitable Business",
        blurb: `You built a company that makes more than it spends. No exit, no headlines, no yacht. Investors describe it as "disappointing." Economists describe it as "a business."`,
        post: `No news to announce.\n\n${s.names[s.names.length - 1]} is profitable. We pay salaries. Customers are happy. Nobody is writing about us.\n\nI've been told this is failure. It feels suspiciously like the point.\n\n#smallbusiness #sorry`,
      },
    }[id];
    return { ...s, screen: "over", ending: { id, ...E }, modal: null };
  }

  // ---------- ACTIONS ----------
  const now = () => Date.now();
  const onCd = (id) => (g.cooldowns[id] || 0) > now();
  const cdLeft = (id) => Math.max(0, Math.ceil(((g.cooldowns[id] || 0) - now()) / 1000));

  function doAction(id) {
    setG((s) => {
      if (s.screen !== "play" || s.modal || (s.cooldowns[id] || 0) > now()) return s;
      const def = ACTION_DEFS.find((a) => a.id === id);
      let n = { ...s, cooldowns: { ...s.cooldowns, [id]: now() + def.cd * 1000 } };
      const push = (msg) => (n.log = [msg, ...n.log].slice(0, 8));
      if (id === "ship") {
        n.traction = clamp(n.traction + 6 + Math.random() * 4, 0, 100);
        n.burn = n.burn * 1.04;
        push("Shipped a feature. Two engineers hired to maintain it.");
      } else if (id === "tweet") {
        if (Math.random() < 0.82) {
          n.hype = clamp(n.hype + 5 + Math.random() * 4, 0, 100);
          push("Your post did numbers. The numbers were mostly bots. Still counts.");
        } else {
          n.hype = clamp(n.hype - 7, 0, 100);
          push("Ratioed by an anonymous account with a Roman statue avatar.");
        }
      } else if (id === "podcast") {
        n.hype = clamp(n.hype + 13, 0, 100);
        n.sanity = clamp(n.sanity - 9, 0, 100);
        push("You did a podcast. You said 'at scale' eleven times.");
      } else if (id === "layoffs") {
        n.burn = n.burn * 0.72;
        n.traction = clamp(n.traction * 0.82, 0, 100);
        n.hype = clamp(n.hype + 4, 0, 100);
        n.sanity = clamp(n.sanity - 12, 0, 100);
        push("Layoffs announced. The stock you don't have would have soared.");
      } else if (id === "founder") {
        n.traction = clamp(n.traction + 12, 0, 100);
        n.hype = clamp(n.hype + 14, 0, 100);
        n.sanity = clamp(n.sanity - 24, 0, 100);
        push("FOUNDER MODE. You personally answered 400 support tickets at 3am.");
      }
      return n;
    });
  }

  function openRaise() {
    setG((s) => {
      const nextEra = s.era + 1;
      if (nextEra >= ERAS.length || s.hype < ROUNDS[nextEra].hypeReq || s.modal) return s;
      return { ...s, modal: { type: "pivot", nextEra } };
    });
  }

  function choosePivot(flavor) {
    setG((s) => {
      const nextEra = s.modal.nextEra;
      const R = ROUNDS[nextEra];
      let cash = s.cash + R.cash;
      let burn = R.burn;
      let traction = s.traction;
      let hype = s.hype;
      let sanity = s.sanity;
      if (flavor.type === "safe") {
        traction = traction * 0.6;
        hype = clamp(hype + 5, 0, 100);
      } else if (flavor.type === "hype") {
        traction = traction * 0.35;
        hype = clamp(hype + 15, 0, 100);
      } else {
        cash = s.cash + R.cash * 0.8;
        burn = R.burn * 1.3;
        traction = traction * 0.1;
        hype = clamp(hype + 28, 0, 100);
        sanity = clamp(sanity - 15, 0, 100);
      }
      return {
        ...s,
        era: nextEra,
        cash,
        burn,
        traction,
        hype,
        sanity,
        totalRaised: s.totalRaised + (flavor.type === "unhinged" ? R.cash * 0.8 : R.cash),
        names: [...s.names, ERAS[nextEra].name],
        log: [`${ERAS[nextEra].label} closed. You are now ${ERAS[nextEra].name}: "${flavor.title}."`, ...s.log].slice(0, 8),
        modal: null,
        rebrandFlash: true,
      };
    });
    setTimeout(() => setG((s) => ({ ...s, rebrandFlash: false })), 1400);
  }

  function resolveEvent(choice) {
    setG((s) => {
      const fx = choice.fx || {};
      let n = { ...s, modal: null };
      if (fx.hype) n.hype = clamp(n.hype + fx.hype, 0, 100);
      if (fx.traction) n.traction = clamp(n.traction + fx.traction, 0, 100);
      if (fx.sanity) n.sanity = clamp(n.sanity + fx.sanity, 0, 100);
      if (fx.cashPct) n.cash = n.cash * (1 + fx.cashPct);
      n.log = [choice.log, ...n.log].slice(0, 8);
      return n;
    });
  }

  function takeExit(id) {
    setG((s) => withEnding(s, id));
  }

  function resolveZombie(takeIt) {
    setG((s) => {
      if (takeIt) return withEnding(s, "zombie");
      return {
        ...s,
        modal: null,
        burn: s.burn * 1.5,
        log: ["Your investors demand growth. Burn increased 50%. Profit was a phase, apparently.", ...s.log].slice(0, 8),
      };
    });
  }

  // ---------- DERIVED ----------
  const era = ERAS[g.era];
  const revenue = (g.traction / 100) * g.burn * 0.7;
  const netBurn = g.burn - revenue;
  const runwaySec = netBurn > 0 ? (g.cash / (netBurn / 30)) : Infinity;
  const months = Math.floor(g.seconds / 30);
  const sanityTier = g.sanity > 60 ? 0 : g.sanity > 30 ? 1 : 2;
  const nextRound = g.era + 1 < ERAS.length ? ROUNDS[g.era + 1] : null;
  const canRaise = nextRound && g.hype >= nextRound.hypeReq;

  const exits = [
    { id: "acquihire", label: "Acquihire", req: "Series B+ · Hype 40+", ok: g.era >= 3 && g.hype >= 40, note: "$0 to shareholders" },
    { id: "acquired", label: "Acquisition", req: "Series C+ · Traction 60+", ok: g.era >= 4 && g.traction >= 60, note: "real money" },
    { id: "ipo", label: "IPO", req: "Series D+ · Hype 85+ · Traction 45+", ok: g.era >= 5 && g.hype >= 85 && g.traction >= 45, note: "ring the bell" },
  ];

  const Bar = ({ value, color, danger }) => (
    <div className="h-3.5 w-full rounded-full bg-gray-200 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${clamp(value, 0, 100)}%`, background: danger && value < 25 ? "#E03131" : color }}
      />
    </div>
  );

  // ---------- SCREENS ----------
  if (g.screen === "intro") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans text-gray-900">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <div className="text-5xl mb-4">🐕</div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Startup Pivot Simulator</h1>
          <p className="text-gray-600 mb-6">
            You have <span className="font-mono font-semibold">$300K</span> and a dream. The dream is dog walking. For now.
          </p>
          <ul className="text-sm text-gray-600 space-y-2 mb-8">
            <li>💸 Your bank account drains in real time. This is called "runway." It is called that because it ends.</li>
            <li>📈 <b>Traction</b> makes revenue. <b>Hype</b> raises money. These are unrelated.</li>
            <li>🔁 Every funding round forces a pivot. You will not recognize your company by Series C.</li>
            <li>🧠 Sanity only matters when it's gone.</li>
          </ul>
          <button
            onClick={() => setG({ ...INITIAL, screen: "play" })}
            className="w-full py-3 rounded-xl text-white font-semibold text-lg transition-transform active:scale-95"
            style={{ background: "#E8590C" }}
          >
            Incorporate in Delaware
          </button>
          <p className="text-xs text-gray-400 mt-4 text-center">Goal: exit before the money hits zero. Any exit. Please.</p>
        </div>
      </div>
    );
  }

  if (g.screen === "over" && g.ending) {
    const E = g.ending;
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 font-sans text-gray-900">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Final outcome</div>
          <h1 className="text-3xl font-bold tracking-tight mb-3">{E.title}</h1>
          <p className="text-gray-600 mb-6">{E.blurb}</p>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center text-lg">🧑‍💼</div>
              <div>
                <div className="text-sm font-semibold">You · Founder (Fmr.)</div>
                <div className="text-xs text-gray-500">Just now · 🌐</div>
              </div>
            </div>
            <p className="text-sm whitespace-pre-wrap text-gray-800">{E.post}</p>
            <div className="flex gap-4 text-xs text-gray-400 mt-3 pt-3 border-t border-gray-200">
              <span>👍 4,127</span><span>💬 892 comments</span><span>♻️ 340 reposts</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center mb-6">
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
              <div className="text-xs text-gray-500">Raised</div>
              <div className="font-mono font-semibold">{fmtMoney(g.totalRaised)}</div>
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
              <div className="text-xs text-gray-500">Burned</div>
              <div className="font-mono font-semibold">{fmtMoney(g.totalBurned)}</div>
            </div>
            <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
              <div className="text-xs text-gray-500">Pivots</div>
              <div className="font-mono font-semibold">{g.names.length - 1}</div>
            </div>
          </div>
          <button
            onClick={() => setG(INITIAL)}
            className="w-full py-3 rounded-xl bg-gray-900 text-white font-semibold text-lg transition-transform active:scale-95"
          >
            Back to the Drawing Board
          </button>
        </div>
      </div>
    );
  }

  // ---------- PLAY ----------
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-8">
      <style>{`
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .marquee { animation: marquee 45s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .marquee { animation: none; } }
        @keyframes rebrand { 0% { opacity: 0; transform: scale(0.9);} 15% { opacity: 1; transform: scale(1);} 85% { opacity: 1;} 100% { opacity: 0;} }
        .rebrand { animation: rebrand 1.4s ease forwards; }
      `}</style>

      {/* Rebrand flash */}
      {g.rebrandFlash && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="rebrand px-8 py-5 rounded-2xl text-white text-2xl font-bold shadow-2xl" style={{ background: era.color }}>
            {era.emoji} REBRAND: {era.name}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl text-white shrink-0" style={{ background: era.color }}>
              {era.emoji}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-lg leading-tight">{era.name}</div>
              <div className="text-xs text-gray-500 truncate">{era.tagline}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="px-2.5 py-1 rounded-full text-white text-xs font-semibold" style={{ background: era.color }}>{era.label}</span>
            <span className="font-mono text-gray-500 text-xs">Month {months}</span>
          </div>
        </div>
      </div>

      {/* Ticker */}
      <div className="bg-gray-900 text-gray-100 text-xs overflow-hidden whitespace-nowrap py-1.5">
        <div className="marquee inline-block">
          {[...HEADLINES, ...HEADLINES].map((h, i) => (
            <span key={i} className="mx-6">📰 {h}</span>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-4">
        {/* Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 col-span-2 md:col-span-1">
            <div className="text-sm font-medium text-gray-500 flex justify-between items-baseline mb-1">
              <span>Cash</span>
              <span className={`text-xs ${runwaySec < 30 ? "text-red-600 font-semibold" : ""}`}>
                {netBurn > 0 ? `${Math.max(0, Math.floor(runwaySec / 30))} mo runway` : "profitable ?!"}
              </span>
            </div>
            <div className={`font-mono font-bold text-3xl ${g.cash < g.burn ? "text-red-600" : ""}`}>{fmtMoney(g.cash)}</div>
            <div className="text-xs text-gray-400 font-mono mt-1">net {fmtMoney(netBurn)}/mo</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-medium text-gray-500">Traction</span>
              <span className="font-mono font-bold text-3xl">{Math.round(g.traction)}</span>
            </div>
            <Bar value={g.traction} color="#12B886" />
            <div className="text-xs text-gray-400 mt-1.5 font-mono">rev {fmtMoney(revenue)}/mo</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-medium text-gray-500">Hype</span>
              <span className="font-mono font-bold text-3xl">{Math.round(g.hype)}</span>
            </div>
            <Bar value={g.hype} color={era.color} />
            <div className="text-xs text-gray-400 mt-1.5">decays constantly</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-medium text-gray-500">Sanity</span>
              <span className="font-mono font-bold text-3xl">{Math.round(g.sanity)}</span>
            </div>
            <Bar value={g.sanity} color="#7048E8" danger />
            <div className="text-xs text-gray-400 mt-1.5">{sanityTier === 0 ? "hanging in there" : sanityTier === 1 ? "tired" : "concerning"}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-sm font-medium text-gray-500 mb-1">Burn</div>
            <div className="font-mono font-bold text-3xl">{fmtMoney(g.burn)}<span className="text-sm text-gray-400 font-normal">/mo</span></div>
            {g.fraud > 12 && <div className="text-xs text-red-500 mt-1">👀 someone's counting users</div>}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          {/* Left: actions */}
          <div className="flex-1">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-sm font-semibold mb-3">Founder actions</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ACTION_DEFS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => doAction(a.id)}
                    disabled={onCd(a.id) || !!g.modal}
                    className="text-left rounded-lg border border-gray-200 p-3 transition-all hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
                  >
                    <div className="font-semibold text-sm">
                      {a.labels[sanityTier]}
                      {onCd(a.id) && <span className="font-mono text-xs text-gray-400 ml-2">{cdLeft(a.id)}s</span>}
                    </div>
                    <div className="text-xs text-gray-500">{a.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Log */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
              <div className="text-sm font-semibold mb-2">Recent activity</div>
              <div className="space-y-1.5">
                {g.log.map((l, i) => (
                  <div key={i} className={`text-xs ${i === 0 ? "text-gray-800" : "text-gray-400"}`}>• {l}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: raise + exits */}
          <div className="w-full md:w-72 space-y-4">
            <div className="bg-white rounded-xl border-2 p-4" style={{ borderColor: canRaise ? era.color : "#E5E7EB" }}>
              <div className="text-sm font-semibold mb-1">
                {nextRound ? `Raise ${ERAS[g.era + 1].label}` : "No more rounds"}
              </div>
              {nextRound ? (
                <>
                  <div className="text-xs text-gray-500 mb-2">
                    {fmtMoney(nextRound.cash)} on the table · needs Hype {nextRound.hypeReq}
                  </div>
                  <Bar value={(g.hype / nextRound.hypeReq) * 100} color={era.color} />
                  <button
                    onClick={openRaise}
                    disabled={!canRaise || !!g.modal}
                    className="mt-3 w-full py-2.5 rounded-lg text-white font-semibold text-sm disabled:opacity-40 transition-transform active:scale-95"
                    style={{ background: era.color }}
                  >
                    {canRaise ? "Take the meeting" : `Hype ${Math.round(g.hype)}/${nextRound.hypeReq}`}
                  </button>
                  <div className="text-xs text-gray-400 mt-2">Warning: your lead investor has thoughts. A pivot will be required.</div>
                </>
              ) : (
                <div className="text-xs text-gray-500">You've raised everything there is to raise. Exit or die.</div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-sm font-semibold mb-2">Exit opportunities</div>
              <div className="space-y-2">
                {exits.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => takeExit(e.id)}
                    disabled={!e.ok || !!g.modal}
                    className="w-full text-left rounded-lg border border-gray-200 p-2.5 transition-all hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">{e.label}</span>
                      <span className="text-xs text-gray-400">{e.note}</span>
                    </div>
                    <div className="text-xs text-gray-500">{e.req}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pivot modal */}
      {g.modal?.type === "pivot" && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">Term sheet signed</div>
            <h2 className="text-xl font-bold mb-1">{ERAS[g.modal.nextEra].label} is closing: {fmtMoney(ROUNDS[g.modal.nextEra].cash)}</h2>
            <p className="text-sm text-gray-500 mb-4">Your lead investor has thoughts. Choose your pivot. "No pivot" is not one of the options.</p>
            <div className="space-y-2.5">
              {PIVOT_FLAVORS[g.modal.nextEra - 1].map((f, i) => (
                <button
                  key={i}
                  onClick={() => choosePivot(f)}
                  className="w-full text-left rounded-xl border-2 border-gray-200 p-3.5 hover:border-gray-500 transition-all active:scale-[0.98]"
                >
                  <div className="flex justify-between items-center mb-0.5">
                    <span className="font-semibold text-sm">{f.title}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                      {f.type === "safe" ? "keeps some users" : f.type === "hype" ? "investors love it" : "why would you"}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">{f.desc}</div>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Note: the money drains while you decide. Take your time.</p>
          </div>
        </div>
      )}

      {/* Event modal */}
      {g.modal?.type === "event" && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">🚨 Developing situation</div>
            <p className="font-semibold mb-4">{g.modal.event.text}</p>
            <div className="space-y-2">
              <button onClick={() => resolveEvent(g.modal.event.a)} className="w-full py-2.5 rounded-lg bg-gray-900 text-white text-sm font-semibold active:scale-[0.98] transition-transform">
                {g.modal.event.a.label}
              </button>
              <button onClick={() => resolveEvent(g.modal.event.b)} className="w-full py-2.5 rounded-lg border border-gray-300 text-sm font-semibold active:scale-[0.98] transition-transform">
                {g.modal.event.b.label}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-3">The burn continues while you deliberate. Obviously.</p>
          </div>
        </div>
      )}

      {/* Zombie modal */}
      {g.modal?.type === "zombie" && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Unusual situation</div>
            <h2 className="text-lg font-bold mb-2">You appear to be... profitable?</h2>
            <p className="text-sm text-gray-500 mb-4">
              Revenue exceeds burn. Your accountant is confused. Your investors are furious. You could just... run a business. Forever. Quietly.
            </p>
            <div className="space-y-2">
              <button onClick={() => resolveZombie(true)} className="w-full py-2.5 rounded-lg bg-gray-900 text-white text-sm font-semibold active:scale-[0.98] transition-transform">
                Accept a calm, profitable life
              </button>
              <button onClick={() => resolveZombie(false)} className="w-full py-2.5 rounded-lg border border-gray-300 text-sm font-semibold active:scale-[0.98] transition-transform">
                No. GROWTH. (+50% burn)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
