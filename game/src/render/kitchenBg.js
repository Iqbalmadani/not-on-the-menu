// Kitchen back wall (Q4): a static backdrop, pre-rendered once to an offscreen canvas
// and blitted each frame. Detail lives ABOVE the lane (y < 460); the lane itself stays
// calm so the oven, knife and corn pop (a scrim is drawn over y 460-600 in runScene).
// Chalkboard menu (the title joke), night window, hanging lamps with warm light pools,
// upper cabinets + open shelf + utensil rail, teal wainscot + olive trellis wallpaper.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var bg = null;
  function build() {
    bg = document.createElement('canvas');
    bg.width = 1280; bg.height = 720;
    var c = bg.getContext('2d');
    // Upper wall: warm cream base + olive leaf/trellis motif tiled at alpha .35.
    c.fillStyle = '#C9A86B';
    c.fillRect(0, 0, 1280, 380);
    var tile = document.createElement('canvas');
    tile.width = 64; tile.height = 64;
    var t = tile.getContext('2d');
    t.strokeStyle = '#7A8B3A'; t.lineWidth = 2;
    t.beginPath(); t.moveTo(0, 32); t.lineTo(64, 32); t.moveTo(32, 0); t.lineTo(32, 64); t.stroke();
    t.fillStyle = '#7A8B3A';
    t.beginPath(); t.ellipse(32, 16, 8, 5, 0.5, 0, Math.PI * 2); t.fill();
    t.beginPath(); t.ellipse(16, 48, 8, 5, -0.5, 0, Math.PI * 2); t.fill();
    t.beginPath(); t.ellipse(48, 48, 8, 5, 0.5, 0, Math.PI * 2); t.fill();
    var pat = c.createPattern(tile, 'repeat');
    c.save();
    c.globalAlpha = 0.35;
    c.fillStyle = pat;
    c.fillRect(0, 0, 1280, 380);
    c.restore();
    // Wainscot: teal with vertical grooves + cream chair rail.
    c.fillStyle = '#3E8E8A';
    c.fillRect(0, 390, 1280, 210);
    c.strokeStyle = 'rgba(59,35,20,.3)'; c.lineWidth = 2;
    for (var gx = 12; gx < 1280; gx += 24) {
      c.beginPath(); c.moveTo(gx, 390); c.lineTo(gx, 600); c.stroke();
    }
    c.fillStyle = '#FFF3D6';
    c.fillRect(0, 380, 1280, 12);
    c.strokeStyle = '#3B2314'; c.lineWidth = 2;
    c.strokeRect(0, 380, 1280, 12);
    // NIGHT WINDOW (x 90-300, y 120-330): night gradient, moon + stars, wood cross
    // mullion, brick-red curtains, potted plant on the sill.
    var wg = c.createLinearGradient(0, 120, 0, 330);
    wg.addColorStop(0, '#1F2A4A'); wg.addColorStop(1, '#3B3A6B');
    c.fillStyle = wg;
    c.fillRect(90, 120, 210, 210);
    c.strokeStyle = '#3B2314'; c.lineWidth = 4; c.strokeRect(90, 120, 210, 210);
    // Stars (~12) + moon with halo.
    c.fillStyle = '#FFF3D6';
    var stars = [[110, 140], [150, 160], [200, 135], [250, 170], [280, 145], [130, 200], [180, 190], [230, 210], [270, 230], [110, 260], [160, 280], [250, 290]];
    for (var si = 0; si < stars.length; si++) {
      c.beginPath(); c.arc(stars[si][0], stars[si][1], 2, 0, Math.PI * 2); c.fill();
    }
    var halo = c.createRadialGradient(240, 170, 8, 240, 170, 50);
    halo.addColorStop(0, 'rgba(255,243,214,.5)'); halo.addColorStop(1, 'rgba(255,243,214,0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(240, 170, 50, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFF3D6';
    c.beginPath(); c.arc(240, 170, 18, 0, Math.PI * 2); c.fill();
    // Wood cross mullion.
    c.fillStyle = '#8A5A3B';
    c.fillRect(192, 120, 8, 210);
    c.fillRect(90, 222, 210, 8);
    c.strokeStyle = '#3B2314'; c.lineWidth = 2;
    c.strokeRect(192, 120, 8, 210); c.strokeRect(90, 222, 210, 8);
    // Brick-red curtains with 4 fold lines.
    c.fillStyle = '#B5432F';
    c.beginPath(); c.moveTo(90, 120); c.lineTo(130, 120); c.lineTo(120, 330); c.lineTo(90, 330); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(300, 120); c.lineTo(260, 120); c.lineTo(270, 330); c.lineTo(300, 330); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(59,35,20,.5)'; c.lineWidth = 2;
    for (var fi = 0; fi < 4; fi++) {
      c.beginPath(); c.moveTo(100 + fi * 8, 120); c.lineTo(96 + fi * 8, 330); c.stroke();
      c.beginPath(); c.moveTo(290 - fi * 8, 120); c.lineTo(294 - fi * 8, 330); c.stroke();
    }
    // Potted plant on the sill.
    c.fillStyle = '#B5432F';
    c.fillRect(160, 310, 40, 24);
    c.strokeStyle = '#3B2314'; c.lineWidth = 2; c.strokeRect(160, 310, 40, 24);
    c.strokeStyle = '#7A8B3A'; c.lineWidth = 3; c.lineCap = 'round';
    for (var li = -1; li <= 1; li++) {
      c.beginPath(); c.moveTo(180, 310); c.quadraticCurveTo(180 + li * 14, 285, 180 + li * 20, 272); c.stroke();
    }
    // CHALKBOARD MENU (x 520-780, y 130-290): wood frame, dark green board, chalk
    // text + a chalk turkey. This sells the title joke.
    c.fillStyle = '#8A5A3B';
    c.fillRect(512, 122, 276, 176);
    c.strokeStyle = '#3B2314'; c.lineWidth = 3; c.strokeRect(512, 122, 276, 176);
    c.fillStyle = '#2A4A3A';
    c.fillRect(522, 132, 256, 156);
    c.fillStyle = '#FFF3D6';
    c.font = '900 24px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText("TONIGHT'S MENU", 650, 160);
    c.font = '900 26px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
    c.fillText('ROAST TURKEY', 650, 195);
    // Chalk turkey: body + head + tail fan + legs.
    c.strokeStyle = '#FFF3D6'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.ellipse(650, 250, 26, 18, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(672, 232, 10, 0, Math.PI * 2); c.stroke();
    for (var ti = -2; ti <= 2; ti++) {
      c.beginPath(); c.moveTo(628, 240); c.quadraticCurveTo(610 + ti * 6, 220, 606 + ti * 8, 210); c.stroke();
    }
    c.beginPath(); c.moveTo(640, 266); c.lineTo(640, 276); c.moveTo(660, 266); c.lineTo(660, 276); c.stroke();
    // UPPER CABINETS (x 820-1200, y 100-260): wood with inset panels + brass knobs.
    c.fillStyle = '#8A5A3B';
    c.fillRect(820, 100, 380, 160);
    c.strokeStyle = '#3B2314'; c.lineWidth = 3; c.strokeRect(820, 100, 380, 160);
    for (var ci = 0; ci < 3; ci++) {
      var cx0 = 832 + ci * 124;
      c.strokeStyle = 'rgba(59,35,20,.5)'; c.lineWidth = 2;
      c.strokeRect(cx0, 112, 100, 136);
      c.fillStyle = '#F2B33D';
      c.beginPath(); c.arc(cx0 + 88, 180, 5, 0, Math.PI * 2); c.fill();
    }
    // OPEN SHELF (y 300-340) with 6 jars/plates in teal/cream/brick.
    c.fillStyle = '#8A5A3B';
    c.fillRect(820, 300, 380, 10);
    c.strokeStyle = '#3B2314'; c.lineWidth = 2; c.strokeRect(820, 300, 380, 10);
    var jarCols = ['#3E8E8A', '#FFF3D6', '#B5432F', '#3E8E8A', '#FFF3D6', '#B5432F'];
    for (var ji = 0; ji < 6; ji++) {
      var jx = 840 + ji * 60;
      c.fillStyle = jarCols[ji];
      c.beginPath(); c.roundRect(jx, 262, 36, 38, 6); c.fill();
      c.strokeStyle = '#3B2314'; c.lineWidth = 2; c.stroke();
    }
    // Utensil rail (y 360-420): ladle, whisk, spatula.
    c.fillStyle = '#3B2314';
    c.fillRect(820, 372, 380, 6);
    c.strokeStyle = '#8A5A3B'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(860, 378); c.lineTo(860, 410); c.stroke();
    c.beginPath(); c.ellipse(860, 416, 10, 8, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(940, 378); c.lineTo(940, 405); c.stroke();
    for (var wi = -1; wi <= 1; wi++) {
      c.beginPath(); c.moveTo(940, 405); c.quadraticCurveTo(940 + wi * 8, 420, 940 + wi * 4, 428); c.stroke();
    }
    c.beginPath(); c.moveTo(1020, 378); c.lineTo(1020, 410); c.stroke();
    c.beginPath(); c.roundRect(1010, 410, 20, 26, 4); c.stroke();
    // HANGING LAMPS (x 250/640/1030): cord + cream trapezoid shade, with an
    // additive warm light pool on the wall and floor.
    var lamps = [250, 640, 1030];
    for (var l = 0; l < lamps.length; l++) {
      var lx = lamps[l];
      c.strokeStyle = '#3B2314'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, 88); c.stroke();
      c.fillStyle = '#FFF3D6';
      c.beginPath();
      c.moveTo(lx - 18, 88); c.lineTo(lx + 18, 88); c.lineTo(lx + 30, 128); c.lineTo(lx - 30, 128);
      c.closePath(); c.fill();
      c.strokeStyle = '#3B2314'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#F2B33D';
      c.beginPath(); c.ellipse(lx, 128, 22, 6, 0, 0, Math.PI * 2); c.fill();
    }
    // Light pools (additive, 'lighter').
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (var p = 0; p < lamps.length; p++) {
      var px = lamps[p];
      var pool = c.createRadialGradient(px, 200, 10, px, 200, 260);
      pool.addColorStop(0, 'rgba(242,179,61,.35)');
      pool.addColorStop(1, 'rgba(242,179,61,0)');
      c.fillStyle = pool;
      c.fillRect(px - 260, -60, 520, 520);
      var floorPool = c.createRadialGradient(px, 600, 10, px, 600, 200);
      floorPool.addColorStop(0, 'rgba(242,179,61,.3)');
      floorPool.addColorStop(1, 'rgba(242,179,61,0)');
      c.fillStyle = floorPool;
      c.fillRect(px - 200, 400, 400, 320);
    }
    c.restore();
    return bg;
  }
  NOTM.KitchenBg = {
    draw: function (ctx) {
      if (!bg) bg = build();
      ctx.drawImage(bg, 0, 0);
    }
  };
})();
