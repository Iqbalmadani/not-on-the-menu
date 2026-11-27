// HANK-O-METER (Q8): the chase as a bar. Hank's face at the left end, Pip's face at
// the right end, 12 px bar, 14 px below the route bar block. No text labels — the
// faces say it. Hank's x on screen already shows it (see farmerHank.js).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.HankOMeter = {
    draw: function (ctx, run) {
      var x = 440, y = 98, w = 400, h = 12;
      ctx.save();
      NOTM.Icons.hankFace(ctx, x - 16, y + h / 2, 1);
      NOTM.Icons.pipFace(ctx, x + w + 16, y + h / 2, 1);
      ctx.fillStyle = 'rgba(59,35,20,.55)';
      ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
      var frac = NOTM.Tween.clamp(run.meter / 100, 0, 1);
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, '#D9342B');
      g.addColorStop(1, '#7FB069');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(x, y, Math.max(6, w * frac), h, 6); ctx.fill();
      ctx.restore();
    }
  };
})();
