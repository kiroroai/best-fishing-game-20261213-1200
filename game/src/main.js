// Boot, input and the frame loop. Keyboard and mouse drive the same
// actions: hold to cast and reel, strike on the bite, menus on keys
// and buttons alike.

import { BAITS, SPOTS } from "./fish.js";
import {
  buyBait, buyItem, buySpot, newRun, nextDay, shopRows, sleep, toast,
} from "./day.js";
import { pressAction, releaseAction, updateCast } from "./fight.js";
import { drawScene } from "./water.js";
import {
  drawBaitHint, drawControls, drawHud, drawLedgerRail, drawLogbook,
  drawShop, drawSummary, drawTitle,
} from "./view.js";
import { stageShot } from "./shots.js";
import { isMuted, setMuted } from "./audio.js";

const canvas = document.getElementById("water");
const ctx = canvas.getContext("2d");
document.getElementById("fallback").remove();

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261213;
let state = newRun(seed);
const staged = params.get("shot");
if (staged) stageShot(state, staged);

function restart() {
  state = newRun(seed + Math.floor(Math.random() * 100000));
  state.mode = "play";
}

function cycleBait() {
  const usable = BAITS.filter((b) => state.baitStock[b.id] > 0);
  if (!usable.length) { toast(state, "Out of bait. The shop (S) sells more."); return; }
  const i = usable.findIndex((b) => b.id === state.bait);
  state.bait = usable[(i + 1) % usable.length].id;
  toast(state, "Bait: " + usable[(i + 1) % usable.length].name + ".");
}

function handleButton(btn) {
  const id = btn.id;
  if (id === "start") state.mode = "play";
  else if (id === "restart") restart();
  else if (id === "nextday") nextDay(state);
  else if (id === "close") state.mode = "play";
  else if (id === "shoppage") state.shopPage = state.shopPage === 1 ? 0 : 1;
  else if (id === "logpage") state.logPage = state.logPage === 1 ? 0 : 1;
  else if (id === "shop") { if (!state.cast) state.mode = "shop"; else toast(state, "Land the fish first."); }
  else if (id === "log") { if (!state.cast) state.mode = "log"; else toast(state, "Land the fish first."); }
  else if (id === "depth") { state.depth = (state.depth + 1) % 3; }
  else if (id === "bait") cycleBait();
  else if (id === "spot") {
    if (state.cast) { toast(state, "Land the fish first."); return; }
    const spot = SPOTS.find((s) => s.id === btn.data);
    buySpot(state, spot);
  } else if (id === "buy") {
    const row = shopRows(state)[btn.data];
    if (!row) return;
    if (row.kind === "gear") buyItem(state, row.item);
    else if (row.kind === "spot") buySpot(state, row.item);
    else buyBait(state, row.item, 10);
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 720,
  };
}

let actionHeld = false;
canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  const btn = [...state.buttons].reverse().find(
    (b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h,
  );
  if (btn && btn.id !== "action") { handleButton(btn); return; }
  if (state.mode === "play") { actionHeld = true; pressAction(state); }
});
window.addEventListener("pointerup", () => {
  if (actionHeld) { actionHeld = false; releaseAction(state); }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === " " || key === "enter") {
    event.preventDefault();
    if (event.repeat) return;
    if (state.mode === "title") state.mode = "play";
    else if (state.mode === "summary") nextDay(state);
    else if (state.mode === "over") restart();
    else if (state.mode === "play") { actionHeld = true; pressAction(state); }
    return;
  }
  if (key === "escape") {
    if (state.mode === "shop" || state.mode === "log") state.mode = "play";
    return;
  }
  if (state.mode === "shop" && key === "s") { state.mode = "play"; return; }
  if (state.mode === "log" && key === "l") { state.mode = "play"; return; }
  if (state.mode !== "play") return;
  if (key === "1" || key === "2" || key === "3") state.depth = Number(key) - 1;
  else if (key === "b") cycleBait();
  else if (key === "s") { if (!state.cast) state.mode = "shop"; }
  else if (key === "l") { if (!state.cast) state.mode = "log"; }
  else if (key === "n") { if (!state.cast) sleep(state); else toast(state, "Land the fish first."); }
  else if (key === "m") { setMuted(!isMuted()); toast(state, isMuted() ? "Sound off." : "Sound on."); }
});
window.addEventListener("keyup", (event) => {
  if (event.key === " " && actionHeld) {
    actionHeld = false;
    releaseAction(state);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.mode === "play" && !staged) {
    updateCast(state, dt);
    if (!state.cast && state.clock >= 22 * 60 + 30) sleep(state);
  }
  state.buttons = [];
  drawScene(ctx, state);
  drawLedgerRail(ctx, state);
  // The shop and logbook panels sit over the top bar; hiding the HUD
  // while either is open keeps its text from reading as clipped.
  if (state.mode !== "shop" && state.mode !== "log") drawHud(ctx, state);
  if (state.mode === "play") {
    drawBaitHint(ctx, state);
    drawControls(ctx, state);
  } else if (state.mode === "title") drawTitle(ctx, state);
  else if (state.mode === "shop") drawShop(ctx, state);
  else if (state.mode === "log") drawLogbook(ctx, state);
  else if (state.mode === "summary" || state.mode === "over") drawSummary(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for playtesting and screenshot staging. The game does
// not need it; the maker does.
window.LOWTIDE = {
  get state() { return state; },
  press: () => pressAction(state),
  release: () => releaseAction(state),
  stage: (shot) => stageShot(state, shot),
};
