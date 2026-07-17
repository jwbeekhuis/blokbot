// levels.js
// Fase 2: datagedreven levels. Elk level definieert start/richting, doel, water en bomen op een
// vast 12x12-bord. Een BFS-oplosser berekent de optimale route -> dat is meteen de "par" voor de
// sterren-rating en decoreert automatisch het pad-tegels langs de route.

export const CONSTANTS = {
  SZ: 56, GRID: 12,
  DELTA: [[0, -1], [1, 0], [0, 1], [-1, 0]], // 0=N,1=O,2=Z,3=W
  DOTS: {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[26, 26], [50, 50], [74, 74]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[30, 24], [70, 24], [30, 50], [70, 50], [30, 76], [70, 76]]
  },
  BG: { F: '#57b845', L: '#2f8fdd', R: '#2f8fdd', J: '#f77f00' }
};

// Hulp: horizontale watermuur op rij y over alle kolommen behalve de gaten.
function wall(y, gaps) {
  const g = new Set(gaps);
  const out = [];
  for (let x = 0; x < CONSTANTS.GRID; x++) if (!g.has(x)) out.push([x, y]);
  return out;
}

// 12 levels: 4 per wereld, met oplopende mechanics.
// Velden: start,dir,goal,water,trees,cells,keys,doors,teleporters,enemies.
//  keys/doors: [x,y,kleur] met kleur 'r'|'b'|'y'.  teleporters: [x1,y1,x2,y2].  enemies: {path:[[x,y]...]}.
export const LEVELS = {
  // ---- Wereld 1: Plastic & Hout (basis + energie-cellen) ----
  'w1-0': { start: [2, 7], dir: 0, goal: [4, 2], water: [], trees: [] },
  'w1-1': { start: [5, 9], dir: 0, goal: [5, 0], water: wall(6, [5]), trees: [], cells: [[5, 7], [5, 3]] },
  'w1-2': { start: [4, 8], dir: 0, goal: [4, 1], water: [[4, 5]], trees: [[2, 4], [6, 4]], cells: [[4, 6], [4, 2]] },
  'w1-3': { start: [1, 9], dir: 1, goal: [9, 2], water: [], trees: [[4, 5], [6, 3]], cells: [[3, 9], [5, 7], [7, 5], [9, 4]] },

  // ---- Wereld 2: Neon-Stad (muren/routes + sleutels & deuren; HERHAAL beschikbaar) ----
  'w2-0': { start: [2, 8], dir: 0, goal: [2, 1], water: wall(5, [9, 10]), trees: [], cells: [[9, 4]] },
  'w2-1': { start: [1, 9], dir: 0, goal: [9, 1], water: [...wall(3, [3, 4]), ...wall(6, [7, 8])], trees: [] },
  'w2-2': { start: [2, 7], dir: 0, goal: [2, 1], water: [[2, 4]], trees: [[0, 8], [4, 8], [10, 5]] },
  'w2-3': { start: [5, 9], dir: 0, goal: [5, 1], water: [...wall(4, [5]), ...wall(5, [5])], doors: [[5, 4, 'r'], [5, 5, 'r']], keys: [[2, 7, 'r']], cells: [[8, 8]] },

  // ---- Wereld 3: Zwevende Kern (teleporters, als/dan, wacht, vijanden, functie) ----
  'w3-0': { start: [7, 8], dir: 0, goal: [1, 1], water: wall(5, [6, 7]), trees: [[4, 2]] },
  'w3-1': { start: [8, 9], dir: 0, goal: [8, 1], water: [[8, 6]], trees: [[8, 3], [5, 5]], enemies: [{ path: [[6, 4], [9, 4]] }] },
  'w3-2': { start: [5, 10], dir: 0, goal: [2, 1], water: [...wall(4, [5]), [5, 7]], trees: [[7, 2]], teleporters: [[2, 8, 9, 3]] },
  'w3-3': { start: [1, 9], dir: 0, goal: [10, 2], water: wall(6, [1]), trees: [], teleporters: [[1, 6, 10, 4]], enemies: [{ path: [[6, 3], [9, 3]] }, { path: [[4, 7], [4, 4]] }] }
};

