// Deterministic screenshot scenes, reached with ?shot=<name>.
// Each scene freezes the world in a readable moment of a real match:
// the cover shows a heavy kick landing with sparks, the others show
// the round opening, a projectile exchange and the winner screen.
function stageShot(world, name) {
  world.phase = "fight";
  world.hideBanner();
  const p1 = world.p1, p2 = world.p2;

  if (name === "cover") {
    // KORO's heavy kick connects on VESK: sparks, recoil, both bars hurt.
    p1.x = 470; p1.hp = 82; p1.facing = 1;
    p2.x = 640; p2.hp = 47; p2.facing = -1;
    p1.startMove("kick");
    p1.moveT = MOVES.kick.startup + 1;
    p2.state = "hit"; p2.stateT = 12; p2.flash = 0;
    world.spawnSparks(618, 470, "#ffd83d", 16, 6);
    world.spawnSparks(618, 470, "#ffffff", 7, 3.4);
    world.timer = 63;
  } else if (name === "opening") {
    p1.x = 300; p2.x = 880;
    p1.hp = p1.def.maxHp; p2.hp = p2.def.maxHp;
    world.timer = 99;
    world.bannerText("FIGHT!");
  } else if (name === "special") {
    // VESK's Wave Palm is mid-flight; KORO blocks with the guard arc up.
    p1.x = 430; p1.hp = 64; p1.facing = 1; p1.blocking = true; p1.state = "block"; p1.stateT = 8;
    p2.x = 800; p2.hp = 71; p2.facing = -1;
    p2.startMove("special");
    p2.moveT = MOVES.special.startup + 1;
    world.projectiles.push({
      x: 610, y: p2.y - p2.def.bodyH + 52, vx: -9.5, owner: p2, move: MOVES.special,
    });
    world.timer = 41;
  } else if (name === "winner") {
    // K.O. finish: VESK flat on the floor, KORO in the win pose.
    p1.x = 520; p1.hp = 38; p1.facing = 1; p1.state = "win"; p1.roundsWon = 2;
    p2.x = 700; p2.hp = 0; p2.facing = -1; p2.state = "ko"; p2.roundsWon = 1;
    world.phase = "matchEnd";
    world.winner = p1;
    world.timer = 12;
    world.bannerText("KORO WINS!");
  }
  syncHud(world);
  return world;
}
