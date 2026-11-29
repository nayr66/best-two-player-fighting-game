// A single fighter: position, facing, action state and timers.
// The world drives fighters one frame at a time; input sets intents.
class Fighter {
  constructor(id, side) {
    this.id = id;
    this.side = side;              // 0 = left player, 1 = right player
    this.resetForRound();
    this.roundsWon = 0;
  }

  resetForRound() {
    const def = FIGHTERS[this.id];
    this.hp = def.maxHp;
    this.x = this.side === 0 ? 320 : 880;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.side === 0 ? 1 : -1;
    this.state = "idle";           // idle|walk|jump|crouch|attack|hit|block|ko|win
    this.stateT = 0;
    this.move = null;              // current MOVES entry while attacking
    this.moveT = 0;
    this.hasHit = false;           // this swing already connected
    this.crouching = false;
    this.blocking = false;
    this.onGround = true;
    this.flash = 0;                // white flash frames after being hit
  }

  get def() { return FIGHTERS[this.id]; }
  get busy() {
    return this.state === "attack" || this.state === "hit" ||
           this.state === "block" || this.state === "ko";
  }

  startMove(name) {
    if (this.busy) return false;
    this.move = MOVES[name];
    this.moveName = name;
    this.moveT = 0;
    this.hasHit = false;
    this.state = "attack";
    this.stateT = 0;
    if (this.onGround) this.vx = 0;
    return true;
  }

  // Returns "hit", "blocked" or null when this swing connects.
  takeHit(attacker, move) {
    const power = FIGHTERS[attacker.id].power;
    if (this.blocking && this.onGround) {
      this.hp = Math.max(0, this.hp - Math.round(move.chip * power));
      this.state = "block";
      this.stateT = move.blockstun;
      this.vx = attacker.facing * move.push * 0.55;
      return "blocked";
    }
    this.hp = Math.max(0, this.hp - Math.round(move.damage * power));
    this.state = this.hp <= 0 ? "ko" : "hit";
    this.stateT = move.hitstun;
    this.flash = 6;
    this.vx = attacker.facing * move.push;
    if (!this.onGround) this.vy = Math.min(this.vy, -2);
    return "hit";
  }

  // One frame of physics and timers. intent = {left,right,jump,crouch,block}
  step(intent, opponent) {
    const def = this.def;
    if (this.flash > 0) this.flash--;

    if (this.state === "attack") {
      this.moveT++;
      const total = this.move.startup + this.move.active + this.move.recovery;
      if (this.moveT >= total) { this.state = "idle"; this.move = null; }
    } else if (this.state === "hit" || this.state === "block") {
      if (--this.stateT <= 0) this.state = "idle";
    }

    this.blocking = !!intent.block && this.onGround && !this.busy;
    this.crouching = !!intent.crouch && this.onGround && !this.busy;

    if (!this.busy) {
      if (this.crouching) {
        this.vx = 0; this.state = "crouch";
      } else if (intent.left) {
        this.vx = -def.walk; this.state = this.onGround ? "walk" : "jump";
      } else if (intent.right) {
        this.vx = def.walk; this.state = this.onGround ? "walk" : "jump";
      } else {
        this.vx = this.onGround ? 0 : this.vx;
        this.state = this.onGround ? "idle" : "jump";
      }
      if (intent.jump && this.onGround && !this.crouching) {
        this.vy = -def.jumpV;
        this.onGround = false;
        this.state = "jump";
      }
    } else if (this.onGround && this.state !== "attack") {
      this.vx *= 0.82; // friction while stunned
    }

    // Gravity and floor.
    if (!this.onGround) {
      this.vy += ARENA.gravity;
      this.y += this.vy;
      if (this.y >= ARENA.floorY) {
        this.y = ARENA.floorY; this.vy = 0; this.onGround = true;
        if (this.state === "jump") this.state = "idle";
      }
    }
    this.x += this.vx;

    // Keep fighters inside the arena and out of each other.
    const minX = ARENA.leftWall, maxX = ARENA.rightWall - def.bodyW;
    this.x = Math.max(minX, Math.min(maxX, this.x));
    const other = opponent;
    const overlap = (this.x + def.bodyW) - other.x;
    const overlapL = (other.x + other.def.bodyW) - this.x;
    if (overlap > 0 && overlap < def.bodyW && this.x < other.x && this.y === other.y) {
      this.x -= overlap / 2; other.x += overlap / 2;
    } else if (overlapL > 0 && overlapL < def.bodyW && this.x > other.x && this.y === other.y) {
      this.x += overlapL / 2; other.x -= overlapL / 2;
    }

    // Face the opponent while free to act.
    if (!this.busy) this.facing = other.x >= this.x ? 1 : -1;
  }

  // Is the current swing in its active window?
  swingActive() {
    if (this.state !== "attack" || !this.move) return false;
    return this.moveT >= this.move.startup &&
           this.moveT < this.move.startup + this.move.active;
  }
}
