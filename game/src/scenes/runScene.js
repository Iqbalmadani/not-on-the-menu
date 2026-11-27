// The run: Pip auto-runs through four zones toward the 2,000 m finish while Hank chases,
// ovens breathe fire and knives fly. Handles physics, spawning, collisions, scoring,
// zone transitions, the HUD and both endings. This is the heart of the game.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var GY = NOTM.C.GROUND_Y;
  var PX = NOTM.C.PX_PER_M;
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  // Forgiving collision: shave a few pixels off both boxes so near-misses feel fair.
  function overlapF(a, b, inset) {
    return a.x + inset < b.x + b.w - inset && a.x + a.w - inset > b.x + inset &&
      a.y + inset < b.y + b.h - inset && a.y + a.h - inset > b.y + inset;
  }
  function rankFor(score) {
    if (score >= 4200) return 'S';
    if (score >= 3400) return 'A';
    if (score >= 2600) return 'B';
    return 'C';
  }
  NOTM.RunScene = {
    run: null,
    createRun: function (seed, opts) {
      opts = opts || {};
      var rng = NOTM.RNG.create(seed == null ? (Math.random() * 1e9) | 0 : seed);
      var run = {
        seed: seed, rng: rng, time: 0, distance: opts.distance || 0,
        zone: NOTM.Zones.zoneAt(opts.distance || 0),
        speed: 9, score: opts.score || 0, corn: opts.corn || 0,
        combo: opts.combo || 1, comboCount: 0, shaves: 0,
        feathers: 3, shield: false, meter: 100, moustache: false,
        pip: NOTM.Pip.create(), hank: NOTM.Hank.create(),
        obstacles: [], ovens: [], runaways: [], runawayCount: 0, knives: [], pickups: [],
        particles: NOTM.Particles.create(), texts: NOTM.FloatText.create(),
        zoneCard: NOTM.ZoneCard.create(),
        gradeFrom: NOTM.Zones.zoneAt(opts.distance || 0), gradeT: 1,
        turboT: 0, slowT: 0, over: false, paused: false,
        nextSpawnAt: 30, scrollX: 0, inMud: false,
        stats: { time: 0 }
      };
      if (opts.zone != null) { run.zone = opts.zone; run.gradeFrom = opts.zone; }
      NOTM.SpawnDirector.reset(run);
      run.nextSpawnAt = run.distance + 40;
      return run;
    },
    enter: function (opts) {
      NOTM.RunScene.run = NOTM.RunScene.createRun(NOTM.G.seed, opts);
      NOTM.Music.start();
    },
    // ---- update ----
    update: function (dt) {
      var S = NOTM.RunScene;
      var run = S.run;
      var input = NOTM.Input;
      if (!run) return;
      // Pause / resume (consume the edge press: a multi-step frame must not toggle twice).
      if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
        input.consume('KeyP'); input.consume('Escape');
        run.paused = !run.paused;
        if (run.paused) NOTM.Music.stop(); else NOTM.Music.start();
      }
      if (input.wasPressed('KeyM')) { input.consume('KeyM'); NOTM.G.muted = !NOTM.G.muted; }
      var pr = NOTM.HUD.pauseRect;
      if (input.mouse.clicked && input.mouse.clicked.x >= pr.x && input.mouse.clicked.x <= pr.x + pr.w &&
          input.mouse.clicked.y >= pr.y && input.mouse.clicked.y <= pr.y + pr.h) {
        input.mouse.clicked = null;
        run.paused = !run.paused;
      }
      if (run.paused || run.over) return;
      // Slow-mo from a close shave stretches this frame's dt.
      var sdt = dt;
      if (run.slowT > 0) { run.slowT -= dt; sdt = dt * 0.4; }
      run.time += sdt;
      run.stats.time = run.time;
      // Speed ramps with distance; turbo multiplies it.
      var targetSpeed = Math.min(8.5 + run.distance * 0.0045, 19);
      run.speed = targetSpeed * (run.turboT > 0 ? 1.35 : 1);
      run.turboT = Math.max(0, run.turboT - sdt);
      // Distance + score (1 pt per metre).
      run.distance += run.speed * sdt;
      run.score += run.speed * sdt;
      run.scrollX += run.speed * PX * sdt;
      // Zone transitions: card + 2 s color-grade crossfade.
      var z = NOTM.Zones.zoneAt(run.distance);
      if (z !== run.zone) {
        run.gradeFrom = run.zone;
        run.zone = z;
        run.gradeT = 0;
        NOTM.ZoneCard.show(run.zoneCard, z);
        NOTM.SFX.gobble(0);
      }
      run.gradeT = Math.min(1, run.gradeT + sdt / 2);
      NOTM.ZoneCard.update(run.zoneCard, sdt);
      // Meter: clean running recovers it, mud drains it.
      run.meter = Math.min(100, run.meter + 2 * sdt);
      // Pip is scared (beak open, sweat drop) while a knife telegraph is live.
      run.pip.scared = run.hank.windup > 0;
      // Pip, Hank, director.
      NOTM.Pip.update(run.pip, run, sdt);
      NOTM.Hank.update(run.hank, run, sdt);
      NOTM.SpawnDirector.update(run, sdt);
      S.moveWorld(run, sdt);
      S.collide(run, sdt);
      // Particles, texts, shake, hit-stop.
      NOTM.Particles.update(run.particles, sdt);
      NOTM.FloatText.update(run.texts, sdt);
      NOTM.Shake.update(sdt);
      NOTM.HitStop.update(sdt);
      NOTM.Particles.ambient(run.particles, run.zone, sdt, run.rng);
      NOTM.Music.update(sdt, run.speed / 20, run.meter < 30);
      // Finish line.
      if (run.distance >= NOTM.C.FINISH_M && !run.over) S.finish(run, true);
      // Status line for playtests.
      var st = document.getElementById('status');
      if (st) st.textContent = 'run score=' + Math.floor(run.score) + ' dist=' + Math.floor(run.distance) +
        ' feathers=' + run.feathers + ' meter=' + Math.floor(run.meter) + ' zone=' + (run.zone + 1);
    },
    moveWorld: function (run, dt) {
      var dx = run.speed * PX * dt;
      var i;
      for (i = run.obstacles.length - 1; i >= 0; i--) {
        var o = run.obstacles[i];
        o.x -= dx;
        NOTM.Obstacles.update(o, dt, run.speed);
        if (o.x < -240) run.obstacles.splice(i, 1);
      }
      for (i = run.ovens.length - 1; i >= 0; i--) {
        var ov = run.ovens[i];
        ov.x -= dx;
        NOTM.Oven.update(ov, dt);
        if (ov.x < -240) run.ovens.splice(i, 1);
      }
      for (i = run.runaways.length - 1; i >= 0; i--) {
        var ro = run.runaways[i];
        ro.x -= dx + NOTM.RunawayOven.ROLL * dt; // it rolls faster than the world
        NOTM.RunawayOven.update(ro, dt, run);
        if (ro.x < -240) run.runaways.splice(i, 1);
      }
      for (i = run.pickups.length - 1; i >= 0; i--) {
        var pk = run.pickups[i];
        pk.x -= dx;
        NOTM.Pickups.update(pk, dt);
        if (pk.x < -120) run.pickups.splice(i, 1);
      }
      for (i = run.knives.length - 1; i >= 0; i--) {
        var k = run.knives[i];
        NOTM.Knife.update(k, dt);
        if (k.x > 1300 || (k.state === 'stuck' && k.stickT <= 0)) run.knives.splice(i, 1);
      }
    },
    collide: function (run, dt) {
      var S = NOTM.RunScene;
      var pip = run.pip;
      var pb = NOTM.Pip.hitbox(pip);
      var turbo = run.turboT > 0;
      var inv = pip.invT > 0;
      run.inMud = false;
      // Obstacles.
      for (var i = run.obstacles.length - 1; i >= 0; i--) {
        var o = run.obstacles[i];
        var ob = NOTM.Obstacles.hitbox(o);
        if (o.type === 'mud') {
          if (overlap(pb, ob)) { run.inMud = true; run.meter = Math.max(0, run.meter - 6 * dt); }
          continue;
        }
        if (o.type === 'river') {
          if (pip.onGround && pip.x > ob.x && pip.x < ob.x + ob.w) { S.hit(run, o); }
          continue;
        }
        if (overlapF(pb, ob, 5)) {
          if (turbo) { S.smash(run, o, i); continue; }
          if (!inv) S.hit(run, o);
        }
      }
      // Ovens: body + heat burst.
      for (var j = run.ovens.length - 1; j >= 0; j--) {
        var ov = run.ovens[j];
        var bb = NOTM.Oven.bodyBox(ov);
        var burst = NOTM.Oven.burstBox(ov);
        if (overlapF(pb, bb, 5) || (burst && overlapF(pb, burst, 5))) {
          if (turbo) { S.smash(run, ov, j, 'oven'); continue; }
          if (!inv) S.hit(run, ov);
        }
      }
      // Runaway ovens: jump the rolling stove, or smash it with turbo.
      for (var r = run.runaways.length - 1; r >= 0; r--) {
        var ro = run.runaways[r];
        if (overlapF(pb, NOTM.RunawayOven.hitbox(ro), 5)) {
          if (turbo) { S.smash(run, ro, r, 'runaway'); continue; }
          if (!inv) S.hit(run, ro);
        }
      }
      // Knives: hit, or a close shave (within 20 px, no overlap).
      for (var k = run.knives.length - 1; k >= 0; k--) {
        var kn = run.knives[k];
        var kb = NOTM.Knife.hitbox(kn);
        if (overlapF(pb, kb, 4)) {
          if (turbo) { run.knives.splice(k, 1); continue; }
          if (!inv) S.hit(run, kn);
        } else if (!kn.shaved && kn.state === 'fly') {
          var nearX = Math.abs((pb.x + pb.w / 2) - (kb.x + kb.w / 2)) < pb.w / 2 + kb.w / 2 + 20;
          var nearY = Math.abs((pb.y + pb.h / 2) - (kb.y + kb.h / 2)) < pb.h / 2 + kb.h / 2 + 20;
          if (nearX && nearY) {
            kn.shaved = true;
            run.shaves++;
            run.score += 100;
            run.slowT = 0.2;
            NOTM.FloatText.add(run.texts, pip.x + 40, pip.y - 200, 'CLOSE SHAVE! +100', '#FFF3D6', 56, { stamp: true, max: 1.2 });
            NOTM.SFX.closeShave();
          }
        }
      }
      // Pickups.
      for (var p = run.pickups.length - 1; p >= 0; p--) {
        var pk = run.pickups[p];
        if (overlap(pb, NOTM.Pickups.hitbox(pk))) {
          S.collect(run, pk);
          run.pickups.splice(p, 1);
        }
      }
    },
    collect: function (run, pk) {
      if (pk.type === 'corn') {
        run.corn++;
        run.comboCount++;
        if (run.comboCount >= 5 && run.combo < 5) { run.combo++; run.comboCount = 0; }
        var pts = 10 * run.combo;
        run.score += pts;
        NOTM.FloatText.add(run.texts, pk.x, pk.y - 30, '+' + pts, '#F2B33D', 22);
        NOTM.Particles.sparkle(run.particles, pk.x, pk.y, '#F2B33D');
        NOTM.SFX.corn(run.combo);
      } else if (pk.type === 'feather') {
        if (run.feathers < 3) run.feathers++;
        else run.shield = true;
        NOTM.FloatText.add(run.texts, pk.x, pk.y - 30, run.shield ? 'SHIELD!' : '+1 FEATHER', '#A8C8E0', 22);
        NOTM.SFX.feather();
      } else if (pk.type === 'pie') {
        run.turboT = 3;
        run.meter = Math.min(100, run.meter + 30);
        NOTM.FloatText.add(run.texts, run.pip.x, run.pip.y - 90, 'TURBO!', '#E8772E', 30);
        NOTM.SFX.pie();
      } else if (pk.type === 'moustache') {
        // The gag: Pip wears a fake moustache, Hank stops dead with a "?" and the
        // HANK-O-METER jumps back — the best screenshot in the game.
        run.moustache = true;
        run.meter = Math.min(100, run.meter + 40);
        run.hank.stopT = 2.5;
        NOTM.FloatText.add(run.texts, run.pip.x, run.pip.y - 90, 'FAKE MOUSTACHE!', '#F2B33D', 26);
        NOTM.SFX.moustache();
      }
    },
    smash: function (run, obj, idx, kind) {
      if (kind === 'oven') run.ovens.splice(idx, 1);
      else if (kind === 'runaway') run.runaways.splice(idx, 1);
      else run.obstacles.splice(idx, 1);
      run.score += 25;
      NOTM.Particles.burst(run.particles, obj.x, NOTM.C.GROUND_Y - 40, { n: 12, color: '#F2B33D', speed: 260 });
      NOTM.FloatText.add(run.texts, obj.x, NOTM.C.GROUND_Y - 120, '+25', '#F2B33D', 22);
      NOTM.Shake.add(0.25);
    },
    hit: function (run, obj) {
      var pip = run.pip;
      // Hit log for tuning: what killed Pip, where, and how many feathers were left.
      run.hitLog = run.hitLog || [];
      run.hitLog.push({
        what: obj.type || (obj.w ? 'oven' : (obj.band ? 'knife-' + obj.band : 'river')),
        dist: Math.floor(run.distance), t: +run.time.toFixed(1), feathers: run.feathers
      });
      if (run.shield) {
        run.shield = false;
        pip.invT = 1.2;
        NOTM.FloatText.add(run.texts, pip.x, pip.y - 90, 'SHIELD!', '#A8C8E0', 24);
        NOTM.SFX.feather();
        return;
      }
      run.feathers--;
      run.combo = 1; run.comboCount = 0;
      run.meter = Math.max(0, run.meter - 30);
      pip.invT = 1.2; pip.spinT = 0.5;
      NOTM.HitStop.trigger(80);
      NOTM.Shake.add(0.8);
      NOTM.Particles.burst(run.particles, pip.x, pip.y - 40, { n: 12, color: '#FFF3D6', speed: 240, life: 0.9 });
      NOTM.SFX.hit();
      if (run.feathers <= 0 || run.meter <= 0) NOTM.RunScene.finish(run, false);
    },
    finish: function (run, escaped) {
      run.over = true;
      var finalScore = Math.floor(run.score) + (escaped ? 1000 + run.feathers * 150 : 0);
      var stats = {
        escaped: escaped,
        distance: Math.floor(Math.min(run.distance, NOTM.C.FINISH_M)),
        corn: run.corn, shaves: run.shaves,
        time: run.time, score: finalScore,
        rank: escaped ? rankFor(finalScore) : '-',
        newBest: false
      };
      if (escaped) {
        stats.newBest = NOTM.Storage.saveBest(finalScore, stats.distance);
        NOTM.SFX.escape();
      } else {
        NOTM.SFX.caught();
        NOTM.Storage.saveBest(Math.floor(run.score), stats.distance);
      }
      NOTM.Music.stop();
      NOTM.Scenes.go(escaped ? 'escaped' : 'caught', stats);
    },
    // Contact shadow: an ellipse on the lane under an entity (Q3). width = sprite
    // width x .8, height 12 px. alpha scales with altitude for Pip.
    shadow: function (ctx, x, w, alpha) {
      ctx.save();
      ctx.fillStyle = 'rgba(40,20,10,' + (0.35 * (alpha == null ? 1 : alpha)).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(x, GY + 6, w / 2, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
    // ---- draw ----
    draw: function (ctx) {
      var S = NOTM.RunScene;
      var run = S.run;
      if (!run) return;
      var t = run.time;
      var sh = NOTM.Shake.offset();
      ctx.save();
      ctx.translate(sh.x, sh.y);
      S.drawSky(ctx, run, t);
      S.drawFar(ctx, run, t);
      S.drawMid(ctx, run, t);
      S.drawGround(ctx, run, t);
      // Lane scrim (Q4): a calm dark band over y 460-600 so the oven, knife and
      // corn pop against the busy kitchen wall.
      if (run.zone === 0) {
        ctx.fillStyle = 'rgba(31,42,74,.35)';
        ctx.fillRect(0, 460, 1280, 140);
      }
      // Long shadows (Q5, cornfield only): the low sun is on the RIGHT, so every
      // silhouette's shadow falls LEFT, sheared and squashed. Drawn under the
      // entities, on top of the ground.
      if (run.zone === 2) {
        NOTM.Cornfield.longShadow(ctx, run.pip.x, GY, 60, 120);
        NOTM.Cornfield.longShadow(ctx, run.hank.x, GY, 80, 200);
        for (var ls = 0; ls < run.obstacles.length; ls++) {
          var lob = run.obstacles[ls];
          if (lob.type === 'pumpkin') NOTM.Cornfield.longShadow(ctx, lob.x, GY, 70, 70);
          if (lob.type === 'scarecrow') NOTM.Cornfield.longShadow(ctx, lob.x, GY, 60, 130);
        }
      }
      // Entities, each with a contact shadow on the lane (Q3) and a sticker outline
      // (Q3) so the characters pop on dark backgrounds. Pip's shadow shrinks and
      // fades with altitude.
      var i;
      for (i = 0; i < run.pickups.length; i++) {
        S.shadow(ctx, run.pickups[i].x, 27);
        NOTM.Paper.sticker(function () { NOTM.Pickups.draw(ctx, run.pickups[i]); });
      }
      for (i = 0; i < run.ovens.length; i++) {
        S.shadow(ctx, run.ovens[i].x, 160);
        NOTM.Paper.sticker(function () { NOTM.Oven.draw(ctx, run.ovens[i]); });
      }
      for (i = 0; i < run.runaways.length; i++) {
        S.shadow(ctx, run.runaways[i].x, 88);
        NOTM.Paper.sticker(function () { NOTM.RunawayOven.draw(ctx, run.runaways[i]); });
      }
      for (i = 0; i < run.obstacles.length; i++) {
        var ob = run.obstacles[i];
        if (ob.type !== 'crow' && ob.type !== 'river') S.shadow(ctx, ob.x, ob.w * 0.8);
        NOTM.Obstacles.draw(ctx, ob);
      }
      for (i = 0; i < run.knives.length; i++) NOTM.Knife.draw(ctx, run.knives[i]);
      S.shadow(ctx, run.hank.x, 160);
      NOTM.Paper.sticker(function () { NOTM.Hank.draw(ctx, run.hank, run); });
      var alt = Math.max(0, GY - run.pip.y);
      var altF = alt / 251;
      S.shadow(ctx, run.pip.x, 96 * (1 - altF * 0.5), 1 - altF * 0.6);
      NOTM.Paper.sticker(function () { NOTM.Pip.draw(ctx, run.pip, run); });
      NOTM.Particles.draw(ctx, run.particles);
      S.drawForeground(ctx, run, t);
      // Turbo speed lines.
      if (run.turboT > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,243,214,.5)';
        ctx.lineWidth = 3;
        for (var sl = 0; sl < 8; sl++) {
          var sy = 120 + ((sl * 67 + t * 900) % 480);
          ctx.beginPath(); ctx.moveTo(1280 - ((t * 1400 + sl * 130) % 1400), sy);
          ctx.lineTo(1280 - ((t * 1400 + sl * 130) % 1400) + 90, sy); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      // Color grade crossfade + vignette + danger pulse (screen space, no shake).
      var z = NOTM.Zones[run.zone];
      var prev = NOTM.Zones[run.gradeFrom];
      if (run.gradeT < 1) NOTM.Lighting.grade(ctx, prev.grade, prev.gradeAlpha * (1 - run.gradeT), 'multiply');
      NOTM.Lighting.grade(ctx, z.grade, z.gradeAlpha * run.gradeT, 'multiply');
      NOTM.Lighting.vignette(ctx, 0.28);
      NOTM.Lighting.dangerPulse(ctx, t, run.meter);
      NOTM.PaperGrain.draw(ctx, 0.10);
      NOTM.HUD.draw(ctx, run);
      if (run.paused) {
        ctx.save();
        ctx.fillStyle = 'rgba(31,42,74,.6)';
        ctx.fillRect(0, 0, 1280, 720);
        NOTM.Paper.storyText(ctx, 'PAUSED', 640, 330, 64, {});
        NOTM.Paper.storyText(ctx, 'Press P or click to resume', 640, 400, 22, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
    },
    drawSky: function (ctx, run, t) {
      var z = NOTM.Zones[run.zone];
      var prev = NOTM.Zones[run.gradeFrom];
      function skyFor(zone, alpha) {
        var g = ctx.createLinearGradient(0, 0, 0, GY);
        g.addColorStop(0, zone.skyTop); g.addColorStop(0.55, zone.skyMid); g.addColorStop(1, zone.skyBot);
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, GY);
        // Sun or moon.
        if (run.zone === 3 || zone === NOTM.Zones[3]) {
          ctx.fillStyle = '#FFF3D6';
          ctx.beginPath(); ctx.arc(1080, 130, 52, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#D8C9A8';
          ctx.beginPath(); ctx.arc(1062, 118, 10, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(1096, 142, 7, 0, Math.PI * 2); ctx.fill();
        } else if (zone === NOTM.Zones[2]) {
          // Cornfield sunset: cloud bands, hills, big half-sunk sun (Q5).
          NOTM.Cornfield.sky(ctx);
        } else if (zone === NOTM.Zones[1]) {
          ctx.fillStyle = '#F2B33D';
          ctx.beginPath(); ctx.arc(150, 150, 46, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      skyFor(z, 1);
      if (run.gradeT < 1) skyFor(prev, 1 - run.gradeT);
    },
    drawFar: function (ctx, run, t) {
      var z = run.zone;
      var sc = run.scrollX;
      ctx.save();
      if (z === 0) {
        // Kitchen: the pre-rendered back wall (chalkboard, night window, lamps,
        // cabinets, shelf, wainscot). Static — the wall is far away.
        NOTM.KitchenBg.draw(ctx);
      } else if (z === 1) {
        // Barnyard: red barn + windmill.
        ctx.fillStyle = '#7A2A22';
        NOTM.Parallax.tile(ctx, 700, sc * 0.15, function (x) {
          ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x, 420); ctx.lineTo(x + 110, 360); ctx.lineTo(x + 220, 420); ctx.lineTo(x + 220, GY); ctx.closePath(); ctx.fill();
        });
        ctx.save();
        ctx.translate(1050 - (sc * 0.1 % 1400), 300);
        ctx.fillStyle = '#8A5A3B'; ctx.fillRect(-8, -60, 16, 180);
        ctx.save(); ctx.rotate(t * 0.5);
        ctx.fillStyle = '#D8C9A8';
        for (var b = 0; b < 4; b++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-4, -110, 8, 100); }
        ctx.restore();
        ctx.restore();
      } else if (z === 2) {
        // Cornfield far field: hazy stalk rows (Q5).
        NOTM.Cornfield.farField(ctx, sc);
      } else {
        // Forest: pine silhouettes.
        ctx.fillStyle = '#241E3A';
        NOTM.Parallax.tile(ctx, 130, sc * 0.15, function (x) {
          ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x + 30, 380); ctx.lineTo(x + 60, GY); ctx.closePath(); ctx.fill();
        });
      }
      ctx.restore();
    },
    drawMid: function (ctx, run, t) {
      var z = run.zone;
      var sc = run.scrollX;
      ctx.save();
      if (z === 0) {
        // Kitchen: the back wall is in the pre-rendered backdrop (chalkboard,
        // window, wainscot). Nothing to tile here.
      } else if (z === 1) {
        // Wooden fence.
        ctx.fillStyle = '#8A5A3B';
        NOTM.Parallax.tile(ctx, 140, sc * 0.4, function (x) {
          ctx.fillRect(x, 500, 10, 100);
          ctx.fillRect(x + 10, 520, 120, 10);
          ctx.fillRect(x + 10, 560, 120, 10);
        });
      } else if (z === 2) {
        // Cornfield mid field: olive-gold stalks with ears behind the lane (Q5),
        // plus the new scarecrow (burlap head, straw hat, plaid shirt) standing
        // in the middle distance.
        NOTM.Cornfield.midField(ctx, sc);
        NOTM.Cornfield.scarecrow(ctx, 960 - (sc * 0.4 % 1280), GY, 1);
      } else {
        // Birch trunks.
        ctx.fillStyle = '#C9C9B8';
        NOTM.Parallax.tile(ctx, 260, sc * 0.4, function (x) {
          ctx.fillRect(x, 300, 16, 300);
          ctx.fillStyle = '#3B2314';
          ctx.fillRect(x + 3, 380, 10, 4); ctx.fillRect(x + 2, 470, 12, 4);
          ctx.fillStyle = '#C9C9B8';
        });
      }
      ctx.restore();
    },
    drawGround: function (ctx, run, t) {
      var z = NOTM.Zones[run.zone];
      var sc = run.scrollX;
      ctx.save();
      if (run.zone === 0) {
        // Teal / cream checkerboard kitchen floor.
        var cell = 64;
        for (var gx = 0; gx < 1280 / cell + 1; gx++) {
          for (var gy = 0; gy < 2; gy++) {
            var px = gx * cell - (sc % cell);
            ctx.fillStyle = (gx + gy) % 2 === 0 ? '#3E8E8A' : '#FFF3D6';
            ctx.fillRect(px, GY + gy * 50, cell, 50);
          }
        }
      } else if (run.zone === 2) {
        // Cornfield: tilled rows (furrows) instead of a flat brown band (Q10-4).
        ctx.fillStyle = z.ground;
        ctx.fillRect(0, GY, 1280, 120);
        ctx.fillStyle = z.groundDark;
        ctx.fillRect(0, GY, 1280, 10);
        ctx.strokeStyle = 'rgba(59,35,20,.4)'; ctx.lineWidth = 4;
        NOTM.Parallax.tile(ctx, 70, sc, function (x) {
          ctx.beginPath(); ctx.moveTo(x, GY + 20); ctx.lineTo(x - 30, GY + 110); ctx.stroke();
        });
        ctx.fillStyle = 'rgba(59,35,20,.2)';
        NOTM.Parallax.tile(ctx, 90, sc, function (x) {
          ctx.fillRect(x, 660, 34, 5);
        });
      } else {
        ctx.fillStyle = z.ground;
        ctx.fillRect(0, GY, 1280, 120);
        ctx.fillStyle = z.groundDark;
        ctx.fillRect(0, GY, 1280, 10);
        // Ground texture dashes scrolling with the world.
        ctx.fillStyle = 'rgba(59,35,20,.25)';
        NOTM.Parallax.tile(ctx, 90, sc, function (x) {
          ctx.fillRect(x, 660, 34, 5);
          ctx.fillRect(x + 44, 692, 22, 4);
        });
      }
      ctx.restore();
    },
    drawForeground: function (ctx, run, t) {
      var z = run.zone;
      var sc = run.scrollX;
      ctx.save();
      ctx.globalAlpha = 0.9;
      if (z === 0) {
        // Copper pots sweeping past fast (Q4): gradient body, rim ellipse, handle,
        // white highlight arc — not black ovals.
        var potIdx = 0;
        NOTM.Parallax.tile(ctx, 380, sc * 1.6, function (x) {
          var py = 120 + (potIdx++ % 3) * 40;
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x + 2, 0); ctx.lineTo(x + 2, py - 20); ctx.stroke();
          var pg = ctx.createLinearGradient(x - 28, py, x + 28, py);
          pg.addColorStop(0, '#C9773A'); pg.addColorStop(1, '#8A4B24');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.ellipse(x + 2, py, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#8A4B24';
          ctx.beginPath(); ctx.ellipse(x + 2, py - 16, 26, 7, 0, 0, Math.PI); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(x + 2, py, 22, -2.4, -1.2); ctx.stroke();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x + 30, py - 6); ctx.quadraticCurveTo(x + 44, py, x + 30, py + 8); ctx.stroke();
        });
      } else if (z === 1) {
        ctx.fillStyle = '#5E7A2A';
        NOTM.Parallax.tile(ctx, 150, sc * 1.6, function (x) {
          ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 8, 660); ctx.lineTo(x + 16, 720); ctx.closePath(); ctx.fill();
        });
      } else if (z === 2) {
        // Cornfield foreground silhouettes: giant stalks arcing in from the
        // corners, center band kept clear (Q5).
        NOTM.Cornfield.foreground(ctx, sc);
      } else {
        // Pine branches overhead.
        ctx.fillStyle = '#171226';
        NOTM.Parallax.tile(ctx, 300, sc * 1.6, function (x) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 90, 0); ctx.lineTo(x + 45, 110); ctx.closePath(); ctx.fill();
        });
      }
      ctx.restore();
    }
  };
})();
