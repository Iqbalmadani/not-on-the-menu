// ESCAPE ROUTE BAR (Q8): the 2,000 m run as four zone segments with medallions above,
// Pip's face riding along it and Hank's face behind him — the chase, at a glance.
// Icons are drawn shapes, never emoji, so they render identically everywhere.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var SEG_ICONS = ['stove', 'barn', 'corn', 'pine'];
  NOTM.EscapeRouteBar = {
    draw: function (ctx, run) {
      var x = 360, y = 46, w = 560, h = 20;
      var frac = NOTM.Tween.clamp(run.distance / NOTM.C.FINISH_M, 0, 1);
      ctx.save();
      // Panel behind the medallions + track (alpha .88 so it reads over bright sky).
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(x - 14, 2, w + 28, 60, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Four zone segments, 3 px outline around the whole track.
      var segW = w / 4;
      var zoneCols = ['#3E8E8A', '#F2B33D', '#E8772E', '#5B3A6B'];
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = zoneCols[i];
        ctx.globalAlpha = run.zone >= i ? 0.9 : 0.35;
        ctx.beginPath(); ctx.roundRect(x + i * segW + 1, y - h / 2, segW - 2, h, 6); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y - h / 2, w, h, 6); ctx.stroke();
      // Zone medallions (30 px cream circle + symbol) centered above each segment.
      for (var j = 0; j < 4; j++) {
        var mx = x + j * segW + segW / 2, my = y - h / 2 - 15;
        NOTM.Paper.circle(ctx, mx, my, 15, '#FFF3D6', 3);
        NOTM.Icons[SEG_ICONS[j]](ctx, mx, my);
      }
      // Hank face trails behind Pip's face, which rides the bar with a 2 px bob.
      var hankFrac = NOTM.Tween.clamp((run.distance - (100 - run.meter) * 1.6) / NOTM.C.FINISH_M, 0, 1);
      NOTM.Icons.hankFace(ctx, x + w * hankFrac - 14, y, 1);
      NOTM.Icons.pipFace(ctx, x + w * frac, y + Math.sin(run.time * 4) * 2, 1);
      // Distance text, 8 px below the bar, cream with a 5 px brown stroke.
      NOTM.Paper.storyText(ctx, Math.floor(run.distance).toLocaleString('en-US') + ' / 2,000 m', x + w / 2, y + h / 2 + 8 + 10, 20, { fill: '#FFF3D6' });
      ctx.restore();
    }
  };
})();
