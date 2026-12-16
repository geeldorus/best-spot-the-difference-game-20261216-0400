// Twinlight Atelier data tables: worlds, seasons, lights, object families.
// Every count shown in the HUD bricks is computed from these tables.

export const WORLDS = [
  { id: "lantern-market", name: "Lantern Market", hue: 32, keeper: "Vesper the Lamplighter" },
  { id: "reed-harbor", name: "Reed Harbor", hue: 190, keeper: "Maren of the Low Tide" },
  { id: "pine-observatory", name: "Pine Observatory", hue: 150, keeper: "Old Corvin" },
  { id: "salt-flats", name: "Salt Flats", hue: 45, keeper: "Ilsa the Cartographer" },
  { id: "moth-garden", name: "Moth Garden", hue: 280, keeper: "Sister Lumen" },
  { id: "copper-foundry", name: "Copper Foundry", hue: 18, keeper: "Bram the Smith" },
  { id: "frost-orchard", name: "Frost Orchard", hue: 205, keeper: "Pell the Pruner" },
  { id: "amber-steppe", name: "Amber Steppe", hue: 40, keeper: "Yara the Herder" },
  { id: "coral-archive", name: "Coral Archive", hue: 350, keeper: "Tide-Reader Nia" },
  { id: "velvet-circus", name: "Velvet Circus", hue: 320, keeper: "Madame Fable" },
  { id: "granite-abbey", name: "Granite Abbey", hue: 220, keeper: "Brother Anselm" },
  { id: "willow-delta", name: "Willow Delta", hue: 120, keeper: "Fen the Ferryman" },
];

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const LIGHTS = ["Dawn", "Noon", "Dusk"];

// 32 object families; each can differ in 12 ways -> 384 difference forms.
export const FAMILIES = [
  "lantern", "kite", "teapot", "umbrella", "bicycle", "clock", "key", "bell",
  "anchor", "compass", "feather", "mushroom", "telescope", "violin", "mask", "crown",
  "pearl", "scroll", "hammer", "ladder", "mirror", "candle", "globe", "ribbon",
  "shell", "acorn", "prism", "saddle", "bucket", "window", "banner", "beehive",
];

export const DIFFERENCE_KINDS = [
  "vanished", "doubled", "recoloured", "mirrored", "shrunk", "grown",
  "rotated", "relit", "cracked", "gilded", "shadowless", "echoing",
];

export const ACHIEVEMENTS = [
  "First Echo", "Sharp Eye", "No-Hint Clear", "Banker", "Risk Taker",
  "Market Regular", "Harbor Friend", "Star Counter", "Salt Walker",
  "Moth Whisperer", "Foundry Hand", "Orchard Keeper", "Steppe Runner",
  "Archive Diver", "Circus Guest", "Abbey Pilgrim", "Delta Crosser",
  "Twelve Worlds", "Four Seasons", "Three Lights", "Echo Hoard",
  "Golden Bank", "Perfect Scene", "Speed Spotter", "Patient Hunter",
  "Relation Reader", "Plan Follower", "Plan Breaker", "Vesper's Pupil",
  "Keeper's Favor", "Night Market Ace", "Dawn Patrol", "Dusk Watch",
  "Codex Scholar", "Atelier Master", "Twinlight Legend",
];

export const SCENE_FORMS = WORLDS.length * SEASONS.length * LIGHTS.length; // 144
export const DIFF_FORMS = FAMILIES.length * DIFFERENCE_KINDS.length; // 384
export const CAMPAIGN_ECHOES = 342;

export function sceneLabel(worldIdx, seasonIdx, lightIdx) {
  const w = WORLDS[worldIdx % WORLDS.length];
  return `${w.name} · ${SEASONS[seasonIdx % 4]} · ${LIGHTS[lightIdx % 3]}`;
}

// Deterministic PRNG so every scene form is stable and replayable.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
