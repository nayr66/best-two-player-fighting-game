// Clash Arena — shared constants and fighter definitions.
const ARENA = {
  width: 1280,
  height: 720,
  floorY: 600,
  leftWall: 70,
  rightWall: 1210,
  gravity: 0.85,
  roundSeconds: 99,
  roundsToWin: 2,
};

// Two original fighters with opposite silhouettes and game plans.
// KORO: a broad brawler — slow feet, short reach, heavy damage.
// VESK: a slim duelist — fast feet, long reach, lighter damage.
const FIGHTERS = {
  koro: {
    id: "koro",
    name: "KORO",
    title: "The Iron Bell",
    bodyW: 74, bodyH: 158,
    walk: 3.1, jumpV: 15.2, maxHp: 115,
    palette: {
      main: "#c0392b", dark: "#7e2418", trim: "#f5b041",
      skin: "#e8b08a", hair: "#2b1a12",
    },
    power: 1.25, reach: 0.92,
  },
  vesk: {
    id: "vesk",
    name: "VESK",
    title: "The Glass Fang",
    bodyW: 56, bodyH: 168,
    walk: 4.3, jumpV: 16.4, maxHp: 95,
    palette: {
      main: "#148f8a", dark: "#0b5956", trim: "#a7f3ea",
      skin: "#d9c7a7", hair: "#e8e4da",
    },
    power: 0.9, reach: 1.18,
  },
};

// Phase lengths in frames at 60fps. Hitstop freezes both fighters.
const FEEL = {
  hitstopHit: 5,
  hitstopBlock: 3,
  hitstopHeavy: 8,
  shakeHit: 5,
  shakeHeavy: 10,
};
