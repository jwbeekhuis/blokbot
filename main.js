// main.js
import { state } from './state.js';
import { CONSTANTS, LevelParser, allowedBlocks } from './levels.js';
import { engine } from './engine.js';
import { initScreens, renderScreens } from './screens.js';
import { currentSkin } from './progress.js';

const DOM = {
  board: document.getElementById('board'),
  boardScaler: document.getElementById('board-scaler'),
  boardWrapper: document.getElementById('board-wrapper'),
  
  btnName: document.getElementById('btn-name'),
  btnReset: document.getElementById('btn-reset'),
  
  btnDice: document.getElementById('btn-dice'),
  diceEmpty: document.getElementById('dice-empty'),
  diceDotsContainer: document.getElementById('dice-dots-container'),
  diceHint: document.getElementById('dice-hint'),
  
  btnAddF: document.getElementById('btn-add-f'),
  btnAddL: document.getElementById('btn-add-l'),
  btnAddR: document.getElementById('btn-add-r'),
  btnAddJ: document.getElementById('btn-add-j'),
  
  timeline: document.getElementById('timeline'),
  btnTrash: document.getElementById('btn-trash'),
  btnStart: document.getElementById('btn-start'),
  
  modalName: document.getElementById('modal-name'),
  inputName: document.getElementById('input-name'),
  btnSaveName: document.getElementById('btn-save-name')
};

// Initialize Level board + screens (title/map/complete)
engine.level.renderTo(DOM.board);
initScreens();

// Cached elements inside board (opnieuw ophalen na elke bord-render)
let robotEl, robotShake, robotHop, robotRotate, robotShadow, robotShadowSvg, splashContainer;
function cacheBoardEls() {
  robotEl = document.getElementById('robot');
  robotShake = document.getElementById('robot-shake');
  robotHop = document.getElementById('robot-hop');
  robotRotate = document.getElementById('robot-rotate');
  robotShadow = document.getElementById('robot-shadow');
  robotShadowSvg = document.getElementById('robot-shadow-svg');
  splashContainer = document.getElementById('splash-container');
}
cacheBoardEls();

// Herbouw het bord wanneer het level wisselt (nieuwe geometrie), en hercache de robot-elementen.
let lastLevelKey = null;

// Iconen voor de programmeer-blokken (wit op gekleurde knop).
const BLOCK_ICON = {
  F: '<svg viewBox="0 0 100 100" style="width:44px;height:44px"><polygon points="50,8 88,46 66,46 66,92 34,92 34,46 12,46" fill="#fff"></polygon></svg>',
  L: '<svg viewBox="0 0 100 100" style="width:44px;height:44px"><g transform="scale(-1,1) translate(-100,0)"><polygon points="22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88" fill="#fff"></polygon></g></svg>',
  R: '<svg viewBox="0 0 100 100" style="width:44px;height:44px"><polygon points="22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88" fill="#fff"></polygon></svg>',
  J: '<svg viewBox="0 0 100 100" style="width:44px;height:44px"><polygon points="50,4 82,36 62,36 62,60 38,60 38,36 18,36" fill="#fff"></polygon><rect x="12" y="76" width="22" height="16" fill="#fff"></rect><rect x="66" y="76" width="22" height="16" fill="#fff"></rect></svg>',
  LOOP: '<div style="width:34px;height:34px;border:7px solid #fff;border-right:none;position:relative"><div style="position:absolute;right:-10px;top:-7px;width:10px;height:7px;background:#fff"></div><div style="position:absolute;right:-10px;bottom:-7px;width:10px;height:7px;background:#fff"></div></div>',
  IF: '<div style="width:34px;height:34px;background:#fff;transform:rotate(45deg);display:flex;align-items:center;justify-content:center"><div style="width:12px;height:8px;background:#e040dd;transform:rotate(-45deg)"></div></div>',
  WAIT: '<div style="width:40px;height:40px;border:5px solid #fff;box-sizing:border-box;border-radius:50%;position:relative"><div style="position:absolute;left:50%;top:8px;width:4px;height:13px;margin-left:-2px;background:#fff"></div><div style="position:absolute;left:50%;top:18px;width:11px;height:4px;background:#fff"></div></div>',
  FN: '<div style="font-family:\'Bungee\',cursive;font-size:22px;color:#fff">F1</div>'
};
const BLOCK_COLOR = { F: '#57b845', L: '#2f8fdd', R: '#2f8fdd', J: '#f77f00', LOOP: '#8b4fd1', IF: '#e040dd', WAIT: '#9aa0a6', FN: '#1fbecb' };
const BLOCK_LABEL = { F: 'VOORUIT', L: 'LINKS', R: 'RECHTS', J: 'SPRING', LOOP: 'HERHAAL', IF: 'ALS/DAN', WAIT: 'WACHT', FN: 'FUNCTIE' };

