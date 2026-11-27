// 5-layer parallax: sky -> far shapes -> mid shapes -> gameplay ground -> fast foreground
// silhouettes. Each zone supplies its own layer painters; layers scroll at different rates
// so screenshots read as deep, cinematic scenes instead of a flat runner.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  // layers: [{rate, draw(ctx, scrollX, zone, t)}]; scrollX is in pixels.
  NOTM.Parallax = {
    draw: function (ctx, layers, scrollX, zone, t) {
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        ctx.save();
        L.draw(ctx, scrollX * L.rate, zone, t);
        ctx.restore();
      }
    },
    // Helper: repeat a drawn shape across the screen with a period, offset by scroll.
    tile: function (ctx, period, scroll, fn) {
      var off = -(scroll % period);
      for (var x = off - period; x < 1280 + period; x += period) fn(x);
    }
  };
})();
