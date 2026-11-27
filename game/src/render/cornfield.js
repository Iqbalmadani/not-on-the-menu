// Cornfield (Q5): a seeded stalk generator (loop + RNG, never hand-coded paths) and
// three layers — far field, mid field, foreground silhouettes — plus the sunset sky
// (cloud bands, hills, big sun), the new scarecrow, and long shadows (light from the
// RIGHT, shadows fall LEFT). The foreground is pre-rendered offscreen with a blur.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var GY = 600;
  // One corn stalk: tapered stem (quad curve, 10 -> 4 px) + 5-7 long crescent leaves
  // alternating sides + a corn ear on 1 of 3 stalks. h is the stalk height.
  function stalk(ctx, x, baseY, h, rng, opts) {
    opts = opts || {};
    var lean = (rng() - 0.5) * 12; // +-6 deg
    var topX = x + lean;
    ctx.save();
    ctx.translate(x, baseY);
    // Stem: tapered quad curve from (0,0) to (lean,-h).
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-2, -h * 0.5, topX - x - 2, -h);
    ctx.lineTo(topX - x + 2, -h);
    ctx.quadraticCurveTo(2, -h * 0.5, 5, 0);
    ctx.closePath();
    ctx.fillStyle = opts.color || '#6B5A2A';
    if (opts.outline) { ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fill();
    // Leaves: 5-7 long crescents alternating sides, 25-70 deg, 80-160 px.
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
    // Corn ear on 1 of 3 stalks.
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
  // Far field (a): 140-200 px stalks, hazy, no outline, parallax .3, dense.
  function farField(ctx, scrollX) {
    var rng = NOTM.RNG.create(11);
    var off = -(scrollX * 0.3 % 90);
    ctx.save();
    for (var x = off - 90; x < 1280 + 90; x += 90) {
      var h = 140 + rng() * 60;
      var jx = x + (rng() - 0.5) * 36; // spacing jitter +-40%
      stalk(ctx, jx, GY, h, rng, { color: '#7A5A3A' });
    }
    // Haze over the far field (light enough that the sun still reads through).
    ctx.fillStyle = 'rgba(244,166,160,.25)';
    ctx.fillRect(0, GY - 220, 1280, 220);
    ctx.restore();
  }
  // Mid field (b): 260-340 px stalks behind the lane, olive-gold, 2 px outline,
  // ears visible, parallax .6.
  function midField(ctx, scrollX) {
    var rng = NOTM.RNG.create(23);
    var off = -(scrollX * 0.6 % 130);
    ctx.save();
    for (var x = off - 130; x < 1280 + 130; x += 130) {
      var h = 260 + rng() * 80;
      var jx = x + (rng() - 0.5) * 52;
      stalk(ctx, jx, GY, h, rng, { color: '#6B5A2A', outline: true, ear: true });
    }
    ctx.restore();
  }
  // Foreground silhouettes (c): 4-6 giant stalks 520-720 px, flat dark, parallax
  // 1.5, leaves arcing in from the top corners. Pre-rendered offscreen with a blur.
  // The center band x 330-1000 stays clear (max one thin stalk) and the lane
  // (y 430-620) is never occluded by more than 12% of its width.
  var fgCache = null;
  function foreground(ctx, scrollX) {
    if (!fgCache) {
      fgCache = document.createElement('canvas');
      fgCache.width = 1280; fgCache.height = 720;
      var fc = fgCache.getContext('2d');
      try { fc.filter = 'blur(2px)'; } catch (e) { /* fall back to alpha .85 */ }
      var rng = NOTM.RNG.create(47);
      fc.fillStyle = 'rgba(42,22,32,.95)';
      // Giant stalks at the edges: two from the top-left, two from the top-right,
      // plus ONE thin stalk in the center band (x 330-1000) — thin and short so it
      // never crosses the action, and nothing over the lane.
      var spots = [
        { x: 40, h: 700, w: 12 }, { x: 150, h: 620, w: 12 },
        { x: 1180, h: 680, w: 12 }, { x: 1260, h: 600, w: 12 },
        { x: 700, h: 420, w: 4 }
      ];
      for (var i = 0; i < spots.length; i++) {
        var s = spots[i];
        var hw = s.w / 2;
        // Draw the stalk as a filled silhouette (stem + leaves) in the flat color.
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
          var len = (s.w > 6 ? 140 : 60) + rng() * 60;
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
    // Parallax 1.5: shift the cached tile by the scroll, wrapping every 1280.
    var off = -((scrollX * 1.5) % 1280);
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.drawImage(fgCache, off, 0);
    ctx.drawImage(fgCache, off + 1280, 0);
    ctx.restore();
  }
  // Sunset sky: 3 paper-cut cloud bands, far hills, a big sun (r ~110) half-sunk
  // behind the hills, with 3 glow rings.
  function sky(ctx) {
    // Clouds: flat pink/orange bands with wavy tops + soft drop shadow.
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
    // Far hills at the horizon.
    ctx.fillStyle = '#5B3A6B';
    ctx.beginPath();
    ctx.moveTo(0, GY);
    ctx.quadraticCurveTo(320, GY - 90, 640, GY - 30);
    ctx.quadraticCurveTo(960, GY - 80, 1280, GY - 20);
    ctx.lineTo(1280, GY); ctx.closePath(); ctx.fill();
    // Sun: r ~110, gradient #FFD27A -> #F2B33D, 3 glow rings, half-sunk behind
    // the hills. Centered high enough (y 460) that it reads through the gaps in
    // the mid-field corn and behind the scarecrow, not buried by it.
    var sx = 1020, sy = 460;
    var rings = [0.3, 0.2, 0.1];
    for (var r = 0; r < 3; r++) {
      ctx.fillStyle = 'rgba(242,179,61,' + rings[r] + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 110 + (r + 1) * 36, 0, Math.PI * 2); ctx.fill();
    }
    var sg = ctx.createRadialGradient(sx, sy - 30, 10, sx, sy, 110);
    sg.addColorStop(0, '#FFD27A'); sg.addColorStop(1, '#F2B33D');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    // Hills in front of the sun's lower half (half-sunk). The peak is low enough
    // that the sun's bright disc still shows above it.
    ctx.fillStyle = '#5B3A6B';
    ctx.beginPath();
    ctx.moveTo(880, GY);
    ctx.quadraticCurveTo(1020, GY - 80, 1160, GY);
    ctx.lineTo(1160, GY); ctx.closePath(); ctx.fill();
  }
  // Scarecrow (replaces the crosses): burlap head with stitched X eyes + stitched
  // smile, straw hat with band, plaid-patch shirt, arms out with straw tufts, post.
  // ~230 px tall, mid layer.
  function scarecrow(ctx, x, baseY, s) {
    s = s || 1;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(s, s);
    // Post.
    ctx.fillStyle = '#8A5A3B';
    ctx.fillRect(-5, -200, 10, 200);
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.strokeRect(-5, -200, 10, 200);
    // Arms out with straw tufts at the wrists.
    ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, -170); ctx.lineTo(60, -170); ctx.stroke();
    ctx.strokeStyle = '#F2B33D'; ctx.lineWidth = 3;
    for (var w = -1; w <= 1; w += 2) {
      for (var t = 0; t < 3; t++) {
        ctx.beginPath(); ctx.moveTo(w * 60, -170); ctx.lineTo(w * (66 + t * 3), -178 + t * 8); ctx.stroke();
      }
    }
    // Plaid-patch shirt.
    ctx.fillStyle = '#B5432F';
    ctx.beginPath(); ctx.moveTo(-34, -200); ctx.lineTo(34, -200); ctx.lineTo(26, -120); ctx.lineTo(-26, -120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#3E8E8A';
    ctx.fillRect(-20, -180, 16, 16);
    ctx.fillStyle = '#F2B33D';
    ctx.fillRect(8, -160, 16, 16);
    ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-34, -160); ctx.lineTo(34, -160); ctx.stroke();
    // Burlap head with stitched X eyes + stitched smile.
    ctx.fillStyle = '#D9B98A';
    ctx.beginPath(); ctx.arc(0, -216, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 8;
      ctx.beginPath(); ctx.moveTo(ex - 4, -222); ctx.lineTo(ex + 4, -214); ctx.moveTo(ex + 4, -222); ctx.lineTo(ex - 4, -214); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-8, -204); ctx.quadraticCurveTo(0, -198, 8, -204); ctx.stroke();
    // Straw hat with band.
    ctx.fillStyle = '#E8C872';
    ctx.beginPath(); ctx.ellipse(0, -232, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -238, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#B5432F';
    ctx.fillRect(-16, -238, 32, 6);
    ctx.restore();
  }
  // Long shadow (light from the RIGHT): the entity's silhouette, sheared so it
  // falls LEFT, scaleY .35, anchored at the feet. w/h are the silhouette size.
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