const actionsEl = document.querySelector('.actions');
let lastPaletteWorld = null;
function buildPalette(worldId) {
  const blocks = allowedBlocks(worldId);
  let html = '';
  blocks.forEach(t => {
    html += `<button class="act-btn palette-btn" data-cmd="${t}" style="background:${BLOCK_COLOR[t]}" title="${BLOCK_LABEL[t]}">${BLOCK_ICON[t]}</button>`;
  });
  // KLAAR-knop om een open lus/als/functie te sluiten.
  html += `<button class="act-btn palette-close" id="btn-close-group" style="background:#e0a95e;display:none" title="Klaar"><svg viewBox="0 0 100 100" style="width:40px;height:40px"><polygon points="14,55 26,43 42,59 74,20 88,31 44,82" fill="#fff"></polygon></svg></button>`;
  actionsEl.innerHTML = html;
}

// ---- Tijdlijn-rendering (blok-gebaseerd) ----
function bodyChip(b) {
  return `<div style="width:44px;height:44px;background:${BLOCK_COLOR[b.t]};border:3px solid #1d3557;box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex:none">${BLOCK_ICON[b.t]}</div>`;
}
function renderTopBlock(blk, i, openIdx) {
  const open = i === openIdx;
  if (blk.t === 'LOOP') {
    const body = blk.body.map(bodyChip).join('') || `<div style="width:40px;height:44px;border:3px dashed #8b4fd1;box-sizing:border-box"></div>`;
    return `<div class="tl-slot" data-slot="${i}" style="position:relative;display:flex;gap:5px;align-items:center;border:4px solid #8b4fd1;background:rgba(139,79,209,.15);padding:17px 6px 6px;${open ? 'box-shadow:0 0 0 3px #fff' : ''}"><div data-loop="${i}" style="position:absolute;left:5px;top:-13px;background:#8b4fd1;border:2px solid #1d3557;color:#fff;font-family:'Bungee',cursive;font-size:11px;padding:1px 6px;cursor:pointer">x${blk.n}</div>${body}</div>`;
  }
  if (blk.t === 'IF') {
    const body = blk.body.map(bodyChip).join('') || `<div style="width:40px;height:44px;border:3px dashed #e040dd;box-sizing:border-box"></div>`;
    return `<div class="tl-slot" data-slot="${i}" style="position:relative;display:flex;gap:5px;align-items:center;border:4px solid #e040dd;background:rgba(224,64,221,.12);padding:17px 6px 6px;${open ? 'box-shadow:0 0 0 3px #fff' : ''}"><div style="position:absolute;left:5px;top:-13px;background:#e040dd;border:2px solid #1d3557;color:#fff;font-family:'Bungee',cursive;font-size:10px;padding:1px 6px">ALS MUUR</div>${body}</div>`;
  }
  if (blk.t === 'FN') {
    return `<div class="timeline-slot" data-slot="${i}" style="background:#1fbecb;border:4px solid #1d3557;box-sizing:border-box;font-family:'Bungee',cursive;font-size:18px;color:#fff">F1</div>`;
  }
  return `<div class="timeline-slot" data-slot="${i}" style="background:${BLOCK_COLOR[blk.t]};border:4px solid #1d3557;box-sizing:border-box">${BLOCK_ICON[blk.t]}</div>`;
}
function renderTimeline(s) {
  const dv = s.diceValue;
  let html = '';
  if (allowedBlocks(s.world).includes('FN')) {
    const body = s.fnDef.length ? s.fnDef.map(bodyChip).join('') : `<div style="font-family:'Fredoka',sans-serif;font-weight:700;font-size:12px;color:#8a5c22;padding:0 6px">leeg — tik FUNCTIE om te vullen</div>`;
    html += `<div class="fn-panel" style="flex-basis:100%;display:flex;align-items:center;gap:6px;background:#fff8e7;border:3px solid ${s.editFn ? '#57b845' : '#1fbecb'};padding:5px 8px;margin-bottom:2px"><div style="font-family:'Bungee',cursive;font-size:13px;color:#0a2a30">F1 =</div>${body}${s.editFn ? `<div style="font-family:'Fredoka',sans-serif;font-weight:700;font-size:11px;color:#57b845;margin-left:auto">bezig… (FUNCTIE = klaar)</div>` : ''}</div>`;
  }
  s.queue.forEach((blk, i) => { html += renderTopBlock(blk, i, s.openIdx); });
  for (let i = s.queue.length; i < (dv || 0); i++) html += `<div class="timeline-slot empty"><div class="slot-num">${i + 1}</div></div>`;
  return html;
}

