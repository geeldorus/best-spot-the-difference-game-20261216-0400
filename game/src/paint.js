// Scene painter: full-bleed paired scenes with readable depth.
// Three layers (far silhouettes, midground stalls, foreground framing),
// one sun direction, cast shadows, air perspective, rim light.
import { mulberry } from "./data.js";

export const VIEW = { w: 1280, h: 720, hudTop: 54, hudBottom: 64 };
export const PANEL = { y: 54, h: 602, leftX: 8, rightX: 648, w: 624 };

const FAMILY_GLYPH = {
  lantern: "🏮", kite: "🪁", teapot: "🫖", umbrella: "☂️", bicycle: "🚲",
  clock: "🕰️", key: "🗝️", bell: "🔔", anchor: "⚓", compass: "🧭",
  feather: "🪶", mushroom: "🍄", telescope: "🔭", violin: "🎻", mask: "🎭",
  crown: "👑", pearl: "🦪", scroll: "📜", hammer: "🔨", ladder: "🪜",
  mirror: "🪞", candle: "🕯️", globe: "🌐", ribbon: "🎀", shell: "🐚",
  acorn: "🌰", prism: "🔺", saddle: "🐴", bucket: "🪣", window: "🪟",
  banner: "🚩", beehive: "🐝",
};

export function glyphFor(family) {
  return FAMILY_GLYPH[family] || "✦";
}

function skyGradient(g, hue, lightIdx, x, w) {
  const grad = g.createLinearGradient(x, PANEL.y, x, PANEL.y + PANEL.h);
  if (lightIdx === 0) { grad.addColorStop(0, `hsl(${hue} 70% 78%)`); grad.addColorStop(1, `hsl(${hue + 40} 85% 88%)`); }
  else if (lightIdx === 1) { grad.addColorStop(0, `hsl(${hue} 75% 72%)`); grad.addColorStop(1, `hsl(${hue + 20} 80% 90%)`); }
  else { grad.addColorStop(0, `hsl(${hue + 260} 45% 34%)`); grad.addColorStop(0.6, `hsl(${hue} 80% 55%)`); grad.addColorStop(1, `hsl(${hue + 30} 90% 72%)`); }
  g.fillStyle = grad;
  g.fillRect(x, PANEL.y, w, PANEL.h);
}

function sunAndBeams(g, hue, lightIdx, x, w) {
  const sx = x + w * (lightIdx === 0 ? 0.22 : lightIdx === 1 ? 0.5 : 0.78);
  const sy = PANEL.y + (lightIdx === 1 ? 70 : 130);
  const glow = g.createRadialGradient(sx, sy, 4, sx, sy, 190);
  glow.addColorStop(0, "rgba(255,244,200,0.95)");
  glow.addColorStop(0.25, "rgba(255,220,150,0.45)");
  glow.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = glow;
  g.fillRect(x, PANEL.y, w, PANEL.h);
  g.beginPath(); g.arc(sx, sy, 26, 0, Math.PI * 2);
  g.fillStyle = "#fff3c4"; g.fill();
  // Light beams slanting one consistent direction across the scene.
  g.save();
  g.globalAlpha = 0.10; g.fillStyle = "#fff8dc";
  for (let i = 0; i < 4; i++) {
    const bx = sx - 160 + i * 95;
    g.beginPath();
    g.moveTo(bx, sy);
    g.lineTo(bx + 46, sy);
    g.lineTo(bx + 210, PANEL.y + PANEL.h);
    g.lineTo(bx + 120, PANEL.y + PANEL.h);
    g.closePath(); g.fill();
  }
  g.restore();
  return { sx, sy };
}

