// Farmer Hank: the chase made visible. His x on screen IS the HANK-O-METER — he walks
// forward as the meter drops and falls behind as Pip runs clean. Knife throws are fully
// telegraphed: wind-up, "!" and a dashed red line at the throw height.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Hank = {
    create: function () {
      return { x: 30, throwT: 8, windup: 0, windupBand: 'head', phase: 0, sweatT: 0, steamT: 0, stopT: 0 };
    },
    meterToX: function (meter) { return 30 + (1 - meter / 100) * 240; },
    update: function (hank, run, dt) {
      var target = NOTM.Hank.meterToX(run.meter);
      hank.x += (target - hank.x) * Math.min(1, dt * 3);
      // Fake moustache: Hank stops dead, scratches his head, throws nothing.
      if (hank.stopT > 0) {
        hank.stopT -= dt;
        return;
      }
      hank.phase += dt * (5 + run.speed * 0.5);
      hank.sweatT -= dt;
      hank.steamT -= dt;
      if (hank.windup > 0) {
        hank.windup -= dt;
        if (hank.windup <= 0) {
          var y = hank.windupBand === 'head' ? 560 : 605;
          run.knives.push(NOTM.Knife.create(hank.x + 40, y, hank.windupBand));
          NOTM.SFX.knife();
          var interval = run.zone === 2 ? NOTM.RNG.range(run.rng, 4, 6) : NOTM.RNG.range(run.rng, 5.5, 8.5);
          hank.throwT = run.time + interval;
        }
        return;
      }
      if (run.time >= hank.throwT && run.distance > 60 && !run.over) {
        // Fairness: never throw while an obstacle is about to reach Pip — a knife
        // on top of a jump is an unavoidable combo.
        var blocked = false;
        for (var i = 0; i < run.obstacles.length; i++) {
          if (run.obstacles[i].x > run.pip.x - 60 && run.obstacles[i].x < run.pip.x + 300) { blocked = true; break; }
        }
        if (!blocked) {
          for (var j = 0; j < run.ovens.length; j++) {
            if (run.ovens[j].x > run.pip.x - 60 && run.ovens[j].x < run.pip.x + 300) { blocked = true; break; }
          }
        }
        if (!blocked) {
          for (var r = 0; r < run.runaways.length; r++) {
            if (run.runaways[r].x > run.pip.x - 60 && run.runaways[r].x < run.pip.x + 400) { blocked = true; break; }
          }
        }
        if (!blocked) {
          hank.windup = 0.7;
          hank.windupBand = run.rng() < 0.5 ? 'head' : 'feet';
        } else {
          hank.throwT = run.time + 1.5; // try again shortly
        }
      }
    },
    draw: function (ctx, hank, run) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      ctx.save();
      ctx.translate(hank.x, GY);
      // Wind-up: knife arm raised high behind the head + "!" bubble + dashed red line.
      if (hank.windup > 0) {
        var bandY = hank.windupBand === 'head' ? 560 : 605;
        ctx.save();
        ctx.strokeStyle = 'rgba(200,40,30,.85)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(40, bandY - GY); ctx.lineTo(1280 - hank.x, bandY - GY); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        NOTM.Paper.storyText(ctx, '!', 46, -138, 34, { fill: '#E84A3A', shadow: 'rgba(0,0,0,0)' });
      }
      var legSwing = Math.sin(hank.phase) * 14;
      // Confused "?" bubble while the fake moustache has him stopped.
      if (hank.stopT > 0) {
        NOTM.Paper.storyText(ctx, '?', 34, -168, 36, { fill: '#F2B33D', shadow: 'rgba(0,0,0,0)' });
      }
      // Legs, denim.
      ctx.save();
      ctx.strokeStyle = '#3D5A80'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
      ctx.restore();
      // Overalls + flannel shirt (red check grid).
      P.rrect(ctx, -22, -104, 44, 56, 8, '#3D5A80', 3);
      P.rrect(ctx, -24, -100, 48, 30, 6, '#B5432F', 3);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
      for (var gx = -16; gx <= 16; gx += 8) { ctx.beginPath(); ctx.moveTo(gx, -100); ctx.lineTo(gx, -70); ctx.stroke(); }
      for (var gy = -94; gy <= -72; gy += 8) { ctx.beginPath(); ctx.moveTo(-24, gy); ctx.lineTo(24, gy); ctx.stroke(); }
      ctx.restore();
      // Arms: fork in the left hand, knife in the right (raised during wind-up).
      var armA = hank.windup > 0 ? -2.4 : -0.5 + Math.sin(hank.phase) * 0.25;
      ctx.save();
      ctx.translate(20, -92); ctx.rotate(armA);
      ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 6); ctx.stroke();
      // Carving knife in hand.
      ctx.save();
      ctx.translate(16, 6); ctx.rotate(0.5);
      ctx.fillStyle = '#D8DCE2';
      ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(26, -2); ctx.lineTo(26, 2); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8A5A3B'; ctx.fillRect(-10, -3, 10, 6);
      ctx.restore();
      ctx.restore();
      ctx.save();
      ctx.translate(-20, -92); ctx.rotate(0.5 - Math.sin(hank.phase) * 0.25);
      ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 8); ctx.stroke();
      // Carving fork: three tines.
      ctx.strokeStyle = '#C8CCD4'; ctx.lineWidth = 2.5;
      for (var t = -1; t <= 1; t++) {
        ctx.beginPath(); ctx.moveTo(-14 + t * 4, 8); ctx.lineTo(-20 + t * 5, 20); ctx.stroke();
      }
      ctx.restore();
      // Head, red nose, big grey moustache.
      P.circle(ctx, 0, -118, 17, '#E8B48A', 3);
      P.circle(ctx, 8, -114, 5, '#D9342B', 2);
      ctx.save();
      ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -108); ctx.quadraticCurveTo(10, -102, 18, -108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -108); ctx.quadraticCurveTo(-10, -102, -18, -108); ctx.stroke();
      ctx.restore();
      // Eyes.
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(-6, -122, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -122, 2.4, 0, Math.PI * 2); ctx.fill();
      // Straw hat.
      ctx.save();
      ctx.fillStyle = '#E8C872';
      ctx.beginPath(); ctx.ellipse(0, -132, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -138, 14, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
      // Rim light on the hat's sunlit edge.
      ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, -132, 24, 5, 0, -1.2, 0.6); ctx.stroke();
      ctx.restore();
      // Sweat drops + steam from the ears when Pip pulls away.
      if (run.meter > 80 && Math.random() < 0.06) {
        NOTM.Particles.burst(run.particles, hank.x + 14, GY - 130, { n: 2, color: '#A8C8E0', speed: 60, life: 0.5, size: 4 });
      }
      ctx.restore();
    }
  };
})();
