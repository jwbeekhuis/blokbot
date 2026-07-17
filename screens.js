// screens.js
// Fase 1 — schermrouter + titel-, wereldkaart- en level-voltooid-scherm.
// Bouwt statische DOM éénmalig, werkt dynamische delen (kaart-nodes, sterren, evolutie) per render bij.
import { engine } from './engine.js';
import { state } from './state.js';
import {
  WORLDS, allLevels, STAGES,
  isUnlocked, isCompleted, starsOf, stageIndex, TOTAL_LEVELS,
  SKINS, HATS, currentSkin, isSkinUnlocked, isHatUnlocked
} from './progress.js';

// ---------- Voxel-helpers (isometrische kubussen) ----------
const P = {
  G1: ['#63c74d', '#3e8c31', '#2f6b26', '#54ad3f'],
  G2: ['#58b944', '#3e8c31', '#2f6b26', '#4aa338'],
  SAND: ['#e8c170', '#b98a44', '#8f6a33', '#c99b52'],
  WAT: ['#5fc9e8', '#2e8ab5', '#20688a', '#3aa8cf'],
  MET: ['#23272f', '#15171c', '#0e1013', '#31363f'],
  METG: ['#2a3038', '#171b21', '#0e1013', '#35f0ff'],
  PUR: ['#6d38ad', '#5a2d91', '#472273', '#8b4fd1'],
  WHT: ['#ffffff', '#d9c9ef', '#b89ad9', '#e040dd']
};

function cube(x, y, h, c, ex) {
  ex = ex || {};
  const z = ex.z || 0;
  const shadow = ex.shadow || 'none';
  return `
    <div style="position:absolute;width:56px;height:56px;left:${x * 56}px;top:${y * 56}px;transform-style:preserve-3d;transform:translateZ(${z}px)">
      <div style="position:absolute;inset:0;background:${c[0]};transform:translateZ(${h}px);border:3px solid ${c[3]};box-sizing:border-box;box-shadow:${shadow}"></div>
      <div style="position:absolute;left:0;top:100%;width:56px;height:${h}px;transform-origin:top;transform:rotateX(90deg);background:${c[1]}"></div>
      <div style="position:absolute;right:100%;top:0;width:${h}px;height:56px;transform-origin:right;transform:rotateY(90deg);background:${c[2]}"></div>
    </div>`;
}

function islandTiles(list) { return list.map(t => cube(t.x, t.y, t.h, t.c, t)).join(''); }

// Speelgoed-bot in mini-voxel (voor titel, kaart-node, level-klaar, werkplaats). Kleuren via CSS-vars
// zodat een omhullende .rskin-* container 'm skint; anders valt hij terug op plastic.
function robotMini() {
  return `
    <div style="position:absolute;left:12px;bottom:0;width:28px;height:11px;background:#4a4a55;border:3px solid #2b2b33;box-sizing:border-box"></div>
    <div style="position:absolute;left:8px;bottom:11px;width:36px;height:22px;background:var(--rb-top,#f05045);border:3px solid var(--rb-c,#9c2828);box-sizing:border-box"></div>
    <div style="position:absolute;left:-8px;bottom:26px;width:14px;height:8px;background:var(--rb-top,#f05045);border:3px solid var(--rb-c,#9c2828);box-sizing:border-box;transform:rotate(-35deg)"></div>
    <div style="position:absolute;right:-8px;bottom:26px;width:14px;height:8px;background:var(--rb-top,#f05045);border:3px solid var(--rb-c,#9c2828);box-sizing:border-box;transform:rotate(35deg)"></div>
    <div style="position:absolute;left:11px;bottom:33px;width:30px;height:20px;background:var(--rh-top,#ffd23f);border:3px solid var(--rh-c,#c78d1b);box-sizing:border-box"><div style="position:absolute;left:3px;top:4px;width:20px;height:7px;background:#1d3557"><div style="position:absolute;left:3px;top:2px;width:4px;height:4px;background:var(--r-eye,#7ff0ff)"></div><div style="position:absolute;right:3px;top:2px;width:4px;height:4px;background:var(--r-eye,#7ff0ff)"></div></div></div>
    <div style="position:absolute;left:23px;bottom:53px;width:4px;height:7px;background:#9a9aa5"></div>
    <div style="position:absolute;left:20px;bottom:60px;width:9px;height:9px;background:var(--r-acc,#ef4646)"></div>`;
}

