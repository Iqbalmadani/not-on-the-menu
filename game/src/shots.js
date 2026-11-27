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
        NOTM.TitleScene.glintT = 0.1; // knife glint visible in the frame (glintT % 3 < 0.25)
        seedAmbient(G.ambientParticles, 24, '#E8772E', 500);
      } else if (shot === 'kitchen') {
        // Q3 staging, left to right: Hank x~220 mid wind-up -> Pip airborne at apex
        // x~480, tail fan flared -> corn arc -> oven x~860 mid-blast with the cone.
        S.goNow('run');
        var run = NOTM.RunScene.run;
        run.distance = 250; run.zone = 0; run.gradeFrom = 0; run.gradeT = 1;
        run.combo = 3; run.corn = 15; run.score = 640;
        run.meter = 28; // Hank x ~220, fully in frame, never cropped
        run.hank.x = NOTM.Hank.meterToX(28);
        run.hank.windup = 0.5; run.hank.windupBand = 'head';
        run.pip.x = 480; run.pip.y = 349; run.pip.vy = 0; run.pip.onGround = false;
        run.pip.state = 'glide'; run.pip.glide = true; run.pip.flapT = 0.3;
        var ov = NOTM.Oven.create(860, run.rng);
        ov.state = 'burst'; ov.t = 0.3;
        run.ovens.push(ov);
        var arcY = [470, 440, 430, 440, 470];
        for (var ci = 0; ci < 5; ci++) {
          run.pickups.push(NOTM.Pickups.create('corn', 560 + ci * 60, arcY[ci]));
        }
      } else if (shot === 'cornfield') {
        // Q3 staging: Pip sliding x~460, knife passing ~12 px above his back at
        // x~560, CLOSE SHAVE stamp above at y~300, Hank follow-through x~200,
        // scarecrow silhouetted against the sun x~960, one pumpkin ahead.
        S.goNow('run');
        var run2 = NOTM.RunScene.run;
        run2.distance = 1300; run2.zone = 2; run2.gradeFrom = 2; run2.gradeT = 1;
        run2.combo = 2; run2.corn = 34; run2.score = 2180;
        run2.meter = 39; // Hank x ~200, follow-through pose
        run2.hank.x = NOTM.Hank.meterToX(39);
        run2.hank.followT = 1;
        run2.pip.x = 460; run2.pip.state = 'slide'; run2.pip.slideT = 0.4;
        run2.knives.push(NOTM.Knife.create(560, 540, 'head'));
        // Q5 stamp: 56 px, starburst + tilt + scale-pop, 100 px above Pip,
        // outside the lane (y 400, lane starts at 430).
        NOTM.FloatText.add(run2.texts, run2.pip.x + 60, 400, 'CLOSE SHAVE! +100', '#FFF3D6', 56, { stamp: true, max: 1.2 });
        run2.obstacles.push(NOTM.Obstacles.create('scarecrow', 960, run2.rng));
        run2.obstacles.push(NOTM.Obstacles.create('pumpkin', 1100, run2.rng));
      } else if (shot === 'escaped') {
        S.goNow('escaped', { distance: 2000, corn: 47, shaves: 3, time: 128, score: 4720, rank: 'S', newBest: true });
        NOTM.EscapedScene.t = 1.2;
        seedAmbient(G.ambientParticles, 20, '#D8F7A0', 500);
      }
      G.frozen = true;
    }
  };
})();
