// Twinlight Atelier — spot the difference across 144 scene forms.
// Full-bleed paired scenes, narrow HUD strips, no side panels.
// Core twist: Vesper foreshadows the next two differences (NEXT -> THEN),
// and every choice carries an exact PLAN forecast before you commit.
import {
  WORLDS, SEASONS, LIGHTS, FAMILIES, DIFFERENCE_KINDS, ACHIEVEMENTS,
  SCENE_FORMS, DIFF_FORMS, CAMPAIGN_ECHOES, sceneLabel, mulberry,
} from "./data.js";
import { VIEW, PANEL, paintPanel, drawFoundMarks, scatterObjects, glyphFor } from "./paint.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("stage");
const g = canvas.getContext("2d");

const HINT_COST = 150;
const MISS_COST = 40;
const ECHO_VALUE = 120;

const state = {
  screen: "play", // play | worlds | codex | choice
  worldIdx: 0, seasonIdx: 2, lightIdx: 2,
  sceneNo: 9, scenesTotal: 12,
  found: new Set(), score: 4820, banked: 12400, carried: 840,
  timeLeft: 96, streak: 5, misses: 2, hintsUsed: 1,
  message: "", autopsy: "", hintIdx: -1, tick: 0,
};

function buildScene(worldIdx, seasonIdx, lightIdx, sceneNo) {
  const seed = 1000 + worldIdx * 131 + seasonIdx * 17 + lightIdx * 7 + sceneNo * 101;
  const rnd = mulberry(seed ^ 0xbeef);
  const families = [...FAMILIES].sort(() => rnd() - 0.5).slice(0, 18);
  const objects = scatterObjects(families, seed, 18);
  const diffCount = 12;
  const order = objects.map((_, i) => i).sort(() => rnd() - 0.5);
  const diffs = new Map();
  for (let i = 0; i < diffCount; i++) {
    diffs.set(order[i], DIFFERENCE_KINDS[Math.floor(rnd() * DIFFERENCE_KINDS.length)]);
  }
  return {
    seed, hue: WORLDS[worldIdx].hue, lightIdx, objects, diffs,
    label: sceneLabel(worldIdx, seasonIdx, lightIdx),
    keeper: WORLDS[worldIdx].keeper,
  };
}

let scene = buildScene(state.worldIdx, state.seasonIdx, state.lightIdx, state.sceneNo);
// Demo/late-game opening state: 7 of 12 already found, priced choice pending.
[...scene.diffs.keys()].slice(0, 7).forEach((i) => state.found.add(i));

function remaining() {
  return [...scene.diffs.keys()].filter((i) => !state.found.has(i));
}

// Vesper's two-step foreshadow, bound to objects in the scene.
function foreshadow() {
  const rest = remaining();
  return rest.slice(0, 2).map((i) => ({
    idx: i,
    text: `${scene.objects[i].family} will be ${scene.diffs.get(i)}`,
  }));
}

// Exact PLAN forecast: engine-computed consequences, priced alternatives.
function planLines() {
  const rest = remaining().length;
  const hintNet = ECHO_VALUE - HINT_COST;
  const bankNow = state.carried;
  const pushGain = rest * ECHO_VALUE;
  const pushRisk = Math.round(state.carried * 0.35);
  return [
    `PLAN hint −${HINT_COST} → echo +${ECHO_VALUE} (net ${hintNet})`,
    `BANK locks ${bankNow} | PUSH +${pushGain}, miss −${pushRisk} carried, −${MISS_COST} pts`,
  ];
}

function brick(x, y, big, small) {
  g.fillStyle = "rgba(38,28,72,0.95)";
  g.beginPath(); g.roundRect(x, y, 148, 46, 9); g.fill();
  g.strokeStyle = "rgba(255,217,77,0.55)"; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = "#ffd94d";
  g.font = "bold 21px system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(big, x + 74, y + 17);
  g.fillStyle = "#cfc4f5";
  g.font = "600 10.5px system-ui, sans-serif";
  g.fillText(small.toUpperCase(), x + 74, y + 36);
}