const ARROW = '50,8 88,46 66,46 66,92 34,92 34,46 12,46';
const TURN = '22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88';

// ---------- Wereldkaart-nodes: posities in het 1360x860 ontwerp ----------
// Drie eilanden, elk 3 level-nodes; per wereld een (vergrendelde) boss-decoratie.
const ISLANDS = [
  { world: 1, at: [60, 470], label: 'PLASTIC & HOUT', badgeBg: '#63c74d', badgeFg: '#1d3557', badgeLine: '#1d3557',
    tiles: buildIsl1(), nodes: [[130, 624], [228, 664], [330, 612], [424, 552]], boss: [512, 500] },
  { world: 2, at: [520, 330], label: 'NEON-STAD', badgeBg: '#15171c', badgeFg: '#35f0ff', badgeLine: '#35f0ff',
    tiles: buildIsl2(), nodes: [[556, 456], [648, 406], [740, 362], [822, 320]], boss: [904, 286] },
  { world: 3, at: [980, 120], label: 'ZWEVENDE KERN', badgeBg: '#140b26', badgeFg: '#e040dd', badgeLine: '#e040dd',
    tiles: buildIsl3(), nodes: [[992, 302], [1074, 244], [1156, 192], [1232, 150]], boss: [1290, 112] }
];

function buildIsl1() {
  const t = [];
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const sand = (x === 1 || x === 2) && y === 2;
    t.push({ x, y, h: sand ? 24 : 16, c: sand ? P.SAND : ((x + y) % 2 ? P.G2 : P.G1) });
  }
  t.push({ x: 3, y: 1, h: 6, c: P.WAT });
  return t;
}
function buildIsl2() {
  const t = [];
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
    const g = (y === 1 && x > 0 && x < 3);
    t.push({ x, y, h: g ? 22 : 16, c: g ? P.METG : P.MET, shadow: g ? '0 0 10px rgba(53,240,255,.6)' : 'none' });
  }
  return t;
}
function buildIsl3() {
  return [[0, 2, 0], [1, 1, 10], [2, 1, 20], [3, 0, 34], [1, 3, 6]].map((p, i) => ({
    x: p[0], y: p[1], h: 18, z: p[2], c: i === 3 ? P.WHT : P.PUR,
    shadow: i === 3 ? '0 0 16px #e040dd' : '0 0 10px rgba(139,79,209,.5)'
  }));
}

// ---------- Titelscherm (statisch) ----------
const LOGO = [['B', '#ef4646'], ['L', '#ffd23f'], ['O', '#57b845'], ['K', '#2f8fdd'], ['B', '#f77f00'], ['O', '#ef4646'], ['T', '#ffd23f']];

