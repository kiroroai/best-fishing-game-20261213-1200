// The estuary itself: sky by the hour, layered water, the jetty, the
// angler with a bent rod, and every fish drawn from its own colours.
// Big shapes first. This frame has to read shrunk to a thumbnail.

import { phaseOf } from "./day.js";
import { ANGLER, ROD_TIP, SCENE_W, WATER_Y, lineEnd } from "./fight.js";

export const SKIES = [
  { top: "#2e5f6e", mid: "#e8913f", low: "#f7c873", sun: "#ffd98a", sunY: 268, water: "#14616e", deep: "#0b3d4a", hill: "#33565a" },
  { top: "#7fb6bd", mid: "#cfe3d2", low: "#f2e4b8", sun: "#fff3c4", sunY: 110, water: "#1a7a82", deep: "#0e4d5c", hill: "#5d7f72" },
  { top: "#8fc3c9", mid: "#e8efc8", low: "#f7e8b0", sun: "#fff8d0", sunY: 72, water: "#1d858c", deep: "#10545f", hill: "#64826e" },
  { top: "#4a4a6e", mid: "#d96b43", low: "#f4a259", sun: "#ffb26b", sunY: 292, water: "#155263", deep: "#0a3547", hill: "#3c4457" },
  { top: "#0c1d2e", mid: "#16324a", low: "#1f4258", sun: "#e8eef2", sunY: 96, water: "#0f4256", deep: "#082a3a", hill: "#142c38" },
];

export function drawScene(ctx, state) {
  const sky = SKIES[phaseOf(state.clock)];
  drawSky(ctx, state, sky);
  drawHills(ctx, state, sky);
  drawWater(ctx, state, sky);
  if (state.spot === "marsh") drawReeds(ctx, state);
  if (state.spot === "channel") drawBuoys(ctx, state);
  if (state.spot === "wreck") drawWreck(ctx, state);
  if (state.spot === "festival") drawFestival(ctx, state);
  drawJetty(ctx, state);
  drawAngler(ctx, state);
  drawLineAndCatch(ctx, state);
  drawForegroundReeds(ctx, state);
  drawParticles(ctx, state);
  drawDepthLabels(ctx, state);
}

