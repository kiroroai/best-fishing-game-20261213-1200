// One run: seven days to earn back the jetty loan. This module owns
// the clock, the tide, the money, the shop and the logbook. The fight
// itself lives in fight.js, the drawing in water.js and view.js.

import { BAITS, GEAR, SPOTS, makeOrders, speciesById } from "./fish.js";
import { sfx } from "./audio.js";

export const LOAN = 2400;
export const LAST_DAY = 7;
export const DAY_START = 5 * 60;   // 05:00, first light
export const DAY_END = 22 * 60 + 30;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    mode: "title",        // title | play | shop | log | summary | over
    day: 1, clock: DAY_START,
    coins: 40, earned: 0, dayEarned: 0, dayCaught: 0, totalCaught: 0,
    spot: "jetty", unlocked: { jetty: true },
    rod: "rod1", line: "line1", tools: {},
    bait: "worm", baitStock: { worm: 24, shrimp: 0, spoon: 0, glowgrub: 0, crab: 0, festfly: 0 },
    depth: 1, combo: 0, bestCombo: 0,
    ledger: [],           // today's rows, newest last
    log: {},              // species id -> {count, best}
    orders: makeOrders(rng, 1),
    cast: null,           // fight.js owns this while a line is out
    popup: null, toast: "", toastAt: 0,
    buttons: [], time: 0, summary: null, won: false,
  };
}

export function phaseOf(clock) {
  if (clock < 7 * 60 + 30) return 0;        // dawn
  if (clock < 11 * 60) return 1;            // morning
  if (clock < 16 * 60) return 2;            // noon
  if (clock < 19 * 60 + 30) return 3;       // dusk
  return 4;                                  // night
}

export function clockLabel(clock) {
  const h = Math.floor(clock / 60), m = Math.floor(clock % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

// The tide turns twice a day. Incoming water pushes deep fish up the
// channel; the ebb leaves surface fish over the mud.
export function tideIn(state) {
  return Math.sin((state.clock - DAY_START) / 360 * Math.PI) > 0;
}

export function gearById(id) { return GEAR.find((g) => g.id === id); }
export function rodPower(state) { return gearById(state.rod).power; }
export function lineStrength(state) { return gearById(state.line).strength; }
export function baitById(id) { return BAITS.find((b) => b.id === id); }

export function advanceClock(state, minutes) {
  state.clock = Math.min(DAY_END, state.clock + minutes);
}

export function toast(state, text) {
  state.toast = text;
  state.toastAt = state.time;
}

export function daysLeft(state) {
  return Math.max(0, LAST_DAY - state.day);
}

// A landed catch is sold at the rail the moment it lands: price by
// weight, combo on top, market order bonus when an order fills.
export function settleCatch(state, caught, kg) {
  const comboRate = (state.tools.basket ? 0.2 : 0.1) + (state.tools.scales ? 0.05 : 0);
  const comboBonus = 1 + Math.min(state.combo, 8) * comboRate;
  let price = Math.round(caught.price * Math.max(kg, 0.2) * comboBonus);
  let orderBonus = 0;
  for (const order of state.orders) {
    if (!order.done && order.species === caught.id) {
      order.got += 1;
      if (order.got >= order.count) {
        order.done = true;
        orderBonus = Math.round(order.bonus * (state.tools.ruledledger ? 1.25 : 1));
      }
    }
  }
  const total = price + orderBonus;
  state.coins += total;
  state.earned += total;
  state.dayEarned += total;
  state.dayCaught += 1;
  state.totalCaught += 1;
  state.ledger.push({ id: caught.id, name: caught.name, kg, price: total, legend: !!caught.legend });
  const entry = state.log[caught.id] || { count: 0, best: 0 };
  entry.count += 1;
  entry.best = Math.max(entry.best, kg);
  state.log[caught.id] = entry;
  return { price, orderBonus, total };
}

export function settleJunk(state, junk) {
  state.coins += junk.price;
  state.earned += junk.price;
  state.dayEarned += junk.price;
  state.ledger.push({ name: junk.name, kg: 0, price: junk.price, junk: true });
  return junk.price;
}

export function buyItem(state, item) {
  if (state.coins < item.cost) { sfx.denied(); toast(state, "Not enough coins for " + item.name + "."); return false; }
  state.coins -= item.cost;
  if (item.kind === "rod") state.rod = item.id;
  else if (item.kind === "line") state.line = item.id;
  else state.tools[item.id] = true;
  sfx.buy();
  toast(state, item.name + " is yours.");
  return true;
}

export function buySpot(state, spot) {
  if (state.unlocked[spot.id]) { state.spot = spot.id; return true; }
  if (state.coins < spot.unlock) { sfx.denied(); toast(state, spot.name + " costs " + spot.unlock + " coins to open."); return false; }
  state.coins -= spot.unlock;
  state.unlocked[spot.id] = true;
  state.spot = spot.id;
  sfx.buy();
  toast(state, spot.name + " is open. The water is yours.");
  return true;
}

export function buyBait(state, bait, pack) {
  const cost = bait.cost * pack;
  if (state.coins < cost) { sfx.denied(); toast(state, "Not enough coins for " + bait.name + "."); return false; }
  state.coins -= cost;
  state.baitStock[bait.id] += pack;
  state.bait = bait.id;
  sfx.coin();
  return true;
}

export function shopRows(state) {
  const rows = [];
  for (const g of GEAR) {
    const owned = g.kind === "rod" ? state.rod === g.id
      : g.kind === "line" ? state.line === g.id
      : !!state.tools[g.id];
    const superseded = (g.kind === "rod" && gearById(state.rod).power > g.power)
      || (g.kind === "line" && gearById(state.line).strength > g.strength);
    rows.push({ kind: "gear", item: g, name: g.name, cost: g.cost, blurb: g.blurb, owned, superseded });
  }
  for (const spot of SPOTS) {
    if (spot.unlock === 0) continue;
    rows.push({ kind: "spot", item: spot, name: "Open " + spot.name, cost: spot.unlock, blurb: spot.blurb, owned: !!state.unlocked[spot.id] });
  }
  for (const bait of BAITS) {
    rows.push({ kind: "bait", item: bait, name: bait.name + " x10", cost: bait.cost * 10, blurb: bait.blurb + " Have " + state.baitStock[bait.id] + ".", owned: false });
  }
  return rows;
}

export function sleep(state) {
  sfx.sleep();
  state.summary = {
    day: state.day, caught: state.dayCaught, earned: state.dayEarned,
    totalEarned: state.earned, loan: LOAN,
    ordersDone: state.orders.filter((o) => o.done).length,
    final: state.day >= LAST_DAY,
  };
  state.won = state.earned >= LOAN;
  state.mode = state.summary.final ? "over" : "summary";
  state.cast = null;
}

export function nextDay(state) {
  state.day += 1;
  state.clock = DAY_START;
  state.dayEarned = 0;
  state.dayCaught = 0;
  state.ledger = [];
  state.combo = 0;
  state.orders = makeOrders(state.rng, state.day);
  state.mode = "play";
  toast(state, "Day " + state.day + ". The tide is already turning.");
}

export function orderSpeciesName(order) {
  return speciesById(order.species).name;
}