function titleHTML() {
  const letters = LOGO.map(([ch, c]) =>
    `<div style="width:46px;height:56px;background:${c};border:4px solid #1d3557;box-shadow:0 8px 0 rgba(22,50,79,.9);display:flex;align-items:center;justify-content:center;font-family:'Bungee',cursive;font-size:30px;color:#ffffff;text-shadow:2px 2px 0 #1d3557">${ch}</div>`
  ).join('');
  const grass = [['#63c74d', 0, 0], ['#58b944', 56, 0], ['#58b944', 0, 56], ['#63c74d', 56, 56]].map(([col, lx, ty]) =>
    `<div style="position:absolute;left:${lx}px;top:${ty}px;width:56px;height:56px;transform-style:preserve-3d"><div style="position:absolute;inset:0;background:${col};transform:translateZ(16px);border:3px solid #54ad3f;box-sizing:border-box"></div><div style="position:absolute;left:0;top:100%;width:56px;height:16px;transform-origin:top;transform:rotateX(90deg);background:#3e8c31"></div><div style="position:absolute;right:100%;top:0;width:16px;height:56px;transform-origin:right;transform:rotateY(90deg);background:#2f6b26"></div></div>`
  ).join('');
  const cmd = [['#57b845', 40, 430, ARROW, ''], ['#2f8fdd', 322, 404, TURN, 'scale(-1,1) translate(-100,0)'], ['#f77f00', 320, 524, '50,4 82,36 62,36 62,60 38,60 38,36 18,36', '']].map(([c, x, y, pts, tf]) =>
    `<div style="position:absolute;left:${x}px;top:${y}px;width:52px;height:52px;background:${c};border:4px solid #1d3557;box-shadow:0 6px 0 rgba(22,50,79,.9);display:flex;align-items:center;justify-content:center;animation:bobS 1.8s ease-in-out infinite"><svg viewBox="0 0 100 100" style="width:30px;height:30px"><g transform="${tf}"><polygon points="${pts}" fill="#ffffff"></polygon></g></svg></div>`
  ).join('');
  return `
    <div class="screen-scaler title-card" style="width:400px;height:720px">
      <div style="position:absolute;left:30px;top:60px;display:flex"><div style="width:44px;height:22px;background:#ffffff"></div><div style="width:30px;height:22px;background:#ffffff;margin-top:-12px"></div><div style="width:24px;height:22px;background:#ffffff"></div></div>
      <div style="position:absolute;right:26px;top:150px;display:flex"><div style="width:34px;height:18px;background:#ffffff"></div><div style="width:24px;height:18px;background:#ffffff;margin-top:-10px"></div></div>
      <div style="position:absolute;left:0;right:0;top:70px;display:flex;justify-content:center;gap:5px">${letters}</div>
      <div style="position:absolute;left:0;right:0;top:160px;text-align:center;font-family:'Fredoka',sans-serif;font-weight:700;font-size:20px;color:#1d3557">Programmeer je robot!</div>
      <div style="position:absolute;left:50%;top:52%;width:112px;height:112px;margin:-56px 0 0 -56px;transform:scale(1.6) rotateX(55deg) rotateZ(-45deg);transform-style:preserve-3d">
        ${grass}
        <div style="position:absolute;left:28px;top:28px;width:52px;height:52px;transform-style:preserve-3d;transform:translateZ(16px) rotateX(-55deg) rotateZ(45deg)">${robotMini()}</div>
      </div>
      ${cmd}
      <button id="btn-title-play" class="voxel-btn" style="position:absolute;left:50%;bottom:56px;width:240px;height:80px;margin-left:-120px;background:#ffd23f;border:5px solid #1d3557;box-shadow:0 10px 0 rgba(22,50,79,.9);display:flex;align-items:center;justify-content:center;gap:14px;cursor:pointer">
        <svg viewBox="0 0 100 100" style="width:34px;height:34px"><polygon points="30,18 84,50 30,82" fill="#1d3557"></polygon></svg>
        <div style="font-family:'Bungee',cursive;font-size:26px;color:#1d3557">SPELEN</div>
      </button>
    </div>`;
}

