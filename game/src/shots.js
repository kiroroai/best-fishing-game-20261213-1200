// Staged screenshots on real state: each scene sets up an honest run
// (coins, ledger rows, a hooked fish) through the same settlement code
// play uses, then lets the normal renderer draw it. Nothing composited.

import { speciesById } from "./fish.js";
import { settleCatch } from "./day.js";
import { splash } from "./fight.js";

function stockLedger(state, catches) {
  state.mode = "play";
  state.coins = 40;
  state.earned = 0;
  state.dayEarned = 0;
  state.ledger = [];
  for (const [id, kg] of catches) {
    state.combo = 2;
    settleCatch(state, speciesById(id), kg);
  }
  state.combo = 3;
  state.bestCombo = 4;
}

function hookScene(state, speciesId, kg, dist, tension) {
  const species = speciesById(speciesId);
  state.cast = {
    stage: "fight", species, kg, dist, tension,
    running: 0, reeling: true, perfect: true,
    runAt: state.time + 99, jumpAt: state.time + 99, jump: 0.72,
    fishX: 372 + (dist / 100) * 506, bobX: 700, far: true,
  };
  splash(state, state.cast.fishX, 342, 16);
}

export function stageShot(state, shot) {
  if (shot === "cover") {
    // Dawn, mid-fight: bent rod, taut line, a big bass breaking the
    // surface, the ledger already holding the morning's worth.
    state.day = 2;
    state.clock = 6 * 60 + 40;
    state.spot = "jetty";
    state.depth = 1;
    stockLedger(state, [["perch", 1.1], ["bream", 2.2], ["mullet", 1.5], ["seatrout", 3.4], ["garfish", 1.2]]);
    state.orders[0] = { species: "bass", name: "Harbour Bass", count: 2, got: 1, bonus: 110, done: false };
    state.orders[1] = { species: "pikelet", name: "Reed Pike", count: 2, got: 0, bonus: 109, done: false };
    hookScene(state, "bass", 4.8, 46, 58);
  } else if (shot === "shop") {
    state.day = 3;
    state.clock = 10 * 60 + 20;
    state.spot = "jetty";
    stockLedger(state, [["mackerel", 1.6], ["perch", 0.9], ["bream", 2.0]]);
    state.coins = 486;
    state.earned = 912;
    state.unlocked.marsh = true;
    state.rod = "rod2";
    state.baitStock.shrimp = 14;
    state.mode = "shop";
    state.cast = null;
  } else if (shot === "logbook") {
    state.day = 4;
    state.clock = 8 * 60 + 10;
    stockLedger(state, [["perch", 1.2], ["seatrout", 4.1]]);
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
  } else if (shot === "dusk") {
    // Dusk with the lantern lit and the jetty legend on the line.
    state.day = 5;
    state.clock = 18 * 60 + 50;
    state.spot = "jetty";
    state.depth = 1;
    state.tools.lantern = true;
    stockLedger(state, [["bass", 3.9], ["eel", 2.8], ["seatrout", 2.6], ["bream", 1.9]]);
    state.earned = 1760;
    state.coins = 640;
    state.orders[0] = { species: "ledgercarp", name: "The Ledger Carp", count: 1, got: 0, bonus: 300, done: false };
    state.orders[1] = { species: "eel", name: "Lantern Eel", count: 3, got: 1, bonus: 124, done: false };
    hookScene(state, "ledgercarp", 9.6, 58, 62);
  }
  state.toast = "";
  state.popup = null;
  return state;
}
