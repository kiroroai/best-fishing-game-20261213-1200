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
  drawHills(ctx, sky);
  drawWater(ctx, state, sky);
  if (state.spot === "marsh") drawReeds(ctx, state);
  if (state.spot === "channel") drawBuoys(ctx, state);
  drawJetty(ctx, state);
  drawAngler(ctx, state);
  drawLineAndCatch(ctx, state);
  drawParticles(ctx, state);
}

function drawSky(ctx, state, sky) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.62, sky.mid);
  g.addColorStop(1, sky.low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // Sun or moon, low and large at the day's edges.
  const phase = phaseOf(state.clock);
  const sunX = phase === 0 ? 700 : phase === 3 ? 640 : phase === 4 ? 760 : 730;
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
    for (let i = 0; i < 46; i++) {
      const x = (i * 173) % SCENE_W, y = (i * 89) % 240;
      ctx.globalAlpha = 0.35 + ((i * 37) % 10) / 16;
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // Gulls, three strokes each, drifting with the clock.
  ctx.strokeStyle = phase === 4 ? "#9db8c4" : "#33424a";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const x = ((state.time * 14 + i * 260) % (SCENE_W + 120)) - 60;
    const y = 86 + i * 34 + Math.sin(state.time * 1.4 + i) * 6;
    const flap = Math.sin(state.time * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 6, x, y);
    ctx.quadraticCurveTo(x + 4, y - 6, x + 13, y + flap);
    ctx.stroke();
  }
}