// Event Listeners
DOM.btnDice.addEventListener('click', () => engine.roll());
DOM.timeline.addEventListener('click', (e) => {
  const tog = e.target.closest('[data-loop]');
  if (tog) { engine.toggleLoop(parseInt(tog.dataset.loop, 10)); return; }
  const slot = e.target.closest('[data-slot]');
  if (slot) engine.removeBlock(parseInt(slot.dataset.slot, 10));
});
actionsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.id === 'btn-close-group') { engine.closeGroup(); return; }
  if (btn.dataset.cmd) engine.addBlock(btn.dataset.cmd);
});
DOM.btnTrash.addEventListener('click', () => engine.trash());
DOM.btnStart.addEventListener('click', () => engine.start());
DOM.btnReset.addEventListener('click', () => engine.resetAll());

DOM.btnName.addEventListener('click', () => {
  state.update({ showNameModal: true });
  DOM.inputName.value = state.get().name;
});

DOM.btnSaveName.addEventListener('click', () => {
  const n = (DOM.inputName.value || '').trim() || 'ROBO';
  try { localStorage.setItem('blokbot-naam', n); } catch(e) {}
  engine.snd(660, .1, 'triangle', .18);
  state.update({ name: n, showNameModal: false });
});

DOM.inputName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') DOM.btnSaveName.click();
});

// Resize handler for board scaling
function handleResize() {
  const r = DOM.boardWrapper.getBoundingClientRect();
  if (r.width) {
    const scale = Math.max(.35, Math.min(r.width / 990, r.height / 590, 1.05));
    DOM.boardScaler.style.transform = `scale(${scale})`;
  }
}
window.addEventListener('resize', handleResize);
handleResize(); // Init

// SVGs for timeline
const SVGS = {
  F: '<svg viewBox="0 0 100 100" style="width:36px;height:36px"><polygon points="50,8 88,46 66,46 66,92 34,92 34,46 12,46" fill="#ffffff"></polygon></svg>',
  L: '<svg viewBox="0 0 100 100" style="width:36px;height:36px"><g transform="scale(-1,1) translate(-100,0)"><polygon points="22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88" fill="#ffffff"></polygon></g></svg>',
  R: '<svg viewBox="0 0 100 100" style="width:36px;height:36px"><polygon points="22,88 22,42 58,42 58,20 92,50 58,80 58,58 40,58 40,88" fill="#ffffff"></polygon></svg>',
  J: '<svg viewBox="0 0 100 100" style="width:36px;height:36px"><polygon points="50,4 82,36 62,36 62,60 38,60 38,36 18,36" fill="#ffffff"></polygon><rect x="12" y="76" width="22" height="16" fill="#ffffff"></rect><rect x="66" y="76" width="22" height="16" fill="#ffffff"></rect></svg>'
};

