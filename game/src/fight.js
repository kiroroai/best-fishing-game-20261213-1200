// The cast, the wait, the bite and the fight. One line out at a time.
// Reel to gain line, ease off when the fish runs: the tension needle
// is the whole conversation, and the line snaps if you shout over it.

import { pickCatch, rollWeight } from "./fish.js";
import {
  advanceClock, baitById, lineStrength, phaseOf, rodPower,
  settleCatch, settleJunk, tideIn, toast,
} from "./day.js";
import { sfx } from "./audio.js";

export const SCENE_W = 936;         // water left of the ledger rail
export const WATER_Y = 330;         // surface line
export const ROD_TIP = { x: 318, y: 196 };
export const ANGLER = { x: 196, y: 398 }; // feet on the jetty

export function startCharge(state) {
  if (state.cast || state.mode !== "play") return;
  if (state.baitStock[state.bait] <= 0) {
    toast(state, "No " + baitById(state.bait).name + " left. The shop sells more (S).");
    sfx.denied();
    return;
  }
  state.cast = { stage: "charge", power: 0, dir: 1, angle: 0.62 };
}

export function releaseCast(state) {
  const c = state.cast;
  if (!c || c.stage !== "charge") return;
  const power = Math.max(0.18, c.power);
  state.baitStock[state.bait] -= 1;
  const reach = (330 + power * 430) * Math.min(rodPower(state), 1.5);
  c.stage = "fly";
  c.t = 0;
  c.from = { x: ROD_TIP.x, y: ROD_TIP.y };
  c.to = { x: Math.min(SCENE_W - 46, ROD_TIP.x + reach), y: WATER_Y + 6 };
  c.far = power > (state.tools.waders ? 0.58 : 0.72);
  sfx.cast();
}

function landLure(state) {
  const c = state.cast;
  c.stage = "wait";
  c.bobX = c.to.x;
  c.sink = 0;
  const bait = baitById(state.bait);
  let wait = (2.2 + state.rng() * 4.5) / bait.pull;
  if (state.tools.thermos && (phaseOf(state.clock) === 0 || phaseOf(state.clock) === 3)) wait *= 0.72;
  if (phaseOf(state.clock) === 4 && !state.tools.lantern) wait *= 1.8;
  if (phaseOf(state.clock) === 4 && state.tools.lantern) wait *= 0.55;
  c.biteAt = state.time + wait;
  c.nibbles = 0;
  advanceClock(state, 14 + state.rng() * 10);
  sfx.plop();
  splash(state, c.bobX, WATER_Y + 4, 10);
}

export function splash(state, x, y, count) {
  state.particles = state.particles || [];
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y, vx: (state.rng() - 0.5) * 190, vy: -(60 + state.rng() * 170),
      life: 0.45 + state.rng() * 0.4, r: 2 + state.rng() * 3.4,
    });
  }
}

// Pressing the action button: hook on the bite, reel during the fight.
export function pressAction(state) {
  const c = state.cast;
  if (!c) { startCharge(state); return; }
  if (c.stage === "bite") hookFish(state);
  else if (c.stage === "fight") c.reeling = true;
  else if (c.stage === "wait") {
    // Impatience scares the fish and costs the bait.
    state.combo = 0;
    toast(state, "Too soon. The water goes quiet.");
    state.cast = null;
  }
}

export function releaseAction(state) {
  const c = state.cast;
  if (!c) return;
  if (c.stage === "charge") releaseCast(state);
  if (c.stage === "fight") c.reeling = false;
}

function hookFish(state) {
  const c = state.cast;
  const reaction = state.time - c.biteShownAt;
  c.perfect = reaction < 0.38;
  if (c.perfect) {
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
  } else {
    state.combo = 0;
  }
  const caught = pickCatch(state.rng, {
    spot: state.spot, depth: state.depth, phase: phaseOf(state.clock),
    tideIn: tideIn(state), bait: baitById(state.bait), castFar: c.far,
  });
  sfx.hook();
  splash(state, c.bobX, WATER_Y + 2, 22);
  if (caught.junk) {
    const price = settleJunk(state, caught.junk);
    state.popup = { title: caught.junk.name, lines: [caught.junk.note, "+" + price + " coins"], at: state.time, junk: true };
    sfx.coin();
    state.cast = null;
    advanceClock(state, 8);
    return;
  }
  const s = caught.species;
  c.stage = "fight";
  c.species = s;
  c.kg = rollWeight(state.rng, s);
  c.dist = 54 + state.rng() * 26;          // metres of line out, scaled
  c.tension = 34;
  c.runAt = state.time + 1.1 + state.rng() * 1.6;
  c.running = 0;
  c.jumpAt = state.time + 0.7 + state.rng() * 1.4;
  c.jump = 0;
  c.fishX = c.bobX;
  c.reeling = false;
  toast(state, (c.perfect ? "Perfect hookset! " : "Hooked! ") + "Hold to reel, ease off on the run.");
}