// ---------- Wereldkaart (dynamisch t.o.v. voortgang) ----------
function mapHTML(s) {
  const prog = s.progress;
  const totalStars = allLevels().reduce((n, l) => n + starsOf(prog, l.worldId, l.index), 0);
  const stg = STAGES[stageIndex(prog)];

  // Eilanden + labels
  let islandsHTML = '';
  ISLANDS.forEach(isl => {
    islandsHTML += `<div style="position:absolute;left:${isl.at[0]}px;top:${isl.at[1]}px;width:224px;height:224px;transform:rotateX(55deg) rotateZ(-45deg);transform-style:preserve-3d">${islandTiles(isl.tiles)}</div>`;
    islandsHTML += `<div style="position:absolute;left:${isl.at[0] + 10}px;top:${isl.at[1] - 50}px;background:${isl.badgeBg};border:4px solid ${isl.badgeLine};padding:5px 12px;font-family:'Bungee',cursive;font-size:13px;color:${isl.badgeFg};box-shadow:0 5px 0 rgba(0,0,0,.3)">${isl.label}</div>`;
  });

  // Path-lijn over de level-nodes
  const pts = [];
  ISLANDS.forEach(isl => isl.nodes.forEach(n => pts.push((n[0] + 30) + ',' + (n[1] + 30))));
  const line = `<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" viewBox="0 0 1360 860" preserveAspectRatio="none"><polyline points="${pts.join(' ')}" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="12 10" opacity=".6"></polyline></svg>`;

  // Nodes. Eerste ontgrendelde-maar-onvoltooide = "current" (met robot).
  let currentMarked = false;
  let nodesHTML = '';
  ISLANDS.forEach(isl => {
    isl.nodes.forEach((pos, idx) => {
      const [x, y] = pos;
      const unlocked = isUnlocked(prog, isl.world, idx);
      const done = isCompleted(prog, isl.world, idx);
      const stars = starsOf(prog, isl.world, idx);
      let inner = '';
      let cls = 'map-node';
      let clickable = false;
      if (done) {
        const starRow = `<div style="position:absolute;left:0;right:0;top:-22px;display:flex;justify-content:center;gap:3px">${Array.from({ length: stars }).map(() => `<div style="width:13px;height:13px;background:#ffd23f;border:2px solid #b8860b;transform:rotate(45deg)"></div>`).join('')}</div>`;
        inner = `${starRow}<div style="position:absolute;inset:0;background:#ffd23f;border:4px solid #1d3557;box-shadow:0 6px 0 rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 100 100" style="width:26px;height:26px"><polygon points="14,55 26,43 42,59 74,20 88,31 44,82" fill="#1d3557"></polygon></svg></div>`;
        clickable = true;
      } else if (unlocked && !currentMarked) {
        currentMarked = true;
        inner = `<div style="position:absolute;inset:0;background:#ffffff;border:4px solid #ef4646;box-shadow:0 6px 0 rgba(0,0,0,.35)"></div><div style="position:absolute;left:50%;bottom:8px;width:36px;height:52px;margin-left:-18px;animation:bobS 1.4s ease-in-out infinite">${robotMini()}</div>`;
        clickable = true;
      } else if (unlocked) {
        inner = `<div style="position:absolute;inset:0;background:#ffffff;border:4px solid #1d3557;box-shadow:0 6px 0 rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font-family:'Bungee',cursive;font-size:22px;color:#1d3557">${idx + 1}</div>`;
        clickable = true;
      } else {
        inner = `<div style="position:absolute;inset:0;background:#9aa0a6;border:4px solid #5f6368;box-shadow:0 6px 0 rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center"><div style="position:relative;width:22px;height:24px"><div style="position:absolute;left:4px;top:0;width:14px;height:12px;border:4px solid #464a4f;border-bottom:none;box-sizing:border-box"></div><div style="position:absolute;left:0;bottom:0;width:22px;height:14px;background:#464a4f"></div></div></div>`;
      }
      const base = `position:absolute;left:${x}px;top:${y}px;width:60px;height:60px;`;
      const dataAttrs = clickable ? ` data-world="${isl.world}" data-index="${idx}"` : '';
      nodesHTML += `<div class="${cls}"${dataAttrs} style="${base}cursor:${clickable ? 'pointer' : 'not-allowed'}">${inner}</div>`;
    });
    // Boss-decoratie (vergrendeld in fase 1)
    const [bx, by] = isl.boss;
    nodesHTML += `<div style="position:absolute;left:${bx - 8}px;top:${by - 16}px;width:76px;height:76px;background:#1d1d26;border:5px solid #ef4646;box-shadow:0 7px 0 rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center"><div style="position:relative;width:44px;height:56px;margin-bottom:4px"><div style="position:absolute;left:4px;bottom:0;width:36px;height:26px;background:#14141c"></div><div style="position:absolute;left:0;bottom:14px;width:8px;height:22px;background:#14141c"></div><div style="position:absolute;right:0;bottom:14px;width:8px;height:22px;background:#14141c"></div><div style="position:absolute;left:11px;bottom:26px;width:22px;height:18px;background:#0c0c12"><div style="position:absolute;left:3px;top:6px;width:6px;height:4px;background:#ef4646;box-shadow:0 0 6px #ef4646"></div><div style="position:absolute;right:3px;top:6px;width:6px;height:4px;background:#ef4646;box-shadow:0 0 6px #ef4646"></div></div><div style="position:absolute;left:19px;bottom:44px;width:6px;height:8px;background:#14141c"></div></div></div>`;
  });

  return `
    <div class="screen-scaler map-card" style="width:1360px;height:860px;background:#2a3550">
      <div style="position:absolute;left:0;right:0;top:0;height:64px;background:rgba(13,20,35,.9);border-bottom:5px solid #1d3557;display:flex;align-items:center;gap:16px;padding:0 20px;z-index:5">
        <button id="btn-map-title" class="voxel-btn" style="width:44px;height:44px;background:#f77f00;border:4px solid #1d3557;box-shadow:0 5px 0 #16324f;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0"><svg viewBox="0 0 100 100" style="width:24px;height:24px"><polygon points="90,35 45,35 45,15 8,50 45,85 45,65 90,65" fill="#ffffff"></polygon></svg></button>
        <div style="font-family:'Bungee',cursive;font-size:20px;color:#ffffff">WERELDKAART</div>
        <div style="flex:1"></div>
        <button id="btn-map-workshop" class="voxel-btn" style="display:flex;align-items:center;gap:8px;background:#f77f00;border:4px solid #1d3557;box-shadow:0 5px 0 #16324f;padding:6px 12px;cursor:pointer"><div style="width:16px;height:16px;background:#ffffff;transform:rotate(45deg)"></div><div style="font-family:'Bungee',cursive;font-size:13px;color:#ffffff">WERKPLAATS</div></button>
        <div style="display:flex;align-items:center;gap:8px;background:#fdf3e0;border:4px solid #1d3557;padding:4px 12px"><div style="width:16px;height:16px;background:#ffd23f;border:2px solid #b8860b;transform:rotate(45deg)"></div><div style="font-family:'Bungee',cursive;font-size:16px;color:#1d3557">${totalStars}</div></div>
        <div style="display:flex;align-items:center;gap:8px;background:${stg.color};border:4px solid #1d3557;padding:4px 12px"><div style="width:14px;height:14px;background:#1d3557"></div><div style="font-family:'Bungee',cursive;font-size:12px;color:#1d3557">${stg.label}</div></div>
      </div>
      ${islandsHTML}
      ${line}
      ${nodesHTML}
    </div>`;
}