export function getLevelDef(worldId, index) {
  return LEVELS[`w${worldId}-${index}`] || LEVELS['w1-0'];
}

// Beschikbare programmeer-blokken per wereld (oplopend).
export function allowedBlocks(worldId) {
  if (worldId >= 3) return ['F', 'L', 'R', 'J', 'LOOP', 'IF', 'WAIT', 'FN'];
  if (worldId >= 2) return ['F', 'L', 'R', 'J', 'LOOP'];
  return ['F', 'L', 'R', 'J'];
}

const COLORS = ['r', 'b', 'y'];
const HEX = { r: '#ef4646', b: '#2f8fdd', y: '#f0b429' };
export function keyHex(c) { return HEX[c] || '#ef4646'; }
function bit(c) { return 1 << COLORS.indexOf(c); }

// Breidt patrouille-wegpunten uit tot een tegel-voor-tegel pad (aslijn-segmenten).
function expandPath(waypoints) {
  const out = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    let [x, y] = waypoints[i];
    const [tx, ty] = waypoints[i + 1];
    const sx = Math.sign(tx - x), sy = Math.sign(ty - y);
    while (x !== tx || y !== ty) { out.push([x, y]); x += sx; y += sy; }
  }
  out.push(waypoints[waypoints.length - 1]);
  return out;
}

export class LevelParser {
  constructor(def) {
    this.setDef(def || LEVELS['w1-0']);
  }

  setDef(def) {
    this.def = def;
    this.waterSet = new Set((def.water || []).map(p => p.join(',')));
    this.treeSet = new Set((def.trees || []).map(p => p.join(',')));
    this.cellSet = new Set((def.cells || []).map(p => p.join(',')));
    this.keyMap = new Map(); (def.keys || []).forEach(k => this.keyMap.set(k[0] + ',' + k[1], k[2]));
    this.doorMap = new Map(); (def.doors || []).forEach(d => this.doorMap.set(d[0] + ',' + d[1], d[2]));
    this.teleMap = new Map();
    (def.teleporters || []).forEach(t => {
      this.teleMap.set(t[0] + ',' + t[1], [t[2], t[3]]);
      this.teleMap.set(t[2] + ',' + t[3], [t[0], t[1]]);
    });
    this.enemies = (def.enemies || []).map(e => expandPath(e.path));
    this.start = { x: def.start[0], y: def.start[1], dir: def.dir || 0 };
    this.goal = def.goal;
    const solved = this.solve();
    this.par = solved.par;
    // Pad-decoratie langs de optimale route (start/doel/water/deuren uitgezonderd).
    this.pathSet = new Set(
      solved.route
        .filter(p => !(p[0] === this.start.x && p[1] === this.start.y))
        .filter(p => !this.isGoal(p[0], p[1]))
        .filter(p => !this.isWater(p[0], p[1]))
        .filter(p => !this.doorMap.has(p.join(',')))
        .map(p => p.join(','))
    );
  }

  // mask = bitmasker van bezeten sleutels; deuren zijn begaanbaar zodra de sleutel bezeten is.
  isWalkable(x, y, mask = 0) {
    if (x < 0 || y < 0 || x >= CONSTANTS.GRID || y >= CONSTANTS.GRID) return false;
    const k = x + ',' + y;
    if (this.waterSet.has(k) || this.treeSet.has(k)) return false;
    if (this.doorMap.has(k)) return (mask & bit(this.doorMap.get(k))) !== 0;
    return true;
  }

  isWater(x, y) { return this.waterSet.has(x + ',' + y); }
  isGoal(x, y) { return x === this.goal[0] && y === this.goal[1]; }
  keyAt(x, y) { return this.keyMap.get(x + ',' + y) || null; }
  doorAt(x, y) { return this.doorMap.get(x + ',' + y) || null; }
  teleAt(x, y) { return this.teleMap.get(x + ',' + y) || null; }
  hasCell(x, y) { return this.cellSet.has(x + ',' + y); }

