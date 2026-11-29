// Canvas renderer: a dusk rooftop arena, two distinct fighter
// silhouettes drawn from simple shapes, hit sparks and shadows.
const stage = {
  skyTop: "#1b2450", skyMid: "#3a2d63", skyLow: "#b04a6e",
  sun: "#ffd98a", far: "#241c46", near: "#171233",
  floor: "#2e2a4a", floorLine: "#574f8a", lantern: "#ffb52e",
};

function drawStage(ctx, frame) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyMid);
  g.addColorStop(0.82, stage.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  // Sun disc low on the horizon.
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(640, 470, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,217,138,.25)";
  ctx.beginPath();
  ctx.arc(640, 470, 130, 0, Math.PI * 2);
  ctx.fill();

  // Far skyline.
  ctx.fillStyle = stage.far;
  const farTops = [330, 280, 360, 300, 250, 340, 290, 370, 310, 260, 350, 300];
  for (let i = 0; i < farTops.length; i++) {
    const w = ARENA.width / farTops.length;
    ctx.fillRect(i * w, farTops[i], w + 2, ARENA.floorY - farTops[i]);
  }
  // Near rooftops with lit windows.
  ctx.fillStyle = stage.near;
  const nearTops = [430, 400, 460, 410, 445, 395, 455, 420, 465, 405];
  for (let i = 0; i < nearTops.length; i++) {
    const w = ARENA.width / nearTops.length;
    ctx.fillRect(i * w, nearTops[i], w + 2, ARENA.floorY - nearTops[i]);
  }
  ctx.fillStyle = "rgba(255,200,90,.8)";
  for (let i = 0; i < 42; i++) {
    const x = (i * 173) % 1240 + 20;
    const y = 430 + ((i * 97) % 140);
    if ((i + Math.floor(frame / 240)) % 5 !== 0) ctx.fillRect(x, y, 7, 10);
  }

  // Paper lanterns strung across the arena.
  ctx.strokeStyle = "rgba(10,8,30,.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(640, 190, ARENA.width, 120);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = t * ARENA.width;
    const y = 120 + Math.sin(t * Math.PI) * 52 + Math.sin(frame / 30 + i) * 2;
    ctx.fillStyle = stage.lantern;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,181,46,.3)";
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arena floor.
  ctx.fillStyle = stage.floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.fillStyle = stage.floorLine;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, 5);
  ctx.strokeStyle = "rgba(140,130,220,.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = ARENA.leftWall + i * ((ARENA.rightWall - ARENA.leftWall) / 10);
    ctx.beginPath();
    ctx.moveTo(x, ARENA.floorY + 6);
    ctx.lineTo(x - 18, ARENA.height);
    ctx.stroke();
  }
  // Centre emblem.
  ctx.strokeStyle = "rgba(255,216,61,.5)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, ARENA.floorY + 58, 150, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// One fighter, drawn facing `facing`. Pose comes from the action state:
