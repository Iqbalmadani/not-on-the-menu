// Drawn HUD icons (Q8): every icon is a shape, never emoji, so it renders identically
// everywhere. Corn ear, Pip face, Hank face/hat, and the four zone medallion symbols.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var P = null;
  function paper() { if (!P) P = NOTM.Paper; return P; }
  NOTM.Icons = {
    // Corn ear, 30 px tall: gold cob with 4x6 kernel dots + 2 olive husk leaves.
    cornEar: function (ctx, x, y, s) {
      s = s || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      // Husk leaves.
      ctx.fillStyle = '#7A8B3A';
      ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-13, 12); ctx.lineTo(-3, 9); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(13, 12); ctx.lineTo(3, 9); ctx.closePath(); ctx.fill();
      // Cob.
      paper().ellipse(ctx, 0, -2, 9, 13, 0, '#F2B33D', 2.5);
      // 4x6 kernel dots.
      ctx.fillStyle = '#D98E1F';
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 4; c++) {
          ctx.beginPath();
          ctx.arc(-5.5 + c * 3.7, -11 + r * 3.6, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    },
    // Pip face, 28 px: blue face, gold beak, red snood, determined brow.
    pipFace: function (ctx, x, y, s) {
      s = s || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      paper().circle(ctx, 0, 0, 13, '#A8C8E0', 2.5);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.moveTo(9, -2); ctx.lineTo(17, 1); ctx.lineTo(9, 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = '#D9342B';
      ctx.beginPath(); ctx.ellipse(4, 5, 2.5, 4, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF3D6';
      ctx.beginPath(); ctx.arc(-3, -4, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(-2, -4, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(0, -8); ctx.stroke();
      ctx.restore();
    },
    // Hank face + straw hat, 28 px: hat brim, face, walrus moustache, red nose.
    hankFace: function (ctx, x, y, s) {
      s = s || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      paper().ellipse(ctx, 0, -8, 15, 4, 0, '#E8C872', 2.5);
      paper().circle(ctx, 0, 2, 10, '#E8B48A', 2.5);
      ctx.fillStyle = '#8A8B8A';
      ctx.beginPath(); ctx.ellipse(-5, 6, 6, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, 6, 6, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D9342B';
      ctx.beginPath(); ctx.arc(0, 2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(-4, -2, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -2, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
    // Zone medallion symbols, drawn inside a 30 px cream circle.
    stove: function (ctx, x, y) {
      ctx.fillStyle = '#2E2A2A';
      ctx.fillRect(x - 7, y - 5, 14, 11);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.moveTo(x - 3, y - 1); ctx.lineTo(x, y - 8); ctx.lineTo(x + 3, y - 1); ctx.closePath(); ctx.fill();
    },
    barn: function (ctx, x, y) {
      ctx.fillStyle = '#9E2B25';
      ctx.beginPath(); ctx.moveTo(x - 8, y + 5); ctx.lineTo(x - 8, y - 2); ctx.lineTo(x, y - 9); ctx.lineTo(x + 8, y - 2); ctx.lineTo(x + 8, y + 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.lineTo(x + 8, y + 5); ctx.moveTo(x + 8, y - 2); ctx.lineTo(x - 8, y + 5); ctx.stroke();
    },
    corn: function (ctx, x, y) {
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.ellipse(x, y - 2, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7A8B3A';
      ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x - 7, y + 8); ctx.lineTo(x - 1, y + 5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + 7, y + 8); ctx.lineTo(x + 1, y + 5); ctx.closePath(); ctx.fill();
    },
    pine: function (ctx, x, y) {
      ctx.fillStyle = '#7A8B3A';
      ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 6, y + 1); ctx.lineTo(x - 6, y + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(x - 1.5, y + 1, 3, 6);
    }
  };
})();
