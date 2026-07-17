// engine.js
import { state } from './state.js';
import { CONSTANTS, LevelParser, getLevelDef } from './levels.js';
import { WORLDS, starsForCommands, recordResult, nextLevel, isUnlocked, saveLoadout } from './progress.js';

export class GameEngine {
  constructor() {
    this.level = new LevelParser();
    this.stepMs = 480;
  }

  snd(f, dur = 0.1, type = 'square', vol = 0.14, when = 0) {
    try {
      const c = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)());
      const t = c.currentTime + when;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + .02);
    } catch(e) {}
  }

  roll() {
    const s = state.get();
    if (s.gameState !== "IDLE" && s.gameState !== "CODING") return;
    
    state.update({ gameState: "ROLLING", diceValue: null });
    let n = 0;
    
    const iv = setInterval(() => {
      this.snd(500 + Math.random() * 500, .05, 'square', .07);
      state.update({ diceTick: 1 + Math.floor(Math.random() * 6) });
      
      if (++n > 7) {
        clearInterval(iv);
        const v = 1 + Math.floor(Math.random() * 6);
        state.update({ gameState: "CODING", diceValue: v, diceTick: v });
        this.snd(700, .12, 'triangle', .18);
        this.snd(1050, .14, 'triangle', .16, .09);
      }
    }, 110);
  }

  // ---- Programma bouwen (blokken) ----
  // t: 'F'|'L'|'R'|'J'|'WAIT' (primitief), 'LOOP', 'IF', 'FN'.
  addBlock(t) {
    const s = state.get();
    if (s.gameState === "EXECUTING" || s.gameState === "WON") return;
    const reject = () => this.snd(140, .15, 'sawtooth', .1);
    const isPrim = t === 'F' || t === 'L' || t === 'R' || t === 'J' || t === 'WAIT';
    const queue = JSON.parse(JSON.stringify(s.queue));
    const fnDef = [...s.fnDef];
    let openIdx = s.openIdx, editFn = s.editFn;

    // Functie-knop: eerst definiëren, daarna aanroepen.
    if (t === 'FN') {
      if (editFn) { this.snd(500, .08, 'triangle'); state.update({ editFn: false }); return; }
      if (fnDef.length === 0) { this.snd(660, .08, 'triangle'); state.update({ editFn: true, openIdx: -1 }); return; }
      if (openIdx >= 0) { reject(); return; }
      if (s.diceValue == null || queue.length >= s.diceValue) { reject(); return; }
      queue.push({ t: 'FN' });
      this.snd(680, .07, 'square', .12);
      state.update({ queue });
      return;
    }

    // Functie-definitiemodus: alleen primitieven, max 4.
    if (editFn) {
      if (!isPrim) { reject(); return; }
      if (fnDef.length >= 4) { reject(); return; }
      fnDef.push({ t });
      this.snd(620 + fnDef.length * 60, .07, 'square', .12);
      state.update({ fnDef });
      return;
    }

    // In een open groep (LOOP/IF): alleen primitieven, gelimiteerde body.
    if (openIdx >= 0) {
      if (!isPrim) { reject(); return; }
      const group = queue[openIdx];
      const cap = group.t === 'IF' ? 2 : 4;
      if (group.body.length >= cap) { reject(); return; }
      group.body.push({ t });
      this.snd(620 + group.body.length * 60, .07, 'square', .12);
      state.update({ queue });
      return;
    }

    // Top-level: kost een slot (dobbelsteen-energie).
    if (s.diceValue == null || queue.length >= s.diceValue) { reject(); return; }
    if (t === 'LOOP') { queue.push({ t: 'LOOP', n: 2, body: [] }); openIdx = queue.length - 1; this.snd(560, .08, 'triangle'); }
    else if (t === 'IF') { queue.push({ t: 'IF', body: [] }); openIdx = queue.length - 1; this.snd(600, .08, 'triangle'); }
    else { queue.push({ t }); this.snd(620 + queue.length * 60, .07, 'square', .12); }
    state.update({ queue, openIdx });
  }

  // Sluit de open groep of verlaat functie-definitie.
  closeGroup() {
    this.snd(440, .06);
    state.update({ openIdx: -1, editFn: false });
  }

  // Wissel het herhaal-aantal van een lus (2 <-> 3).
  toggleLoop(idx) {
    const s = state.get();
    if (s.gameState === "EXECUTING") return;
    const queue = JSON.parse(JSON.stringify(s.queue));
    if (queue[idx] && queue[idx].t === 'LOOP') {
      queue[idx].n = queue[idx].n === 2 ? 3 : 2;
      this.snd(560, .06);
      state.update({ queue });
    }
  }

  removeBlock(idx) {
    const s = state.get();
    if (s.gameState === "EXECUTING") return;
    const queue = JSON.parse(JSON.stringify(s.queue));
    queue.splice(idx, 1);
    let openIdx = s.openIdx;
    if (openIdx === idx) openIdx = -1; else if (openIdx > idx) openIdx--;
    this.snd(300, .06);
    state.update({ queue, openIdx });
  }

  trash() {
    const s = state.get();
    if (s.gameState === "EXECUTING") return;
    this.snd(220, .12, 'sawtooth', .12);
    state.update({ queue: [], openIdx: -1, editFn: false });
  }

  start() {
    const s = state.get();
    if (s.gameState === "EXECUTING" || !s.queue.length || s.gameState === "WON") return;

    this.snd(523, .1, 'triangle', .18);
    // Interpreter-stack + runtime mechanics (sleutels blijven binnen de poging behouden).
    this.ip = { stack: [{ blocks: s.queue, i: 0 }], steps: 0 };
    this.run = {
      mask: s.keyMask,
      collected: new Set(s.collected),
      enemies: this.level.enemies.map(path => ({ path, idx: 0, dir: 1 }))
    };
    const enemies0 = this.run.enemies.map(e => ({ x: e.path[0][0], y: e.path[0][1] }));
    state.update({ gameState: "EXECUTING", cmdCount: 0, openIdx: -1, editFn: false, enemies: enemies0 });
    setTimeout(() => this.tick(), 350);
  }

  // Volgende primitieve uit het programma (loops/functies uitvouwen, als/dan runtime evalueren).
  nextPrimitive() {
    const fnDef = state.get().fnDef;
    const st = this.ip.stack;
    while (st.length) {
      const fr = st[st.length - 1];
      if (fr.i >= fr.blocks.length) {
        if (fr.loopN !== undefined && fr.iter < fr.loopN) { fr.iter++; fr.i = 0; continue; }
        st.pop(); continue;
      }
      const blk = fr.blocks[fr.i]; fr.i++;
      if (blk.t === 'LOOP') { st.push({ blocks: blk.body, i: 0, loopN: blk.n, iter: 1 }); continue; }
      if (blk.t === 'IF') { if (this.condTrue()) st.push({ blocks: blk.body, i: 0 }); continue; }
      if (blk.t === 'FN') { st.push({ blocks: fnDef, i: 0 }); continue; }
      return blk.t;
    }
    return null;
  }

  // Conditie voor ALS/DAN: "muur vooruit" (volgende tegel niet begaanbaar).
  condTrue() {
    const s = state.get();
    const d = CONSTANTS.DELTA[s.robot.dir];
    return !this.level.isWalkable(s.robot.x + d[0], s.robot.y + d[1], this.run.mask);
  }

  tick() {
    if (state.get().gameState !== "EXECUTING") return;
    const cmd = this.nextPrimitive();
    if (cmd === null || ++this.ip.steps > 400) { this.finishRun(); return; }
    const s = state.get();
    state.update({ cmdCount: s.cmdCount + 1 });
    this.execPrim(cmd);
  }

  execPrim(cmd) {
    const s = state.get();
    const d = CONSTANTS.DELTA[s.robot.dir];
    const ms = this.stepMs;
    const cont = (ex = 0) => { if (state.get().gameState === "EXECUTING") setTimeout(() => this.tick(), ms + ex); };

    if (cmd === 'L' || cmd === 'R') {
      this.snd(330, .08);
      state.update({ robot: { ...s.robot, angle: s.robot.angle + (cmd === 'R' ? 90 : -90), dir: (s.robot.dir + (cmd === 'R' ? 1 : 3)) % 4 } });
      cont();
      return;
    }
    if (cmd === 'WAIT') {
      this.snd(300, .1, 'sine', .1);
      this.afterMove(s.robot.x, s.robot.y, cont, false);
      return;
    }
    const steps = cmd === 'J' ? 2 : 1;
    const nx = s.robot.x + steps * d[0], ny = s.robot.y + steps * d[1];
    if (this.level.isWalkable(nx, ny, this.run.mask)) {
      if (cmd === 'J') { this.snd(500, .08, 'triangle', .16); this.snd(750, .09, 'triangle', .14, .12); }
      else this.snd(440, .07);
      const [ax, ay, nm] = this.level.arrive(nx, ny, this.run.mask);
      this.run.mask = nm;
      this.collectAt(ax, ay);
      state.update({
        robot: { ...s.robot, x: ax, y: ay, hop: cmd === 'J' ? s.robot.hop + 1 : s.robot.hop },
        keyMask: nm,
        collected: [...this.run.collected]
      });
      this.afterMove(ax, ay, cont, cmd === 'J');
    } else if (cmd === 'F' && nx >= 0 && ny >= 0 && nx < CONSTANTS.GRID && ny < CONSTANTS.GRID && this.level.isWater(nx, ny)) {
      this.splash(nx, ny);
    } else {
      this.blocked();
    }
  }

  // Na een zet: vijanden bewegen, botsing checken, doel checken.
  afterMove(x, y, cont, jump) {
    if (this.enemyHits(x, y)) { this.caught(); return; }
    this.stepEnemies();
    if (this.enemyHits(x, y)) { this.caught(); return; }
    if (this.level.isGoal(x, y)) { setTimeout(() => this.winSeq(), this.stepMs); return; }
    cont(jump ? 180 : 0);
  }

  stepEnemies() {
    if (!this.run.enemies.length) return;
    this.run.enemies.forEach(e => {
      if (e.path.length < 2) return;
      e.idx += e.dir;
      if (e.idx >= e.path.length - 1) { e.idx = e.path.length - 1; e.dir = -1; }
      else if (e.idx <= 0) { e.idx = 0; e.dir = 1; }
    });
    state.update({ enemies: this.run.enemies.map(e => ({ x: e.path[e.idx][0], y: e.path[e.idx][1] })) });
  }

  enemyHits(x, y) {
    return this.run.enemies.some(e => e.path[e.idx][0] === x && e.path[e.idx][1] === y);
  }

  collectAt(x, y) {
    const k = x + ',' + y;
    if (this.run.collected.has(k)) return;
    if (this.level.hasCell(x, y)) { this.run.collected.add(k); this.snd(950, .09, 'triangle', .14); }
    if (this.level.keyAt(x, y)) { this.run.collected.add(k); this.snd(780, .12, 'triangle', .16); }
  }

  // Programma klaar zonder doel: terug naar CODING (robot blijft staan; sleutels blijven).
  finishRun() {
    this.snd(392, .12, 'triangle');
    state.update({ gameState: "CODING", execIdx: -1, queue: [], diceValue: null, openIdx: -1 });
  }

  // Gevangen door een vijand: zachte reset van de poging.
  caught() {
    this.snd(120, .3, 'sawtooth', .16);
    this.snd(80, .4, 'sawtooth', .14, .1);
    const s = state.get();
    const def = this.level.def;
    const dir = def.dir || 0;
    state.update({ robot: { ...s.robot, shake: s.robot.shake + 1 } });
    setTimeout(() => {
      state.update({
        gameState: "CODING", execIdx: -1, queue: [], diceValue: null, openIdx: -1,
        robot: { x: def.start[0], y: def.start[1], dir, angle: dir * 90 + 180, hop: 0, shake: 0 },
        keyMask: 0, collected: [], enemies: this.level.enemies.map(p => ({ x: p[0][0], y: p[0][1] }))
      });
    }, 700);
  }

  winSeq() {
    const s = state.get();
    const stars = starsForCommands(s.cmdCount, s.par);
    const progress = { stars: { ...s.progress.stars } };
    const isNew = recordResult(progress, s.world, s.levelIndex, stars);

    state.update({
      gameState: "WON",
      screen: "COMPLETE",
      execIdx: -1,
      queue: [],
      diceValue: null,
      robot: { ...s.robot, angle: s.robot.angle + 720, hop: s.robot.hop + 1 },
      progress,
      lastStars: stars,
      lastCmdCount: s.cmdCount,
      lastNewComplete: isNew
    });

    [523, 659, 784, 1047, 1319].forEach((f, i) => this.snd(f, .22, 'triangle', .18, i * .14));
  }

  splash(nx, ny) {
    const s = state.get();
    const ox = s.robot.x, oy = s.robot.y;
    const ms = this.stepMs;
    
    this.snd(380, .09);
    state.update({ robot: { ...s.robot, x: nx, y: ny } });
    
    setTimeout(() => {
      state.update({ sinking: true, splashAt: { x: nx, y: ny } });
      this.snd(170, .3, 'sawtooth', .16);
      this.snd(90, .45, 'sawtooth', .12, .12);
      this.snd(320, .2, 'triangle', .1, .05);
    }, ms);
    
    setTimeout(() => {
      state.update({ sinking: false, robot: { ...s.robot, x: ox, y: oy } });
      this.snd(250, .12, 'triangle', .12);
    }, ms + 1300);
    
    setTimeout(() => {
      const cur = state.get();
      state.update({ splashAt: null, gameState: "CODING", execIdx: -1, queue: [], diceValue: null, attemptFails: cur.attemptFails + 1 });
    }, ms + 2000);
  }

  blocked() {
    this.snd(120, .3, 'sawtooth', .16);
    const s = state.get();
    state.update({ robot: { ...s.robot, shake: s.robot.shake + 1 } });

    setTimeout(() => {
      const cur = state.get();
      state.update({ gameState: "CODING", execIdx: -1, queue: [], diceValue: null, attemptFails: cur.attemptFails + 1 });
    }, 650);
  }

  // ---- Navigatie / schermrouter ----

  goTitle() {
    this.snd(392, .08, 'triangle');
    state.update({ screen: "TITLE", gameState: "IDLE" });
  }

  goMap() {
    this.snd(523, .09, 'triangle', .16);
    state.update({ screen: "MAP", gameState: "IDLE" });
  }

  goWorkshop() {
    this.snd(587, .09, 'triangle', .16);
    state.update({ screen: "WORKSHOP" });
  }

  // Werkplaats: skin/hoed kiezen en bewaren.
  setLoadout(patch) {
    const s = state.get();
    const loadout = { ...s.loadout, ...patch };
    saveLoadout(loadout);
    this.snd(700, .08, 'triangle', .14);
    state.update({ loadout });
  }

  // Start één level: verse spelstatus met de juiste wereld/tier.
  playLevel(worldId, index) {
    const s = state.get();
    const w = WORLDS.find(x => x.id === worldId) || WORLDS[0];
    const def = getLevelDef(worldId, index);
    this.level.setDef(def);

    const dir = def.dir || 0;
    const level = state.getLevelState();
    level.world = worldId;
    level.levelIndex = index;
    level.tier = w.tier;
    level.progress = s.progress; // behoud in-memory voortgang
    level.loadout = s.loadout;
    level.name = s.name;
    // Robot op de startpositie/-richting van dit level.
    level.robot = { x: def.start[0], y: def.start[1], dir, angle: dir * 90 + 180, hop: 0, shake: 0 };
    level.par = this.level.par;
    level.cmdCount = 0;
    level.enemies = this.level.enemies.map(p => ({ x: p[0][0], y: p[0][1] }));
    // Signaleer main.js dat het bord opnieuw getekend moet worden.
    level.levelKey = `${worldId}-${index}`;
    state.update(level);
    this.snd(587, .1, 'triangle', .18);
  }

  // Herstart huidige level (in-game reset-knop of "OPNIEUW").
  retryLevel() {
    const s = state.get();
    this.playLevel(s.world, s.levelIndex);
  }

  // "VOLGENDE": naar het volgende level als dat bestaat én ontgrendeld is, anders terug naar de kaart.
  gotoNextLevel() {
    const s = state.get();
    const nxt = nextLevel(s.world, s.levelIndex);
    if (nxt && isUnlocked(s.progress, nxt.worldId, nxt.index)) {
      this.playLevel(nxt.worldId, nxt.index);
    } else {
      this.goMap();
    }
  }

  // In-game reset-knop = huidige level opnieuw.
  resetAll() {
    this.snd(350, .08);
    this.retryLevel();
  }
}

export const engine = new GameEngine();
