// state.js
import { loadProgress, loadLoadout } from './progress.js';

export class StateManager extends EventTarget {
  constructor() {
    super();
    this.state = this.getInitialState();
  }

  getInitialState() {
    return {
      // Schermrouter: TITLE, MAP, GAME (COMPLETE is een overlay op GAME).
      screen: "TITLE",
      // Huidige wereld/level (0-based index binnen de wereld).
      world: 1,
      levelIndex: 0,
      // Voortgang deze poging (voor sterren-rating).
      attemptFails: 0,
      par: 0,            // optimale commando-lengte van huidig level (BFS)
      cmdCount: 0,       // uitgevoerde commando's deze poging
      lastStars: 0,
      lastCmdCount: 0,
      lastNewComplete: false,
      levelKey: '',      // wisselt bij levelwissel -> triggert bord-herrender

      gameState: "IDLE", // IDLE, ROLLING, CODING, EXECUTING, WON
      robot: { x: 1, y: 10, dir: 1, angle: 270, hop: 0, shake: 0 },
      queue: [],         // programma-blokken: {t}, {t:'LOOP',n,body}, {t:'IF',body}, {t:'FN'}
      fnDef: [],         // functie F1 (alleen primitieve blokken)
      openIdx: -1,       // index van open groep (LOOP/IF) waarin nieuwe blokken vallen
      editFn: false,     // functie-definitiemodus
      keyMask: 0,        // bezeten sleutels (bitmask)
      collected: [],     // verzamelde cellen/sleutels "x,y" (voor render)
      enemies: [],       // vijand-posities [{x,y}]
      diceValue: null,
      diceTick: 1,
      splashAt: null,
      sinking: false,
      execIdx: -1,
      tier: 1,
      name: localStorage.getItem('blokbot-naam') || 'ROBO',
      showNameModal: false,
      progress: loadProgress(),
      loadout: loadLoadout()
    };
  }

  // Verse status voor het starten van één level, met behoud van meta (naam, voortgang, scherm-navigatie).
  getLevelState() {
    const init = this.getInitialState();
    init.screen = "GAME";
    init.gameState = "IDLE";
    init.showNameModal = false;
    return init;
  }

  get() { return this.state; }
  
  update(patch) {
    this.state = { ...this.state, ...patch };
    this.dispatchEvent(new CustomEvent('change', { detail: this.state }));
  }

  reset() {
    this.update(this.getInitialState());
  }
}

export const state = new StateManager();
