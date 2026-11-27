// Paper grain: one 256x256 noise canvas, tiled over the screen at low alpha so the whole
// game reads as printed storybook paper. Built once, never per frame.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var grain = null;
  NOTM.PaperGrain = {
    draw: function (ctx, alpha) {
      if (!grain) {
        grain = document.createElement('canvas');
        grain.width = 256; grain.height = 256;
        var g = grain.getContext('2d');
        var img = g.createImageData(256, 256);
        var seed = 1234567;
        for (var i = 0; i < img.data.length; i += 4) {
          seed = (seed * 16807) % 2147483647;
          var v = 200 + (seed % 55);
          img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
      }
      ctx.save();
      ctx.globalAlpha = alpha || 0.06;
      var pat = ctx.createPattern(grain, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    }
  };
})();
