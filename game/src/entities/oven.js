// The oven: retro iron stove that telegraphs (0.8 s shake + flashing window), then opens
// its door and breathes a cone of heat (0.6 s). Jump it while it is safe, or jump high
// over the burst. Q3: 200 wide x 190 tall on screen. The climax variant (Runaway Oven)
// lives in runawayOven.js.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Oven = {
    create: function (x, rng) {
      // Long first idle so the oven usually arrives calm (or just starting to
      // telegraph) — the player reads the window, then times the jump.
      return { x: x, w: 200, h: 190, state: 'idle', t: 0, cycle: 7.0 + (rng ? rng() * 1.0 : 1), flash: 0 };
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
      return { x: o.x - o.w / 2 - 140, y: GY - o.h * 1.1, w: 140, h: o.h * 0.8 };
    },
    draw: function (ctx, o) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      var w = o.w, h = o.h;
      var shakeX = o.state === 'telegraph' ? (Math.random() - 0.5) * 5 : 0;
      ctx.save();
      ctx.translate(o.x + shakeX, GY);
      // Heat burst cone, stretching left from the door, orange gradient + shimmer lines.
      if (o.state === 'burst') {
        var g = ctx.createLinearGradient(-w / 2, 0, -w / 2 - 140, 0);
        g.addColorStop(0, 'rgba(242,179,61,.95)');
        g.addColorStop(0.6, 'rgba(232,119,46,.75)');
        g.addColorStop(1, 'rgba(232,119,46,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h * 0.55);
        ctx.lineTo(-w / 2 - 140, -h * 1.1);
        ctx.lineTo(-w / 2 - 140, -h * 0.3);
        ctx.lineTo(-w / 2, -h * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
        for (var i = 0; i < 3; i++) {
          var yy = -h * 0.95 + i * h * 0.28 + Math.sin(o.t * 30 + i) * 6;
          ctx.beginPath(); ctx.moveTo(-w / 2 - 14, yy); ctx.quadraticCurveTo(-w / 2 - 80, yy + 8, -w / 2 - 132, yy - 6); ctx.stroke();
        }
        ctx.restore();
      }
      // Body: retro iron stove with chrome trim and short legs.
      P.rrect(ctx, -w / 2, -h, w, h, 10, '#2E2A2A', 3);
      ctx.fillStyle = '#C8CCD4';
      ctx.fillRect(-w / 2, -h, w, 8);
      ctx.fillRect(-w / 2, -14, w, 8);
      // Window: glows orange, flashing during the telegraph.
      var lit = o.state === 'burst' || (o.state === 'telegraph' && Math.floor(o.flash * 10) % 2 === 0);
      ctx.fillStyle = lit ? '#F2B33D' : '#5A4632';
      ctx.beginPath(); ctx.arc(0, -h * 0.62, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = lit ? '#FFF3D6' : '#3A2E22';
      ctx.beginPath(); ctx.arc(0, -h * 0.62, 15, 0, Math.PI * 2); ctx.fill();
      // Dials + legs.
      ctx.fillStyle = '#E8ECF2';
      ctx.beginPath(); ctx.arc(-w / 4, -h * 0.85, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w / 4, -h * 0.85, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2E2A2A';
      ctx.fillRect(-w / 2 + 8, 0, 16, 12);
      ctx.fillRect(w / 2 - 24, 0, 16, 12);
      ctx.restore();
    }
  };
})();
