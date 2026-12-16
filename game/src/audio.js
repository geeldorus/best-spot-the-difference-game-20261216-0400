// Tiny WebAudio synth: no assets, no network.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  found() { tone(880, 0.18, "sine", 0.09, 1320); },
  miss() { tone(180, 0.22, "triangle", 0.07, 120); },
  hint() { tone(660, 0.3, "sine", 0.06, 990); },
  bank() { tone(523, 0.25, "sine", 0.08); setTimeout(() => tone(784, 0.35, "sine", 0.08), 110); },
  push() { tone(392, 0.2, "square", 0.04, 587); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, "sine", 0.08), i * 120)); },
};
