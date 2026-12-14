// The estuary's fish, spots, baits and market orders. Every species
// bites at a depth, in named spots, at named hours, so where and when
// you cast is a decision, not a dice roll with scenery.

export const DEPTHS = ["surface", "midwater", "deep"];
export const PHASES = ["dawn", "morning", "noon", "dusk", "night"];

export const SPOTS = [
  { id: "jetty", name: "Jetty", unlock: 0, blurb: "Home planks. Honest fish, all day." },
  { id: "marsh", name: "Reed Marsh", unlock: 180, blurb: "Still water, shy fish." },
  { id: "channel", name: "Deep Channel", unlock: 450, blurb: "Cold current, heavy fish." },
  { id: "wreck", name: "Sunken Wreck", unlock: 650, blurb: "Rust ribs, bold fish." },
  { id: "festival", name: "Festival Pier", unlock: 850, blurb: "Bunting, lanterns, hungry fish." },
];

// shape: body length factor, pattern drawn by water.js, colour pair.
export const SPECIES = [
  { id: "sprat", name: "Silver Sprat", spots: ["jetty"], depth: 0, phases: [0, 1, 2, 3], rarity: 30, kg: [0.1, 0.4], price: 22, fight: 0.4, len: 0.55, body: "#c8d6d2", belly: "#eef4ef", pattern: "plain" },
  { id: "mullet", name: "Grey Mullet", spots: ["jetty", "marsh"], depth: 0, phases: [1, 2, 3], rarity: 22, kg: [0.4, 1.6], price: 18, fight: 0.7, len: 0.8, body: "#7d8f8a", belly: "#d8e2da", pattern: "stripes" },
  { id: "perch", name: "Jetty Perch", spots: ["jetty"], depth: 1, phases: [0, 1, 2, 3, 4], rarity: 24, kg: [0.3, 1.2], price: 26, fight: 0.8, len: 0.7, body: "#c96f2e", belly: "#f2d8a8", pattern: "bands" },
  { id: "bream", name: "Amber Bream", spots: ["jetty", "marsh"], depth: 1, phases: [0, 3], rarity: 14, kg: [0.6, 2.4], price: 34, fight: 1.0, len: 0.85, body: "#d99a35", belly: "#f7e3b0", pattern: "plain" },
  { id: "sole", name: "Mud Sole", spots: ["jetty", "channel"], depth: 2, phases: [1, 2, 4], rarity: 16, kg: [0.5, 2.0], price: 30, fight: 0.6, len: 0.75, body: "#8a6b4a", belly: "#e6d7bd", pattern: "spots" },
  { id: "eel", name: "Lantern Eel", spots: ["jetty", "marsh"], depth: 2, phases: [3, 4], rarity: 9, kg: [0.8, 3.2], price: 44, fight: 1.3, len: 1.25, body: "#3d5a4c", belly: "#b7c98a", pattern: "glow" },
  { id: "garfish", name: "Needle Gar", spots: ["jetty", "channel"], depth: 0, phases: [0, 1], rarity: 10, kg: [0.4, 1.4], price: 48, fight: 1.2, len: 1.15, body: "#4e8f7b", belly: "#e9f2d8", pattern: "stripes" },
  { id: "seatrout", name: "Sea Trout", spots: ["jetty", "channel"], depth: 1, phases: [0, 3, 4], rarity: 8, kg: [1.0, 4.5], price: 52, fight: 1.6, len: 1.0, body: "#9db3a8", belly: "#f4ead2", pattern: "spots" },
  { id: "rudd", name: "Golden Rudd", spots: ["marsh", "festival"], depth: 0, phases: [0, 1, 3], rarity: 18, kg: [0.2, 0.9], price: 38, fight: 0.6, len: 0.6, body: "#e0aa2e", belly: "#fbeec0", pattern: "plain" },
  { id: "tench", name: "Velvet Tench", spots: ["marsh"], depth: 2, phases: [0, 3, 4], rarity: 12, kg: [0.8, 3.0], price: 42, fight: 1.1, len: 0.9, body: "#5c7040", belly: "#d9dcae", pattern: "plain" },
  { id: "pikelet", name: "Reed Pike", spots: ["marsh"], depth: 1, phases: [0, 1, 3], rarity: 7, kg: [1.2, 5.5], price: 58, fight: 1.9, len: 1.2, body: "#6d7f3a", belly: "#e8e4bc", pattern: "spots" },
  { id: "koi", name: "Paper Koi", spots: ["marsh"], depth: 1, phases: [1, 2], rarity: 3, kg: [1.5, 4.0], price: 120, fight: 1.0, len: 0.95, body: "#f3ead8", belly: "#ffffff", pattern: "patches" },
  { id: "catfish", name: "Mud Catfish", spots: ["marsh", "channel", "wreck"], depth: 2, phases: [3, 4], rarity: 8, kg: [2.0, 8.0], price: 40, fight: 2.0, len: 1.15, body: "#4c4a55", belly: "#c9c2b4", pattern: "whiskers" },
  { id: "mackerel", name: "Channel Mackerel", spots: ["channel", "wreck"], depth: 0, phases: [0, 1, 2], rarity: 20, kg: [0.4, 1.8], price: 36, fight: 1.1, len: 0.85, body: "#2e6f7e", belly: "#e6f0e8", pattern: "bands" },
  { id: "bass", name: "Harbour Bass", spots: ["channel", "jetty", "festival"], depth: 1, phases: [0, 3, 4], rarity: 10, kg: [1.5, 6.0], price: 62, fight: 2.1, len: 1.05, body: "#5d7d84", belly: "#eef0dc", pattern: "stripes" },
  { id: "codling", name: "Cold Codling", spots: ["channel"], depth: 2, phases: [1, 2, 3, 4], rarity: 14, kg: [1.0, 5.0], price: 46, fight: 1.4, len: 1.0, body: "#7a7a52", belly: "#ece5c8", pattern: "spots" },
  { id: "halibut", name: "Slate Halibut", spots: ["channel"], depth: 2, phases: [2, 3], rarity: 5, kg: [4.0, 14.0], price: 55, fight: 2.4, len: 1.2, body: "#5a635f", belly: "#e8e6d8", pattern: "plain" },
  { id: "sturgeon", name: "Old Sturgeon", spots: ["channel"], depth: 2, phases: [4, 0], rarity: 3, kg: [6.0, 18.0], price: 78, fight: 2.8, len: 1.35, body: "#6b6f6a", belly: "#dcd8c4", pattern: "plates" },
  { id: "kingfisher", name: "Kingfisher Fish", spots: ["marsh", "jetty"], depth: 0, phases: [0], rarity: 2.5, kg: [0.3, 0.8], price: 160, fight: 0.9, len: 0.6, body: "#1f8a9c", belly: "#f08a3c", pattern: "plain" },
  { id: "moonfish", name: "Moonfish", spots: ["channel", "jetty"], depth: 1, phases: [4], rarity: 2.5, kg: [1.0, 3.5], price: 150, fight: 1.5, len: 0.9, body: "#b9c4c9", belly: "#ffffff", pattern: "glow" },
  { id: "dace", name: "Copper Dace", spots: ["jetty", "marsh"], depth: 0, phases: [0, 1, 3], rarity: 16, kg: [0.2, 0.8], price: 32, fight: 0.6, len: 0.62, body: "#b56a32", belly: "#f6dcb0", pattern: "stripes" },
  { id: "anchovy", name: "Brine Anchovy", spots: ["jetty", "channel"], depth: 0, phases: [1, 2], rarity: 18, kg: [0.2, 0.7], price: 34, fight: 0.8, len: 0.7, body: "#3f7d8c", belly: "#eef4e2", pattern: "bands" },
  { id: "loach", name: "Stone Loach", spots: ["marsh", "jetty"], depth: 2, phases: [1, 3, 4], rarity: 11, kg: [0.3, 1.1], price: 40, fight: 0.7, len: 0.85, body: "#77684a", belly: "#e8dcbc", pattern: "spots" },
  { id: "goby", name: "Glass Goby", spots: ["marsh"], depth: 1, phases: [2, 3], rarity: 4.5, kg: [0.2, 0.6], price: 95, fight: 0.5, len: 0.5, body: "#9fc6bd", belly: "#ffffff", pattern: "glow" },
  { id: "saury", name: "Silver Saury", spots: ["channel"], depth: 0, phases: [0, 1, 2], rarity: 9, kg: [0.5, 1.6], price: 56, fight: 1.4, len: 1.2, body: "#6f9aa8", belly: "#f2f4e4", pattern: "stripes" },
  { id: "monk", name: "Mud Monk", spots: ["channel"], depth: 2, phases: [3, 4], rarity: 4, kg: [3.0, 10.0], price: 68, fight: 2.2, len: 1.1, body: "#5b4a3f", belly: "#d8c8ae", pattern: "patches" },
  { id: "amberjack", name: "Tide Amberjack", spots: ["channel", "jetty"], depth: 1, phases: [0, 1, 3], rarity: 5, kg: [2.0, 7.0], price: 74, fight: 2.3, len: 1.15, body: "#2f6d5e", belly: "#f4e6ba", pattern: "bands" },
  // The wreck: fish that live in the ribs of a ship the harbour
  // stopped naming, bold because nothing down there is shy.
  { id: "rustgrouper", name: "Rust Grouper", spots: ["wreck"], depth: 2, phases: [1, 2, 3], rarity: 9, kg: [1.0, 5.0], price: 58, fight: 1.8, len: 1.0, body: "#9c4a2d", belly: "#e8c9a0", pattern: "patches" },
  { id: "wreckwrasse", name: "Wreck Wrasse", spots: ["wreck", "channel"], depth: 1, phases: [0, 1, 3], rarity: 12, kg: [0.4, 1.8], price: 44, fight: 1.1, len: 0.85, body: "#2e7d6b", belly: "#f2d492", pattern: "bands" },
  { id: "porthole", name: "Porthole Perch", spots: ["wreck", "jetty"], depth: 1, phases: [1, 2, 3, 4], rarity: 11, kg: [0.5, 2.2], price: 47, fight: 1.2, len: 0.8, body: "#c9542e", belly: "#ffe0ae", pattern: "spots" },
  { id: "boilereel", name: "Boiler Eel", spots: ["wreck"], depth: 2, phases: [3, 4], rarity: 5, kg: [1.5, 6.0], price: 72, fight: 2.0, len: 1.3, body: "#3a3f4a", belly: "#c8b490", pattern: "stripes" },
  { id: "anchorray", name: "Anchor Ray", spots: ["wreck", "channel"], depth: 2, phases: [2, 3], rarity: 4, kg: [3.0, 11.0], price: 66, fight: 2.2, len: 1.25, body: "#5d6d7a", belly: "#e6e2d0", pattern: "spots" },
  { id: "rivet", name: "Rivet Sardine", spots: ["wreck", "jetty"], depth: 0, phases: [0, 1, 2], rarity: 17, kg: [0.2, 0.8], price: 36, fight: 0.7, len: 0.65, body: "#8fa8a0", belly: "#fff2d8", pattern: "bands" },
  { id: "gullshadow", name: "Gullshadow Mackerel", spots: ["wreck", "channel"], depth: 0, phases: [0, 3], rarity: 7, kg: [0.8, 3.0], price: 60, fight: 1.7, len: 1.05, body: "#33586b", belly: "#f4e8c8", pattern: "stripes" },
  // The festival pier: stall scraps, lantern light, and fish that
  // have learned exactly when the crowds throw food.
  { id: "buntingbass", name: "Bunting Bass", spots: ["festival", "jetty"], depth: 1, phases: [1, 2, 3], rarity: 10, kg: [1.0, 4.5], price: 58, fight: 1.8, len: 1.0, body: "#b03a3a", belly: "#ffe3b0", pattern: "bands" },
  { id: "confetti", name: "Confetti Dace", spots: ["festival", "marsh"], depth: 0, phases: [1, 2, 3], rarity: 15, kg: [0.2, 0.9], price: 40, fight: 0.7, len: 0.62, body: "#e07a3f", belly: "#fff0c0", pattern: "patches" },
  { id: "carousel", name: "Carousel Eel", spots: ["festival"], depth: 1, phases: [2, 3, 4], rarity: 6, kg: [0.8, 3.4], price: 64, fight: 1.4, len: 1.25, body: "#6e4a6b", belly: "#f0d8c8", pattern: "stripes" },
  { id: "popcorn", name: "Popcorn Puffer", spots: ["festival", "jetty"], depth: 0, phases: [2, 3], rarity: 5, kg: [0.4, 1.4], price: 78, fight: 0.9, len: 0.7, body: "#e8c84a", belly: "#fff6d8", pattern: "spots" },
  { id: "stalltrout", name: "Stallholder Trout", spots: ["festival", "marsh"], depth: 1, phases: [0, 1, 3], rarity: 8, kg: [0.9, 4.0], price: 62, fight: 1.6, len: 1.0, body: "#4a7d5a", belly: "#f6e0b0", pattern: "spots" },
  { id: "ticketfish", name: "Golden Ticket Fish", spots: ["festival"], depth: 0, phases: [3], rarity: 2.2, kg: [0.3, 0.9], price: 170, fight: 1.0, len: 0.65, body: "#d9a51f", belly: "#fff3b0", pattern: "plain" },
  { id: "pierpike", name: "Pier Pike", spots: ["festival", "channel"], depth: 1, phases: [0, 3, 4], rarity: 6, kg: [1.5, 6.5], price: 70, fight: 2.2, len: 1.25, body: "#54683a", belly: "#ece0b8", pattern: "bands" },
  { id: "tidepool", name: "Tidepool Blenny", spots: ["jetty", "marsh", "festival"], depth: 0, phases: [1, 2], rarity: 13, kg: [0.2, 0.7], price: 38, fight: 0.6, len: 0.58, body: "#3f8a7a", belly: "#ffe8b8", pattern: "spots" },
  { id: "siltbarbel", name: "Silt Barbel", spots: ["marsh", "channel", "wreck"], depth: 2, phases: [3, 4, 0], rarity: 7, kg: [1.0, 4.5], price: 54, fight: 1.5, len: 1.05, body: "#7d6a4a", belly: "#e8dcc0", pattern: "whiskers" },
  // One legend per spot. Rare, heavy, and worth telling the harbour about.
  { id: "ledgercarp", name: "The Ledger Carp", spots: ["jetty"], depth: 1, phases: [0, 3], rarity: 0.7, kg: [7.0, 12.0], price: 90, fight: 2.6, len: 1.3, body: "#b8862e", belly: "#f7df9e", pattern: "plates", legend: true },
  { id: "reedmother", name: "Reedmother", spots: ["marsh"], depth: 2, phases: [0, 4], rarity: 0.7, kg: [8.0, 15.0], price: 95, fight: 2.9, len: 1.4, body: "#476b52", belly: "#e3e8b8", pattern: "patches", legend: true },
  { id: "tidebull", name: "The Tide Bull", spots: ["channel"], depth: 2, phases: [3, 4, 0], rarity: 0.6, kg: [12.0, 24.0], price: 110, fight: 3.4, len: 1.5, body: "#37474f", belly: "#cfd8d2", pattern: "bands", legend: true },
  { id: "wreckwidow", name: "The Wreck Widow", spots: ["wreck"], depth: 2, phases: [4, 0], rarity: 0.6, kg: [9.0, 19.0], price: 105, fight: 3.1, len: 1.45, body: "#2f3a44", belly: "#d8c8a8", pattern: "patches", legend: true },
  { id: "festivalqueen", name: "The Festival Queen", spots: ["festival"], depth: 1, phases: [3, 4], rarity: 0.6, kg: [6.0, 13.0], price: 115, fight: 2.7, len: 1.35, body: "#b03a4a", belly: "#ffe0b0", pattern: "plates", legend: true },
];