function farLayer(g, hue, seed, x, w) {
  const rnd = mulberry(seed ^ 0x9e37);
  g.fillStyle = `hsl(${hue + 30} 35% 46% / 0.55)`;
  g.beginPath();
  g.moveTo(x, PANEL.y + 300);
  for (let i = 0; i <= 8; i++) {
    const px = x + (w / 8) * i;
    const py = PANEL.y + 210 + rnd() * 110;
    g.lineTo(px, py);
  }
  g.lineTo(x + w, PANEL.y + PANEL.h);
  g.lineTo(x, PANEL.y + PANEL.h);
  g.closePath(); g.fill();
  // Distant rooftops / towers silhouettes.
  g.fillStyle = `hsl(${hue + 40} 30% 38% / 0.6)`;
  for (let i = 0; i < 7; i++) {
    const bx = x + 24 + rnd() * (w - 90);
    const bh = 70 + rnd() * 110;
    const bw = 34 + rnd() * 40;
    g.fillRect(bx, PANEL.y + 330 - bh, bw, bh);
    g.beginPath();
    g.moveTo(bx - 5, PANEL.y + 330 - bh);
    g.lineTo(bx + bw / 2, PANEL.y + 330 - bh - 26);
    g.lineTo(bx + bw + 5, PANEL.y + 330 - bh);
    g.closePath(); g.fill();
  }
  // Horizon mist band for air perspective.
  const mist = g.createLinearGradient(0, PANEL.y + 280, 0, PANEL.y + 380);
  mist.addColorStop(0, "rgba(255,255,255,0)");
  mist.addColorStop(0.5, "rgba(255,255,255,0.35)");
  mist.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = mist;
  g.fillRect(x, PANEL.y + 280, w, 100);
}

function groundPlane(g, hue, x, w) {
  const horizon = PANEL.y + 340;
  const grad = g.createLinearGradient(0, horizon, 0, PANEL.y + PANEL.h);
  grad.addColorStop(0, `hsl(${hue} 45% 62%)`);
  grad.addColorStop(1, `hsl(${hue} 55% 40%)`);
  g.fillStyle = grad;
  g.fillRect(x, horizon, w, PANEL.y + PANEL.h - horizon);
  // Perspective paving lines converging to a vanishing point.
  g.strokeStyle = "rgba(60,40,20,0.25)";
  g.lineWidth = 2;
  const vx = x + w / 2;
  for (let i = -6; i <= 6; i++) {
    g.beginPath();
    g.moveTo(vx + i * 26, horizon);
    g.lineTo(vx + i * 130, PANEL.y + PANEL.h);
    g.stroke();
  }
  for (let r = 0; r < 5; r++) {
    const yy = horizon + Math.pow(r / 5, 1.6) * (PANEL.h - 340);
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke();
  }
}