function drawHills(ctx, sky) {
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
  // Far jetty posts and a moored boat silhouette.
  ctx.fillStyle = "rgba(20,34,38,0.75)";
  for (let i = 0; i < 6; i++) ctx.fillRect(596 + i * 34, 300, 5, 34);
  ctx.beginPath();
  ctx.moveTo(806, 318); ctx.lineTo(892, 318); ctx.lineTo(874, 334); ctx.lineTo(822, 334);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(846, 282, 4, 38);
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
  const pathX = phase === 0 ? 700 : phase === 3 ? 640 : 730;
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
  // Depth bands the lure can be fished at. The active one gets a
  // solid amber marker big enough to read at thumbnail size.
  ctx.textAlign = "left";
  const labels = ["surface", "midwater", "deep"];
  for (let d = 0; d < 3; d++) {
    const y = WATER_Y + 46 + d * 92;
    if (state.depth === d && state.mode === "play") {
      ctx.fillStyle = "#f2a541";
      ctx.beginPath();
      ctx.moveTo(SCENE_W - 126, y - 9); ctx.lineTo(SCENE_W - 108, y); ctx.lineTo(SCENE_W - 126, y + 9);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(16,34,46,0.88)";
      ctx.fillRect(SCENE_W - 104, y - 15, 96, 30);
      ctx.strokeStyle = "#f2a541";
      ctx.lineWidth = 2.4;
      ctx.strokeRect(SCENE_W - 104, y - 15, 96, 30);
      ctx.fillStyle = "#ffd166";
      ctx.font = "800 17px Trebuchet MS, Verdana, sans-serif";
      ctx.fillText(labels[d], SCENE_W - 94, y + 6);
    } else {
      ctx.fillStyle = "rgba(247,236,210,0.5)";
      ctx.font = "600 13px Trebuchet MS, Verdana, sans-serif";
      ctx.fillText(labels[d], SCENE_W - 92, y);
    }
  }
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

function drawJetty(ctx, state) {
  // Planks from the left bank to the angler's feet, posts into the water.
  ctx.fillStyle = "#6e4f33";
  ctx.fillRect(0, ANGLER.y, 330, 16);
  ctx.fillStyle = "#85643f";
  for (let x = 4; x < 326; x += 42) ctx.fillRect(x, ANGLER.y, 36, 6);
  ctx.fillStyle = "#543d28";
  for (const px of [36, 150, 292]) ctx.fillRect(px, ANGLER.y + 12, 16, 190);
  // The basket beside the angler, fish tails up when it holds fish.
  const bx = 96, by = ANGLER.y - 44;
  ctx.fillStyle = "#a97c46";
  ctx.beginPath();
  ctx.moveTo(bx, by); ctx.lineTo(bx + 74, by); ctx.lineTo(bx + 64, by + 46); ctx.lineTo(bx + 10, by + 46);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7d5a30";
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx + 4, by + 12 + i * 12); ctx.lineTo(bx + 70, by + 12 + i * 12); ctx.stroke();
  }
  if (state.dayCaught > 0) {
    ctx.fillStyle = "#9db3a8";
    for (let i = 0; i < Math.min(3, state.dayCaught); i++) {
      ctx.beginPath();
      ctx.moveTo(bx + 18 + i * 18, by + 2);
      ctx.lineTo(bx + 8 + i * 18, by - 20);
      ctx.lineTo(bx + 30 + i * 18, by - 18);
      ctx.closePath(); ctx.fill();
    }
  }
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
  ctx.strokeStyle = "#3c2f22";
  ctx.lineWidth = 3;
  ctx.strokeRect(72, ANGLER.y - 120, 24, 32);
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
  // Legs and boots.
  ctx.strokeStyle = "#33413c";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 6, y - 78); ctx.lineTo(x - 20, y - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, y - 78); ctx.lineTo(x + 30, y - 4); ctx.stroke();
  ctx.fillStyle = "#22302b";
  ctx.fillRect(x - 36, y - 10, 30, 10);
  ctx.fillRect(x + 18, y - 10, 32, 10);
  // Oilskin coat, big enough to read at thumbnail size.
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 74);
  ctx.quadraticCurveTo(x - 40, y - 168, x - 6 + lean, y - 188);
  ctx.quadraticCurveTo(x + 38 + lean, y - 186, x + 40, y - 120);
  ctx.quadraticCurveTo(x + 42, y - 86, x + 34, y - 74);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c97f24";
  ctx.fillRect(x - 34, y - 92, 72, 9);
  // Head and sou'wester hat.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(x + 6 + lean, y - 212, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d98e2b";
  ctx.beginPath(); ctx.arc(x + 6 + lean, y - 222, 27, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 30 + lean, y - 226, 76, 9);
  ctx.fillStyle = "#22302b";
  ctx.beginPath(); ctx.arc(x + 18 + lean, y - 210, 3.4, 0, Math.PI * 2); ctx.fill();
  // Arms to the rod grip.
  const grip = { x: x + 74 + lean, y: y - 148 };
  ctx.strokeStyle = "#e8a13a";
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x + 22 + lean, y - 172); ctx.quadraticCurveTo(x + 62, y - 160, grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14 + lean, y - 158); ctx.quadraticCurveTo(x + 52, y - 132, grip.x - 16, grip.y + 16); ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 9, 0, Math.PI * 2); ctx.fill();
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
  return Math.min((96 + Math.min(c.kg, 16) * 10) * c.species.len * 1.36, 332);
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
    drawSplashCrown(ctx, end.x - len * 0.18, WATER_Y + 10, len, state.time);
    drawFish(ctx, c.species, end.x, end.y, len, angle, true,
      { outline: true, brightBelly: true });
    ctx.strokeStyle = "rgba(232,243,236,0.85)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(end.x, WATER_Y + 12, len * 0.58, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawWeightCallout(ctx, c, end, len);
  }
}

// The crown of water where the fish breaks out: white spikes and
// droplets, sized to the fish so a legend throws a bigger crown.
function drawSplashCrown(ctx, x, y, len, time) {
  const w = len * 0.52;
  ctx.fillStyle = "rgba(240,248,244,0.94)";
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    const bx = x + t * w * 1.9;
    const h = (22 + Math.cos(t * Math.PI) * 36) * (0.72 + len / 340)
      + Math.sin(time * 9 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 13, y);
    ctx.quadraticCurveTo(bx - 3, y - h * 0.7, bx + t * 40, y - h);
    ctx.quadraticCurveTo(bx + 7, y - h * 0.62, bx + 14, y);
    ctx.closePath(); ctx.fill();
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
  // Gill curve, eye, mouth.
  ctx.strokeStyle = "rgba(20,34,38,0.45)";
  ctx.lineWidth = Math.max(2, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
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
