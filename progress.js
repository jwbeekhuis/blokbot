// progress.js
// Fase 1: schil & flow — werelden/levels-metadata, opslag, evolutie & sterren.
// De levelgeometrie is nog gedeeld (zie levels.js); losse level-ontwerpen volgen in fase 2.

const STORAGE_KEY = 'blokbot-progress';

// Drie werelden = de drie tiers. Elk met een aantal speelbare nodes.
// tier bepaalt het kleurthema (zie styles.css .tier-N).
export const WORLDS = [
  { id: 1, tier: 1, name: 'PLASTIC & HOUT', accent: '#ef4646', line: '#1d3557', levels: 4 },
  { id: 2, tier: 2, name: 'NEON-STAD',      accent: '#35f0ff', line: '#35f0ff', levels: 4 },
  { id: 3, tier: 3, name: 'ZWEVENDE KERN',  accent: '#e040dd', line: '#e040dd', levels: 4 }
];

export const TOTAL_LEVELS = WORLDS.reduce((n, w) => n + w.levels, 0);

// Vaste evolutie-stadia (zie artwork 2a). Stadium groeit met aantal voltooide levels.
export const STAGES = [
  { key: 'S0', label: 'BOUWDOOS-BOT',  color: '#e8c170' },
  { key: 'S1', label: 'SPEELGOED-BOT', color: '#ef4646' },
  { key: 'S2', label: 'CIRCUIT-BOT',   color: '#35f0ff' },
  { key: 'S3', label: 'KERN-BOT',      color: '#e040dd' },
  { key: 'S4', label: 'ASCENDED-BOT',  color: '#f4eefc' }
];
// evoPoints (= aantal voltooide levels) -> stage-index.
const STAGE_THRESHOLDS = [0, 1, 3, 5, 7];

// Stabiele level-id: "w<world>-<index>" (index 0-based binnen de wereld).
export function levelId(worldId, index) {
  return `w${worldId}-${index}`;
}

// Platte lijst van alle levels in speelvolgorde, met hun globale positie.
export function allLevels() {
  const out = [];
  WORLDS.forEach(w => {
    for (let i = 0; i < w.levels; i++) {
      out.push({ worldId: w.id, tier: w.tier, index: i, id: levelId(w.id, i), num: i + 1 });
    }
  });
  return out;
}

export function loadProgress() {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    stored = {};
  }
  return {
    // { [levelId]: besteSterren (1..3) }
    stars: stored.stars && typeof stored.stars === 'object' ? stored.stars : {}
  };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ stars: progress.stars }));
  } catch (e) { /* opslag kan geweigerd worden; spel werkt door zonder persistentie */ }
}

export function resetProgress() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  return { stars: {} };
}

// Aantal (uniek) voltooide levels.
export function completedCount(progress) {
  return Object.keys(progress.stars).length;
}

// Is een level ontgrendeld? Level 0 van wereld 0 altijd; daarna moet het vorige level in
// de globale volgorde voltooid zijn.
export function isUnlocked(progress, worldId, index) {
  const order = allLevels();
  const pos = order.findIndex(l => l.worldId === worldId && l.index === index);
  if (pos <= 0) return true;
  const prev = order[pos - 1];
  return !!progress.stars[prev.id];
}

export function isCompleted(progress, worldId, index) {
  return !!progress.stars[levelId(worldId, index)];
}

export function starsOf(progress, worldId, index) {
  return progress.stars[levelId(worldId, index)] || 0;
}

// Sterren op basis van efficiëntie: het aantal uitgevoerde commando's t.o.v. de optimale route (par).
// 3 sterren = binnen par, 2 = tot par+3, anders 1. Mislukte runs kosten commando's en dus sterren.
export function starsForCommands(cmdCount, par) {
  if (!par || !isFinite(par)) return 3;
  if (cmdCount <= par) return 3;
  if (cmdCount <= par + 3) return 2;
  return 1;
}

// Leg een resultaat vast; bewaart alleen als het beter is dan voorheen. Geeft terug of het
// een nieuw voltooid level was (voor de "+1"-evolutie-indicator).
export function recordResult(progress, worldId, index, stars) {
  const id = levelId(worldId, index);
  const wasCompleted = !!progress.stars[id];
  const prev = progress.stars[id] || 0;
  if (stars > prev) progress.stars[id] = stars;
  saveProgress(progress);
  return !wasCompleted;
}

// Evolutie-stadium-index (0..4) op basis van voltooide levels.
export function stageIndex(progress) {
  const pts = completedCount(progress);
  let idx = 0;
  for (let i = 0; i < STAGE_THRESHOLDS.length; i++) {
    if (pts >= STAGE_THRESHOLDS[i]) idx = i;
  }
  return idx;
}

// ---------- Fase 3: robot-skins / werkplaats ----------
// Skins ontgrendelen per evolutie-stadium. Skin bepaalt de in-game look van de robot.
export const SKINS = [
  { key: 'plastic', label: 'PLASTIC', stage: 0, swatch: '#ef4646' },
  { key: 'neon',    label: 'NEON',    stage: 2, swatch: '#35f0ff' },
  { key: 'kristal', label: 'KRISTAL', stage: 3, swatch: '#e040dd' }
];

export const HATS = [
  { key: 'none', label: 'GEEN', stage: 0 },
  { key: 'kroon', label: 'KROON', stage: 1 },
  { key: 'helm', label: 'HELM', stage: 2 }
];

const LOADOUT_KEY = 'blokbot-loadout';

export function loadLoadout() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(LOADOUT_KEY)) || {}; } catch (e) { s = {}; }
  return { skin: s.skin || null, hat: s.hat || 'none' };
}

export function saveLoadout(loadout) {
  try { localStorage.setItem(LOADOUT_KEY, JSON.stringify(loadout)); } catch (e) {}
}

export function isSkinUnlocked(progress, skinKey) {
  const skin = SKINS.find(s => s.key === skinKey);
  return skin ? stageIndex(progress) >= skin.stage : false;
}

export function isHatUnlocked(progress, hatKey) {
  const hat = HATS.find(h => h.key === hatKey);
  return hat ? stageIndex(progress) >= hat.stage : false;
}

// De skin die getoond wordt: gekozen skin (indien ontgrendeld), anders de hoogst ontgrendelde
// stadium-skin -> zo evolueert de robot automatisch mee terwijl je vordert.
export function currentSkin(progress, loadout) {
  if (loadout.skin && isSkinUnlocked(progress, loadout.skin)) return loadout.skin;
  const st = stageIndex(progress);
  let key = 'plastic';
  SKINS.forEach(s => { if (st >= s.stage) key = s.key; });
  return key;
}

// Het volgende speelbare level na (worldId,index), of null als er geen is.
export function nextLevel(worldId, index) {
  const order = allLevels();
  const pos = order.findIndex(l => l.worldId === worldId && l.index === index);
  if (pos < 0 || pos + 1 >= order.length) return null;
  const n = order[pos + 1];
  return { worldId: n.worldId, index: n.index };
}
