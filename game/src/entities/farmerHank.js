// Farmer Hank: the chase made visible. His x on screen IS the HANK-O-METER — he walks
// forward as the meter drops and falls behind as Pip runs clean. Knife throws are fully
// telegraphed: wind-up, a red warning triangle with "!" and a short dashed line at the
// throw height (never full width, never through the oven). Q3: 200 px tall on screen.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var HEAD_Y = 500, FEET_Y = 580; // knife flight heights (ground line y=600)
  NOTM.Hank = {
    create: function () {
      return { x: 30, throwT: 8, windup: 0, windupBand: 'head', phase: 0, steamT: 0, stopT: 0, followT: 0 };
    },
    // Q3: Hank center x = Pip.x - 150 - 1.8*meter (Pip.x 420). Meter 100 -> x 90,
    // always fully in frame; meter 35 -> x 207.
    meterToX: function (meter) { return 270 - 1.8 * meter; },
    update: function (hank, run, dt) {
      var target = NOTM.Hank.meterToX(run.meter);
      hank.x += (target - hank.x) * Math.min(1, dt * 3);
      // Fake moustache: Hank stops dead, scratches his head, throws nothing.
      if (hank.stopT > 0) {
        hank.stopT -= dt;
        return;
      }
      hank.phase += dt * (5 + run.speed * 0.5);
      hank.steamT -= dt;
      hank.followT = Math.max(0, hank.followT - dt);
      if (hank.windup > 0) {
        hank.windup -= dt;
        if (hank.windup <= 0) {
          var y = hank.windupBand === 'head' ? HEAD_Y : FEET_Y;
          run.knives.push(NOTM.Knife.create(hank.x + 40, y, hank.windupBand));
          NOTM.SFX.knife();
          hank.followT = 0.45; // follow-through after the throw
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
      // Telegraph, in screen coords (before the 1.5x body scale): a short dashed line
      // from Hank's throwing hand to Pip.x+60 only, alpha fading .9 -> .2, plus a
      // 40 px red warning triangle with "!" at the end near Pip's height.
      if (hank.windup > 0) {
        var bandY = hank.windupBand === 'head' ? HEAD_Y : FEET_Y;
        var x0 = hank.x + 40, x1 = run.pip.x + 60;
        var grad = ctx.createLinearGradient(x0, bandY, x1, bandY);
        grad.addColorStop(0, 'rgba(200,40,30,.9)');
        grad.addColorStop(1, 'rgba(200,40,30,.2)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(x0, bandY); ctx.lineTo(x1, bandY); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#D9342B';
        ctx.beginPath();
        ctx.moveTo(x1 - 20, bandY - 52); ctx.lineTo(x1 + 20, bandY - 52); ctx.lineTo(x1, bandY - 12);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
        NOTM.Paper.storyText(ctx, '!', x1, bandY - 38, 24, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
      ctx.save();
      ctx.translate(hank.x, GY);
      ctx.scale(1.5, 1.5); // 200 px tall on screen, physics unchanged
      var winding = hank.windup > 0;
      var follow = hank.followT > 0;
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
      // Torso: overalls + 3-tone plaid shirt (bands >= 6 px). Leans back on wind-up,
      // forward on follow-through.
      ctx.save();
      ctx.translate(0, -52);
      ctx.rotate(winding ? -0.12 : (follow ? 0.1 : 0));
      ctx.translate(0, 52);
      P.rrect(ctx, -22, -104, 44, 56, 8, '#3D5A80', 3);
      P.rrect(ctx, -24, -100, 48, 30, 6, '#B5432F', 3);
      ctx.save();
      P.rrectPath(ctx, -24, -100, 48, 30, 6);
      ctx.clip();
      ctx.fillStyle = '#8A2A1F';
      for (var vx = -20; vx <= 20; vx += 16) ctx.fillRect(vx, -100, 8, 30);
      ctx.fillStyle = 'rgba(255,243,214,.55)';
      for (var hy = -96; hy <= -76; hy += 16) ctx.fillRect(-24, hy, 48, 6);
      ctx.restore();
      ctx.restore();
      // Arms: fork in the left hand, knife in the right.
      // Wind-up: knife arm cocked behind the head at ear level. Follow-through: the
      // arm extends forward, hand open, the knife already gone.
      var armA = winding ? -2.4 : (follow ? 0.9 : -0.5 + Math.sin(hank.phase) * 0.25);
      ctx.save();
      ctx.translate(20, -92); ctx.rotate(armA);
      ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 6); ctx.stroke();
      if (!follow) {
        // Carving knife in hand (bigger now, to match the thrown blade).
        ctx.save();
        ctx.translate(16, 6); ctx.rotate(0.5);
        ctx.fillStyle = '#D8DCE2';
        ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(44, -3); ctx.lineTo(50, 0); ctx.lineTo(44, 3); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FFF3D6';
        ctx.beginPath(); ctx.moveTo(8, -3); ctx.lineTo(40, -2); ctx.lineTo(40, 0); ctx.lineTo(8, 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8A5A3B'; ctx.fillRect(-14, -4, 14, 8);
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.strokeRect(-14, -4, 14, 8);
        ctx.restore();
      }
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
      // Head, red nose, huge grey walrus moustache (two thick curled lobes).
      P.circle(ctx, 0, -118, 17, '#E8B48A', 3);
      P.circle(ctx, 8, -114, 5, '#D9342B', 2);
      // Brows slanted down at the center (angry, determined).
      ctx.save();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-11, -128); ctx.lineTo(-2, -124); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, -128); ctx.lineTo(2, -124); ctx.stroke();
      ctx.restore();
      // Eyes.
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(-6, -122, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -122, 2.4, 0, Math.PI * 2); ctx.fill();
      // Walrus moustache: two thick curled lobes, ~45% of head width each.
      ctx.save();
      ctx.fillStyle = '#8A8A8A';
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.ellipse(-9, -106, 11, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(9, -106, 11, 6, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Mouth wide open under the moustache on wind-up (the whole story).
      if (winding) {
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.ellipse(0, -97, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Straw hat, tilted (more on wind-up).
      ctx.save();
      ctx.translate(0, -132);
      ctx.rotate(winding ? -0.18 : 0.06);
      ctx.fillStyle = '#E8C872';
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -6, 14, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
      // Rim light on the hat's sunlit edge.
      ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 5, 0, -1.2, 0.6); ctx.stroke();
      ctx.restore();
      // Steam from the ears only when Hank is close (meter < 40).
      if (run.meter < 40 && hank.steamT <= 0 && Math.random() < 0.08) {
        hank.steamT = 0.4;
        NOTM.Particles.burst(run.particles, hank.x + 14, GY - 130, { n: 2, color: '#FFF3D6', speed: 50, life: 0.5, size: 4 });
      }
      ctx.restore();
    }
  };
})();
