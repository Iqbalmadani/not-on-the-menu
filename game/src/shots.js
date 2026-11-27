// Screenshot staging (?shot=...&seed=...): switches to the scene immediately (no fade),
// puts the game into a deterministic, photogenic state and freezes it so Playwright
// captures the exact frame the bible's shot list wants. F2 toggles the freeze by hand.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  function seedAmbient(list, n, color, yMax) {
    for (var i = 0; i < n; i++) {
      list.push({
        x: Math.random() * 1280, y: Math.random() * yMax,
        vx: -30 - Math.random() * 40, vy: 30 + Math.random() * 40,
        life: Math.random() * 3, max: 6, size: 4 + Math.random() * 4,
        color: color, grav: 0, drag: 0, rot: Math.random() * 6, vr: 1,
        shape: color === '#D8F7A0' ? 'dot' : 'feather'
      });
    }
  }
  NOTM.Shots = {
    stage: function (shot, seed) {
      var G = NOTM.G;
      var S = NOTM.Scenes;
      if (shot === 'title') {
        S.goNow('title');
        NOTM.TitleScene.t = 2.0;
        NOTM.TitleScene.glintT = 2.9; // knife glint about to flash
        seedAmbient(G.ambientParticles, 24, '#E8772E', 500);
      } else if (shot === 'kitchen') {
        S.goNow('run');
        var run = NOTM.RunScene.run;
        run.distance = 250; run.zone = 0; run.gradeFrom = 0; run.gradeT = 1;
        run.combo = 3; run.corn = 15; run.score = 640;
        run.pip.y = 470; run.pip.vy = 0; run.pip.onGround = false; run.pip.state = 'jump';
        var ov = NOTM.Oven.create(950, run.rng);
        ov.state = 'burst'; ov.t = 0.1;
        run.ovens.push(ov);
        run.hank.windup = 0.5; run.hank.windupBand = 'head';
        run.pickups.push(NOTM.Pickups.create('corn', 700, 470));
        run.pickups.push(NOTM.Pickups.create('corn', 760, 470));
      } else if (shot === 'cornfield') {
        S.goNow('run');
        var run2 = NOTM.RunScene.run;
        run2.distance = 1300; run2.zone = 2; run2.gradeFrom = 2; run2.gradeT = 1;
        run2.combo = 2; run2.corn = 34; run2.score = 2180;
        run2.meter = 72; // Hank close enough to read (x ~97), not cut off at the edge
        run2.hank.x = NOTM.Hank.meterToX(72);
        run2.pip.state = 'slide'; run2.pip.slideT = 0.4;
        run2.knives.push(NOTM.Knife.create(370, 560, 'head'));
        NOTM.FloatText.add(run2.texts, run2.pip.x + 60, run2.pip.y - 110, 'CLOSE SHAVE! +100', '#F2B33D', 26);
        run2.obstacles.push(NOTM.Obstacles.create('pumpkin', 980, run2.rng));
      } else if (shot === 'escaped') {
        S.goNow('escaped', { distance: 2000, corn: 47, shaves: 3, time: 128, score: 4720, rank: 'S', newBest: true });
        NOTM.EscapedScene.t = 1.2;
        seedAmbient(G.ambientParticles, 20, '#D8F7A0', 500);
      }
      G.frozen = true;
    }
  };
})();