export const JUNK = [
  { id: "boot", name: "One Good Boot", price: 2, note: "The other boot owes you money." },
  { id: "kettle", name: "Harbour Kettle", price: 6, note: "Still warm, somehow." },
  { id: "tin", name: "Coin Tin", price: 35, note: "Somebody's rainy day, found." },
  { id: "ring", name: "Brass Ring", price: 60, note: "Engraved: E. + the tide." },
  { id: "bottle", name: "Sealed Bottle", price: 12, note: "The note inside is a shopping list." },
];

export const BAITS = [
  { id: "worm", name: "Worm", cost: 1, pull: 1.0, blurb: "Everything eats worm." },
  { id: "shrimp", name: "Shrimp", cost: 4, pull: 1.5, blurb: "Bites half again faster." },
  { id: "spoon", name: "Copper Spoon", cost: 9, pull: 1.2, rare: 2.2, blurb: "Rare fish notice it." },
  { id: "glowgrub", name: "Glow Grub", cost: 7, pull: 1.1, night: 2.4, blurb: "Night fish follow it." },
  { id: "crab", name: "Crab Chunk", cost: 6, pull: 1.3, deep: 2.0, blurb: "Deep and wreck fish commit." },
  { id: "festfly", name: "Festival Fly", cost: 8, pull: 1.25, dusk: 2.2, blurb: "Dusk fish rise for it." },
];

