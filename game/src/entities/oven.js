// The oven (P4): a real APPLIANCE, not a black TV. Two-tone body, chrome bands,
// 4 knobs on the top strip, 2 burners on the cooktop edge, 4 short legs, and a door
// window that glows with 3 flame tongues while blasting. The heat cone comes out of
// the oven's left edge at door height, 240 px long. 200 wide x 190 tall on screen.
// The climax variant (Runaway Oven) lives in runawayOven.js.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Oven = {
    create: function (x, rng) {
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
      return { x: o.x - o.w / 2 - 240, y: GY - o.h * 1.1, w: 240, h: o.h };
    },
    draw: function (ctx, o) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      var w = o.w, h = o.h;
      var shakeX = o.state === 'telegraph' ? (Math.random() - 0.5) * 5 : 0;
      ctx.save();
      ctx.translate(o.x + shakeX, GY);
      if (o.state === 'burst') {
        // Heat cone: out of the left edge at door height, 240 px long.
        var g = ctx.createLinearGradient(-w / 2, 0, -w / 2 - 240, 0);
        g.addColorStop(0, 'rgba(242,179,61,.95)');
        g.addColorStop(0.6, 'rgba(232,119,46,.75)');
        g.addColorStop(1, 'rgba(232,119,46,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h * 0.75);
        ctx.lineTo(-w / 2 - 240, -h * 1.1);
        ctx.lineTo(-w / 2 - 240, -h * 0.1);
        ctx.lineTo(-w / 2, -h * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.save();
        ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
        for (var i = 0; i < 3; i++) {
          var yy = -h * 0.95 + i * h * 0.35 + Math.sin(o.t * 30 + i) * 6;
          ctx.beginPath(); ctx.moveTo(-w / 2 - 14, yy); ctx.quadraticCurveTo(-w / 2 - 120, yy + 8, -w / 2 - 232, yy - 6); ctx.stroke();
        }
        ctx.restore();
      }
      // Two-tone body: lighter steel on top, dark iron below.
      var bg = ctx.createLinearGradient(0, -h, 0, 0);
      bg.addColorStop(0, '#4A4545'); bg.addColorStop(1, '#2E2A2A');
      P.rrect(ctx, -w / 2, -h, w, h, 10, bg, 3);
      // Chrome bands top and bottom.
      ctx.fillStyle = '#C9C9C9';
      ctx.fillRect(-w / 2, -h, w, 8);
      ctx.fillRect(-w / 2, -14, w, 8);
      // Top strip: 4 round knobs, cream/red alternating.
      for (var k = 0; k < 4; k++) {
        ctx.fillStyle = k % 2 ? '#B5432F' : '#FFF3D6';
        ctx.beginPath(); ctx.arc(-60 + k * 40, -h + 20, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
      }
      // 2 burner ellipses on the cooktop edge.
      ctx.fillStyle = '#1F1A1A';
      ctx.beginPath(); ctx.ellipse(-w / 4, -h + 4, 22, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(w / 4, -h + 4, 22, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Door window: glows orange with 3 flame tongues while blasting.
      var lit = o.state === 'burst' || (o.state === 'telegraph' && Math.floor(o.flash * 10) % 2 === 0);
      var wg = ctx.createLinearGradient(0, -h * 0.78, 0, -h * 0.42);
      wg.addColorStop(0, lit ? '#F2B33D' : '#5A4632');
      wg.addColorStop(1, lit ? '#E8772E' : '#3A2E22');
      P.rrect(ctx, -55, -h * 0.78, 110, h * 0.36, 8, wg, 3);
      if (o.state === 'burst') {
        ctx.fillStyle = '#FFF3D6';
        for (var f = 0; f < 3; f++) {
          var fx = -30 + f * 30, fh = 14 + Math.sin(o.t * 25 + f * 2) * 4;
          ctx.beginPath(); ctx.moveTo(fx - 8, -h * 0.5); ctx.quadraticCurveTo(fx, -h * 0.5 - fh, fx + 8, -h * 0.5); ctx.closePath(); ctx.fill();
        }
      }
      // 3 steam puffs on the telegraph.
      if (o.state === 'telegraph') {
        ctx.fillStyle = 'rgba(255,243,214,.8)';
        for (var s = 0; s < 3; s++) {
          var sy = -h - 12 - s * 14 - o.t * 20;
          ctx.beginPath(); ctx.arc(-40 + s * 40, sy, 7 - s, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 4 short legs.
      ctx.fillStyle = '#2E2A2A';
      ctx.fillRect(-w / 2 + 8, 0, 14, 12);
      ctx.fillRect(-w / 2 + 62, 0, 14, 12);
      ctx.fillRect(w / 2 - 76, 0, 14, 12);
      ctx.fillRect(w / 2 - 22, 0, 14, 12);
      ctx.restore();
    }
  };
})();