function drawHud() {
  // Narrow top strip: slogan, scene, progress fractions on both sides.
  g.fillStyle = "#191233";
  g.fillRect(0, 0, VIEW.w, VIEW.hudTop);
  g.fillStyle = "#ffe9b8";
  g.font = "bold 19px Georgia, serif";
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("Twinlight Atelier — every echo hides twice", 16, 20);
  g.font = "600 12.5px system-ui, sans-serif";
  g.fillStyle = "#b7a8e8";
  g.fillText(`${scene.label} · keeper ${scene.keeper}`, 16, 41);
  g.textAlign = "right";
  g.fillStyle = "#ffd94d";
  g.font = "bold 17px system-ui, sans-serif";
  g.fillText(`FOUND ${state.found.size}/${scene.diffs.size} · ${remaining().length} STILL HIDING`, VIEW.w - 16, 20);
  g.font = "600 12.5px system-ui, sans-serif";
  g.fillStyle = "#b7a8e8";
  g.fillText(
    `Scene ${state.sceneNo}/${state.scenesTotal} · Score ${state.score} · Banked ${state.banked} · ` +
    `Carried ${state.carried} · ${state.timeLeft}s · Streak ×${state.streak}`,
    VIEW.w - 16, 41,
  );

  // Narrow bottom strip: PLAN forecast + number bricks from the tables.
  const by = VIEW.h - VIEW.hudBottom;
  g.fillStyle = "#191233";
  g.fillRect(0, by, VIEW.w, VIEW.hudBottom);
  const [planA, planB] = planLines();
  g.textAlign = "left";
  g.fillStyle = "#9fe8c1";
  g.font = "600 13.5px ui-monospace, monospace";
  g.fillText(planA, 16, by + 16);
  g.fillStyle = "#ffc4d6";
  g.fillText(planB, 16, by + 36);
  const bricks = [
    [String(SCENE_FORMS), "scene forms"],
    [String(DIFF_FORMS), "diff forms"],
    [String(CAMPAIGN_ECHOES), "campaign echoes"],
    [String(ACHIEVEMENTS.length), "achievements"],
    [String(WORLDS.length), "worlds"],
  ];
  bricks.forEach(([big, small], i) => brick(452 + i * 162, by + 9, big, small));
}

function drawForeshadow(leftSpots, rightSpots) {
  const [next, then] = foreshadow();
  const tags = [["NEXT", next], ["THEN", then]];
  for (const [word, item] of tags) {
    if (!item) continue;
    const p = rightSpots[item.idx];
    if (!p) continue;
    g.save();
    g.font = "700 12px system-ui, sans-serif";
    const label = `${word}: ${item.text}`;
    const tw = g.measureText(label).width + 18;
    const tx = Math.min(Math.max(p.cx - tw / 2, PANEL.rightX + 6), PANEL.rightX + PANEL.w - tw - 6);
    const ty = Math.max(p.cy - p.r - 44, PANEL.y + 8);
    g.strokeStyle = "rgba(159,232,193,0.8)";
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(p.cx, p.cy - p.r - 4); g.lineTo(tx + tw / 2, ty + 24); g.stroke();
    g.fillStyle = "rgba(14,40,30,0.92)";
    g.beginPath(); g.roundRect(tx, ty, tw, 24, 12); g.fill();
    g.strokeStyle = "#9fe8c1"; g.stroke();
    g.fillStyle = "#d9ffe9";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, tx + tw / 2, ty + 12);
    g.restore();
  }
  void leftSpots;
}

function drawMessage() {
  const text = state.autopsy || state.message;
  if (!text) return;
  g.save();
  g.font = "600 14px system-ui, sans-serif";
  const tw = g.measureText(text).width + 28;
  const x = 640 - tw / 2;
  const y = PANEL.y + PANEL.h - 44;
  g.fillStyle = state.autopsy ? "rgba(74,20,32,0.94)" : "rgba(24,16,44,0.92)";
  g.beginPath(); g.roundRect(x, y, tw, 30, 15); g.fill();
  g.strokeStyle = state.autopsy ? "#ff8fab" : "#ffd94d"; g.lineWidth = 1.6; g.stroke();
  g.fillStyle = "#fff3d6";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 640, y + 15);
  g.restore();
}

