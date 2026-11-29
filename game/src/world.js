// Match flow: rounds, timer, hit resolution, particles, projectiles,
// hitstop and screen shake. The renderer only reads this state.
class World {
  constructor() {
    this.p1 = new Fighter("koro", 0);
    this.p2 = new Fighter("vesk", 1);
    this.round = 1;
    this.phase = "intro";          // intro|fight|roundEnd|matchEnd
    this.phaseT = 0;
    this.timer = ARENA.roundSeconds;
    this.timerT = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.particles = [];
    this.projectiles = [];
    this.banner = "";
    this.winner = null;
    this.frame = 0;
    this.cpu = true;               // P2 driven by CPU until a human presses keys
  }

  bannerText(text) {
    this.banner = text;
    const el = document.getElementById("banner");
    if (el) { el.textContent = text; el.classList.add("show"); }
  }

  hideBanner() {
    const el = document.getElementById("banner");
    if (el) el.classList.remove("show");
  }

  startRound() {
    this.p1.resetForRound();
    this.p2.resetForRound();
    this.timer = ARENA.roundSeconds;
    this.timerT = 0;
    this.projectiles = [];
    this.particles = [];
    this.phase = "intro";
    this.phaseT = 0;
    this.bannerText("ROUND " + this.round);
  }

  rematch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  spawnSparks(x, y, colour, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.4 + Math.random() * 0.6) * speed;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1,
        life: 14 + Math.random() * 10, maxLife: 24, colour,
        size: 2 + Math.random() * 4,
      });
    }
  }

  resolveSwing(attacker, defender) {
    if (!attacker.swingActive() || attacker.hasHit) return;
    const move = attacker.move;
    if (move.projectile) {
      attacker.hasHit = true;
      const def = attacker.def;
      this.projectiles.push({
        x: attacker.x + (attacker.facing > 0 ? def.bodyW + 6 : -26),
        y: attacker.y - def.bodyH + 52,
        vx: attacker.facing * 9.5,
        owner: attacker, move,
      });
      return;
    }
    const hb = moveHitbox(attacker, move);
    const hurt = fighterHurtbox(defender);
    if (!boxesOverlap(hb, hurt)) return;
    attacker.hasHit = true;
    const result = defender.takeHit(attacker, move);
    const cx = (hb.x + hb.w / 2 + hurt.x + hurt.w / 2) / 2;
    const cy = hb.y + hb.h / 2;
    if (result === "blocked") {
      this.hitstop = FEEL.hitstopBlock;
      this.spawnSparks(cx, cy, "#9fd8ff", 7, 4);
    } else {
      this.hitstop = move.hitstop;
      this.shake = move.damage >= 10 ? FEEL.shakeHeavy : FEEL.shakeHit;
      this.spawnSparks(cx, cy, "#ffd83d", 14, 6);
      this.spawnSparks(cx, cy, "#ffffff", 6, 3.4);
      attacker.x -= attacker.facing * move.pushback;
    }
  }

  stepProjectiles() {
    for (const p of this.projectiles) {
      p.x += p.vx;
      const defender = p.owner === this.p1 ? this.p2 : this.p1;
      const box = { x: p.x, y: p.y, w: 26, h: 26 };
      if (boxesOverlap(box, fighterHurtbox(defender))) {
        const result = defender.takeHit(p.owner, p.move);
        this.hitstop = result === "blocked" ? FEEL.hitstopBlock : FEEL.hitstopHeavy;
        this.shake = FEEL.shakeHeavy;
        this.spawnSparks(p.x + 13, p.y + 13, "#a7f3ea", 16, 6);
        p.dead = true;
      }
      if (p.x < -40 || p.x > ARENA.width + 40) p.dead = true;
    }
    this.projectiles = this.projectiles.filter(p => !p.dead);
  }

  endRound(winnerFighter, ko) {
    winnerFighter.roundsWon++;
    this.phase = "roundEnd";
    this.phaseT = 0;
    this.bannerText(ko ? "K.O.!" : "TIME UP");
  }

  // intents: [p1Intent, p2Intent]
  step(intents) {
    this.frame++;
    if (this.hitstop > 0) { this.hitstop--; this.stepParticles(); return; }
    if (this.shake > 0) this.shake *= 0.82;

    if (this.phase === "intro") {
      this.phaseT++;
      if (this.phaseT === 55) this.bannerText("FIGHT!");
      if (this.phaseT >= 85) { this.phase = "fight"; this.hideBanner(); }
      this.stepParticles();
      return;
    }

    if (this.phase === "roundEnd") {
      this.phaseT++;
      const loser = this.p1.hp <= 0 ? this.p1 : (this.p2.hp <= 0 ? this.p2 : null);
      if (loser && loser.state !== "ko") loser.state = "ko";
      this.stepParticles();
      if (this.phaseT >= 130) {
        if (this.p1.roundsWon >= ARENA.roundsToWin || this.p2.roundsWon >= ARENA.roundsToWin) {
          this.phase = "matchEnd";
          this.winner = this.p1.roundsWon >= ARENA.roundsToWin ? this.p1 : this.p2;
          this.winner.state = "win";
          this.bannerText(this.winner.def.name + " WINS!");
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    if (this.phase === "matchEnd") { this.stepParticles(); return; }

    // fight phase
    this.timerT++;
    if (this.timerT >= 60) {
      this.timerT = 0;
      this.timer = Math.max(0, this.timer - 1);
    }

    const [i1, i2] = intents;
    this.applyButtons(this.p1, i1);
    this.applyButtons(this.p2, i2);
    this.p1.step(i1, this.p2);
    this.p2.step(i2, this.p1);
    this.resolveSwing(this.p1, this.p2);
    this.resolveSwing(this.p2, this.p1);
    this.stepProjectiles();
    this.stepParticles();

    if (this.p1.hp <= 0) this.endRound(this.p2, true);
    else if (this.p2.hp <= 0) this.endRound(this.p1, true);
    else if (this.timer <= 0) {
      const w = this.p1.hp === this.p2.hp ? this.p1 : (this.p1.hp > this.p2.hp ? this.p1 : this.p2);
      this.endRound(w, false);
    }
  }

  applyButtons(f, intent) {
    if (f.busy) return;
    if (intent.punch) f.startMove(f.onGround ? "punch" : "airPunch");
    else if (intent.kick) f.startMove(f.crouching || intent.crouch ? "lowKick" : "kick");
    else if (intent.special) f.startMove("special");
  }

  stepParticles() {
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.life--;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  }
}