// Main render loop
state.addEventListener('change', (e) => {
  const s = e.detail;

  // Schermrouter (titel / kaart / spel / level-klaar)
  renderScreens(s);

  // Palet opnieuw bouwen als de wereld (beschikbare blokken) wijzigt.
  if (s.world !== lastPaletteWorld) {
    lastPaletteWorld = s.world;
    buildPalette(s.world);
  }

  // Bord herbouwen bij levelwissel (nieuwe geometrie) en robot-elementen hercachen.
  if (s.levelKey !== lastLevelKey && s.levelKey) {
    lastLevelKey = s.levelKey;
    engine.level.renderTo(DOM.board);
    cacheBoardEls();
    handleResize();
    // Extra frame: het spel-scherm is mogelijk net zichtbaar geworden; schaal opnieuw na reflow.
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(handleResize);
  }

  // Update App Tier Theme (alleen tier-class wisselen; screen/active blijven staan)
  const appContainer = document.querySelector('.app-container');
  appContainer.classList.remove('tier-1', 'tier-2', 'tier-3');
  appContainer.classList.add(`tier-${s.tier}`);

  // Robot-skin (evolutie): volgt stadium of gekozen skin in de werkplaats.
  const skin = currentSkin(s.progress, s.loadout);
  appContainer.classList.remove('rskin-plastic', 'rskin-neon', 'rskin-kristal');
  appContainer.classList.add(`rskin-${skin}`);

  // Header
  DOM.btnName.textContent = s.name || 'ROBO';

  // Modals
  DOM.modalName.classList.toggle('visible', s.showNameModal);

  // Dice
  const canRoll = s.gameState === "IDLE" && !s.showNameModal;
  DOM.diceHint.classList.toggle('visible', canRoll);
  DOM.btnDice.className = 'dice-btn' + (canRoll ? ' bobbing' : '') + (s.gameState === "ROLLING" ? ' rolling' : '');
  
  const dv = s.diceValue;
  DOM.diceEmpty.style.display = (dv == null && s.gameState !== "ROLLING") ? 'flex' : 'none';
  
  let dotsHtml = '';
  const dotsList = CONSTANTS.DOTS[s.gameState === "ROLLING" ? s.diceTick : (dv || 0)] || [];
  dotsList.forEach(p => {
    dotsHtml += `<div class="dice-dot" style="left:${p[0]}%;top:${p[1]}%"></div>`;
  });
  DOM.diceDotsContainer.innerHTML = dotsHtml;
  
  // Command Palette
  const canStart = s.queue.length > 0 && s.gameState === "CODING";
  const canCode = s.gameState === "CODING";
  actionsEl.querySelectorAll('.palette-btn').forEach(b => b.classList.toggle('active', canCode));
  const closeBtn = document.getElementById('btn-close-group');
  if (closeBtn) closeBtn.style.display = (s.openIdx >= 0 || s.editFn) ? 'flex' : 'none';
  DOM.btnTrash.classList.toggle('active', s.queue.length > 0 && s.gameState !== "EXECUTING");
  DOM.btnStart.classList.toggle('active', canStart);

  // Timeline (blok-gebaseerd: primitieven, HERHAAL-lus, ALS/DAN, functie-aanroep)
  DOM.timeline.innerHTML = renderTimeline(s);

  // Robot Visuals
  const rz = engine.level.getTileHeight(s.robot.x, s.robot.y);
  robotEl.style.transform = `translate3d(${s.robot.x * CONSTANTS.SZ}px, ${s.robot.y * CONSTANTS.SZ}px, ${rz}px)`;
  robotRotate.style.transform = `rotateZ(${s.robot.angle}deg)`;
  
  robotShake.style.animation = s.robot.shake === 0 ? 'none' : (s.robot.shake % 2 ? 'shakeA .5s ease' : 'shakeB .5s ease');
  
  if (s.sinking) {
    robotHop.style.animation = 'sinkA 1.2s ease forwards';
  } else {
    robotHop.style.animation = s.robot.hop === 0 ? 'none' : (s.robot.hop % 2 ? 'hopA .55s ease' : 'hopB .55s ease');
  }
  
  // Robot Shadow
  const d = CONSTANTS.DELTA[s.robot.dir];
  const fOk = engine.level.isWalkable(s.robot.x + d[0], s.robot.y + d[1]);
  const fx = fOk ? s.robot.x + d[0] : s.robot.x;
  const fy = fOk ? s.robot.y + d[1] : s.robot.y;
  const faz = fOk ? engine.level.getTileHeight(fx, fy) + 2 : 30;
  
  robotShadow.style.transform = `translate3d(${fx * CONSTANTS.SZ}px, ${fy * CONSTANTS.SZ}px, ${faz}px)`;
  robotShadow.style.opacity = (fOk && s.gameState !== "WON") ? '1' : '0';
  robotShadowSvg.style.transform = `rotate(${s.robot.dir * 90}deg)`;
  
  // Splash
  if (s.splashAt) {
    splashContainer.style.display = 'block';
    splashContainer.style.transform = `translate3d(${s.splashAt.x * CONSTANTS.SZ}px, ${s.splashAt.y * CONSTANTS.SZ}px, 10px)`;
  } else {
    splashContainer.style.display = 'none';
  }

  // Vijanden verplaatsen
  (s.enemies || []).forEach((e, i) => {
    const el = document.getElementById('enemy-' + i);
    if (el) {
      const z = engine.level.getTileHeight(e.x, e.y);
      el.style.transform = `translate3d(${e.x * CONSTANTS.SZ}px, ${e.y * CONSTANTS.SZ}px, ${z}px)`;
    }
  });

  // Verzamelde cellen/sleutels verbergen
  (s.collected || []).forEach(k => {
    const id = k.replace(',', '-');
    const c = document.getElementById('cell-' + id); if (c) c.style.display = 'none';
    const kk = document.getElementById('key-' + id); if (kk) kk.style.display = 'none';
  });
});

// Initial trigger
state.update({});
