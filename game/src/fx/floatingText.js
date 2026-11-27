// Floating score text ("+10", "+100", "x4!") that rises and fades above the action.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.FloatText = {
    create: function () { return []; },
    add: function (list, x, y, text, color, size) {
      list.push({ x: x, y: y, text: text, color: color || '#FFF3D6', size: size || 26, life: 0, max: 1.0 });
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
        NOTM.Paper.storyText(ctx, t.text, t.x, t.y, t.size, { fill: t.color, shadow: 'rgba(59,35,20,.6)' });
        ctx.restore();
      }
    }
  };
})();
