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

// The logbook only grows across the four scenes: each day adds the
// species met since the last scene, best weights never shrink.
function stockLog(state, seen) {
  for (const [id, best] of Object.entries(seen)) {
    state.log[id] = { count: 1 + Math.floor(best), best };
  }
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
      [["perch", 1.1], ["dace", 0.6], ["mullet", 1.5], ["bream", 1.6],
       ["anchovy", 0.5], ["garfish", 1.0], ["loach", 0.8], ["seatrout", 2.6]],
      { earned: 612, coins: 548, combo: 3, bestCombo: 4, totalCaught: 17 });
    stockLog(state, {
      sprat: 0.4, mullet: 1.6, perch: 1.1, bream: 1.6, sole: 1.8,
      dace: 0.6, anchovy: 0.5, seatrout: 2.6, garfish: 1.0, loach: 0.8,
      eel: 1.4, bass: 3.9, amberjack: 3.1, rivet: 0.6,
    });
    state.orders[0] = { species: "bass", name: "Harbour Bass", count: 2, got: 1, bonus: 122, done: false };
    state.orders[1] = { species: "seatrout", name: "Sea Trout", count: 2, got: 1, bonus: 104, done: false };
    state.orders[2] = { species: "mackerel", name: "Channel Mackerel", count: 3, got: 2, bonus: 98, done: false };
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
    state.tools.thermos = true;
    state.tools.gloves = true;
    state.bait = "shrimp";
    state.baitStock.shrimp = 14;
    state.baitStock.crab = 8;
    stockLedger(state,
      [["rudd", 0.8], ["dace", 0.6], ["tench", 1.9], ["loach", 0.9],
       ["perch", 1.0], ["goby", 0.4], ["pikelet", 2.4]],
      { earned: 1314, coins: 720, combo: 2, bestCombo: 5, totalCaught: 29 });
    stockLog(state, {
      sprat: 0.4, mullet: 1.6, perch: 1.1, bream: 1.6, sole: 1.8,
      dace: 0.6, anchovy: 0.5, seatrout: 2.6, garfish: 1.0, loach: 0.9,
      rudd: 0.8, tench: 1.9, pikelet: 2.4, goby: 0.4,
      eel: 1.4, bass: 3.9, amberjack: 3.1, rivet: 0.6,
    });
    state.orders[0] = { species: "tench", name: "Velvet Tench", count: 2, got: 1, bonus: 91, done: false };
    state.orders[1] = { species: "pikelet", name: "Reed Pike", count: 2, got: 1, bonus: 119, done: false };
    state.orders[2] = { species: "rudd", name: "Golden Rudd", count: 3, got: 3, bonus: 103, done: true };
    state.mode = "shop";
    state.cast = null;
  } else if (shot === "logbook") {
    // Day 4 morning. Channel, wreck and lantern bought since the shop
    // scene, thirty-three of the forty-eight species in the book,
    // loan past halfway.
    state.day = 4;
    state.clock = 8 * 60 + 10;
    state.spot = "jetty";
    state.depth = 2;
    state.unlocked.marsh = true;
    state.unlocked.channel = true;
    state.unlocked.wreck = true;
    state.rod = "rod2";
    state.line = "line2";
    state.tools.lantern = true;
    state.tools.thermos = true;
    state.tools.gloves = true;
    state.tools.reel = true;
    state.bait = "spoon";
    state.baitStock.spoon = 6;
    state.baitStock.crab = 5;
    stockLedger(state,
      [["perch", 1.2], ["anchovy", 0.7], ["dace", 0.7], ["loach", 1.0],
       ["saury", 1.2], ["seatrout", 3.2], ["rustgrouper", 3.4], ["rivet", 0.7]],
      { earned: 1856, coins: 486, combo: 1, bestCombo: 6, totalCaught: 58 });
    state.orders[0] = { species: "bass", name: "Harbour Bass", count: 2, got: 0, bonus: 132, done: false };
    state.orders[1] = { species: "eel", name: "Lantern Eel", count: 2, got: 0, bonus: 99, done: false };
    state.orders[2] = { species: "rustgrouper", name: "Rust Grouper", count: 2, got: 1, bonus: 118, done: false };
    stockLog(state, {
      sprat: 0.4, mullet: 1.6, perch: 1.2, bream: 1.6, sole: 1.8,
      dace: 0.7, anchovy: 0.7, seatrout: 3.2, garfish: 1.0, loach: 1.0,
      rudd: 0.8, tench: 1.9, pikelet: 2.4, goby: 0.4, saury: 1.2,
      amberjack: 4.6, mackerel: 1.7, bass: 5.2, codling: 3.8, kingfisher: 0.7,
      eel: 2.1, catfish: 5.4, halibut: 8.6, rustgrouper: 3.4,
      wreckwrasse: 1.5, porthole: 1.9, rivet: 0.7, buntingbass: 3.6,
      confetti: 0.8, popcorn: 1.1, stalltrout: 2.8, tidepool: 0.6,
      siltbarbel: 3.3,
    });
    state.mode = "log";
    state.cast = null;
  } else if (shot === "festival-dusk") {
    // Day 5 dusk on the Festival Pier: bunting and lanterns lit,
    // festival fly at midwater, and The Festival Queen on the line
    // with the loan nearly paid. A different water, a different
    // hour, a different fish.
    state.day = 5;
    state.clock = 18 * 60 + 40;
    state.spot = "festival";
    state.depth = 1;
    state.unlocked.marsh = true;
    state.unlocked.channel = true;
    state.unlocked.wreck = true;
    state.unlocked.festival = true;
    state.rod = "rod2";
    state.line = "line2";
    state.bait = "festfly";
    state.baitStock.glowgrub = 9;
    state.baitStock.festfly = 7;
    state.tools.lantern = true;
    state.tools.basket = true;
    state.tools.ruledledger = true;
    stockLedger(state,
      [["confetti", 0.8], ["rudd", 0.7], ["popcorn", 1.1], ["tidepool", 0.6],
       ["buntingbass", 3.6], ["bass", 3.6], ["carousel", 2.6], ["pierpike", 4.9]],
      { earned: 2379, coins: 884, combo: 4, bestCombo: 7, totalCaught: 74 });
    stockLog(state, {
      sprat: 0.4, mullet: 1.6, perch: 1.2, bream: 1.6, sole: 1.8,
      dace: 0.7, anchovy: 0.7, seatrout: 3.2, garfish: 1.0, loach: 1.0,
      rudd: 0.8, tench: 1.9, pikelet: 2.4, goby: 0.4, saury: 1.2,
      amberjack: 4.6, mackerel: 1.7, bass: 5.2, codling: 3.8, kingfisher: 0.7,
      eel: 2.1, catfish: 5.4, halibut: 8.6, rustgrouper: 3.4,
      wreckwrasse: 1.5, porthole: 1.9, rivet: 0.7, buntingbass: 3.6,
      confetti: 0.8, popcorn: 1.1, stalltrout: 2.8, tidepool: 0.6,
      siltbarbel: 3.3, moonfish: 2.8, carousel: 2.6, pierpike: 4.9,
    });
    state.orders[0] = { species: "koi", name: "Paper Koi", count: 1, got: 0, bonus: 133, done: false };
    state.orders[1] = { species: "catfish", name: "Mud Catfish", count: 2, got: 0, bonus: 97, done: false };
    state.orders[2] = { species: "carousel", name: "Carousel Eel", count: 2, got: 1, bonus: 121, done: false };
    hookScene(state, "festivalqueen", 10.8, 52, 64);
    state.cast.jump = 0.8;
  }
  state.toast = "";
  state.popup = null;
  return state;
}