// idle bounce, walk cycle, extended limb while a swing is active,
// guard while blocking, recoil while hit, flat on the floor when KO'd.
function drawFighter(ctx, f, frame) {
  const def = f.def;
  const p = def.palette;
  const w = def.bodyW, h = def.bodyH;
  const cx = f.x + w / 2;
  const feetY = f.y;
  const crouch = f.crouching ? 0.62 : 1;
  const top = feetY - h * crouch;
  const bounce = f.state === "idle" ? Math.sin(frame / 9 + f.side * 2) * 2.5 : 0;
  const flash = f.flash > 0;

  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath();
  ctx.ellipse(cx, ARENA.floorY + 8, w * 0.62, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, top + bounce);
  ctx.scale(f.facing, 1);
  const col = (c) => (flash ? "#ffffff" : c);
  const hipY = h * crouch * 0.52;
  const shoulderY = h * crouch * 0.16;
  const headR = w * 0.21;

  if (f.state === "ko") {
    // Lying flat, limbs sprawled.
    ctx.fillStyle = col(p.main);
    ctx.fillRect(-h * 0.42, h - 26, h * 0.8, 24);
    ctx.fillStyle = col(p.skin);
    ctx.beginPath(); ctx.arc(h * 0.44, h - 16, headR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col(p.dark);
    ctx.fillRect(-h * 0.62, h - 12, 30, 10);
    ctx.fillRect(h * 0.1, h - 8, 34, 10);
    ctx.restore();
    return;
  }

  // Legs.
  const walkSwing = f.state === "walk" ? Math.sin(frame / 5) * 12 : 0;
  const kicking = f.state === "attack" && (f.moveName === "kick" || f.moveName === "lowKick") && f.swingActive();
  ctx.fillStyle = col(p.dark);
  if (kicking) {
    const legY = f.moveName === "lowKick" ? hipY + 22 : hipY + 6;
    ctx.fillRect(0, legY, w * 1.15, 15);           // extended kick leg
    ctx.fillRect(-10, hipY, 15, h * crouch - hipY); // standing leg
  } else if (!f.onGround) {
    ctx.fillRect(-14, hipY, 15, (h * crouch - hipY) * 0.7);
    ctx.fillRect(6, hipY, 15, (h * crouch - hipY) * 0.55);
  } else {
    ctx.fillRect(-16 + walkSwing, hipY, 16, h * crouch - hipY);
    ctx.fillRect(4 - walkSwing, hipY, 16, h * crouch - hipY);
  }
  // Boots.
  ctx.fillStyle = col(p.trim);
  ctx.fillRect(-18 + walkSwing, h * crouch - 9, 22, 9);
  ctx.fillRect(2 - walkSwing, h * crouch - 9, 22, 9);

  // Torso.
  ctx.fillStyle = col(p.main);
  const lean = f.state === "hit" ? -8 : (f.state === "attack" ? 5 : 0);
  ctx.beginPath();
  ctx.moveTo(-w * 0.34 + lean, hipY + 6);
  ctx.lineTo(-w * 0.3 + lean, shoulderY);
  ctx.lineTo(w * 0.3 + lean, shoulderY);
  ctx.lineTo(w * 0.36 + lean, hipY + 6);
  ctx.closePath();
  ctx.fill();
  // Belt and trim stripe.
  ctx.fillStyle = col(p.trim);
  ctx.fillRect(-w * 0.36 + lean, hipY - 4, w * 0.74, 9);
  ctx.fillRect(-w * 0.06 + lean, shoulderY + 4, w * 0.12, hipY - shoulderY - 8);

  // Arms.
  const punching = f.state === "attack" && (f.moveName === "punch" || f.moveName === "airPunch") && f.swingActive();
  const special = f.state === "attack" && f.moveName === "special";
  ctx.fillStyle = col(p.skin);
  if (punching) {
    ctx.fillRect(w * 0.2, shoulderY + 8, w * 1.05, 14);   // extended fist
    ctx.fillRect(-w * 0.3, shoulderY + 10, 14, 30);        // rear guard arm
  } else if (special) {
    ctx.fillRect(w * 0.15, shoulderY + 6, w * 0.8, 13);
    ctx.fillRect(w * 0.15, shoulderY + 24, w * 0.8, 13);
    if (f.swingActive()) {
      ctx.fillStyle = "rgba(167,243,234,.85)";
      ctx.beginPath();
      ctx.arc(w * 1.05, shoulderY + 22, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (f.blocking || f.state === "block") {
    ctx.fillRect(w * 0.18, shoulderY + 2, 13, 44);         // forearm guard
    ctx.fillRect(w * 0.34, shoulderY + 2, 13, 44);
    ctx.strokeStyle = "rgba(159,216,255,.9)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.5, shoulderY + 26, 34, -1.1, 1.1);
    ctx.stroke();
  } else if (f.state === "win") {
    ctx.fillRect(w * 0.2, shoulderY - 34, 14, 40);         // raised fist
    ctx.fillRect(-w * 0.34, shoulderY + 8, 14, 32);
  } else if (f.state === "hit") {
    ctx.fillRect(-w * 0.5, shoulderY - 6, 14, 30);
    ctx.fillRect(w * 0.28, shoulderY - 2, 14, 30);
  } else {
    ctx.fillRect(w * 0.22, shoulderY + 8, 14, 34);         // guard stance
    ctx.fillRect(-w * 0.32, shoulderY + 8, 14, 34);
  }

  // Head.
  ctx.fillStyle = col(p.skin);
  ctx.beginPath();
  ctx.arc(lean * 0.6, shoulderY - headR * 0.7, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col(p.hair);
  ctx.beginPath();
  ctx.arc(lean * 0.6, shoulderY - headR * 0.95, headR * 0.92, Math.PI, Math.PI * 2);
  ctx.fill();
  if (f.id === "vesk") { // ponytail marks the duelist's silhouette
    ctx.fillRect(-headR * 1.7 + lean * 0.6, shoulderY - headR * 1.2, 10, 44);
  } else {               // headband knot marks the brawler
    ctx.fillStyle = col(p.trim);
    ctx.fillRect(-headR + lean * 0.6, shoulderY - headR * 1.15, headR * 2, 7);
  }
  ctx.restore();
}

function drawProjectiles(ctx, world) {
  for (const p of world.projectiles) {
    const g = ctx.createRadialGradient(p.x + 13, p.y + 13, 2, p.x + 13, p.y + 13, 20);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.5, "#a7f3ea");
    g.addColorStop(1, "rgba(20,143,138,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x + 13, p.y + 13, 20, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0.4) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawStage(ctx, world.frame);
  drawFighter(ctx, world.p1, world.frame);
  drawFighter(ctx, world.p2, world.frame);
  drawProjectiles(ctx, world);
  drawParticles(ctx, world);
  ctx.restore();
}

// Sync the DOM health bars, timer and round pips with the world.
function syncHud(world) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.style.width = v + "%"; };
  set("p1hp", Math.max(0, (world.p1.hp / world.p1.def.maxHp) * 100));
  set("p1chip", Math.max(0, (world.p1.hp / world.p1.def.maxHp) * 100));
  set("p2hp", Math.max(0, (world.p2.hp / world.p2.def.maxHp) * 100));
  set("p2chip", Math.max(0, (world.p2.hp / world.p2.def.maxHp) * 100));
  const t = document.getElementById("timer");
  if (t) t.textContent = String(world.timer);
  const r = document.getElementById("round");
  if (r) r.textContent = world.phase === "matchEnd" ? "MATCH" : "ROUND " + world.round;
  const pips = (id, n) => {
    const el = document.getElementById(id);
    if (el) [...el.children].forEach((s, i) => s.classList.toggle("won", i < n));
  };
  pips("p1pips", world.p1.roundsWon);
  pips("p2pips", world.p2.roundsWon);
}
