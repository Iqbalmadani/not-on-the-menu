// 5-layer parallax: sky -> far shapes -> mid shapes -> gameplay ground -> fast foreground
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Parallax = {
    draw: function (ctx, layers, scrollX, zone, t) {
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        ctx.save();
        L.draw(ctx, scrollX * L.rate, zone, t);
        ctx.restore();
      }
    },
    tile: function (ctx, period, scroll, fn) {
      var off = -(scroll % period);
      for (var x = off - period; x < 1280 + period; x += period) fn(x);
    }
  };
})();