function landFish(state) {
  const c = state.cast;
  const s = c.species;
  const clean = c.tension < 72;
  if (clean && !c.perfect) state.combo += 1;
  if (!clean) state.combo = 0;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const settled = settleCatch(state, s, c.kg);
  const lines = [
    c.kg.toFixed(1) + " kg  ·  " + settled.price + " coins" + (state.combo > 1 ? "  ·  combo x" + state.combo : ""),
  ];
  if (settled.orderBonus) lines.push("Market order filled: +" + settled.orderBonus + " coins");
  if (s.legend) lines.push("A legend. The harbour will talk about this.");
  state.popup = { title: s.name, lines, at: state.time, species: s, kg: c.kg };
  sfx.landed();
  setTimeout(() => sfx.coin(), 260);
  splash(state, 360, WATER_Y + 6, 26);
  state.cast = null;
  advanceClock(state, 16 + state.rng() * 12);
}

function snapLine(state) {
  const c = state.cast;
  state.combo = 0;
  state.popup = {
    title: "The line snaps",
    lines: [(c.species.name.startsWith("The ") ? c.species.name : "The " + c.species.name) + " keeps the " + baitById(state.bait).name + ".", "Ease off when it runs."],
    at: state.time, bad: true,
  };
  sfx.snap();
  splash(state, c.fishX, WATER_Y + 4, 18);
  state.cast = null;
  advanceClock(state, 10);
}

export function updateCast(state, dt) {
  const c = state.cast;
  updateParticles(state, dt);
  if (!c) return;
  if (c.stage === "charge") {
    c.power += c.dir * dt * 0.85;
    if (c.power >= 1) { c.power = 1; c.dir = -1; }
    if (c.power <= 0) { c.power = 0; c.dir = 1; }
  } else if (c.stage === "fly") {
    c.t += dt * 1.5;
    if (c.t >= 1) landLure(state);
  } else if (c.stage === "wait") {
    c.sink = Math.min(1, c.sink + dt * 0.8);
    if (state.time > c.biteAt - 1.1 && c.nibbles === 0 && state.rng() < dt * 2) {
      c.nibbles = 1;
      splash(state, c.bobX, WATER_Y + 3, 4);
    }
    if (state.time >= c.biteAt) {
      c.stage = "bite";
      c.biteShownAt = state.time;
      sfx.bite();
      splash(state, c.bobX, WATER_Y + 2, 14);
    }
  } else if (c.stage === "bite") {
    if (state.time - c.biteShownAt > 1.05) {
      state.combo = 0;
      toast(state, "It spat the hook. Watch the bobber, strike on the splash.");
      state.cast = null;
      advanceClock(state, 8);
    }
  } else if (c.stage === "fight") {
    updateFight(state, dt);
  }
}

function updateFight(state, dt) {
  const c = state.cast;
  const s = c.species;
  if (state.time >= c.runAt && c.running <= 0) {
    c.running = 0.9 + state.rng() * 1.1;
    c.runAt = state.time + 2.0 + state.rng() * 2.2;
    toast(state, "It runs! Ease off!");
  }
  if (c.running > 0) c.running -= dt;
  if (state.time >= c.jumpAt) {
    c.jump = 1;
    c.jumpAt = state.time + 1.6 + state.rng() * 2.4;
    splash(state, c.fishX, WATER_Y + 2, 12);
  }
  if (c.jump > 0) c.jump = Math.max(0, c.jump - dt * 1.7);

  const strength = lineStrength(state);
  const pull = s.fight * (0.7 + c.kg / 14);
  if (c.reeling) {
    c.dist -= dt * 18 * rodPower(state) * (state.tools.reel ? 1.25 : 1) / (0.6 + pull * 0.4);
    c.tension += dt * (c.running > 0 ? 36 * pull : 8.5 * pull) / strength
      * (state.tools.gloves ? 0.8 : 1);
    if (state.rng() < dt * 14) sfx.reel();
  } else {
    c.tension -= dt * 40;
    if (c.running > 0) c.dist += dt * 5 * pull;
    else c.dist += dt * 0.5;
  }
  if (c.running > 0 && !c.reeling) c.tension += dt * 7 * pull / strength;
  c.tension = Math.max(4, c.tension);
  c.dist = Math.max(0, Math.min(100, c.dist));
  c.fishX = 372 + (c.dist / 100) * (SCENE_W - 430);
  if (state.rng() < dt * 6) splash(state, c.fishX, WATER_Y + 5, 3);
  if (c.tension >= 100) { snapLine(state); return; }
  if (c.dist <= 2) landFish(state);
}

function updateParticles(state, dt) {
  if (!state.particles) return;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

// Where the lure or fish is, for the line the renderer draws.
export function lineEnd(state) {
  const c = state.cast;
  if (!c) return null;
  if (c.stage === "fly") {
    const t = c.t;
    return {
      x: c.from.x + (c.to.x - c.from.x) * t,
      y: c.from.y + (c.to.y - c.from.y) * t - Math.sin(t * Math.PI) * 150,
    };
  }
  if (c.stage === "wait" || c.stage === "bite") {
    const dip = c.stage === "bite" ? 14 : Math.sin(state.time * 3.2) * 3;
    return { x: c.bobX, y: WATER_Y + 4 + dip + c.sink * state.depth * 26 };
  }
  if (c.stage === "fight") {
    const jumpY = Math.sin(Math.min(c.jump, 1) * Math.PI) * 96;
    return { x: c.fishX, y: WATER_Y + 16 - jumpY };
  }
  return null;
}
