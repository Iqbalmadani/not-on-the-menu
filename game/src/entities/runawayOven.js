// The Runaway Oven: the zone-4 climax. Hank kicks an oven loose and it rolls downhill
// on its own wheels, faster than the world scrolls, straight at Pip — jump it. It shows
// up exactly twice, at ~1,680 m and ~1,860 m, so the last stretch of the escape is a
// two-beat finale before the finish line.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.RunawayOven = {
    ROLL: 130, // extra px/s beyond the world scroll: it closes on Pip
    create: function (x) {
      return { x: x, w: 110, h: 130, type: 'runaway', wheelA: 0, smokeT: 0 };
    },
    update: function (ro, dt, run) {
      ro.wheelA += dt * 9;
      ro.smokeT -= dt;
      if (ro.smokeT <= 0) {
        ro.smokeT = 0.22;
        NOTM.Particles.burst(run.particles, ro.x + 20, NOTM.C.GROUND_Y - 140, { n: 1, color: '#8A8A8A', speed: 40, life: 0.8, size: 7 });
      }
    },
    hitbox: function (ro) {
      var GY = NOTM.C.GROUND_Y;
      return { x: ro.x - ro.w / 2, y: GY - ro.h, w: ro.w, h: ro.h };
    },
    draw: function (ctx, ro) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      ctx.save();
      ctx.translate(ro.x, GY);
      ctx.rotate(0.06); // leaning forward, gathering speed
      // Speed lines behind it.
      ctx.save();
      ctx.strokeStyle = 'rgba(255,243,214,.45)'; ctx.lineWidth = 3;
      for (var sl = 0; sl < 3; sl++) {
        var sy = -30 - sl * 34;
        ctx.beginPath(); ctx.moveTo(60, sy); ctx.lineTo(110 + sl * 14, sy); ctx.stroke();
      }
      ctx.restore();
      // Body: the same retro stove as the kitchen ovens, bigger and rattling.
      var shakeX = (Math.random() - 0.5) * 3;
      ctx.translate(shakeX, 0);
      P.rrect(ctx, -55, -130, 110, 130, 10, '#2E2A2A', 3);
      ctx.fillStyle = '#C8CCD4';
      ctx.fillRect(-55, -130, 110, 7);
      // Glowing orange window, flickering as it rattles.
      ctx.fillStyle = Math.random() < 0.5 ? '#F2B33D' : '#E8772E';
      ctx.beginPath(); ctx.arc(0, -78, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Chrome knobs.
      ctx.fillStyle = '#C8CCD4';
      ctx.beginPath(); ctx.arc(-32, -108, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(32, -108, 5, 0, Math.PI * 2); ctx.fill();
      // Wheels: two spoked wheels spinning as it rolls.
      for (var w = -1; w <= 1; w += 2) {
        ctx.save();
        ctx.translate(w * 32, -6);
        ctx.rotate(ro.wheelA);
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#C8CCD4'; ctx.lineWidth = 2.5;
        for (var sp = 0; sp < 4; sp++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  };
})();
