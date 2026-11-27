// The oven: retro iron stove that telegraphs (0.8 s shake + flashing window), then opens
// its door and breathes a cone of heat (0.6 s). Jump it while it is safe, or jump high
// over the burst. The climax variant (Runaway Oven) lives in runawayOven.js.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Oven = {
    create: function (x, rng) {
      // Long first idle so the oven usually arrives calm (or just starting to
      // telegraph) — the player reads the window, then times the jump.
      return { x: x, w: 90, h: 110, state: 'idle', t: 0, cycle: 4.0 + (rng ? rng() * 1.0 : 1), flash: 0 };
    },
    update: function (o, dt) {
      o.t += dt;
      o.flash += dt;
      if (o.state === 'idle' && o.t >= o.cycle) { o.state = 'telegraph'; o.t = 0; NOTM.SFX.oven(); }
      else if (o.state === 'telegraph' && o.t >= 0.8) { o.state = 'burst'; o.t = 0; }
      else if (o.state === 'burst' && o.t >= 0.6) { o.state = 'idle'; o.t = 0; o.cycle = 3.0 + Math.random() * 1.5; }
    },
    bodyBox: function (o) {
      var GY = NOTM.C.GROUND_Y;
      return { x: o.x - o.w / 2, y: GY - o.h, w: o.w, h: o.h };
    },
    burstBox: function (o) {
      if (o.state !== 'burst') return null;
      var GY = NOTM.C.GROUND_Y;
      return { x: o.x - o.w / 2 - 80, y: GY - 220, w: 80, h: 130 };
    },
    draw: function (ctx, o) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      var shakeX = o.state === 'telegraph' ? (Math.random() - 0.5) * 5 : 0;
      ctx.save();
      ctx.translate(o.x + shakeX, GY);
      // Heat burst cone, stretching left from the door, orange gradient + shimmer lines.
      if (o.state === 'burst') {
        var g = ctx.createLinearGradient(-45, 0, -145, 0);
        g.addColorStop(0, 'rgba(242,179,61,.95)');
        g.addColorStop(0.6, 'rgba(232,119,46,.75)');
        g.addColorStop(1, 'rgba(232,119,46,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-45, -96);
        ctx.lineTo(-145, -210);
        ctx.lineTo(-145, -80);
        ctx.lineTo(-45, -60);
        ctx.closePath();
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
        for (var i = 0; i < 3; i++) {
          var yy = -190 + i * 45 + Math.sin(o.t * 30 + i) * 6;
          ctx.beginPath(); ctx.moveTo(-60, yy); ctx.quadraticCurveTo(-105, yy + 8, -140, yy - 6); ctx.stroke();
        }
        ctx.restore();
      }
      // Body: retro iron stove with chrome trim and short legs.
      P.rrect(ctx, -45, -110, 90, 110, 8, '#2E2A2A', 3);
      ctx.fillStyle = '#C8CCD4';
      ctx.fillRect(-45, -110, 90, 6);
      ctx.fillRect(-45, -16, 90, 6);
      // Window: glows orange, flashing during the telegraph.
      var lit = o.state === 'burst' || (o.state === 'telegraph' && Math.floor(o.flash * 10) % 2 === 0);
      ctx.fillStyle = lit ? '#F2B33D' : '#5A4632';
      ctx.beginPath(); ctx.arc(0, -72, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = lit ? '#FFF3D6' : '#3A2E22';
      ctx.beginPath(); ctx.arc(0, -72, 9, 0, Math.PI * 2); ctx.fill();
      // Dials + legs.
      ctx.fillStyle = '#E8ECF2';
      ctx.beginPath(); ctx.arc(-28, -92, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(28, -92, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2E2A2A';
      ctx.fillRect(-40, 0, 10, 8);
      ctx.fillRect(30, 0, 10, 8);
      ctx.restore();
    }
  };
})();
