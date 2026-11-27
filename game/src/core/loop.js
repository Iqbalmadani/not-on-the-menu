// Game bootstrap + main loop. Logical canvas 1280x720, scaled to the window with letterbox
// and devicePixelRatio sharpness. Fixed 60 Hz timestep for updates; the loop also owns the
// pause-on-tab-hide, the ?seed= / ?zone= / ?shot= dev params, and the #status line that
// playtests read. Classic scripts only: the game must open from file:// with no modules.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var cv = document.getElementById('game');
  var ctx = cv.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var seedParam = params.get('seed');
  var seed = seedParam == null ? ((Math.random() * 1e9) | 0) : parseInt(seedParam, 10);
  var G = {
    canvas: cv, ctx: ctx, W: 1280, H: 720,
    time: 0, muted: false, frozen: false, seed: seed,
    best: NOTM.Storage.loadBest(),
    ambientParticles: NOTM.Particles.create(),
    shotStage: null, shotStaged: false
  };
  NOTM.G = G;
  window.NOTM = NOTM; // debug + playtest handle

  // Register scenes.
  NOTM.Scenes.register('title', NOTM.TitleScene);
  NOTM.Scenes.register('howto', NOTM.HowToPlayScene);
  NOTM.Scenes.register('run', NOTM.RunScene);
  NOTM.Scenes.register('escaped', NOTM.EscapedScene);
  NOTM.Scenes.register('caught', NOTM.CaughtScene);

  NOTM.Input.init(cv);
  NOTM.Synth.ensure();

  // Fit the 1280x720 canvas into the window, keeping the aspect ratio.
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 1280 * dpr;
    cv.height = 720 * dpr;
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    cv.style.width = Math.floor(1280 * s) + 'px';
    cv.style.height = Math.floor(720 * s) + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', fit);
  fit();

  // Auto-pause when the tab loses focus.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && NOTM.Scenes.currentName() === 'run' && NOTM.RunScene.run) {
      NOTM.RunScene.run.paused = true;
    }
  });

  // Screenshot staging (?shot=title|kitchen|cornfield|escaped&seed=N).
  var shot = params.get('shot');
  if (shot) {
    NOTM.Shots.stage(shot, seed);
  } else {
    var zoneParam = params.get('zone');
    if (zoneParam != null) {
      NOTM.Scenes.go('run', { distance: [0, 400, 1000, 1600][parseInt(zoneParam, 10) - 1] || 0 });
    } else {
      NOTM.Scenes.go('title');
    }
  }

  var STEP = 1 / 60;
  var acc = 0;
  var last = performance.now();
  var statusEl = document.getElementById('status');
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    // F2 freezes the frame (dev key for screenshot composition).
    if (NOTM.Input.wasPressed('F2')) G.frozen = !G.frozen;
    if (G.frozen) {
      render();
      document.body.setAttribute('data-ready', '1');
      NOTM.Input.endFrame(dt);
      return;
    }
    acc += dt;
    var steps = 0;
    while (acc >= STEP && steps < 5) {
      if (!NOTM.HitStop.active()) {
        G.time += STEP;
        NOTM.Scenes.update(STEP);
      } else {
        NOTM.HitStop.update(STEP);
      }
      acc -= STEP;
      steps++;
    }
    if (steps === 5) acc = 0;
    render();
    NOTM.Input.endFrame(dt);
    if (statusEl && NOTM.Scenes.currentName() === 'title' && statusEl.textContent === 'boot') {
      statusEl.textContent = 'title best=' + G.best.score;
    }
    document.body.setAttribute('data-ready', '1');
  }
  function render() {
    ctx.clearRect(0, 0, 1280, 720);
    NOTM.Scenes.draw(ctx);
  }
  requestAnimationFrame(frame);
})();