// ---------- Level-voltooid ----------
function completeHTML(s) {
  const stars = s.lastStars || 0;
  const starSizes = [40, 56, 40];
  const starRow = starSizes.map((sz, i) => {
    const filled = i < stars;
    const mb = sz === 56 ? 'margin-bottom:8px;' : '';
    return filled
      ? `<div style="width:${sz}px;height:${sz}px;background:#ffd23f;border:${sz === 56 ? 5 : 4}px solid #b8860b;transform:rotate(45deg);${mb}"></div>`
      : `<div style="width:${sz}px;height:${sz}px;background:#efe6d2;border:${sz === 56 ? 5 : 4}px dashed #b8b09c;transform:rotate(45deg);${mb}"></div>`;
  }).join('');

  const stg = stageIndex(s.progress);
  const meter = STAGES.map((st, i) =>
    `<div style="width:22px;height:14px;background:${i <= stg ? '#ef4646' : '#efe6d2'};border:3px solid #1d3557"></div>`
  ).join('');
  const plus = s.lastNewComplete
    ? `<div style="background:#57b845;border:3px solid #1d3557;color:#ffffff;font-family:'Bungee',cursive;font-size:12px;padding:2px 7px">+1</div>`
    : `<div style="background:#c9cdd2;border:3px solid #1d3557;color:#1d3557;font-family:'Bungee',cursive;font-size:12px;padding:2px 7px">✓</div>`;

  const confetti = Array.from({ length: 18 }).map((_, i) => {
    const cols = ['#ef4646', '#ffd23f', '#57b845', '#2f8fdd', '#f77f00'];
    const left = (i * 53 % 100);
    const delay = (i % 6) * 0.25;
    const dur = 2.4 + (i % 4) * 0.4;
    const sz = 8 + (i % 4) * 3;
    return `<div style="position:absolute;top:-20px;left:${left}%;width:${sz}px;height:${sz}px;background:${cols[i % 5]};animation:fall ${dur}s linear ${delay}s infinite"></div>`;
  }).join('');

  return `
    <div class="complete-backdrop"></div>
    <div style="position:absolute;inset:0;pointer-events:none;overflow:hidden">${confetti}</div>
    <div class="screen-scaler complete-card" style="width:340px;height:560px">
      <div style="position:absolute;inset:0;background:#ffffff;border:6px solid #1d3557;box-shadow:0 12px 0 rgba(22,50,79,.9);display:flex;flex-direction:column;align-items:center;padding:26px 20px;gap:16px;box-sizing:border-box">
        <div style="display:flex;align-items:flex-end;gap:14px">${starRow}</div>
        <div style="font-family:'Bungee',cursive;font-size:34px;color:#1d3557">GOED ZO!</div>
        <div style="font-family:'Fredoka',sans-serif;font-weight:700;font-size:15px;color:#8a5c22;margin-top:-8px">${s.lastCmdCount} zetten · doel ${s.par}${s.lastCmdCount <= s.par ? ' ✓' : ''}</div>
        <div style="position:relative;width:120px;height:120px">
          <div style="position:absolute;left:24px;bottom:0;width:72px;height:26px;background:#ffd23f;border:4px solid #b8860b;box-sizing:border-box"></div>
          <div style="position:absolute;left:34px;bottom:26px;width:52px;height:60px;animation:bobS 1s ease-in-out infinite">${robotMini()}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="font-family:'Bungee',cursive;font-size:12px;color:#8a5c22">EVOLUTIE</div>
          <div style="display:flex;gap:3px">${meter}</div>
          ${plus}
        </div>
        <div style="flex:1"></div>
        <div style="display:flex;gap:12px">
          <button id="btn-cmp-retry" class="voxel-btn" style="width:78px;height:66px;background:#f77f00;border:5px solid #1d3557;box-shadow:0 7px 0 #16324f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer"><svg viewBox="0 0 100 100" style="width:26px;height:26px"><g transform="scale(-1,1) translate(-100,0)"><polygon points="22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88" fill="#ffffff"></polygon></g></svg><div style="font-family:'Bungee',cursive;font-size:9px;color:#ffffff">OPNIEUW</div></button>
          <button id="btn-cmp-next" class="voxel-btn" style="width:96px;height:66px;background:#57b845;border:5px solid #1d3557;box-shadow:0 7px 0 #16324f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer"><svg viewBox="0 0 100 100" style="width:26px;height:26px;transform:rotate(90deg)"><polygon points="50,8 88,46 66,46 66,92 34,92 34,46 12,46" fill="#ffffff"></polygon></svg><div style="font-family:'Bungee',cursive;font-size:9px;color:#ffffff">VOLGENDE</div></button>
          <button id="btn-cmp-map" class="voxel-btn" style="width:78px;height:66px;background:#2f8fdd;border:5px solid #1d3557;box-shadow:0 7px 0 #16324f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer"><div style="display:flex"><div style="width:10px;height:20px;background:#ffffff"></div><div style="width:10px;height:20px;background:#cfe6f7;margin-top:3px"></div><div style="width:10px;height:20px;background:#ffffff"></div></div><div style="font-family:'Bungee',cursive;font-size:9px;color:#ffffff">KAART</div></button>
        </div>
      </div>
    </div>`;
}

