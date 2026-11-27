// Cornfield (Q5): a seeded stalk generator (loop + RNG, never hand-coded paths) and
// three layers — far field, mid field, foreground silhouettes — plus the sunset sky
// (cloud bands, hills, big sun), the new scarecrow, and long shadows (light from the
// RIGHT, shadows fall LEFT). The foreground is pre-rendered offscreen with a blur.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var GY = 600;
  function stalk(ctx, x, baseY, h, rng, opts) {
    opts = opts || {};
    var lean = (rng() - 0.5) * 12; // +-6 deg
    var topX = x + lean;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-2, -h * 0.5, topX - x - 2, -h);
    ctx.lineTo(topX - x + 2, -h);
    ctx.quadraticCurveTo(2, -h * 0.5, 5, 0);
    ctx.closePath();
    ctx.fillStyle = opts.color || '#6B5A2A';
    if (opts.outline) { ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fill();
    var nLeaves = 5 + Math.floor(rng() * 3);
    for (var i = 0; i < nLeaves; i++) {
      var ly = -h * (0.25 + (i / nLeaves) * 0.65);
      var side = i % 2 === 0 ? 1 : -1;
      var len = 80 + rng() * 80;
      var ang = (25 + rng() * 45) * Math.PI / 180;
      var lx = Math.cos(ang) * len * side;
      var lyy = -Math.sin(ang) * len;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.quadraticCurveTo(lx * 0.5, ly + lyy * 0.5 - 12, lx, ly + lyy);
      ctx.quadraticCurveTo(lx * 0.5, ly + lyy * 0.5 + 12, 0, ly);
      ctx.closePath();
      ctx.fillStyle = opts.color || '#6B5A2A';
      if (opts.outline) { ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.fill();
    }
    if (opts.ear && rng() < 0.34) {
      var ey = -h * 0.55;
      ctx.save();
      ctx.translate(6, ey);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 18, 0.2, 0, Math.PI * 2); ctx.fill();
      if (opts.outline) { ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = '#D98E1F';
      for (var r = 0; r < 4; r++) for (var cc = 0; cc < 3; cc++) {
        ctx.beginPath(); ctx.arc(-4 + cc * 4, -12 + r * 7, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7A8B3A';
      ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-14, 18); ctx.lineTo(-2, 12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(14, 18); ctx.lineTo(2, 12); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function farField(ctx, scrollX) {
    var rng = NOTM.RNG.create(11);
    var off = -(scrollX * 0.3 % 90);
    ctx.save();
    for (var x = off - 90; x < 1280 + 90; x += 90) {
      var h = 140 + rng() * 60;
      var jx = x + (rng() - 0.5) * 36; // spacing jitter +-40%
      stalk(ctx, jx, GY, h, rng, { color: '#7A5A3A' });
    }
    ctx.fillStyle = 'rgba(244,166,160,.25)';
    ctx.fillRect(0, GY - 220, 1280, 220);
    ctx.restore();
  }
  function midField(ctx, scrollX) {
    var rng = NOTM.RNG.create(23);
    var off = -(scrollX * 0.6 % 186);
    ctx.save();
    // P4: density -30% (spacing 130 -> 186), and no stalk may cover the sun
    // window x 820-1040 above y=380 — the sun disc must read.
    for (var x = off - 186; x < 1280 + 186; x += 186) {
      var h = 260 + rng() * 80;
      var jx = x + (rng() - 0.5) * 52;
      if (jx > 820 && jx < 1040) continue;
      stalk(ctx, jx, GY, h, rng, { color: '#6B5A2A', outline: true, ear: true });
    }
    // Haze over the mid corn so Pip's sticker outline pops against it.
    ctx.fillStyle = 'rgba(244,166,160,.75)';
    ctx.fillRect(0, GY - 220, 1280, 220);
    ctx.restore();
  }
  // P4: only 2 giant stalks, at the far left and far right edges. Leaves arc at
  // most 140 px into the frame. Nothing foreground in x 130-1150, so Hank's zone
  // and the stamp are never crossed.
  var fgCache = null;
  function foreground(ctx, scrollX) {
    if (!fgCache) {
      fgCache = document.createElement('canvas');
      fgCache.width = 1280; fgCache.height = 720;
      var fc = fgCache.getContext('2d');
      try { fc.filter = 'blur(2px)'; } catch (e) { /* fall back to alpha .85 */ }
      var rng = NOTM.RNG.create(47);
      fc.fillStyle = 'rgba(42,22,32,.95)';
      var spots = [
        { x: 40, h: 700, w: 12 }, { x: 1260, h: 600, w: 12 }
      ];
      for (var i = 0; i < spots.length; i++) {
        var s = spots[i];
        var hw = s.w / 2;
        fc.save();
        fc.translate(s.x, 720);
        fc.beginPath();
        fc.moveTo(-hw, 0);
        fc.quadraticCurveTo(-hw * 0.5, -s.h * 0.5, -hw - 2, -s.h);
        fc.lineTo(hw + 2, -s.h);
        fc.quadraticCurveTo(hw * 0.5, -s.h * 0.5, hw, 0);
        fc.closePath(); fc.fill();
        for (var l = 0; l < 6; l++) {
          var ly = -s.h * (0.3 + (l / 6) * 0.6);
          var side = l % 2 === 0 ? 1 : -1;
          var len = Math.min(140, 100 + rng() * 60);
          fc.beginPath();
          fc.moveTo(0, ly);
          fc.quadraticCurveTo(side * len * 0.5, ly - 60, side * len, ly - 100);
          fc.quadraticCurveTo(side * len * 0.5, ly + 20, 0, ly);
          fc.closePath(); fc.fill();
        }
        fc.restore();
      }
      try { fc.filter = 'none'; } catch (e) {}
    }
    var off = -((scrollX * 1.5) % 1280);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.drawImage(fgCache, off, 0);
    ctx.drawImage(fgCache, off + 1280, 0);
    ctx.restore();
  }
  function sky(ctx) {
    var clouds = [
      { y: 120, h: 26, color: '#F4A6A0' },
      { y: 200, h: 30, color: '#E8772E' },
      { y: 290, h: 24, color: '#F4A6A0' }
    ];
    for (var i = 0; i < clouds.length; i++) {
      var cl = clouds[i];
      ctx.save();
      ctx.fillStyle = 'rgba(59,35,20,.25)';
      ctx.beginPath();
      ctx.moveTo(0, cl.y + 8);
      for (var wx = 0; wx <= 1280; wx += 80) ctx.quadraticCurveTo(wx + 40, cl.y - 6, wx + 80, cl.y + 8);
      ctx.lineTo(1280, cl.y + cl.h + 8); ctx.lineTo(0, cl.y + cl.h + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cl.color;
      ctx.beginPath();
      ctx.moveTo(0, cl.y);
      for (var wx2 = 0; wx2 <= 1280; wx2 += 80) ctx.quadraticCurveTo(wx2 + 40, cl.y - 14, wx2 + 80, cl.y);
      ctx.lineTo(1280, cl.y + cl.h); ctx.lineTo(0, cl.y + cl.h); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#5B3A6B';
    ctx.beginPath();
    ctx.moveTo(0, GY);
    ctx.quadraticCurveTo(320, GY - 90, 640, GY - 30);
    ctx.quadraticCurveTo(960, GY - 80, 1280, GY - 20);
    ctx.lineTo(1280, GY); ctx.closePath(); ctx.fill();
    var sx = 930, sy = 300;
    var rings = [0.3, 0.2, 0.1];
    for (var r = 0; r < 3; r++) {
      ctx.fillStyle = 'rgba(242,179,61,' + rings[r] + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 110 + (r + 1) * 36, 0, Math.PI * 2); ctx.fill();
    }
    // Hard-edged disc (crisp rim, gradient only inside), drawn before the mid corn.
    var sg = ctx.createRadialGradient(sx, sy - 30, 10, sx, sy, 110);
    sg.addColorStop(0, '#FFD27A'); sg.addColorStop(1, '#F2B33D');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#5B3A6B';
    ctx.beginPath();
    ctx.moveTo(880, GY);
    ctx.quadraticCurveTo(1020, GY - 80, 1160, GY);
    ctx.lineTo(1160, GY); ctx.closePath(); ctx.fill();
  }
  function scarecrow(ctx, x, baseY, s) {
    s = s || 1;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);
    ctx.fillStyle = '#8A5A3B';
    ctx.fillRect(-5, -200, 10, 200);
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.strokeRect(-5, -200, 10, 200);
    ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, -170); ctx.lineTo(60, -170); ctx.stroke();
    ctx.strokeStyle = '#F2B33D'; ctx.lineWidth = 3;
    for (var w = -1; w <= 1; w += 2) {
      for (var t = 0; t < 3; t++) {
        ctx.beginPath(); ctx.moveTo(w * 60, -170); ctx.lineTo(w * (66 + t * 3), -178 + t * 8); ctx.stroke();
      }
    }
    ctx.fillStyle = '#B5432F';
    ctx.beginPath(); ctx.moveTo(-34, -200); ctx.lineTo(34, -200); ctx.lineTo(26, -120); ctx.lineTo(-26, -120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#3E8E8A';
    ctx.fillRect(-20, -180, 16, 16);
    ctx.fillStyle = '#F2B33D';
    ctx.fillRect(8, -160, 16, 16);
    ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-34, -160); ctx.lineTo(34, -160); ctx.stroke();
    ctx.fillStyle = '#D9B98A';
    ctx.beginPath(); ctx.arc(0, -216, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 8;
      ctx.beginPath(); ctx.moveTo(ex - 4, -222); ctx.lineTo(ex + 4, -214); ctx.moveTo(ex + 4, -222); ctx.lineTo(ex - 4, -214); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-8, -204); ctx.quadraticCurveTo(0, -198, 8, -204); ctx.stroke();
    ctx.fillStyle = '#E8C872';
    ctx.beginPath(); ctx.ellipse(0, -232, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -238, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#B5432F';
    ctx.fillRect(-16, -238, 32, 6);
    ctx.restore();
  }
  function longShadow(ctx, x, feetY, w, h) {
    ctx.save();
    ctx.translate(x, feetY);
    ctx.transform(1, 0, 1.1, 0.35, 0, 0);
    ctx.fillStyle = 'rgba(59,35,43,.28)';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  NOTM.Cornfield = {
    stalk: stalk, farField: farField, midField: midField, foreground: foreground,
    sky: sky, scarecrow: scarecrow, longShadow: longShadow
  };
})();
