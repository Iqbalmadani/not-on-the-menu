// HANK-O-METER: the chase as a number and a bar. Hank's x on screen already shows it
// (see farmerHank.js); this small bar under the route bar makes it explicit.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.HankOMeter = {
    draw: function (ctx, run) {
      var x = 440, y = 120, w = 400, h = 12;
      ctx.save();
      ctx.fillStyle = 'rgba(59,35,20,.55)';
      ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
      var frac = NOTM.Tween.clamp(run.meter / 100, 0, 1);
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, '#D9342B');
      g.addColorStop(1, '#7FB069');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(x, y, Math.max(6, w * frac), h, 6); ctx.fill();
      ctx.fillStyle = '#FFF3D6';
      ctx.font = '900 12px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('HANK', x, y - 13);
      ctx.textAlign = 'right';
      ctx.fillText(run.meter < 30 ? 'HE IS CLOSE!' : 'ESCAPING', x + w, y - 13);
      ctx.restore();
    }
  };
})();