// ---------- Werkplaats ----------
function hatPreview(hat) {
  if (hat === 'kroon') return `<div style="position:absolute;left:50%;bottom:96px;width:44px;height:22px;margin-left:-22px;z-index:3"><div style="position:absolute;left:0;bottom:0;width:44px;height:12px;background:#ffd23f;border:3px solid #b8860b;box-sizing:border-box"></div><div style="position:absolute;left:2px;bottom:12px;width:8px;height:9px;background:#ffd23f;border:2px solid #b8860b"></div><div style="position:absolute;left:18px;bottom:12px;width:8px;height:12px;background:#ffd23f;border:2px solid #b8860b"></div><div style="position:absolute;right:2px;bottom:12px;width:8px;height:9px;background:#ffd23f;border:2px solid #b8860b"></div></div>`;
  if (hat === 'helm') return `<div style="position:absolute;left:50%;bottom:98px;width:46px;height:22px;margin-left:-23px;z-index:3"><div style="position:absolute;left:0;bottom:0;width:46px;height:20px;background:#2f8fdd;border:3px solid #1d3557;box-sizing:border-box;border-radius:20px 20px 0 0"></div><div style="position:absolute;left:8px;bottom:6px;width:30px;height:7px;background:#7fc3f7"></div></div>`;
  return '';
}

