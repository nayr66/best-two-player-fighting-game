// Glue: build the world, run the fixed-step loop, or freeze a
// screenshot scene when the page is opened with ?shot=<name>.
(function main() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const world = new World();
  const brain = new CpuBrain();

  const shotName = new URLSearchParams(location.search).get("shot");
  if (shotName) {
    stageShot(world, shotName);
    renderWorld(ctx, world);
    return; // frozen frame for the screenshot
  }

  attachKeyboard(world);
  world.startRound();

  let last = performance.now();
  let acc = 0;
  function loop(now) {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60;
      const i1 = readIntent(KEYMAP.p1);
      const i2 = world.cpu ? brain.decide(world.p2, world.p1) : readIntent(KEYMAP.p2);
      world.step([i1, i2]);
    }
    renderWorld(ctx, world);
    syncHud(world);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