  getTileHeight(x, y) {
    if (this.isGoal(x, y)) return 26;
    if (this.isWater(x, y)) return 6;
    if (this.doorMap.has(x + ',' + y)) return 26;
    if (this.pathSet && this.pathSet.has(x + ',' + y)) return 26;
    return 16;
  }

  // Aankomst op een tegel: pas teleporter toe en raap eventuele sleutel op.
  arrive(x, y, mask) {
    let nx = x, ny = y;
    const tp = this.teleAt(nx, ny);
    if (tp) { nx = tp[0]; ny = tp[1]; }
    let m = mask;
    const kc = this.keyAt(nx, ny);
    if (kc) m |= bit(kc);
    return [nx, ny, m];
  }

  // BFS over (x,y,dir,sleutelmasker): F, J (springt over 1 tegel), L, R. Houdt rekening met
  // deuren/sleutels/teleporters. Vijanden/cellen tellen niet mee. Geeft par + optimale route.
  solve() {
    const DELTA = CONSTANTS.DELTA;
    const key = (x, y, d, m) => x + ',' + y + ',' + d + ',' + m;
    const [sx, sy, sm] = this.arrive(this.start.x, this.start.y, 0);
    const startK = key(sx, sy, this.start.dir, sm);
    const q = [[sx, sy, this.start.dir, sm]];
    const dist = { [startK]: 0 };
    const prev = { [startK]: null };
    let goalState = this.isGoal(sx, sy) ? [sx, sy, this.start.dir, sm] : null;

    const relax = (nx, ny, nd, nm, from) => {
      const k = key(nx, ny, nd, nm);
      if (dist[k] === undefined) {
        dist[k] = dist[key(from[0], from[1], from[2], from[3])] + 1;
        prev[k] = from;
        if (this.isGoal(nx, ny)) goalState = [nx, ny, nd, nm];
        else q.push([nx, ny, nd, nm]);
      }
    };

    while (q.length && !goalState) {
      const cur = q.shift();
      const [x, y, d, m] = cur;
      const dl = DELTA[d];
      const fx = x + dl[0], fy = y + dl[1];
      if (this.isWalkable(fx, fy, m)) { const a = this.arrive(fx, fy, m); relax(a[0], a[1], d, a[2], cur); }
      const jx = x + 2 * dl[0], jy = y + 2 * dl[1];
      if (!goalState && this.isWalkable(jx, jy, m)) { const a = this.arrive(jx, jy, m); relax(a[0], a[1], d, a[2], cur); }
      if (!goalState) relax(x, y, (d + 1) % 4, m, cur);
      if (!goalState) relax(x, y, (d + 3) % 4, m, cur);
    }

    if (!goalState) return { par: Infinity, route: [[sx, sy]] };
    const route = [];
    let cur = goalState;
    while (cur) { route.unshift([cur[0], cur[1]]); cur = prev[key(cur[0], cur[1], cur[2], cur[3])]; }
    return { par: dist[key(goalState[0], goalState[1], goalState[2], goalState[3])], route };
  }

  buildTiles() {
    const tiles = [];
    for (let y = 0; y < CONSTANTS.GRID; y++) {
      for (let x = 0; x < CONSTANTS.GRID; x++) {
        const o = { x, y, left: x * CONSTANTS.SZ, top: y * CONSTANTS.SZ, type: 'grass1' };
        if (this.isGoal(x, y)) { o.h = 26; o.type = 'goal'; }
        else if (this.isWater(x, y)) { o.h = 6; o.type = 'water'; }
        else if (this.pathSet.has(x + ',' + y)) { o.h = 26; o.type = 'path'; }
        else { o.h = 16; o.type = ((x + y) % 2 === 0) ? 'grass1' : 'grass2'; }
        tiles.push(o);
      }
    }
    return tiles;
  }