function workshopHTML(s) {
  const eff = currentSkin(s.progress, s.loadout);
  const st = stageIndex(s.progress);

  const skinRow = SKINS.map(sk => {
    const unlocked = isSkinUnlocked(s.progress, sk.key);
    const sel = eff === sk.key;
    const lock = unlocked ? '' : `<div style="position:absolute;right:4px;top:4px;width:18px;height:20px"><div style="position:absolute;left:3px;top:0;width:12px;height:10px;border:3px solid #5f6368;border-bottom:none;box-sizing:border-box"></div><div style="position:absolute;left:0;bottom:0;width:18px;height:12px;background:#5f6368"></div></div>`;
    return `<div class="ws-skin" ${unlocked ? `data-skin="${sk.key}"` : ''} style="position:relative;flex:1;height:70px;background:${sk.swatch};border:${sel ? 5 : 4}px solid ${sel ? '#1d3557' : '#8a5c22'};box-shadow:0 6px 0 rgba(0,0,0,.2);opacity:${unlocked ? 1 : .5};cursor:${unlocked ? 'pointer' : 'not-allowed'};display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px"><div style="font-family:'Bungee',cursive;font-size:9px;color:#1d3557">${sk.label}</div>${lock}</div>`;
  }).join('');

  const hatRow = HATS.map(h => {
    const unlocked = isHatUnlocked(s.progress, h.key);
    const sel = (s.loadout.hat || 'none') === h.key;
    return `<div class="ws-hat" ${unlocked ? `data-hat="${h.key}"` : ''} style="flex:1;height:48px;background:#fff8e7;border:${sel ? 5 : 4}px solid ${sel ? '#1d3557' : '#8a5c22'};box-shadow:0 5px 0 rgba(0,0,0,.15);opacity:${unlocked ? 1 : .5};cursor:${unlocked ? 'pointer' : 'not-allowed'};display:flex;align-items:center;justify-content:center;font-family:'Bungee',cursive;font-size:10px;color:#1d3557">${h.label}</div>`;
  }).join('');

  const bar = (label, filled, color) => `<div style="display:flex;align-items:center;gap:8px"><div style="width:72px;font-family:'Bungee',cursive;font-size:11px;color:#1d3557">${label}</div><div style="display:flex;gap:4px">${Array.from({ length: 5 }).map((_, i) => `<div style="width:18px;height:18px;background:${i < filled ? color : '#efe6d2'};border:3px solid #1d3557"></div>`).join('')}</div></div>`;

  return `
    <div class="screen-scaler ws-card rskin-${eff}" style="width:400px;height:700px;background:#fdf3e0;border:6px solid #1d3557;box-shadow:0 12px 0 rgba(0,0,0,.3);overflow:hidden;display:flex;flex-direction:column">
      <div style="background:#e0a95e;border-bottom:6px solid #8f6a33;padding:12px 14px;display:flex;align-items:center;gap:12px;flex:none">
        <button id="btn-ws-back" class="voxel-btn" style="width:44px;height:44px;background:#f77f00;border:4px solid #1d3557;box-shadow:0 5px 0 #16324f;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0"><svg viewBox="0 0 100 100" style="width:24px;height:24px"><polygon points="90,35 45,35 45,15 8,50 45,85 45,65 90,65" fill="#ffffff"></polygon></svg></button>
        <div style="font-family:'Bungee',cursive;font-size:20px;color:#1d3557">WERKPLAATS</div>
        <div style="flex:1"></div>
        <div style="background:${STAGES[st].color};border:4px solid #1d3557;padding:4px 10px;font-family:'Bungee',cursive;font-size:11px;color:#1d3557">${STAGES[st].label}</div>
      </div>
      <div style="position:relative;height:270px;background:#a6dff0;flex:none">
        <div style="position:absolute;left:50%;top:60%;width:150px;height:44px;margin-left:-75px;background:#c9cdd2;border:4px solid #7a7f85;border-radius:50%;box-sizing:border-box"></div>
        <div style="position:absolute;left:50%;bottom:70px;width:60px;height:80px;margin-left:-30px;transform:scale(1.5);transform-origin:bottom center">${robotMini()}</div>
        ${hatPreview(s.loadout.hat)}
        <div style="position:absolute;left:16px;top:50%;width:0;height:0;border-top:12px solid transparent;border-bottom:12px solid transparent;border-right:16px solid #ffd23f;filter:drop-shadow(-2px 2px 0 #1d3557)"></div>
        <div style="position:absolute;right:16px;top:50%;width:0;height:0;border-top:12px solid transparent;border-bottom:12px solid transparent;border-left:16px solid #ffd23f;filter:drop-shadow(2px 2px 0 #1d3557)"></div>
      </div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:10px;overflow:auto">
        <div style="font-family:'Bungee',cursive;font-size:12px;color:#8a5c22;letter-spacing:1px">VERF / CHASSIS</div>
        <div style="display:flex;gap:8px">${skinRow}</div>
        <div style="font-family:'Bungee',cursive;font-size:12px;color:#8a5c22;letter-spacing:1px">HOEDJE</div>
        <div style="display:flex;gap:8px">${hatRow}</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:2px">
          ${bar('ENERGIE', Math.min(5, 2 + st), '#ffd23f')}
          ${bar('SNELHEID', Math.min(5, 1 + st), '#35f0ff')}
        </div>
        <button id="btn-ws-ok" class="voxel-btn" style="height:60px;background:#57b845;border:5px solid #1d3557;box-shadow:0 8px 0 #16324f;display:flex;align-items:center;justify-content:center;gap:12px;margin-top:4px;cursor:pointer"><svg viewBox="0 0 100 100" style="width:28px;height:28px"><polygon points="14,55 26,43 42,59 74,20 88,31 44,82" fill="#ffffff"></polygon></svg><div style="font-family:'Bungee',cursive;font-size:18px;color:#ffffff">KLAAR</div></button>
      </div>
    </div>`;
}

