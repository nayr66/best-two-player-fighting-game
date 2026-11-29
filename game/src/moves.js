// Move data: every attack has its own reach, startup, active window,
// recovery, damage and knockback, so spacing and reads matter.
// Frames are counted at 60fps. reach is in pixels from the attacker's
// front edge; heightBand says which part of the defender it can hit.
const MOVES = {
  punch: {
    label: "Punch",
    startup: 5, active: 4, recovery: 11,
    reach: 62, heightBand: "mid",
    damage: 6, chip: 1, hitstun: 13, blockstun: 8,
    push: 3.2, pushback: 1.6, hitstop: FEEL.hitstopHit,
  },
  kick: {
    label: "Kick",
    startup: 11, active: 5, recovery: 19,
    reach: 96, heightBand: "mid",
    damage: 10, chip: 2, hitstun: 19, blockstun: 12,
    push: 5.4, pushback: 2.6, hitstop: FEEL.hitstopHeavy,
  },
  lowKick: {
    label: "Low Kick",
    startup: 8, active: 4, recovery: 15,
    reach: 80, heightBand: "low",
    damage: 7, chip: 1, hitstun: 15, blockstun: 9,
    push: 3.8, pushback: 2.0, hitstop: FEEL.hitstopHit,
  },
  airPunch: {
    label: "Air Punch",
    startup: 6, active: 8, recovery: 6,
    reach: 58, heightBand: "high",
    damage: 7, chip: 1, hitstun: 14, blockstun: 9,
    push: 3.4, pushback: 1.2, hitstop: FEEL.hitstopHit,
  },
  special: {
    label: "Wave Palm",
    startup: 14, active: 3, recovery: 26,
    reach: 130, heightBand: "mid",
    damage: 13, chip: 3, hitstun: 24, blockstun: 15,
    push: 8.0, pushback: 4.2, hitstop: FEEL.hitstopHeavy,
    projectile: true,
  },
};

// The active hitbox of a move, in world pixels.
function moveHitbox(attacker, move) {
  const def = FIGHTERS[attacker.id];
  const reach = move.reach * def.reach;
  const front = attacker.x + (attacker.facing > 0 ? def.bodyW : 0);
  const x = attacker.facing > 0 ? front : front - reach;
  const top = attacker.y - def.bodyH;
  let y = top + 34, h = 62;              // mid
  if (move.heightBand === "low") { y = top + 104; h = 48; }
  if (move.heightBand === "high") { y = top + 8; h = 58; }
  return { x, y, w: reach, h };
}

// The hurtbox of a fighter, in world pixels. Crouching lowers the head.
function fighterHurtbox(f) {
  const def = FIGHTERS[f.id];
  const h = f.crouching ? def.bodyH * 0.62 : def.bodyH;
  return { x: f.x, y: f.y - h, w: def.bodyW, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
