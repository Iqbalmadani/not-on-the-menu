// Floating score text ("+10", "+100", "x4!") that rises and fades above the action.
// The CLOSE SHAVE stamp (Q5) is a big tilted stamp with a starburst behind it and a
// scale-pop (.6 -> 1.15 -> 1), 100 px above Pip, outside the lane.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.FloatText = {
    create: function () { return []; },
    add: function (list, x, y, text, color, size, opts) {
      opts = opts || {};
      list.push({ x: x, y: y, text: text, color: color || '#FFF3D6', size: size || 26, life: 0, max: opts.max || 1.0, stamp: !!opts.stamp });
    },
    update: function (list, dt) {
      for (var i = list.length - 1; i >= 0; i--) {
        var t = list[i];
        t.life += dt;
        t.y -= 46 * dt;
        if (t.life >= t.max) list.splice(i, 1);
      }
    },
    draw: function (ctx, list) {
      for (var i = 0; i < list.length; i++) {
        var t = list[i];
        var a = 1 - t.life / t.max;
        ctx.save();
        ctx.globalAlpha = a;
        if (t.stamp) {
          // Scale-pop: .6 -> 1.15 -> 1 over the first 0.5 s.
          var p = Math.min(1, t.life / 0.5);
          var sc = p < 0.4 ? 0.6 + (1.15 - 0.6) * (p / 0.4) : 1.15 - 0.15 * ((p - 0.4) / 0.6);
          ctx.translate(t.x, t.y);
          ctx.rotate(-6 * Math.PI / 180);
          ctx.scale(sc, sc);
          // 10-ray cream starburst behind (alpha .35).
          ctx.fillStyle = 'rgba(255,243,214,.35)';
          ctx.beginPath();
          for (var r = 0; r < 10; r++) {
            var ang = (r / 10) * Math.PI * 2;
            var rx = Math.cos(ang), ry = Math.sin(ang);
            var ox = Math.cos(ang + Math.PI / 10), oy = Math.sin(ang + Math.PI / 10);
            ctx.moveTo(0, 0);
            ctx.lineTo(rx * 120, ry * 60);
            ctx.lineTo(ox * 40, oy * 30);
            ctx.closePath();
          }
          ctx.fill();
          // 56 px display font, cream fill, 6 px brown outline, orange drop shadow.
          NOTM.Paper.storyText(ctx, t.text, 0, 0, t.size, { fill: '#FFF3D6', stroke: '#3B2314', strokeW: 6, shadow: '#E8772E' });
        } else {
          NOTM.Paper.storyText(ctx, t.text, t.x, t.y, t.size, { fill: t.color, shadow: 'rgba(59,35,20,.6)' });
        }
        ctx.restore();
      }
    }
  };
})();