// ---------- Router + render ----------
const els = {};

export function initScreens() {
  els.title = document.getElementById('screen-title');
  els.map = document.getElementById('screen-map');
  els.workshop = document.getElementById('screen-workshop');
  els.game = document.getElementById('screen-game');
  els.complete = document.getElementById('screen-complete');

  // Titel is statisch — één keer bouwen + wiren.
  els.title.innerHTML = titleHTML();
  document.getElementById('btn-title-play').addEventListener('click', () => engine.goMap());

  window.addEventListener('resize', fitScreens);
}

// Scale-to-fit voor de vaste-maat kaarten binnen elk scherm.
function fitScreens() {
  document.querySelectorAll('.screen.active .screen-scaler, .screen-overlay.active .screen-scaler').forEach(el => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const scale = Math.min(window.innerWidth / w, window.innerHeight / h, 1) * 0.94;
    el.style.transform = `translate(-50%,-50%) scale(${scale})`;
  });
}

let lastMapKey = '';
let lastCompleteKey = '';
let lastWorkshopKey = '';

export function renderScreens(s) {
  // Actief scherm bepalen.
  const showTitle = s.screen === 'TITLE';
  const showMap = s.screen === 'MAP';
  const showWorkshop = s.screen === 'WORKSHOP';
  const showGame = s.screen === 'GAME' || s.screen === 'COMPLETE';
  const showComplete = s.screen === 'COMPLETE';

  els.title.classList.toggle('active', showTitle);
  els.map.classList.toggle('active', showMap);
  els.workshop.classList.toggle('active', showWorkshop);
  els.game.classList.toggle('active', showGame);
  els.complete.classList.toggle('active', showComplete);

  // Kaart alleen herbouwen als voortgang/positie veranderde (voorkomt listener-lek en flikkeren).
  if (showMap) {
    const key = JSON.stringify(s.progress.stars);
    if (key !== lastMapKey) {
      lastMapKey = key;
      els.map.innerHTML = mapHTML(s);
      document.getElementById('btn-map-title').addEventListener('click', () => engine.goTitle());
      document.getElementById('btn-map-workshop').addEventListener('click', () => engine.goWorkshop());
      els.map.querySelectorAll('.map-node[data-world]').forEach(node => {
        node.addEventListener('click', () => {
          engine.playLevel(parseInt(node.dataset.world, 10), parseInt(node.dataset.index, 10));
        });
      });
      fitScreens();
    }
  } else {
    lastMapKey = '';
  }

  // Werkplaats (afhankelijk van voortgang + loadout) opnieuw bouwen bij tonen/wijzigen.
  if (showWorkshop) {
    const key = `${JSON.stringify(s.loadout)}-${JSON.stringify(s.progress.stars)}`;
    if (key !== lastWorkshopKey) {
      lastWorkshopKey = key;
      els.workshop.innerHTML = workshopHTML(s);
      document.getElementById('btn-ws-back').addEventListener('click', () => engine.goMap());
      document.getElementById('btn-ws-ok').addEventListener('click', () => engine.goMap());
      els.workshop.querySelectorAll('.ws-skin[data-skin]').forEach(el =>
        el.addEventListener('click', () => engine.setLoadout({ skin: el.dataset.skin })));
      els.workshop.querySelectorAll('.ws-hat[data-hat]').forEach(el =>
        el.addEventListener('click', () => engine.setLoadout({ hat: el.dataset.hat })));
      fitScreens();
    }
  } else {
    lastWorkshopKey = '';
  }

  // Complete-scherm herbouwen bij (nieuwe) overwinning.
  if (showComplete) {
    const key = `${s.world}-${s.levelIndex}-${s.lastStars}-${s.lastCmdCount}-${s.lastNewComplete}`;
    if (key !== lastCompleteKey) {
      lastCompleteKey = key;
      els.complete.innerHTML = completeHTML(s);
      document.getElementById('btn-cmp-retry').addEventListener('click', () => engine.retryLevel());
      document.getElementById('btn-cmp-next').addEventListener('click', () => engine.gotoNextLevel());
      document.getElementById('btn-cmp-map').addEventListener('click', () => engine.goMap());
      fitScreens();
    }
  } else {
    lastCompleteKey = '';
  }

  if (showTitle) fitScreens();
}