function stallRow(g, hue, seed, x, w) {
  const rnd = mulberry(seed ^ 0x51f7);
  for (let i = 0; i < 4; i++) {
    const sx = x + 30 + i * (w / 4) + rnd() * 22;
    const sw = 108 + rnd() * 26;
    const top = PANEL.y + 318 + rnd() * 14;
    // Posts and counter.
    g.fillStyle = `hsl(${hue + 200} 30% 30%)`;
    g.fillRect(sx, top, 7, 120);
    g.fillRect(sx + sw - 7, top, 7, 120);
    g.fillStyle = `hsl(${hue} 50% 46%)`;
    g.fillRect(sx - 6, top + 82, sw + 12, 34);
    // Striped awning with scalloped edge.
    for (let s = 0; s < 6; s++) {
      g.fillStyle = s % 2 ? `hsl(${hue} 80% 58%)` : "#fff6e0";
      const ax = sx - 10 + (sw + 20) * (s / 6);
      g.beginPath();
      g.moveTo(ax, top + 26);
      g.lineTo(ax + (sw + 20) / 6, top + 26);
      g.lineTo(ax + (sw + 20) / 6 - 8, top - 16);
      g.lineTo(ax + 8, top - 16);
      g.closePath(); g.fill();
    }
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.beginPath();
    g.ellipse(sx + sw / 2 + 26, top + 124, sw * 0.62, 11, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function foregroundFrame(g, hue, seed, x, w) {
  const rnd = mulberry(seed ^ 0x77aa);
  // Out-of-focus leaves in the near corners frame the scene.
  for (const corner of [0, 1]) {
    const cx = corner ? x + w - 8 : x + 8;
    for (let i = 0; i < 9; i++) {
      const lx = cx + (corner ? -1 : 1) * rnd() * 86;
      const ly = PANEL.y + rnd() * 150;
      const r = 20 + rnd() * 30;
      g.save();
      g.globalAlpha = 0.5;
      g.fillStyle = `hsl(${hue + 90} 45% ${26 + rnd() * 14}%)`;
      g.beginPath();
      g.ellipse(lx, ly, r, r * 0.45, (corner ? -0.7 : 0.7) + rnd() * 0.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  // Reeds along the bottom edge.
  g.strokeStyle = `hsl(${hue + 80} 40% 30% / 0.8)`;
  g.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const rx = x + rnd() * w;
    const rh = 34 + rnd() * 58;
    g.beginPath();
    g.moveTo(rx, PANEL.y + PANEL.h);
    g.quadraticCurveTo(rx + 6, PANEL.y + PANEL.h - rh * 0.6, rx + (rnd() * 18 - 9), PANEL.y + PANEL.h - rh);
    g.stroke();
  }
}

// Objects: scattered off-grid, depth-scaled, contact shadows, rim light.
export function scatterObjects(families, seed, count) {
  const rnd = mulberry(seed);
  const placed = [];
  let guard = 0;
  while (placed.length < count && guard++ < 4000) {
    const depth = rnd(); // 0 far, 1 near
    const px = 0.06 + rnd() * 0.88;
    const py = 0.30 + depth * 0.60;
    const size = 24 + depth * 40;
    const clash = placed.some((o) => Math.abs(o.px - px) < 0.085 && Math.abs(o.py - py) < 0.075);
    if (clash) continue;
    placed.push({
      family: families[placed.length % families.length],
      px, py, size, depth,
      tilt: (rnd() - 0.5) * 0.22,
      hueShift: Math.floor(rnd() * 60) - 30,
    });
  }
  return placed.sort((a, b) => a.depth - b.depth);
}

function drawObject(g, obj, x, w, variant) {
  const cx = x + obj.px * w;
  const cy = PANEL.y + obj.py * PANEL.h;
  const size = obj.size * (variant === "shrunk" ? 0.62 : variant === "grown" ? 1.45 : 1);
  // Cast shadow slanting away from the sun, longer for nearer objects.
  if (variant !== "shadowless") {
    g.save();
    g.globalAlpha = 0.28;
    g.fillStyle = "#2a1c10";
    g.beginPath();
    g.ellipse(cx + size * 0.42, cy + size * 0.46, size * 0.52, size * 0.14, -0.18, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // Contact shadow + watery reflection smear under near objects.
  g.save();
  g.globalAlpha = 0.16;
  g.fillStyle = "#1c2a3a";
  g.beginPath();
  g.ellipse(cx, cy + size * 0.62, size * 0.4, size * 0.3, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.save();
  g.translate(cx, cy);
  g.rotate(obj.tilt + (variant === "rotated" ? 0.6 : 0));
  if (variant === "mirrored") g.scale(-1, 1);
  // Rim light halo on the sun side.
  const rim = g.createRadialGradient(-size * 0.3, -size * 0.3, 2, 0, 0, size * 0.85);
  rim.addColorStop(0, variant === "relit" ? "rgba(255,230,150,0.85)" : "rgba(255,240,200,0.35)");
  rim.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = rim;
  g.beginPath(); g.arc(0, 0, size * 0.85, 0, Math.PI * 2); g.fill();
  if (variant === "gilded") {
    g.strokeStyle = "#ffd94d"; g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, size * 0.58, 0, Math.PI * 2); g.stroke();
  }
  g.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (variant === "recoloured") g.filter = `hue-rotate(${120 + obj.hueShift}deg) saturate(1.6)`;
  if (variant === "cracked") g.filter = "grayscale(0.7) contrast(1.2)";
  g.fillText(glyphFor(obj.family), 0, 0);
  g.filter = "none";
  if (variant === "doubled") g.fillText(glyphFor(obj.family), size * 0.55, -size * 0.3);
  if (variant === "echoing") {
    g.globalAlpha = 0.45;
    g.fillText(glyphFor(obj.family), -size * 0.4, size * 0.25);
    g.globalAlpha = 1;
  }
  g.restore();
  return { cx, cy, r: size * 0.62 };
}

// Paint one panel. diffs: Map objectIndex -> kind (right panel only).
export function paintPanel(g, scene, side) {
  const x = side === "left" ? PANEL.leftX : PANEL.rightX;
  const w = PANEL.w;
  g.save();
  g.beginPath(); g.rect(x, PANEL.y, w, PANEL.h); g.clip();
  skyGradient(g, scene.hue, scene.lightIdx, x, w);
  sunAndBeams(g, scene.hue, scene.lightIdx, x, w);
  farLayer(g, scene.hue, scene.seed, x, w);
  groundPlane(g, scene.hue, x, w);
  stallRow(g, scene.hue, scene.seed, x, w);
  const spots = [];
  scene.objects.forEach((obj, i) => {
    const kind = side === "right" ? scene.diffs.get(i) : null;
    if (kind === "vanished") {
      spots.push({ cx: x + obj.px * w, cy: PANEL.y + obj.py * PANEL.h, r: obj.size * 0.62 });
      return;
    }
    spots.push(drawObject(g, obj, x, w, kind));
  });
  foregroundFrame(g, scene.hue, scene.seed, x, w);
  // Vignette to seat the scene in its frame.
  const vig = g.createRadialGradient(x + w / 2, PANEL.y + PANEL.h / 2, w * 0.34, x + w / 2, PANEL.y + PANEL.h / 2, w * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(16,8,28,0.34)");
  g.fillStyle = vig;
  g.fillRect(x, PANEL.y, w, PANEL.h);
  g.restore();
  g.strokeStyle = "rgba(255,233,184,0.5)";
  g.lineWidth = 2;
  g.strokeRect(x, PANEL.y, w, PANEL.h);
  return spots;
}

// Found differences: ring + number on both panels, relation line across
// the seam, and a label naming the kind — the twist drawn in-scene.
export function drawFoundMarks(g, scene, leftSpots, rightSpots, found) {
  let n = 0;
  for (const idx of found) {
    n += 1;
    const a = leftSpots[idx];
    const b = rightSpots[idx];
    if (!a || !b) continue;
    g.save();
    g.strokeStyle = "rgba(255,217,77,0.75)";
    g.lineWidth = 2;
    g.setLineDash([6, 5]);
    g.beginPath();
    g.moveTo(a.cx, a.cy);
    g.quadraticCurveTo(640, Math.min(a.cy, b.cy) - 46, b.cx, b.cy);
    g.stroke();
    g.setLineDash([]);
    for (const p of [a, b]) {
      g.beginPath(); g.arc(p.cx, p.cy, p.r + 7, 0, Math.PI * 2);
      g.strokeStyle = "#ffd94d"; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.arc(p.cx + p.r + 4, p.cy - p.r - 4, 12, 0, Math.PI * 2);
      g.fillStyle = "#ffd94d"; g.fill();
      g.fillStyle = "#3a2a05";
      g.font = "bold 14px system-ui, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(String(n), p.cx + p.r + 4, p.cy - p.r - 3);
    }
    const kind = scene.diffs.get(idx) || "changed";
    g.font = "600 13px system-ui, sans-serif";
    const label = `${scene.objects[idx].family} · ${kind}`;
    const tw = g.measureText(label).width + 16;
    g.fillStyle = "rgba(24,16,44,0.88)";
    g.beginPath();
    g.roundRect(640 - tw / 2, Math.min(a.cy, b.cy) - 78 - (n % 3) * 24, tw, 22, 11);
    g.fill();
    g.fillStyle = "#ffe9b8";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, 640, Math.min(a.cy, b.cy) - 66 - (n % 3) * 24);
    g.restore();
  }
}