export const GEAR = [
  { id: "rod1", kind: "rod", name: "Willow Rod", cost: 0, power: 1.0, blurb: "Bends in the right places." },
  { id: "rod2", kind: "rod", name: "Ash Rod", cost: 220, power: 1.45, blurb: "Longer casts, faster reel." },
  { id: "rod3", kind: "rod", name: "Harbourmaster Rod", cost: 650, power: 2.0, blurb: "Landed the Tide Bull. Once." },
  { id: "line1", kind: "line", name: "Twine Line", cost: 0, strength: 1.0, blurb: "Snaps if you bully it." },
  { id: "line2", kind: "line", name: "Braided Line", cost: 160, strength: 1.6, blurb: "Forgives a hard reel." },
  { id: "line3", kind: "line", name: "Wire Leader", cost: 480, strength: 2.4, blurb: "For fish with opinions." },
  { id: "lantern", kind: "tool", name: "Jetty Lantern", cost: 140, blurb: "Night bites twice as fast." },
  { id: "basket", kind: "tool", name: "Big Basket", cost: 120, blurb: "Combo bonus pays double." },
  { id: "gloves", kind: "tool", name: "Canvas Gloves", cost: 90, blurb: "Tension builds slower." },
  { id: "thermos", kind: "tool", name: "Harbour Thermos", cost: 75, blurb: "Dawn/dusk bites faster." },
  { id: "scales", kind: "tool", name: "Brass Scales", cost: 110, blurb: "Combo pays half again." },
  { id: "reel", kind: "tool", name: "Brass Reel", cost: 180, blurb: "Reel a quarter faster." },
  { id: "waders", kind: "tool", name: "Oilskin Waders", cost: 130, blurb: "Shorter casts still reach heavy fish." },
  { id: "ruledledger", kind: "tool", name: "Ruled Ledger", cost: 160, blurb: "Order bonuses pay a quarter more." },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Weighted pick for the water you are actually fishing. Depth match is
// worth most, then spot and hour; tide and bait bend the odds.
export function pickCatch(rng, ctx) {
  const pool = [];
  for (const s of SPECIES) {
    if (!s.spots.includes(ctx.spot)) continue;
    let w = s.rarity;
    w *= s.depth === ctx.depth ? 6 : Math.abs(s.depth - ctx.depth) === 1 ? 0.7 : 0.12;
    w *= s.phases.includes(ctx.phase) ? 2.4 : 0.25;
    if (ctx.tideIn && s.depth === 2) w *= 1.5;
    if (!ctx.tideIn && s.depth === 0) w *= 1.4;
    if (ctx.bait.rare && s.rarity < 6) w *= ctx.bait.rare;
    if (ctx.bait.night && ctx.phase === 4) w *= ctx.bait.night;
    if (ctx.bait.deep && s.depth === 2) w *= ctx.bait.deep;
    if (ctx.bait.dusk && ctx.phase === 3) w *= ctx.bait.dusk;
    if (ctx.castFar && s.kg[1] > 4) w *= 1.6;
    pool.push([s, w]);
  }
  if (rng() < 0.07) return { junk: JUNK[Math.floor(rng() * JUNK.length)] };
  let total = 0;
  for (const [, w] of pool) total += w;
  let roll = rng() * total;
  for (const [s, w] of pool) {
    roll -= w;
    if (roll <= 0) return { species: s };
  }
  return { species: pool[0][0] };
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish are modest, a few are stories
  return Math.round((species.kg[0] + t * (species.kg[1] - species.kg[0])) * 10) / 10;
}

export function makeOrders(rng, day) {
  const wanted = SPECIES.filter((s) => !s.legend && s.rarity >= 5);
  const orders = [];
  const used = new Set();
  while (orders.length < 3) {
    const s = wanted[Math.floor(rng() * wanted.length)];
    if (used.has(s.id)) continue;
    used.add(s.id);
    const count = 2 + Math.floor(rng() * 3);
    orders.push({
      species: s.id, name: s.name, count, got: 0,
      bonus: Math.round(count * s.price * 0.9) + day * 5, done: false,
    });
  }
  return orders;
}
