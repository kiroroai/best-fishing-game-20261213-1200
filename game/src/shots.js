// Staged screenshots on real state: each scene sets up an honest run
// (coins, ledger rows, a hooked fish) through the same settlement code
// play uses, then lets the normal renderer draw it. Nothing composited.
// The four scenes are one run on four days, so the loan only climbs,
// the combo best only grows, and spots opened in the shop stay open.

import { speciesById } from "./fish.js";
import { settleCatch } from "./day.js";
import { splash } from "./fight.js";

// Settle today's catches, then set the run totals the ledger rail
// shows: earned is everything the loan has seen so far, dayEarned is
// only today's rows, so earned must clear the previous scene's total
// plus today's.
function stockLedger(state, catches, totals) {
  state.mode = "play";
  state.coins = 40;
  state.earned = 0;
  state.dayEarned = 0;
  state.dayCaught = 0;
  state.ledger = [];
  for (const [id, kg] of catches) {
    state.combo = 2;
    settleCatch(state, speciesById(id), kg);
  }
  state.earned = totals.earned;
  state.coins = totals.coins;
  state.combo = totals.combo;
  state.bestCombo = totals.bestCombo;
  state.totalCaught = totals.totalCaught;
}

function hookScene(state, speciesId, kg, dist, tension) {
  const species = speciesById(speciesId);
  state.cast = {
    stage: "fight", species, kg, dist, tension,
    running: 0, reeling: true, perfect: true,
    runAt: state.time + 99, jumpAt: state.time + 99, jump: 0.72,
    fishX: 372 + (dist / 100) * 506, bobX: 700, far: true,
  };
  splash(state, state.cast.fishX, 342, 26);
}

export function stageShot(state, shot) {
  if (shot === "cover") {
    // Day 2 dawn on the jetty, mid-fight: bent rod, taut line, a big
    // bass breaking the surface, the ledger holding the morning.
    state.day = 2;
    state.clock = 6 * 60 + 40;
    state.spot = "jetty";
    state.depth = 1;
    state.baitStock.worm = 17;
    stockLedger(state,
      [["perch", 1.1], ["bream", 2.2], ["mullet", 1.5], ["seatrout", 3.4], ["garfish", 1.2]],
      { earned: 617, coins: 548, combo: 3, bestCombo: 4, totalCaught: 14 });
    state.orders[0] = { species: "bass", name: "Harbour Bass", count: 2, got: 1, bonus: 122, done: false };
    state.orders[1] = { species: "seatrout", name: "Sea Trout", count: 2, got: 1, bonus: 104, done: false };
    hookScene(state, "bass", 4.8, 46, 58);
  } else if (shot === "shop") {
    // Day 3 noon, in the harbour shop. The marsh was opened with
    // yesterday's money, so the ledger already reads Reed Marsh and
    // the shelf agrees: OPEN, not a price.
    state.day = 3;
    state.clock = 12 * 60 + 10;
    state.spot = "marsh";
    state.depth = 0;
    state.unlocked.marsh = true;
    state.rod = "rod2";
    state.bait = "shrimp";
    state.baitStock.shrimp = 14;
    stockLedger(state,
      [["rudd", 0.8], ["tench", 2.2], ["pikelet", 3.1]],
      { earned: 1120, coins: 664, combo: 2, bestCombo: 5, totalCaught: 21 });
    state.orders[0] = { species: "tench", name: "Velvet Tench", count: 2, got: 1, bonus: 91, done: false };
    state.orders[1] = { species: "pikelet", name: "Reed Pike", count: 2, got: 1, bonus: 119, done: false };
    state.mode = "shop";
    state.cast = null;
  } else if (shot === "logbook") {
    // Day 4 morning. Channel and lantern bought since the shop scene,
    // fifteen species in the book, loan past halfway.
    state.day = 4;
    state.clock = 8 * 60 + 10;
    state.spot = "jetty";
    state.depth = 2;
    state.unlocked.marsh = true;
    state.unlocked.channel = true;
    state.rod = "rod2";
    state.line = "line2";
    state.tools.lantern = true;
    state.bait = "spoon";
    state.baitStock.spoon = 6;
    stockLedger(state,
      [["perch", 1.2], ["seatrout", 4.1]],
      { earned: 1560, coins: 402, combo: 1, bestCombo: 6, totalCaught: 29 });
    state.orders[0] = { species: "bass", name: "Harbour Bass", count: 2, got: 0, bonus: 132, done: false };
    state.orders[1] = { species: "eel", name: "Lantern Eel", count: 2, got: 0, bonus: 99, done: false };
    const seen = {
      sprat: 0.4, mullet: 1.6, perch: 1.2, bream: 2.4, sole: 1.8, eel: 2.6,
      garfish: 1.4, seatrout: 4.1, rudd: 0.9, tench: 2.2, pikelet: 4.6,
      mackerel: 1.7, bass: 5.2, codling: 3.8, kingfisher: 0.7,
    };
    for (const [id, best] of Object.entries(seen)) {
      state.log[id] = { count: 1 + Math.floor(best), best };
    }
    state.mode = "log";
    state.cast = null;
  } else if (shot === "marsh-night" || shot === "dusk") {
    // Day 5 night in the Reed Marsh: lantern lit, glow grub down
    // deep, and the marsh legend on the line with the loan nearly
    // paid. A different water, a different hour, a different fish.
    state.day = 5;
    state.clock = 20 * 60 + 40;
    state.spot = "marsh";
    state.depth = 2;
    state.unlocked.marsh = true;
    state.unlocked.channel = true;
    state.rod = "rod2";
    state.line = "line2";
    state.bait = "glowgrub";
    state.baitStock.glowgrub = 9;
    stockLedger(state,
      [["rudd", 0.7], ["tench", 1.9], ["pikelet", 3.8], ["eel", 2.4]],
      { earned: 2215, coins: 884, combo: 4, bestCombo: 7, totalCaught: 37 });
    state.tools.lantern = true;
    state.tools.basket = true;
    state.orders[0] = { species: "koi", name: "Paper Koi", count: 1, got: 0, bonus: 133, done: false };
    state.orders[1] = { species: "catfish", name: "Mud Catfish", count: 2, got: 0, bonus: 97, done: false };
    hookScene(state, "reedmother", 11.4, 52, 64);
    state.cast.jump = 0.8;
  }
  state.toast = "";
  state.popup = null;
  return state;
}