function drawSky(ctx, state, sky) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.62, sky.mid);
  g.addColorStop(1, sky.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // Banded dawn clouds: long flat banks, warm underneath, cool on top,
  // so the sky has layers instead of one empty wash.
  const phase0 = phaseOf(state.clock);
  const cloudBanks = [
    [120, 108, 300, 17], [520, 84, 360, 15], [820, 132, 280, 18],
    [300, 168, 420, 14], [700, 196, 340, 13], [90, 224, 260, 12],
  ];
  for (let i = 0; i < cloudBanks.length; i++) {
    const [cx, cy, cw, ch] = cloudBanks[i];
    const drift = Math.sin(state.time * 0.05 + i * 1.7) * 10;
    ctx.fillStyle = phase0 === 4 ? "rgba(38,66,88,0.75)"
      : phase0 === 0 || phase0 === 3 ? "rgba(146,74,64,0.42)" : "rgba(255,252,240,0.66)";
    for (const [ox, oy, ow] of [[-0.32, 3, 0.52], [0, -4, 0.72], [0.34, 4, 0.46]]) {
      ctx.beginPath();
      ctx.ellipse(cx + drift + ox * cw, cy + oy, ow * cw * 0.5, ch, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = phase0 === 4 ? "rgba(120,160,180,0.28)"
      : phase0 === 0 || phase0 === 3 ? "rgba(255,196,120,0.55)" : "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy + ch * 0.72, cw * 0.42, ch * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sun or moon, low and large at the day's edges, with a halo ring.
  const phase = phaseOf(state.clock);
  const sunX = phase === 0 ? 700 : phase === 3 ? 640 : phase === 4 ? 760 : 730;
  if (phase !== 4) {
    const halo = ctx.createRadialGradient(sunX, sky.sunY, 30, sunX, sky.sunY, 168);
    halo.addColorStop(0, "rgba(255,214,140,0.5)");
    halo.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 175, sky.sunY - 175, 350, 350);
  }
  ctx.fillStyle = sky.sun;
  ctx.beginPath();
  ctx.arc(sunX, sky.sunY, phase === 4 ? 30 : 44, 0, Math.PI * 2);
  ctx.fill();
  if (phase === 4) {
    ctx.fillStyle = sky.top;
    ctx.beginPath();
    ctx.arc(sunX + 16, sky.sunY - 8, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 110; i++) {
      const x = (i * 173 + 41) % SCENE_W, y = (i * 89 + 17) % 262;
      const tw = 0.3 + ((i * 37) % 10) / 15 + Math.sin(state.time * 2 + i) * 0.14;
      ctx.globalAlpha = Math.max(0.12, Math.min(1, tw));
      const s = i % 9 === 0 ? 3.6 : 2.1;
      ctx.fillRect(x, y, s, s);
      if (i % 9 === 0) { ctx.fillRect(x - 4, y + 1.2, 11, 1.3); ctx.fillRect(x + 1.2, y - 4, 1.3, 11); }
    }
    ctx.globalAlpha = 1;
  }
  // Gulls, three strokes each, drifting with the clock.
  ctx.strokeStyle = phase === 4 ? "#9db8c4" : "#33424a";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const x = ((state.time * (11 + i * 2) + i * 173) % (SCENE_W + 140)) - 70;
    const y = 92 + (i % 4) * 36 + Math.floor(i / 4) * 18 + Math.sin(state.time * 1.4 + i) * 6;
    const flap = Math.sin(state.time * 6 + i * 2) * 5;
    const w = i % 3 === 0 ? 17 : 12;
    ctx.lineWidth = i % 3 === 0 ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.moveTo(x - w, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 7, x, y);
    ctx.quadraticCurveTo(x + 4, y - 7, x + w, y + flap);
    ctx.stroke();
    if (i % 3 === 0) { // body dot on the near gulls
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath(); ctx.ellipse(x, y + 1, 6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHills(ctx, state, sky) {
  // Far ridge, paler, behind the near hill.
  ctx.fillStyle = sky.hill;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 262);
  ctx.quadraticCurveTo(240, 208, 470, 252);
  ctx.quadraticCurveTo(700, 292, SCENE_W, 238);
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = sky.hill;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 286);
  ctx.quadraticCurveTo(180, 238, 360, 278);
  ctx.quadraticCurveTo(560, 322, 740, 272);
  ctx.quadraticCurveTo(860, 240, SCENE_W, 282);
  ctx.lineTo(SCENE_W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  // Pine tree line along the near ridge: dark triangles, varied height.
  ctx.fillStyle = "rgba(18,40,36,0.88)";
  for (let i = 0; i < 30; i++) {
    const x = 14 + i * 31 + ((i * 47) % 13);
    const ridge = 286 - Math.sin(x / SCENE_W * Math.PI * 1.6 + 0.4) * 26 - ((i * 29) % 9);
    const h = 26 + ((i * 53) % 30);
    ctx.beginPath();
    ctx.moveTo(x - 9, ridge + 6); ctx.lineTo(x, ridge - h); ctx.lineTo(x + 9, ridge + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1.6, ridge + 4, 3.2, 8);
  }
  // Lighthouse on the right point, banded, lamp lit at the day's edges.
  const phase = phaseOf(state.clock);
  const lx = 856, ly = 268;
  ctx.fillStyle = "#f3ead8";
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly); ctx.lineTo(lx - 9, ly - 74); ctx.lineTo(lx + 9, ly - 74); ctx.lineTo(lx + 13, ly);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c94f30";
  ctx.beginPath();
  ctx.moveTo(lx - 11.4, ly - 24); ctx.lineTo(lx - 10.2, ly - 46); ctx.lineTo(lx + 10.2, ly - 46); ctx.lineTo(lx + 11.4, ly - 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#22302b";
  ctx.fillRect(lx - 11, ly - 84, 22, 11);
  ctx.beginPath(); ctx.moveTo(lx - 14, ly - 84); ctx.lineTo(lx, ly - 98); ctx.lineTo(lx + 14, ly - 84); ctx.closePath(); ctx.fill();
  const lampLit = phase === 0 || phase === 3 || phase === 4;
  ctx.fillStyle = lampLit ? "#ffd166" : "#8a97a0";
  ctx.fillRect(lx - 6, ly - 82, 12, 8);
  if (lampLit) {
    const sweep = Math.sin(state.time * 0.45) * 46;
    const beam = ctx.createLinearGradient(lx, ly - 78, lx - 240, ly - 78 + sweep);
    beam.addColorStop(0, "rgba(255,209,102,0.34)");
    beam.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx - 6, ly - 80);
    ctx.lineTo(lx - 246, ly - 104 + sweep);
    ctx.lineTo(lx - 246, ly - 50 + sweep);
    ctx.closePath(); ctx.fill();
  }
  // Far jetty posts and two sailboats working the channel.
  ctx.fillStyle = "rgba(20,34,38,0.75)";
  for (let i = 0; i < 6; i++) ctx.fillRect(596 + i * 34, 300, 5, 34);
  drawSailboat(ctx, 838, 322 + Math.sin(state.time * 1.6) * 2, 1, phase);
  drawSailboat(ctx, 508, 316 + Math.sin(state.time * 1.3 + 2) * 2, 0.72, phase);
}

function drawSailboat(ctx, x, y, s, phase) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(20,34,38,0.85)";
  ctx.beginPath();
  ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.lineTo(28, 15); ctx.lineTo(-26, 15);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -52, 4, 54);
  ctx.fillStyle = phase === 4 ? "#b9c8cc" : "#f7ecd2";
  ctx.beginPath(); // main sail
  ctx.moveTo(3, -50); ctx.quadraticCurveTo(30, -24, 34, -3); ctx.lineTo(3, -3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase === 4 ? "#8fa6ac" : "#e8a13a";
  ctx.beginPath(); // jib
  ctx.moveTo(-4, -46); ctx.quadraticCurveTo(-26, -22, -36, -3); ctx.lineTo(-4, -3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.moveTo(2, -52); ctx.lineTo(18, -47); ctx.lineTo(2, -42); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawWater(ctx, state, sky) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  g.addColorStop(0, sky.water);
  g.addColorStop(1, sky.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  // Sun path on the water.
  const phase = phaseOf(state.clock);
  ctx.fillStyle = phase === 4 ? "rgba(220,235,240,0.16)" : "rgba(255,205,120,0.26)";
  const pathX = phase === 0 ? 700 : phase === 3 ? 640 : phase === 4 ? 760 : 730;
  for (let i = 0; i < 20; i++) {
    const y = WATER_Y + 16 + i * 17;
    const w = 22 + i * 6 + Math.sin(state.time * 2 + i * 1.7) * 18;
    const drift = Math.sin(i * 2.3) * 22;
    ctx.fillRect(pathX + drift - w / 2, y, w, 4.5);
  }
  // Wave strokes in three depths, moving with the tide.
  const dir = Math.sin((state.clock - 300) / 360 * Math.PI) > 0 ? 1 : -1;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 26 + row * 38;
    ctx.strokeStyle = row % 2 ? "rgba(232,243,236,0.30)" : "rgba(10,50,60,0.35)";
    ctx.lineWidth = 3 + row * 0.5;
    ctx.beginPath();
    for (let x = -40; x < SCENE_W + 40; x += 46) {
      const ox = x + ((state.time * 22 * dir + row * 31) % 46);
      ctx.moveTo(ox, y + Math.sin(state.time * 1.8 + x * 0.02 + row) * 3);
      ctx.quadraticCurveTo(ox + 12, y - 5, ox + 26, y);
    }
    ctx.stroke();
  }
  // The water darkens with depth, and it is not empty: silhouettes
  // cruise at the three fishing depths, one big shape down deep.
  const shade = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  shade.addColorStop(0, "rgba(4,26,34,0)");
  shade.addColorStop(1, "rgba(4,26,34,0.42)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  drawUnderwaterLife(ctx, state);
  // Sparkle: short bright dashes scattered by a fixed pattern, each
  // twinkling on its own beat, denser near the sun path.
  for (let i = 0; i < 90; i++) {
    const x = (i * 197 + 63) % SCENE_W;
    const y = WATER_Y + 14 + ((i * 113) % 300);
    const tw = Math.sin(state.time * 2.6 + i * 1.93);
    if (tw < 0.25) continue;
    const nearPath = Math.abs(x - pathX) < 150;
    ctx.fillStyle = phase === 4
      ? "rgba(220,238,244," + (0.16 + tw * 0.3) + ")"
      : "rgba(255,226,160," + ((nearPath ? 0.3 : 0.13) + tw * 0.32) + ")";
    const w = 7 + ((i * 31) % 17);
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  // Lantern light pooling on the water by the jetty after dark.
  if (phase >= 3 || state.tools.lantern) {
    const pool = ctx.createRadialGradient(150, WATER_Y + 96, 8, 150, WATER_Y + 96, 230);
    pool.addColorStop(0, "rgba(255,196,96," + (phase === 4 ? 0.34 : 0.2) + ")");
    pool.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = pool;
    ctx.save();
    ctx.translate(150, WATER_Y + 96); ctx.scale(1, 0.42); ctx.translate(-150, -(WATER_Y + 96));
    ctx.beginPath(); ctx.arc(150, WATER_Y + 96, 230, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 16; i++) {
      const x = 40 + ((i * 67) % 260), y = WATER_Y + 40 + ((i * 43) % 150);
      const tw = Math.sin(state.time * 3 + i * 2.2);
      if (tw < 0.1) continue;
      ctx.fillStyle = "rgba(255,214,140," + (0.2 + tw * 0.4) + ")";
      ctx.fillRect(x, y, 12 + (i % 4) * 5, 2.8);
    }
  }
  // Fireflies over the marsh at night, drifting on slow loops.
  if (phase === 4 && state.spot === "marsh") {
    for (let i = 0; i < 26; i++) {
      const x = 380 + ((i * 149) % 520) + Math.sin(state.time * 0.7 + i * 2.4) * 22;
      const y = WATER_Y - 30 - ((i * 71) % 150) + Math.cos(state.time * 0.9 + i * 1.7) * 13;
      const glow = 0.35 + 0.65 * Math.max(0, Math.sin(state.time * 1.8 + i * 2.9));
      ctx.fillStyle = "rgba(255,232,150," + glow * 0.28 + ")";
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,240,180," + glow + ")";
      ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Depth bands the lure can be fished at, drawn last so no fish, reed
// or splash can cross the words out. Every label sits in the same
// fixed gutter at the water's right edge, on a dark pill that reads
// against bright water and night water alike; the active depth gets
// the amber edge, the arrow, and the brighter word.
function drawDepthLabels(ctx, state) {
  const labels = ["surface", "midwater", "deep"];
  const pillX = SCENE_W - 112, pillW = 100, pillH = 28;
  ctx.textAlign = "center";
  for (let d = 0; d < 3; d++) {
    const y = WATER_Y + 46 + d * 92;
    const active = state.depth === d && state.mode === "play";
    if (active) {
      ctx.fillStyle = "#f2a541";
      ctx.beginPath();
      ctx.moveTo(pillX - 18, y - 9); ctx.lineTo(pillX - 2, y); ctx.lineTo(pillX - 18, y + 9);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = active ? "rgba(16,34,46,0.94)" : "rgba(16,34,46,0.78)";
    ctx.strokeStyle = active ? "#f2a541" : "rgba(247,236,210,0.45)";
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.moveTo(pillX + pillH / 2, y - pillH / 2);
    ctx.arcTo(pillX + pillW, y - pillH / 2, pillX + pillW, y + pillH / 2, pillH / 2);
    ctx.arcTo(pillX + pillW, y + pillH / 2, pillX, y + pillH / 2, pillH / 2);
    ctx.arcTo(pillX, y + pillH / 2, pillX, y - pillH / 2, pillH / 2);
    ctx.arcTo(pillX, y - pillH / 2, pillX + pillW, y - pillH / 2, pillH / 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? "#ffd166" : "#f7ecd2";
    ctx.font = (active ? "800 16px" : "700 14.5px") + " Trebuchet MS, Verdana, sans-serif";
    ctx.fillText(labels[d], pillX + pillW / 2, y + 5.5);
  }
  ctx.textAlign = "left";
}

// Dark fish shapes under the surface, plus rocks and a reed fringe
// at the far bank, so the water reads inhabited before a cast lands.
function drawUnderwaterLife(ctx, state) {
  const cruisers = [
    // x, y, length, facing, alpha: surface pair, midwater pair, deep pair
    [700, WATER_Y + 62, 58, 1, 0.34],
    [452, WATER_Y + 104, 84, -1, 0.42],
    [792, WATER_Y + 142, 66, 1, 0.4],
    [402, WATER_Y + 196, 112, 1, 0.5],
    [858, WATER_Y + 222, 80, -1, 0.46],
    [606, WATER_Y + 272, 198, 1, 0.6],
  ];
  for (let i = 0; i < cruisers.length; i++) {
    const [x, y, len, facing, alpha] = cruisers[i];
    const drift = Math.sin(state.time * 0.35 + i * 1.9) * 9;
    ctx.save();
    ctx.translate(x + drift, y + Math.sin(state.time * 0.8 + i * 2.4) * 3);
    ctx.scale(facing, 1);
    ctx.fillStyle = "rgba(6,36,46," + alpha + ")";
    const L = len, H = len * 0.38;
    ctx.beginPath();
    ctx.moveTo(-L * 0.42, 0);
    ctx.lineTo(-L * 0.66, -H * 0.6);
    ctx.quadraticCurveTo(-L * 0.54, 0, -L * 0.66, H * 0.6);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-L * 0.46, 0);
    ctx.quadraticCurveTo(-L * 0.08, -H * 0.58, L * 0.34, -H * 0.32);
    ctx.quadraticCurveTo(L * 0.54, -H * 0.06, L * 0.54, 0);
    ctx.quadraticCurveTo(L * 0.54, H * 0.14, L * 0.3, H * 0.36);
    ctx.quadraticCurveTo(-L * 0.12, H * 0.56, -L * 0.46, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Rocks on the bottom and reeds at the far edge.
  ctx.fillStyle = "rgba(8,36,44,0.66)";
  for (const [x, y, rx, ry] of [[884, 646, 74, 27], [428, 652, 58, 21], [118, 648, 66, 24]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0); ctx.fill();
  }
  ctx.strokeStyle = "rgba(38,66,44,0.8)";
  ctx.lineWidth = 4.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const x = 884 + i * 8;
    const h = 74 + ((i * 53) % 62);
    const sway = Math.sin(state.time * 1.2 + i * 1.4) * 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 58);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 58 - h * 0.6, x + sway, WATER_Y + 58 - h);
    ctx.stroke();
  }
}

function drawReeds(ctx, state) {
  for (let i = 0; i < 34; i++) {
    const x = 430 + ((i * 149) % 490);
    const h = 90 + ((i * 67) % 110);
    const sway = Math.sin(state.time * 1.3 + i) * 7;
    ctx.strokeStyle = i % 3 ? "#4c6b3f" : "#6d8a4a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 66);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 66 - h * 0.6, x + sway, WATER_Y + 66 - h);
    ctx.stroke();
    ctx.fillStyle = "#7a5230";
    ctx.fillRect(x + sway - 4, WATER_Y + 58 - h, 8, 26);
  }
}

function drawBuoys(ctx, state) {
  for (const bx of [560, 760]) {
    const bob = Math.sin(state.time * 2 + bx) * 5;
    ctx.fillStyle = "#e4572e";
    ctx.beginPath();
    ctx.moveTo(bx - 20, WATER_Y + 26 + bob);
    ctx.lineTo(bx + 20, WATER_Y + 26 + bob);
    ctx.lineTo(bx + 8, WATER_Y - 16 + bob);
    ctx.lineTo(bx - 8, WATER_Y - 16 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f7ecd2";
    ctx.fillRect(bx - 14, WATER_Y + 6 + bob, 28, 8);
  }
}

// The sunken wreck: rust ribs breaking the surface, a tilted mast,
// gulls perched where the deck used to be. Greener, stiller water.
function drawWreck(ctx, state) {
  ctx.fillStyle = "rgba(38,66,52,0.20)";
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  const bob = Math.sin(state.time * 1.1) * 2.5;
  // Hull shadow under the surface, ribs above it.
  ctx.fillStyle = "rgba(24,38,40,0.55)";
  ctx.beginPath();
  ctx.ellipse(690, WATER_Y + 96, 235, 52, -0.06, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const x = 512 + i * 58;
    const h = 74 + Math.sin(i / 6 * Math.PI) * 92;
    ctx.strokeStyle = i % 2 ? "#6e4a3a" : "#7d5540";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 44 + bob);
    ctx.quadraticCurveTo(x + 16, WATER_Y + 44 - h * 0.72 + bob, x + 44, WATER_Y + 30 - h + bob);
    ctx.stroke();
    ctx.strokeStyle = "rgba(46,32,24,0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 5, WATER_Y + 40 + bob);
    ctx.quadraticCurveTo(x + 20, WATER_Y + 40 - h * 0.72 + bob, x + 47, WATER_Y + 28 - h + bob);
    ctx.stroke();
    // Foam collar where each rib meets the water.
    ctx.strokeStyle = "rgba(232,243,236,0.55)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(x + 2, WATER_Y + 46 + bob, 26, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Tilted mast with a torn sail scrap and a rope to the ribs.
  ctx.strokeStyle = "#54382a";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(838, WATER_Y + 40 + bob);
  ctx.lineTo(892, WATER_Y - 168 + bob);
  ctx.stroke();
  ctx.fillStyle = "rgba(240,230,205,0.92)";
  ctx.beginPath();
  ctx.moveTo(884, WATER_Y - 148 + bob);
  ctx.quadraticCurveTo(838, WATER_Y - 108 + bob, 852, WATER_Y - 62 + bob);
  ctx.quadraticCurveTo(872, WATER_Y - 96 + bob, 878, WATER_Y - 104 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,44,30,0.75)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(892, WATER_Y - 168 + bob);
  ctx.quadraticCurveTo(760, WATER_Y - 96 + bob, 640, WATER_Y - 84 + bob);
  ctx.stroke();
  // Perched gulls on the two tallest ribs.
  for (const [gx, gy] of [[614, WATER_Y - 118], [730, WATER_Y - 126]]) {
    const y = gy + bob;
    ctx.fillStyle = "#f2f0e6";
    ctx.beginPath(); ctx.ellipse(gx, y, 15, 8, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + 13, y - 7, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e8913f";
    ctx.beginPath();
    ctx.moveTo(gx + 18, y - 7); ctx.lineTo(gx + 28, y - 5); ctx.lineTo(gx + 18, y - 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9db3a8";
    ctx.beginPath(); ctx.ellipse(gx - 2, y - 2, 10, 5, -0.3, 0, Math.PI * 2); ctx.fill();
  }
}

// Festival pier: bunting over the water, lantern strings, and stall
// roofs along the far bank. Warmer water, everything lit.
function drawFestival(ctx, state) {
  ctx.fillStyle = "rgba(146,84,36,0.13)";
  ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  const phase = phaseOf(state.clock);
  // Stall silhouettes on the far bank, striped roofs, warm windows.
  for (let i = 0; i < 4; i++) {
    const x = 452 + i * 122, w = 104, top = WATER_Y - 66 - (i % 2) * 14;
    ctx.fillStyle = phase === 4 ? "#2a2f3a" : "#4a3a30";
    ctx.fillRect(x, top + 26, w, WATER_Y - top - 22);
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = s % 2 ? "#f7ecd2" : (i % 2 ? "#14707c" : "#c94f30");
      ctx.beginPath();
      ctx.moveTo(x - 6 + s * (w + 12) / 6, top + 28);
      ctx.lineTo(x + w / 2, top);
      ctx.lineTo(x - 6 + (s + 1) * (w + 12) / 6, top + 28);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = phase >= 3 ? "#ffd166" : "rgba(255,214,140,0.75)";
    ctx.fillRect(x + 14, top + 40, 30, 24);
    ctx.fillRect(x + w - 44, top + 40, 30, 24);
  }
  // Two bunting strings sagging over the fishing water.
  const flagColours = ["#e4572e", "#f2a541", "#14707c", "#f7ecd2", "#3f9e5f"];
  for (const [x0, y0, x1, y1, sag] of [[330, 128, 930, 104, 74], [300, 196, 900, 176, 62]]) {
    ctx.strokeStyle = "rgba(34,48,43,0.8)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const t = (i + 0.5) / 18;
      const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
      const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      const sway = Math.sin(state.time * 2.2 + i * 1.3) * 3;
      ctx.fillStyle = flagColours[i % flagColours.length];
      ctx.beginPath();
      ctx.moveTo(px - 11, py);
      ctx.lineTo(px + 11, py);
      ctx.lineTo(px + sway, py + 24);
      ctx.closePath(); ctx.fill();
    }
  }
  // Lanterns on poles along the pier edge, lit from dusk.
  for (const lx of [392, 612, 832]) {
    ctx.strokeStyle = "#3c2f22";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, WATER_Y + 30); ctx.lineTo(lx, WATER_Y - 74); ctx.stroke();
    const lit = phase >= 3;
    if (lit) {
      const glow = ctx.createRadialGradient(lx, WATER_Y - 88, 4, lx, WATER_Y - 88, 56);
      glow.addColorStop(0, "rgba(255,196,96,0.55)");
      glow.addColorStop(1, "rgba(255,196,96,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, WATER_Y - 88, 56, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? "#ffc460" : "#e8d9b0";
    ctx.beginPath(); ctx.ellipse(lx, WATER_Y - 88, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(lx, WATER_Y - 88, 13, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx, WATER_Y - 104); ctx.lineTo(lx, WATER_Y - 72); ctx.stroke();
  }
}

// Foreground cattails framing both edges, taller and darker than the
// mid reeds: the scene gets a near layer the eye reads as depth.
function drawForegroundReeds(ctx, state) {
  const phase = phaseOf(state.clock);
  const dark = phase === 4 ? "#17301f" : "#2e4a2c";
  const mid = phase === 4 ? "#22402a" : "#47663a";
  const clumps = [
    { x: 6, n: 7, h: 300 }, { x: 44, n: 5, h: 238 },
    { x: SCENE_W - 52, n: 6, h: 286 }, { x: SCENE_W - 14, n: 5, h: 224 },
  ];
  for (const clump of clumps) {
    for (let i = 0; i < clump.n; i++) {
      const x = clump.x + i * 9 - clump.n * 4;
      const h = clump.h - ((i * 61) % 84);
      const sway = Math.sin(state.time * 1.1 + x * 0.05 + i) * 8;
      ctx.strokeStyle = i % 2 ? dark : mid;
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, 668);
      ctx.quadraticCurveTo(x + sway * 0.35, 668 - h * 0.62, x + sway, 668 - h);
      ctx.stroke();
      // Long leaf blade beside the stem.
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 668);
      ctx.quadraticCurveTo(x + (i % 2 ? 34 : -30), 668 - h * 0.55, x + (i % 2 ? 52 : -46) + sway, 668 - h * 0.82);
      ctx.stroke();
      if (i % 2 === 0) { // cattail head
        ctx.fillStyle = phase === 4 ? "#3a2a1c" : "#6b4426";
        ctx.save();
        ctx.translate(x + sway, 668 - h + 24);
        ctx.rotate(sway * 0.012);
        ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 27, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }
}

function drawJetty(ctx, state) {
  // Planks from the left bank to the angler's feet, posts into the
  // water, cross braces and rope between them.
  ctx.fillStyle = "#543d28";
  for (const px of [36, 150, 292]) ctx.fillRect(px, ANGLER.y + 12, 16, 196);
  ctx.strokeStyle = "#453222";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(44, ANGLER.y + 30); ctx.lineTo(158, ANGLER.y + 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(158, ANGLER.y + 30); ctx.lineTo(300, ANGLER.y + 118); ctx.stroke();
  ctx.strokeStyle = "rgba(232,243,236,0.5)";
  ctx.lineWidth = 2.6;
  for (const px of [44, 158, 300]) {
    ctx.beginPath(); ctx.ellipse(px, ANGLER.y + 74, 30, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(0, ANGLER.y, 334, 17);
  for (let x = 2; x < 330; x += 42) {
    ctx.fillStyle = (x / 42) % 2 ? "#85643f" : "#7a5a38";
    ctx.fillRect(x, ANGLER.y, 38, 8);
    ctx.strokeStyle = "rgba(60,40,22,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); // plank grain
    ctx.moveTo(x + 4, ANGLER.y + 4);
    ctx.quadraticCurveTo(x + 19, ANGLER.y + 2 + ((x * 7) % 4), x + 34, ANGLER.y + 4);
    ctx.stroke();
    ctx.fillStyle = "#3c2c1c"; // nail heads
    ctx.fillRect(x + 5, ANGLER.y + 11, 3, 3);
    ctx.fillRect(x + 31, ANGLER.y + 11, 3, 3);
  }
  ctx.fillStyle = "rgba(255,214,140,0.35)"; // dawn edge light on the deck
  ctx.fillRect(0, ANGLER.y, 334, 2.4);
  // Crates, a barrel and a coiled rope: a working jetty, not a stage.
  drawCrate(ctx, 238, ANGLER.y - 38, 46);
  drawCrate(ctx, 248, ANGLER.y - 74, 38);
  ctx.fillStyle = "#7d5a30"; // barrel
  ctx.beginPath();
  ctx.moveTo(296, ANGLER.y - 52);
  ctx.quadraticCurveTo(288, ANGLER.y - 26, 296, ANGLER.y);
  ctx.lineTo(326, ANGLER.y);
  ctx.quadraticCurveTo(334, ANGLER.y - 26, 326, ANGLER.y - 52);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#453222"; ctx.lineWidth = 3.4;
  for (const dy of [-44, -26, -8]) {
    ctx.beginPath(); ctx.moveTo(293, ANGLER.y + dy); ctx.lineTo(329, ANGLER.y + dy); ctx.stroke();
  }
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4.4; // rope coil
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(196, ANGLER.y - 4 - i * 3, 24 - i * 5, 7 - i, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // A gull keeping watch on the end post.
  const gx = 318, gy = ANGLER.y - 66 + Math.sin(state.time * 2.2) * 1.6;
  ctx.fillStyle = "#f3ead8";
  ctx.beginPath(); ctx.ellipse(gx, gy, 17, 9.5, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gx + 15, gy - 8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9db3a8";
  ctx.beginPath(); ctx.ellipse(gx - 3, gy - 2, 12, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath(); ctx.moveTo(gx + 21, gy - 8); ctx.lineTo(gx + 32, gy - 5.5); ctx.lineTo(gx + 21, gy - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#22302b";
  ctx.beginPath(); ctx.arc(gx + 17, gy - 10, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#543d28";
  ctx.fillRect(gx - 4, gy + 8, 9, 16);
  // The basket beside the angler, visibly full: bodies, tails, an eye.
  const bx = 92, by = ANGLER.y - 46;
  if (state.dayCaught > 0) {
    const basketFish = [
      ["#5d7d84", -0.5, 0], ["#c96f2e", 0.35, 22], ["#9db3a8", -0.15, 42],
      ["#d99a35", 0.55, 12], ["#4e8f7b", -0.65, 32],
    ];
    const shown = Math.min(basketFish.length, 1 + state.dayCaught);
    for (let i = 0; i < shown; i++) {
      const [colour, tilt, ox] = basketFish[i];
      ctx.save();
      ctx.translate(bx + 16 + ox, by + 4);
      ctx.rotate(tilt);
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.ellipse(0, -12, 10, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); // tail fin up
      ctx.moveTo(0, -34); ctx.lineTo(-13, -52); ctx.quadraticCurveTo(0, -44, 13, -52);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,248,226,0.75)";
      ctx.beginPath(); ctx.ellipse(3, -10, 4.5, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = "#a97c46";
  ctx.beginPath();
  ctx.moveTo(bx, by); ctx.lineTo(bx + 80, by); ctx.lineTo(bx + 69, by + 48); ctx.lineTo(bx + 11, by + 48);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7d5a30";
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx + 4, by + 13 + i * 12); ctx.lineTo(bx + 76, by + 13 + i * 12); ctx.stroke();
  }
  ctx.lineWidth = 2.2; // weave uprights
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(bx + 8 + i * 13, by + 2); ctx.lineTo(bx + 13 + i * 11, by + 46); ctx.stroke();
  }
  ctx.fillStyle = "#8a6535";
  ctx.fillRect(bx - 3, by - 5, 86, 8);
  // Lantern on its post, lit from dusk.
  const phase = phaseOf(state.clock);
  ctx.fillStyle = "#3c2f22";
  ctx.fillRect(48, ANGLER.y - 132, 8, 132);
  ctx.fillRect(48, ANGLER.y - 132, 40, 7);
  const lit = phase >= 3 || state.tools.lantern;
  if (lit) {
    const glow = ctx.createRadialGradient(84, ANGLER.y - 104, 4, 84, ANGLER.y - 104, 120);
    glow.addColorStop(0, "rgba(255,196,96,0.55)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-40, ANGLER.y - 230, 260, 260);
  }
  ctx.fillStyle = lit ? "#ffc460" : "#8a97a0";
  ctx.fillRect(72, ANGLER.y - 120, 24, 32);
  if (lit) { // flame heart
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.ellipse(84, ANGLER.y - 103, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#3c2f22";
  ctx.lineWidth = 3;
  ctx.strokeRect(72, ANGLER.y - 120, 24, 32);
  ctx.beginPath(); ctx.moveTo(84, ANGLER.y - 120); ctx.lineTo(84, ANGLER.y - 88); ctx.stroke();
  ctx.fillStyle = "#3c2f22"; // cap and base
  ctx.beginPath(); ctx.moveTo(68, ANGLER.y - 120); ctx.lineTo(84, ANGLER.y - 132); ctx.lineTo(100, ANGLER.y - 120); ctx.closePath(); ctx.fill();
  ctx.fillRect(70, ANGLER.y - 89, 28, 5);
}

function drawCrate(ctx, x, y, s) {
  ctx.fillStyle = "#96703f";
  ctx.fillRect(x, y, s, s * 0.82);
  ctx.strokeStyle = "#654a26";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, s, s * 0.82);
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.28); ctx.lineTo(x + s, y + s * 0.28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.56); ctx.lineTo(x + s, y + s * 0.56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 3, y + s * 0.8); ctx.lineTo(x + s - 3, y + 3); ctx.stroke();
}

export function rodBend(state) {
  const c = state.cast;
  if (!c) return 0.12 + Math.sin(state.time * 1.6) * 0.03;
  if (c.stage === "charge") return 0.12 + c.power * 0.55;
  if (c.stage === "fight") return 0.35 + c.tension / 100 * 0.75;
  if (c.stage === "bite") return 0.5;
  return 0.18;
}

function drawAngler(ctx, state) {
  const { x, y } = ANGLER;
  const bend = rodBend(state);
  const lean = bend * 14;
  // Shadow on the planks, then wader legs braced against the pull.
  ctx.fillStyle = "rgba(30,20,12,0.35)";
  ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 58, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2c3a34";
  ctx.lineWidth = 19;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 8, y - 80); ctx.quadraticCurveTo(x - 26, y - 44, x - 22, y - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 80); ctx.quadraticCurveTo(x + 34, y - 46, x + 32, y - 6); ctx.stroke();
  ctx.strokeStyle = "#41544a"; // wader highlight + knee patch
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 14, y - 72); ctx.quadraticCurveTo(x - 29, y - 44, x - 26, y - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 18, y - 72); ctx.quadraticCurveTo(x + 36, y - 46, x + 34, y - 14); ctx.stroke();
  ctx.fillStyle = "#1c2721"; // tall boots with a turned cuff
  ctx.fillRect(x - 38, y - 34, 27, 34);
  ctx.fillRect(x + 18, y - 34, 28, 34);
  ctx.fillStyle = "#33413c";
  ctx.fillRect(x - 40, y - 38, 31, 8);
  ctx.fillRect(x + 16, y - 38, 32, 8);
  ctx.fillRect(x - 42, y - 9, 36, 9);
  ctx.fillRect(x + 16, y - 9, 38, 9);
  // Oilskin coat: shaded back panel, lit front, folds, belt, pocket.
  const coat = () => {
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 72);
    ctx.quadraticCurveTo(x - 44, y - 170, x - 8 + lean, y - 190);
    ctx.quadraticCurveTo(x + 40 + lean, y - 188, x + 42, y - 118);
    ctx.quadraticCurveTo(x + 44, y - 84, x + 35, y - 72);
    ctx.closePath();
  };
  ctx.fillStyle = "#e8a13a";
  coat(); ctx.fill();
  ctx.save(); coat(); ctx.clip();
  ctx.fillStyle = "#c97f24"; // shadow side
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 196); ctx.lineTo(x - 2 + lean, y - 196);
  ctx.quadraticCurveTo(x - 14, y - 130, x - 8, y - 66); ctx.lineTo(x - 44, y - 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,220,150,0.5)"; // lit shoulder
  ctx.beginPath(); ctx.ellipse(x + 24 + lean, y - 168, 20, 30, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(146,92,26,0.65)"; // fold lines
  ctx.lineWidth = 3;
  for (const fx of [-22, -6, 12]) {
    ctx.beginPath();
    ctx.moveTo(x + fx + lean * 0.6, y - 176);
    ctx.quadraticCurveTo(x + fx - 5, y - 128, x + fx + 2, y - 80);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(120,74,20,0.8)";
  ctx.lineWidth = 2.6;
  coat(); ctx.stroke();
  ctx.fillStyle = "#8a5a1e"; // belt and buckle
  ctx.fillRect(x - 36, y - 96, 76, 11);
  ctx.fillStyle = "#f2c14e";
  ctx.fillRect(x + 8, y - 95, 13, 9);
  ctx.fillStyle = "#d98e2b"; // pocket flap
  ctx.fillRect(x - 28, y - 80, 24, 15);
  ctx.strokeStyle = "rgba(120,74,20,0.8)"; ctx.lineWidth = 2.2;
  ctx.strokeRect(x - 28, y - 80, 24, 15);
  ctx.fillStyle = "#7a4d16"; // coat buttons
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x + 26 + lean * 0.7, y - 162 + i * 24, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // Coral scarf at the throat, the one warm accent on the figure.
  ctx.fillStyle = "#c94f30";
  ctx.beginPath();
  ctx.moveTo(x - 12 + lean, y - 192);
  ctx.quadraticCurveTo(x + 14 + lean, y - 180, x + 30 + lean, y - 190);
  ctx.quadraticCurveTo(x + 28 + lean, y - 172, x + 12 + lean, y - 170);
  ctx.quadraticCurveTo(x - 8 + lean, y - 172, x - 12 + lean, y - 192);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // scarf tail
  ctx.moveTo(x + 16 + lean, y - 174); ctx.lineTo(x + 30 + lean, y - 140); ctx.lineTo(x + 17 + lean, y - 136);
  ctx.quadraticCurveTo(x + 12 + lean, y - 156, x + 16 + lean, y - 174);
  ctx.closePath(); ctx.fill();
  // Head in profile: nose, brow, beard, ear, watching the fish.
  const hx = x + 8 + lean, hy = y - 214;
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath();
  ctx.arc(hx, hy, 24, Math.PI * 0.55, Math.PI * 1.95);
  ctx.quadraticCurveTo(hx + 26, hy - 8, hx + 27, hy + 1);   // forehead to nose bridge
  ctx.lineTo(hx + 31, hy + 7);                              // nose tip
  ctx.quadraticCurveTo(hx + 24, hy + 11, hx + 25, hy + 15); // under the nose
  ctx.quadraticCurveTo(hx + 18, hy + 24, hx + 4, hy + 25);  // jaw
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4a30"; // beard along the jaw
  ctx.beginPath();
  ctx.moveTo(hx + 2, hy + 12);
  ctx.quadraticCurveTo(hx + 22, hy + 14, hx + 24, hy + 20);
  ctx.quadraticCurveTo(hx + 14, hy + 33, hx - 2, hy + 28);
  ctx.quadraticCurveTo(hx - 10, hy + 20, hx + 2, hy + 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b48c"; // ear
  ctx.beginPath(); ctx.ellipse(hx - 6, hy + 3, 5.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(146,92,60,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hx - 6, hy + 3, 3, -1, 1.4); ctx.stroke();
  ctx.fillStyle = "#22302b"; // eye, set on the fish
  ctx.beginPath(); ctx.arc(hx + 15, hy - 3, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4a30"; ctx.lineWidth = 3.4; ctx.lineCap = "round"; // brow
  ctx.beginPath(); ctx.moveTo(hx + 8, hy - 10); ctx.quadraticCurveTo(hx + 16, hy - 13, hx + 23, hy - 9); ctx.stroke();
  ctx.fillStyle = "rgba(217,122,74,0.55)"; // cheek warmth
  ctx.beginPath(); ctx.ellipse(hx + 12, hy + 8, 7, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  // Sou'wester: domed crown, wide brim, long flap down the back.
  ctx.fillStyle = "#d98e2b";
  ctx.beginPath();
  ctx.moveTo(hx - 30, hy - 12);
  ctx.quadraticCurveTo(hx - 34, hy + 22, hx - 26, hy + 34); // back flap
  ctx.quadraticCurveTo(hx - 14, hy + 26, hx - 13, hy - 8);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 2, hy - 14, 26, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath(); ctx.ellipse(hx + 4, hy - 14, 42, 8.5, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(120,74,20,0.75)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(hx + 4, hy - 14, 42, 8.5, -0.06, 0.15, Math.PI - 0.4); ctx.stroke();
  ctx.fillStyle = "#8a5a1e"; // hat band
  ctx.fillRect(hx - 24, hy - 22, 52, 7);
  // Arms to the rod grip, sleeves shaded, both hands on the cork.
  const grip = { x: x + 74 + lean, y: y - 148 };
  ctx.strokeStyle = "#d98e2b";
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(x + 14 + lean, y - 156); ctx.quadraticCurveTo(x + 50, y - 128, grip.x - 18, grip.y + 18); ctx.stroke();
  ctx.strokeStyle = "#e8a13a";
  ctx.beginPath(); ctx.moveTo(x + 24 + lean, y - 174); ctx.quadraticCurveTo(x + 64, y - 162, grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = "rgba(255,220,150,0.55)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 26 + lean, y - 180); ctx.quadraticCurveTo(x + 64, y - 169, grip.x - 2, grip.y - 6); ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 18, grip.y + 18, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(146,92,60,0.85)"; ctx.lineWidth = 2.2; // fingers
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(grip.x - 2 + i * 4, grip.y + 2, 4.4, 0.4, 2.4); ctx.stroke();
  }
  // The rod: a long curve that bends harder as tension climbs.
  const tip = { x: ROD_TIP.x + bend * 26, y: ROD_TIP.y + bend * 58 };
  state.rodTipNow = tip;
  ctx.strokeStyle = "#4a3421";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 34, grip.y + 30);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 118, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#7d5a30";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 34, grip.y + 30);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 118, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = "#8a97a0";
  ctx.beginPath(); ctx.arc(grip.x - 8, grip.y + 22, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33413c";
  ctx.beginPath(); ctx.arc(grip.x - 8, grip.y + 22, 4.5, 0, Math.PI * 2); ctx.fill();
}

// How big the hooked fish draws: heavy fish fill the frame, because
// the fight is the cover. Capped so a legend stays inside the scene.
function fightFishLength(c) {
  return Math.min((96 + Math.min(c.kg, 16) * 10) * c.species.len * 1.52, 362);
}

function drawLineAndCatch(ctx, state) {
  const c = state.cast;
  const end = lineEnd(state);
  const tip = state.rodTipNow || ROD_TIP;
  if (end) {
    const taut = c && (c.stage === "fight" || c.stage === "bite");
    // The line ends at the fish's mouth, not its middle, and a taut
    // line is drawn dark and thick so it reads against sky and water.
    let target = end;
    if (c && c.stage === "fight") {
      const len = fightFishLength(c);
      const angle = -0.34 + Math.sin(state.time * 7) * 0.18;
      target = {
        x: end.x - len * 0.52 * Math.cos(angle),
        y: end.y - len * 0.52 * Math.sin(angle),
      };
    }
    if (taut) {
      ctx.strokeStyle = "rgba(247,236,210,0.8)";
      ctx.lineWidth = 6.4;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(target.x, target.y); ctx.stroke();
      ctx.strokeStyle = "#16232a";
      ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(target.x, target.y); ctx.stroke();
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + 26, end.x, end.y);
      ctx.stroke();
    }
  }
  if (!c) return;
  if (c.stage === "fly") {
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.arc(end.x, end.y, 7, 0, Math.PI * 2); ctx.fill();
  } else if (c.stage === "wait" || c.stage === "bite") {
    // Bobber: red over white, and a shout when the fish takes it.
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.arc(end.x, end.y - 4, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#f7ecd2";
    ctx.beginPath(); ctx.arc(end.x, end.y - 4, 11, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(232,243,236,0.7)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(end.x, WATER_Y + 8, 20 + i * 16 + Math.sin(state.time * 3 + i) * 4, 5 + i * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (c.stage === "bite") {
      ctx.fillStyle = "#e4572e";
      ctx.font = "900 64px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("!", end.x, WATER_Y - 56);
      ctx.font = "800 25px Trebuchet MS, Verdana, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#22302b";
      ctx.lineWidth = 5;
      ctx.strokeText("STRIKE!", end.x, WATER_Y - 18);
      ctx.fillText("STRIKE!", end.x, WATER_Y - 18);
    }
  } else if (c.stage === "fight") {
    const len = fightFishLength(c);
    const angle = -0.34 + Math.sin(state.time * 7) * 0.18;
    // The fish reflected in the surface it just broke, wavering.
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.translate(Math.sin(state.time * 3.1) * 5, 0);
    drawFish(ctx, c.species, end.x, WATER_Y + 44, len * 0.94, -angle, true,
      { scaleY: -0.55 });
    ctx.restore();
    drawSplashCrown(ctx, end.x - len * 0.18, WATER_Y + 10, len, state.time);
    drawFish(ctx, c.species, end.x, end.y, len, angle, true,
      { outline: true, brightBelly: true });
    ctx.strokeStyle = "rgba(232,243,236,0.85)";
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.9 - i * 0.28;
      ctx.beginPath();
      ctx.ellipse(end.x, WATER_Y + 12 + i * 7, len * (0.58 + i * 0.17), 12 + i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    drawWeightCallout(ctx, c, end, len);
  }
}

// The crown of water where the fish breaks out: rounded droplets
// thrown up in an arc over a foam collar, sized to the fish so a
// legend throws a bigger crown. No spikes: a row of white triangles
// under the fish reads as teeth, not water.
function drawSplashCrown(ctx, x, y, len, time) {
  const w = len * 0.52;
  // Foam collar where the body leaves the water.
  ctx.fillStyle = "rgba(240,248,244,0.88)";
  for (let i = 0; i < 11; i++) {
    const t = i / 10 - 0.5;
    const bx = x + t * w * 2.05;
    const rx = (15 - Math.abs(t) * 12) * (0.72 + len / 420);
    ctx.beginPath();
    ctx.ellipse(bx, y + 2 + Math.sin(time * 7 + i * 1.9) * 1.6, rx, rx * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Droplets on the arc: fat ellipses leaning outward, each capped
  // by a round bead, tallest over the middle of the fish.
  for (let i = 0; i < 13; i++) {
    const t = i / 12 - 0.5;
    const bx = x + t * w * 1.95;
    const h = (20 + Math.cos(t * Math.PI) * 40) * (0.72 + len / 340)
      + Math.sin(time * 9 + i * 2.1) * 4;
    const r = (7.5 - Math.abs(t) * 5) * (0.8 + len / 520);
    ctx.fillStyle = "rgba(240,248,244,0.82)";
    ctx.beginPath();
    ctx.ellipse(bx + t * 16, y - h * 0.46, r, h * 0.5, t * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(246,251,248,0.95)";
    ctx.beginPath();
    ctx.arc(bx + t * 34, y - h, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const t = i / 15 - 0.5;
    const dx = x + t * w * 2.3 + Math.sin(i * 7.3) * 12;
    const dy = y - (18 + Math.cos(t * Math.PI) * 74) * (0.7 + len / 360)
      - ((i * 37) % 26);
    ctx.beginPath();
    ctx.arc(dx, dy, 2.6 + ((i * 29) % 4), 0, Math.PI * 2);
    ctx.fill();
  }
  // Droplet arcs flung off the tail and head, drawn as dotted trails.
  ctx.fillStyle = "rgba(240,248,244,0.92)";
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const dx = x + dir * (w * 0.72 + t * len * 0.42);
      const dy = y - Math.sin(t * Math.PI) * len * 0.34 - t * 8;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.6 - t * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The weight, set big beside the fish: the number the fight is about.
function drawWeightCallout(ctx, c, end, len) {
  const label = c.kg.toFixed(1) + " kg!";
  ctx.font = "900 40px Georgia, serif";
  const w = ctx.measureText(label).width + 40;
  const x = Math.min(end.x + len * 0.3, SCENE_W - w - 14);
  const y = Math.max(end.y - len * 0.52, 178);
  ctx.save();
  ctx.translate(x + w / 2, y + 27);
  ctx.rotate(-0.045);
  ctx.fillStyle = "rgba(16,34,46,0.94)";
  ctx.strokeStyle = "#f2a541";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 10, -27);
  ctx.arcTo(w / 2, -27, w / 2, 27, 10);
  ctx.arcTo(w / 2, 27, -w / 2, 27, 10);
  ctx.arcTo(-w / 2, 27, -w / 2, -27, 10);
  ctx.arcTo(-w / 2, -27, w / 2, -27, 10);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 0, 3);
  ctx.restore();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
}

// One fish, drawn from its species colours and pattern. flip faces left,
// toward the angler who is about to ruin its afternoon. opts: outline
// and brightBelly for the fight frame, scaleY to squash a fish into a
// logbook card without shrinking its length away.
export function drawFish(ctx, species, x, y, length, angle, flip, opts) {
  const o = opts || {};
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.scale(flip ? -1 : 1, o.scaleY || 1);
  const L = length, H = length * 0.42;
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(-L * 0.46, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.58, L * 0.34, -H * 0.34);
    ctx.quadraticCurveTo(L * 0.54, -H * 0.08, L * 0.54, 0);
    ctx.quadraticCurveTo(L * 0.54, H * 0.14, L * 0.3, H * 0.36);
    ctx.quadraticCurveTo(-L * 0.12, H * 0.56, -L * 0.46, 0);
    ctx.closePath();
  };
  // Tail.
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.68, -H * 0.62);
  ctx.quadraticCurveTo(-L * 0.56, 0, -L * 0.68, H * 0.62);
  ctx.closePath(); ctx.fill();
  if (o.outline) {
    ctx.strokeStyle = "#16232a";
    ctx.lineWidth = Math.max(3, L * 0.026);
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  // Body.
  const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  g.addColorStop(0, species.body);
  g.addColorStop(o.brightBelly ? 0.52 : 0.72, species.body);
  g.addColorStop(o.brightBelly ? 0.84 : 1, species.belly);
  if (o.brightBelly) g.addColorStop(1, "#fff8e2");
  ctx.fillStyle = g;
  bodyPath(); ctx.fill();
  ctx.save();
  bodyPath(); ctx.clip();
  drawPattern(ctx, species, L, H);
  if (L > 110) {
    // Scale rows: overlapping arcs that catch the light, only on the
    // big fight fish and popup, where there is room to read them.
    ctx.strokeStyle = "rgba(255,250,232,0.34)";
    ctx.lineWidth = Math.max(1.8, L * 0.011);
    const sr = L * 0.052;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 9; col++) {
        const sx = -L * 0.38 + col * sr * 1.55 + (row % 2) * sr * 0.78;
        const sy = -H * 0.36 + row * sr * 1.18;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.strokeStyle = "rgba(20,40,44,0.3)"; // lateral line
    ctx.lineWidth = Math.max(2, L * 0.013);
    ctx.beginPath();
    ctx.moveTo(-L * 0.44, -H * 0.02);
    ctx.quadraticCurveTo(0, -H * 0.12, L * 0.3, -H * 0.04);
    ctx.stroke();
  }
  ctx.restore();
  if (o.outline) {
    ctx.strokeStyle = "#16232a";
    ctx.lineWidth = Math.max(3.4, L * 0.03);
    ctx.lineJoin = "round";
    bodyPath(); ctx.stroke();
  }
  // Dorsal and side fins.
  ctx.fillStyle = species.body;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(-L * 0.08, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.08, -H * 0.86, L * 0.24, -H * 0.38);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.08, H * 0.18);
  ctx.quadraticCurveTo(L * 0.2, H * 0.52, L * 0.3, H * 0.2);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  if (L > 110) {
    // Fin rays and a forked, rayed tail on the big fish.
    ctx.strokeStyle = "rgba(20,40,44,0.4)";
    ctx.lineWidth = Math.max(1.8, L * 0.012);
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      ctx.beginPath();
      ctx.moveTo(-L * 0.04 + t * L * 0.22, -H * 0.4);
      ctx.quadraticCurveTo(L * 0.02 + t * L * 0.16, -H * 0.66, L * 0.05 + t * L * 0.15, -H * (0.84 - t * 0.3));
      ctx.stroke();
      ctx.beginPath(); // tail rays
      ctx.moveTo(-L * 0.44, 0);
      ctx.lineTo(-L * 0.66, -H * 0.58 + t * H * 1.16);
      ctx.stroke();
    }
  }
  // Gill curve doubled, eye, mouth.
  ctx.strokeStyle = "rgba(20,34,38,0.45)";
  ctx.lineWidth = Math.max(2, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  if (L > 110) {
    ctx.strokeStyle = "rgba(20,34,38,0.28)";
    ctx.beginPath();
    ctx.arc(L * 0.24, 0, H * 0.38, -1.05, 1.05);
    ctx.stroke();
  }
  ctx.fillStyle = "#16232a";
  ctx.beginPath(); ctx.arc(L * 0.4, -H * 0.12, Math.max(3, L * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(L * 0.415, -H * 0.16, Math.max(1.2, L * 0.016), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,34,38,0.6)";
  ctx.beginPath();
  ctx.moveTo(L * 0.54, H * 0.04);
  ctx.quadraticCurveTo(L * 0.46, H * 0.12, L * 0.4, H * 0.1);
  ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, species, L, H) {
  const p = species.pattern;
  if (p === "bands") {
    ctx.fillStyle = "rgba(20,40,44,0.4)";
    for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.3 + i * L * 0.18, -H * 0.6, L * 0.07, H * 1.2);
  } else if (p === "stripes") {
    ctx.strokeStyle = "rgba(20,40,44,0.35)";
    ctx.lineWidth = Math.max(2, L * 0.025);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.4, -H * 0.2 + i * H * 0.2);
      ctx.quadraticCurveTo(0, -H * 0.3 + i * H * 0.2, L * 0.36, -H * 0.16 + i * H * 0.2);
      ctx.stroke();
    }
  } else if (p === "spots") {
    ctx.fillStyle = "rgba(20,40,44,0.45)";
    for (let i = 0; i < 14; i++) {
      const x = -L * 0.36 + ((i * 53) % 70) / 100 * L;
      const y = -H * 0.34 + ((i * 37) % 60) / 100 * H;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2, L * 0.028), 0, Math.PI * 2); ctx.fill();
    }
  } else if (p === "patches") {
    ctx.fillStyle = "rgba(228,87,46,0.75)";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-L * 0.24 + i * L * 0.2, (i % 2 ? -1 : 1) * H * 0.16, L * 0.11, H * 0.24, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "glow") {
    ctx.fillStyle = "rgba(255,230,150,0.9)";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.34 + i * L * 0.12, H * 0.05, Math.max(2.4, L * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "plates") {
    ctx.strokeStyle = "rgba(90,64,20,0.55)";
    ctx.lineWidth = Math.max(2, L * 0.03);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.16, 0, H * 0.3, -1.2, 1.2);
      ctx.stroke();
    }
  } else if (p === "whiskers") {
    ctx.strokeStyle = "rgba(20,30,34,0.7)";
    ctx.lineWidth = Math.max(2, L * 0.02);
    for (const dy of [-0.08, 0.1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, H * dy);
      ctx.quadraticCurveTo(L * 0.72, H * (dy - 0.12), L * 0.86, H * (dy - 0.3));
      ctx.stroke();
    }
  }
}

function drawParticles(ctx, state) {
  if (!state.particles) return;
  ctx.fillStyle = "rgba(240,248,244,0.9)";
  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
