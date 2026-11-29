// Keyboard input for two players on one keyboard, plus a CPU opponent
// that reads distance and reacts: it approaches, blocks incoming swings
// sometimes, and picks moves by range so the match-up teaches spacing.
const keys = {};
const KEYMAP = {
  p1: { left: "KeyA", right: "KeyD", jump: "KeyW", crouch: "KeyS",
        punch: "KeyF", kick: "KeyG", block: "KeyH", special: "KeyT" },
  p2: { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", crouch: "ArrowDown",
        punch: "KeyK", kick: "KeyL", block: "Semicolon", special: "KeyI" },
};

function emptyIntent() {
  return { left: false, right: false, jump: false, crouch: false,
           punch: false, kick: false, block: false, special: false };
}

function readIntent(map) {
  const it = emptyIntent();
  for (const k of Object.keys(map)) it[k] = !!keys[map[k]];
  return it;
}

function attachKeyboard(world) {
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyC") world.cpu = !world.cpu;
    if (e.code === "KeyR") world.rematch();
    // A human touching P2's keys takes over from the CPU.
    if (Object.values(KEYMAP.p2).includes(e.code)) world.cpu = false;
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });
}

// CPU brain: keeps a decision for a few frames so it does not jitter.
class CpuBrain {
  constructor() { this.plan = emptyIntent(); this.planT = 0; this.rng = Math.random; }

  decide(me, foe) {
    if (this.planT > 0) { this.planT--; return this.plan; }
    const it = emptyIntent();
    const dist = Math.abs((foe.x + foe.def.bodyW / 2) - (me.x + me.def.bodyW / 2));
    const toward = foe.x > me.x ? "right" : "left";
    const away = foe.x > me.x ? "left" : "right";

    // React to an incoming swing: block with some probability.
    if (foe.state === "attack" && foe.swingActive() && dist < 190 && this.rng() < 0.55) {
      it.block = true;
      this.plan = it; this.planT = 10;
      return it;
    }
    if (foe.state === "attack" && dist < 150 && this.rng() < 0.25) {
      it.jump = true; it[toward] = true;
      this.plan = it; this.planT = 14;
      return it;
    }

    if (dist > 240) {
      it[toward] = true;
      if (this.rng() < 0.12) it.special = true;
      this.planT = 16;
    } else if (dist > 130) {
      it[toward] = true;
      if (this.rng() < 0.35) it.kick = true;
      this.planT = 12;
    } else if (dist > 78) {
      const r = this.rng();
      if (r < 0.4) it.punch = true;
      else if (r < 0.6) { it.crouch = true; it.kick = true; }
      else if (r < 0.75) it.block = true;
      else it[away] = true;
      this.planT = 9;
    } else {
      const r = this.rng();
      if (r < 0.55) it.punch = true;
      else if (r < 0.7) it.jump = true;
      else it[away] = true;
      this.planT = 8;
    }
    this.plan = it;
    return it;
  }
}
