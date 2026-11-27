// Farmer Hank (P4): barrel-chested, not a stick figure. Torso ~120x100, legs short
// and thick (denim overalls, 2 bright buttons), head ~70 px, hat brim ~90 px. His x
// on screen IS the HANK-O-METER. The wind-up knife is the missing read: a 110 px
// blade cocked BEHIND the head at ear height, angled -110 deg, so it breaks the
// silhouette against the wall/sky. Telegraph is capped at 260 px, 4 px, ending in a
// 48 px warning triangle. No steam, no sweat (deleted for bytes).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var HEAD_Y = 500, FEET_Y = 580; // knife flight heights (ground line y=600)
  NOTM.Hank = {
    create: function () {
      return { x: 30, throwT: 8, windup: 0, windupBand: 'head', phase: 0, stopT: 0, followT: 0 };
    },
    meterToX: function (meter) { return 270 - 1.8 * meter; },
    update: function (hank, run, dt) {
      var target = NOTM.Hank.meterToX(run.meter);
      hank.x += (target - hank.x) * Math.min(1, dt * 3);
      if (hank.stopT > 0) {
        hank.stopT -= dt;
        return;
      }
      hank.phase += dt * (5 + run.speed * 0.5);
      hank.followT = Math.max(0, hank.followT - dt);
      if (hank.windup > 0) {
        hank.windup -= dt;
        if (hank.windup <= 0) {
          var y = hank.windupBand === 'head' ? HEAD_Y : FEET_Y;
          run.knives.push(NOTM.Knife.create(hank.x + 40, y, hank.windupBand));
          NOTM.SFX.knife();
          hank.followT = 0.45;
          var interval = run.zone === 2 ? NOTM.RNG.range(run.rng, 4, 6) : NOTM.RNG.range(run.rng, 5.5, 8.5);
          hank.throwT = run.time + interval;
        }
        return;
      }
      if (run.time >= hank.throwT && run.distance > 60 && !run.over) {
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
          hank.throwT = run.time + 1.5;
        }
      }
    },
    draw: function (ctx, hank, run) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      if (hank.windup > 0) {
        var bandY = hank.windupBand === 'head' ? HEAD_Y : FEET_Y;
        var x0 = hank.x + 40, x1 = Math.min(run.pip.x + 60, x0 + 260);
        var grad = ctx.createLinearGradient(x0, bandY, x1, bandY);
        grad.addColorStop(0, 'rgba(217,52,43,.9)');
        grad.addColorStop(1, 'rgba(217,52,43,.3)');
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(x0, bandY); ctx.lineTo(x1, bandY); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#D9342B';
        ctx.beginPath();
        ctx.moveTo(x1 - 24, bandY - 60); ctx.lineTo(x1 + 24, bandY - 60); ctx.lineTo(x1, bandY - 12);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
        NOTM.Paper.storyText(ctx, '!', x1, bandY - 44, 28, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
      ctx.save();
      ctx.translate(hank.x, GY);
      ctx.scale(1.5, 1.5);
      var winding = hank.windup > 0;
      var follow = hank.followT > 0;
      var legSwing = Math.sin(hank.phase) * 8;
      if (hank.stopT > 0) {
        NOTM.Paper.storyText(ctx, '?', 40, -150, 36, { fill: '#F2B33D', shadow: 'rgba(0,0,0,0)' });
      }
      // Legs: short, thick denim (40% shorter, 36 px thick on screen = 24 local).
      ctx.save();
      ctx.strokeStyle = '#3D5A80'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, -28); ctx.lineTo(-16 + legSwing, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -28); ctx.lineTo(16 - legSwing, 0); ctx.stroke();
      ctx.restore();
      // Barrel chest: leans back 12 deg on wind-up.
      ctx.save();
      ctx.translate(0, -28);
      ctx.rotate(winding ? -0.21 : (follow ? 0.1 : 0));
      ctx.translate(0, 28);
      P.rrect(ctx, -40, -95, 80, 67, 10, '#3D5A80', 3);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(-18, -78, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(18, -78, 4, 0, Math.PI * 2); ctx.fill();
      P.rrect(ctx, -40, -95, 80, 28, 8, '#B5432F', 3);
      ctx.save();
      P.rrectPath(ctx, -40, -95, 80, 28, 8);
      ctx.clip();
      ctx.fillStyle = '#8A2A1F';
      for (var vx = -36; vx <= 36; vx += 16) ctx.fillRect(vx, -95, 8, 28);
      ctx.fillStyle = 'rgba(255,243,214,.55)';
      ctx.fillRect(-40, -84, 80, 6);
      ctx.restore();
      ctx.restore();
      if (winding) {
        // Wind-up knife, explicit coords: hand behind the head at ear height
        // (-8,-118), blade 110 px (73 local) at -110 deg, up and back, breaking
        // the silhouette against the sky — never against his body.
        ctx.save();
        ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(30, -88); ctx.lineTo(-8, -118); ctx.stroke();
        ctx.translate(-8, -118);
        ctx.rotate(-1.92);
        var bg = ctx.createLinearGradient(0, -8, 0, 8);
        bg.addColorStop(0, '#E8ECEF'); bg.addColorStop(1, '#9AA0A8');
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(64, -6); ctx.lineTo(73, 0); ctx.lineTo(64, 6); ctx.lineTo(0, 8); ctx.closePath();
        ctx.fillStyle = bg; ctx.fill();
        ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.moveTo(36, -3); ctx.lineTo(58, -2); ctx.lineTo(58, 1); ctx.lineTo(36, 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(52, -8); ctx.lineTo(52, 8); ctx.moveTo(44, 0); ctx.lineTo(60, 0); ctx.stroke();
        ctx.fillStyle = '#8A5A3B'; ctx.fillRect(-16, -5, 16, 10);
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.strokeRect(-16, -5, 16, 10);
        ctx.restore();
      } else {
        // Normal / follow-through arm (hand empty after the throw).
        var armA = follow ? 0.9 : -0.5 + Math.sin(hank.phase) * 0.25;
        ctx.save();
        ctx.translate(30, -88); ctx.rotate(armA);
        ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 8); ctx.stroke();
        ctx.restore();
      }
      // Fork arm (left).
      ctx.save();
      ctx.translate(-30, -88); ctx.rotate(0.5 - Math.sin(hank.phase) * 0.25);
      ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, 10); ctx.stroke();
      ctx.strokeStyle = '#C8CCD4'; ctx.lineWidth = 2.5;
      for (var t = -1; t <= 1; t++) {
        ctx.beginPath(); ctx.moveTo(-16 + t * 4, 10); ctx.lineTo(-22 + t * 5, 24); ctx.stroke();
      }
      ctx.restore();
      // Head ~70 px (r 23 local), moustache, red nose, brows.
      P.circle(ctx, 0, -112, 23, '#E8B48A', 3);
      P.circle(ctx, 10, -108, 6, '#D9342B', 2);
      ctx.save();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-14, -124); ctx.lineTo(-3, -120); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -124); ctx.lineTo(3, -120); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(-8, -118, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -118, 3, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.fillStyle = '#8A8A8A';
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.ellipse(-12, -100, 14, 7, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(12, -100, 14, 7, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (winding) {
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.ellipse(0, -90, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Hat: brim ~90 px wide (rx 30 local).
      ctx.save();
      ctx.translate(0, -132);
      ctx.rotate(winding ? -0.18 : 0.06);
      ctx.fillStyle = '#E8C872';
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -7, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, 28, 6, 0, -1.2, 0.6); ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
  };
})();