  renderTo(container) {
    const tiles = this.buildTiles();
    let html = '';

    // Tegels
    tiles.forEach(t => {
      html += `
        <div class="tile-wrapper tile-${t.type}" style="left:${t.left}px;top:${t.top}px;">
          <div class="tile-top" style="transform:translateZ(${t.h}px);"></div>
          <div class="tile-s" style="height:${t.h}px;"></div>
          <div class="tile-w" style="width:${t.h}px;"></div>
        </div>
      `;
    });

    // Bomen
    (this.def.trees || []).forEach(tr => {
      html += `
        <div style="position:absolute;width:56px;height:56px;left:${tr[0] * CONSTANTS.SZ}px;top:${tr[1] * CONSTANTS.SZ}px;transform-style:preserve-3d;transform:translateZ(16px)">
          <div style="position:absolute;left:50%;top:50%;width:56px;height:84px;margin-left:-28px;margin-top:-84px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg);transform-style:preserve-3d">
            <div class="tree-trunk" style="position:absolute;left:24px;bottom:0;width:10px;height:30px;"></div>
            <div class="tree-leaf" style="position:absolute;left:5px;bottom:24px;width:48px;height:44px;"></div>
            <div class="tree-leaf-hl" style="position:absolute;left:13px;bottom:32px;width:14px;height:14px;"></div>
          </div>
        </div>
      `;
    });

    // ---- Fase 4: mechanics-objecten ----
    const SZ = CONSTANTS.SZ;
    // Energie-cellen (verzamelbaar)
    this.cellSet.forEach(k => {
      const [x, y] = k.split(',').map(Number); const z = this.getTileHeight(x, y);
      html += `<div id="cell-${x}-${y}" class="mech-cell" style="position:absolute;left:${x * SZ}px;top:${y * SZ}px;width:56px;height:56px;transform-style:preserve-3d;transform:translateZ(${z}px)"><div style="position:absolute;left:50%;top:50%;width:56px;height:70px;margin-left:-28px;margin-top:-70px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg)"><div style="position:absolute;left:19px;bottom:28px;width:18px;height:18px;background:#ffd23f;border:3px solid #b8860b;transform:rotate(45deg);box-shadow:0 0 12px rgba(255,210,63,.9);animation:bobS 1.6s ease-in-out infinite"></div></div></div>`;
    });
    // Sleutels (verzamelbaar)
    this.keyMap.forEach((c, k) => {
      const [x, y] = k.split(',').map(Number); const z = this.getTileHeight(x, y); const hex = HEX[c];
      html += `<div id="key-${x}-${y}" class="mech-key" style="position:absolute;left:${x * SZ}px;top:${y * SZ}px;width:56px;height:56px;transform-style:preserve-3d;transform:translateZ(${z}px)"><div style="position:absolute;left:50%;top:50%;width:56px;height:70px;margin-left:-28px;margin-top:-70px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg)"><div style="position:absolute;left:22px;bottom:30px;width:14px;height:14px;border:5px solid ${hex};box-sizing:border-box;animation:bobS 1.6s ease-in-out infinite"></div><div style="position:absolute;left:27px;bottom:20px;width:5px;height:14px;background:${hex}"></div><div style="position:absolute;left:32px;bottom:22px;width:5px;height:4px;background:${hex}"></div></div></div>`;
    });
    // Deuren (gekleurd, met slot)
    this.doorMap.forEach((c, k) => {
      const [x, y] = k.split(',').map(Number); const hex = HEX[c];
      html += `<div style="position:absolute;left:${x * SZ}px;top:${y * SZ}px;width:56px;height:56px;transform-style:preserve-3d;transform:translateZ(26px)"><div style="position:absolute;left:8px;top:8px;width:40px;height:40px;transform-style:preserve-3d"><div style="position:absolute;inset:0;background:${hex};transform:translateZ(26px);border:3px solid #1d3557;box-sizing:border-box"><div style="position:absolute;left:50%;top:50%;width:12px;height:14px;margin:-7px 0 0 -6px;background:#fff8e7"></div></div><div style="position:absolute;left:0;top:100%;width:40px;height:26px;transform-origin:top;transform:rotateX(90deg);background:${hex};filter:brightness(.7)"></div><div style="position:absolute;right:100%;top:0;width:26px;height:40px;transform-origin:right;transform:rotateY(90deg);background:${hex};filter:brightness(.5)"></div></div></div>`;
    });
    // Teleporters (ringen; beide eindpunten staan in de map)
    this.teleMap.forEach((pair, k) => {
      const [x, y] = k.split(',').map(Number); const z = this.getTileHeight(x, y);
      html += `<div style="position:absolute;left:${x * SZ}px;top:${y * SZ}px;width:56px;height:56px;transform-style:preserve-3d;transform:translateZ(${z + 1}px)"><div style="position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border:6px solid #e040dd;box-shadow:0 0 14px rgba(224,64,221,.85);box-sizing:border-box;animation:auraSpin 2.5s linear infinite"></div></div>`;
    });
    // Vijanden (positie wordt door main.js bijgewerkt)
    this.enemies.forEach((path, i) => {
      const p = path[0];
      html += `<div id="enemy-${i}" class="mech-enemy" style="position:absolute;left:0;top:0;width:56px;height:56px;transform-style:preserve-3d;transition:transform 280ms linear;transform:translate3d(${p[0] * SZ}px,${p[1] * SZ}px,16px)"><div style="position:absolute;left:50%;top:50%;width:56px;height:64px;margin-left:-28px;margin-top:-64px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg)"><div style="position:absolute;left:16px;bottom:0;width:24px;height:12px;background:#5f6368;border:3px solid #2b2b33;box-sizing:border-box"></div><div style="position:absolute;left:13px;bottom:12px;width:30px;height:22px;background:#7a7f85;border:3px solid #2b2b33;box-sizing:border-box"><div style="position:absolute;left:5px;top:7px;width:7px;height:5px;background:#ef4646;box-shadow:0 0 6px #ef4646"></div><div style="position:absolute;right:5px;top:7px;width:7px;height:5px;background:#ef4646;box-shadow:0 0 6px #ef4646"></div></div></div></div>`;
    });

    // Doel-decoratie (vlag) op de doel-tegel
    const gx = this.goal[0] * CONSTANTS.SZ, gy = this.goal[1] * CONSTANTS.SZ;
    html += `
      <div style="position:absolute;width:56px;height:56px;left:${gx}px;top:${gy}px;transform-style:preserve-3d;transform:translateZ(26px)">
        <div style="position:absolute;left:50%;top:50%;width:56px;height:96px;margin-left:-28px;margin-top:-96px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg)">
          <div class="goal-dec-trunk" style="position:absolute;left:8px;bottom:0;width:7px;height:92px;"></div>
          <div class="goal-dec-leaf" style="position:absolute;left:15px;top:6px;width:34px;height:26px;"></div>
          <div class="goal-dec-hl" style="position:absolute;left:24px;top:11px;width:14px;height:14px;transform:rotate(45deg)"></div>
        </div>
      </div>
    `;

    // Splash-container
    html += `<div id="splash-container" style="display:none;position:absolute;width:56px;height:56px;transform-style:preserve-3d;pointer-events:none">
      <div style="position:absolute;left:50%;top:50%;width:56px;height:70px;margin-left:-28px;margin-top:-70px;transform-origin:50% 100%;transform:rotateZ(45deg) rotateX(-55deg)">
        <div style="position:absolute;left:16px;bottom:0;width:11px;height:11px;background:#7fd0f0;animation:dropA .8s ease-out .1s infinite"></div>
        <div style="position:absolute;left:26px;bottom:0;width:13px;height:13px;background:#5fc9e8;animation:dropB .8s ease-out infinite"></div>
        <div style="position:absolute;left:36px;bottom:0;width:10px;height:10px;background:#a8e6f7;animation:dropC .8s ease-out .18s infinite"></div>
      </div>
    </div>`;

    // Robot-schaduw
    html += `
      <div id="robot-shadow" style="position:absolute;width:56px;height:56px;transition:transform 480ms ease-in-out,opacity .2s;pointer-events:none;display:flex;align-items:center;justify-content:center">
        <svg id="robot-shadow-svg" viewBox="0 0 100 100" style="width:38px;height:38px;transition:transform 480ms ease-in-out"><polygon points="50,8 88,46 66,46 66,92 34,92 34,46 12,46" fill="#ffd23f" stroke="#1d3557" stroke-width="7"></polygon></svg>
      </div>
    `;

    // Robot
    html += `
      <div id="robot" class="robot-container" style="transition:transform 480ms ease-in-out">
        <div id="robot-shake" class="robot-inner">
          <div id="robot-hop" class="robot-inner">
            <div style="position:absolute;inset:6px;background:rgba(0,0,0,.22);transform:translateZ(.5px)"></div>
            <div id="robot-rotate" class="robot-inner" style="transition:transform 480ms ease-in-out">
              <div style="position:absolute;left:4px;top:4px;width:48px;height:48px;transform-style:preserve-3d;transform:translateZ(1px)">
                <div style="position:absolute;inset:0;background:#4a4a55;transform:translateZ(12px)"></div>
                <div style="position:absolute;left:0;top:100%;width:48px;height:12px;transform-origin:top;transform:rotateX(90deg);background:#3a3a44"><div style="position:absolute;left:5px;top:1px;width:12px;height:10px;background:#111111"></div><div style="position:absolute;right:5px;top:1px;width:12px;height:10px;background:#111111"></div></div>
                <div style="position:absolute;left:0;bottom:100%;width:48px;height:12px;transform-origin:bottom;transform:rotateX(-90deg);background:#3a3a44"><div style="position:absolute;left:5px;top:1px;width:12px;height:10px;background:#111111"></div><div style="position:absolute;right:5px;top:1px;width:12px;height:10px;background:#111111"></div></div>
                <div style="position:absolute;left:100%;top:0;width:12px;height:48px;transform-origin:left;transform:rotateY(-90deg);background:#2b2b33"><div style="position:absolute;left:1px;top:5px;width:10px;height:12px;background:#111111"></div><div style="position:absolute;left:1px;bottom:5px;width:10px;height:12px;background:#111111"></div></div>
                <div style="position:absolute;right:100%;top:0;width:12px;height:48px;transform-origin:right;transform:rotateY(90deg);background:#2b2b33"><div style="position:absolute;left:1px;top:5px;width:10px;height:12px;background:#111111"></div><div style="position:absolute;left:1px;bottom:5px;width:10px;height:12px;background:#111111"></div></div>
              </div>
              <div style="position:absolute;left:7px;top:7px;width:42px;height:42px;transform-style:preserve-3d;transform:translateZ(13px)">
                <div style="position:absolute;inset:0;background:var(--rb-top,#f05045);transform:translateZ(30px)"></div>
                <div style="position:absolute;left:0;top:100%;width:42px;height:30px;transform-origin:top;transform:rotateX(90deg);background:var(--rb-a,#d63a3a)"><div style="position:absolute;left:6px;top:8px;width:13px;height:13px;background:#ffd23f;border:2px solid #b52a2a;box-sizing:border-box"></div><div style="position:absolute;right:7px;top:8px;width:6px;height:6px;background:#57b845"></div><div style="position:absolute;right:7px;top:17px;width:6px;height:6px;background:#2f8fdd"></div></div>
                <div style="position:absolute;left:0;bottom:100%;width:42px;height:30px;transform-origin:bottom;transform:rotateX(-90deg);background:var(--rb-b,#c93636)"><div style="position:absolute;left:8px;top:10px;width:26px;height:4px;background:var(--rb-c,#9c2828)"></div><div style="position:absolute;left:8px;top:18px;width:26px;height:4px;background:var(--rb-c,#9c2828)"></div></div>
                <div style="position:absolute;left:100%;top:0;width:30px;height:42px;transform-origin:left;transform:rotateY(-90deg);background:var(--rb-c,#9c2828)"><div style="position:absolute;left:8px;top:8px;width:14px;height:4px;background:#7a1f1f"></div></div>
                <div style="position:absolute;right:100%;top:0;width:30px;height:42px;transform-origin:right;transform:rotateY(90deg);background:var(--rb-c,#9c2828)"><div style="position:absolute;left:8px;top:8px;width:14px;height:4px;background:#7a1f1f"></div></div>
              </div>
              <div style="position:absolute;left:11px;top:11px;width:34px;height:34px;transform-style:preserve-3d;transform:translateZ(43px)">
                <div style="position:absolute;inset:0;background:var(--rh-top,#ffd23f);transform:translateZ(26px)"><div style="position:absolute;left:50%;bottom:3px;margin-left:-8px;width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-top:11px solid #1d3557"></div></div>
                <div style="position:absolute;left:0;top:100%;width:34px;height:26px;transform-origin:top;transform:rotateX(90deg);background:var(--rh-a,#f0b429)"><div style="position:absolute;left:4px;top:4px;width:26px;height:12px;background:#1d3557"><div style="position:absolute;left:4px;top:3px;width:6px;height:6px;background:var(--r-eye,#7ff0ff)"></div><div style="position:absolute;right:4px;top:3px;width:6px;height:6px;background:var(--r-eye,#7ff0ff)"></div></div><div style="position:absolute;left:11px;top:19px;width:12px;height:3px;background:#1d3557"></div></div>
                <div style="position:absolute;left:0;bottom:100%;width:34px;height:26px;transform-origin:bottom;transform:rotateX(-90deg);background:var(--rh-b,#e0a41f)"><div style="position:absolute;left:7px;top:7px;width:20px;height:10px;background:var(--rh-c,#c78d1b)"></div></div>
                <div style="position:absolute;left:100%;top:0;width:26px;height:34px;transform-origin:left;transform:rotateY(-90deg);background:var(--rh-c,#c78d1b)"><div style="position:absolute;left:6px;top:12px;width:12px;height:8px;background:#a87b12"></div></div>
                <div style="position:absolute;right:100%;top:0;width:26px;height:34px;transform-origin:right;transform:rotateY(90deg);background:var(--rh-c,#c78d1b)"><div style="position:absolute;left:6px;top:12px;width:12px;height:8px;background:#a87b12"></div></div>
              </div>
              <div style="position:absolute;left:25px;top:25px;width:6px;height:6px;transform-style:preserve-3d;transform:translateZ(69px)">
                <div style="position:absolute;inset:0;background:#9a9aa5;transform:translateZ(12px)"></div>
                <div style="position:absolute;left:0;top:100%;width:6px;height:12px;transform-origin:top;transform:rotateX(90deg);background:#7c7c88"></div>
                <div style="position:absolute;right:100%;top:0;width:12px;height:6px;transform-origin:right;transform:rotateY(90deg);background:#6a6a75"></div>
              </div>
              <div style="position:absolute;left:22px;top:22px;width:12px;height:12px;transform-style:preserve-3d;transform:translateZ(81px)">
                <div style="position:absolute;inset:0;background:var(--r-acc,#ef4646);transform:translateZ(10px)"></div>
                <div style="position:absolute;left:0;top:100%;width:12px;height:10px;transform-origin:top;transform:rotateX(90deg);background:#c93636"></div>
                <div style="position:absolute;left:0;bottom:100%;width:12px;height:10px;transform-origin:bottom;transform:rotateX(-90deg);background:#c93636"></div>
                <div style="position:absolute;left:100%;top:0;width:10px;height:12px;transform-origin:left;transform:rotateY(-90deg);background:#9c2828"></div>
                <div style="position:absolute;right:100%;top:0;width:10px;height:12px;transform-origin:right;transform:rotateY(90deg);background:#9c2828"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = html;
  }
}