function drawPlay() {
  const leftSpots = paintPanel(g, scene, "left");
  const rightSpots = paintPanel(g, scene, "right");
  drawFoundMarks(g, scene, leftSpots, rightSpots, state.found);
  drawForeshadow(leftSpots, rightSpots);
  if (state.hintIdx >= 0 && rightSpots[state.hintIdx]) {
    const p = rightSpots[state.hintIdx];
    const pulse = 1 + Math.sin(state.tick / 6) * 0.12;
    g.save();
    g.strokeStyle = "#9fe8c1"; g.lineWidth = 3;
    g.beginPath(); g.arc(p.cx, p.cy, (p.r + 14) * pulse, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  drawMessage();
  drawHud();
  return { leftSpots, rightSpots };
}

function panelCard(x, y, w, h, title, lines) {
  g.fillStyle = "rgba(28,20,58,0.96)";
  g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
  g.strokeStyle = "rgba(255,217,77,0.6)"; g.lineWidth = 2; g.stroke();
  g.fillStyle = "#ffe9b8";
  g.font = "bold 20px Georgia, serif";
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText(title, x + 20, y + 28);
  g.font = "600 14px system-ui, sans-serif";
  g.fillStyle = "#d8cdf8";
  lines.forEach((line, i) => g.fillText(line, x + 20, y + 62 + i * 24));
}

function drawWorlds() {
  paintPanel(g, scene, "left");
  paintPanel(g, scene, "right");
  const lines = WORLDS.map((w, i) =>
    `${i === state.worldIdx ? "▶" : "·"} ${w.name} — ${w.keeper} · ` +
    `${SEASONS.length} seasons × ${LIGHTS.length} lights = ${SEASONS.length * LIGHTS.length} forms`);
  panelCard(290, 120, 700, 470, `Twelve worlds · ${SCENE_FORMS} scene forms`, lines);
  drawHud();
}

function drawCodex() {
  paintPanel(g, scene, "left");
  paintPanel(g, scene, "right");
  g.fillStyle = "rgba(28,20,58,0.96)";
  g.beginPath(); g.roundRect(190, 96, 900, 500, 14); g.fill();
  g.strokeStyle = "rgba(255,217,77,0.6)"; g.lineWidth = 2; g.stroke();
  g.fillStyle = "#ffe9b8";
  g.font = "bold 20px Georgia, serif";
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText(`Codex — ${FAMILIES.length} families × ${DIFFERENCE_KINDS.length} kinds = ${DIFF_FORMS} difference forms`, 220, 128);
  FAMILIES.forEach((fam, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const x = 240 + col * 108;
    const y = 190 + row * 96;
    g.font = "44px 'Segoe UI Emoji', sans-serif";
    g.textAlign = "center";
    g.fillText(glyphFor(fam), x, y);
    g.font = "600 12px system-ui, sans-serif";
    g.fillStyle = "#d8cdf8";
    g.fillText(fam, x, y + 36);
    g.fillStyle = "#ffe9b8";
  });
  g.font = "600 13px system-ui, sans-serif";
  g.fillStyle = "#b7a8e8";
  g.textAlign = "left";
  g.fillText(`Kinds: ${DIFFERENCE_KINDS.join(" · ")}`, 220, 578);
  drawHud();
}

function drawChoice() {
  drawPlay();
  const rest = remaining().length;
  const lines = [
    `BANK: lock ${state.carried} carried echoes now. Certain. Score stays ${state.score}.`,
    `PUSH: ${rest} echoes remain worth ${rest * ECHO_VALUE}. Each miss forfeits ` +
      `${Math.round(state.carried * 0.35)} carried and costs ${MISS_COST} pts.`,
    `HINT: −${HINT_COST} pts reveals one echo worth +${ECHO_VALUE} (net ${ECHO_VALUE - HINT_COST}).`,
    `Vesper whispers: ${foreshadow().map((f) => f.text).join("; ") || "the scene is clear"}.`,
    "Press B to bank, P to push, H for a hint, Esc to keep looking.",
  ];
  panelCard(300, 220, 680, 240, "The keeper's choice — priced, exact", lines);
}

let spots = { leftSpots: [], rightSpots: [] };
function render() {
  g.clearRect(0, 0, VIEW.w, VIEW.h);
  if (state.screen === "worlds") drawWorlds();
  else if (state.screen === "codex") drawCodex();
  else if (state.screen === "choice") drawChoice();
  else spots = drawPlay();
}

function nearestDiff(mx, my) {
  let best = -1;
  let bestDist = 1e9;
  for (const idx of scene.diffs.keys()) {
    for (const p of [spots.leftSpots[idx], spots.rightSpots[idx]]) {
      if (!p) continue;
      const d = Math.hypot(mx - p.cx, my - p.cy);
      if (d < p.r + 16 && d < bestDist) { best = idx; bestDist = d; }
    }
  }
  return best;
}

function onClick(ev) {
  const rect = canvas.getBoundingClientRect();
  const mx = (ev.clientX - rect.left) * (VIEW.w / rect.width);
  const my = (ev.clientY - rect.top) * (VIEW.h / rect.height);
  if (state.screen !== "play") { state.screen = "play"; render(); return; }
  const idx = nearestDiff(mx, my);
  state.autopsy = "";
  if (idx >= 0 && !state.found.has(idx)) {
    state.found.add(idx);
    state.score += ECHO_VALUE;
    state.carried += ECHO_VALUE;
    state.streak += 1;
    state.hintIdx = -1;
    sfx.found();
    state.message = `Echo found: ${scene.objects[idx].family} ${scene.diffs.get(idx)} (+${ECHO_VALUE})`;
    if (remaining().length === 0) {
      sfx.clear();
      state.message = "Scene clear! Bank or push — press B or P.";
      state.screen = "choice";
    }
  } else if (idx >= 0) {
    state.message = "Already counted — that echo is banked in the ring.";
  } else {
    state.misses += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - MISS_COST);
    const forfeit = Math.round(state.carried * 0.35);
    state.carried -= forfeit;
    sfx.miss();
    const [next] = foreshadow();
    state.autopsy =
      `WHY-MISSED: no echo there (−${MISS_COST} pts, −${forfeit} carried). ` +
      (next ? `Next true echo: ${next.text} (+${ECHO_VALUE}).` : "Scene already clear.");
  }
  render();
}

function useHint() {
  const rest = remaining();
  if (!rest.length) return;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintsUsed += 1;
  state.hintIdx = rest[0];
  sfx.hint();
  state.message = `Hint (−${HINT_COST}): the ${scene.objects[rest[0]].family} is ${scene.diffs.get(rest[0])}.`;
  state.screen = "play";
  render();
}

function bank() {
  state.banked += state.carried;
  state.message = `Banked ${state.carried} echoes. Total banked ${state.banked}.`;
  state.carried = 0;
  sfx.bank();
  state.screen = "play";
  render();
}

function push() {
  sfx.push();
  state.message = `Pushing on: ${remaining().length} echoes worth ${remaining().length * ECHO_VALUE} still hide.`;
  state.screen = "play";
  render();
}

function nextScene() {
  state.sceneNo = state.sceneNo % state.scenesTotal + 1;
  state.worldIdx = (state.worldIdx + 1) % WORLDS.length;
  state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
  state.lightIdx = (state.lightIdx + 1) % LIGHTS.length;
  scene = buildScene(state.worldIdx, state.seasonIdx, state.lightIdx, state.sceneNo);
  state.found = new Set();
  state.hintIdx = -1;
  state.autopsy = "";
  state.timeLeft = 120;
  state.message = `${scene.label} — find ${scene.diffs.size} echoes.`;
  state.screen = "play";
  render();
}

const actions = {
  hint: useHint, bank, push, next: nextScene,
  worlds: () => { state.screen = state.screen === "worlds" ? "play" : "worlds"; render(); },
  codex: () => { state.screen = state.screen === "codex" ? "play" : "codex"; render(); },
};

canvas.addEventListener("click", onClick);
document.querySelectorAll("#bar button").forEach((btn) => {
  btn.addEventListener("click", () => actions[btn.dataset.act] && actions[btn.dataset.act]());
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "b") bank();
  else if (k === "p") push();
  else if (k === "n") nextScene();
  else if (k === "w") actions.worlds();
  else if (k === "c") actions.codex();
  else if (k === "escape") { state.screen = "play"; render(); }
});

// Save campaign progress locally; no network anywhere in this game.
try {
  const saved = JSON.parse(localStorage.getItem("twinlight-atelier") || "null");
  if (saved && typeof saved.banked === "number") state.banked = Math.max(state.banked, saved.banked);
} catch { /* fresh campaign */ }
setInterval(() => {
  state.tick += 1;
  if (state.screen === "play" && state.tick % 60 === 0 && state.timeLeft > 0) state.timeLeft -= 1;
  try {
    localStorage.setItem("twinlight-atelier", JSON.stringify({
      banked: state.banked, score: state.score, sceneNo: state.sceneNo,
    }));
  } catch { /* storage unavailable */ }
  if (state.hintIdx >= 0) render();
}, 1000 / 60);

const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam === "worlds" || shotParam === "codex" || shotParam === "choice") {
  state.screen = shotParam;
}
render();
