// Per-zone color grading, rim light and vignette. Zones crossfade their grade over ~2 s
// when the run enters them, so each zone of the escape feels like a different time of day.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Lighting = {
    // Soft full-screen color wash; mode is a canvas composite operation.
    grade: function (ctx, color, alpha, mode) {
      if (alpha <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = mode || 'multiply';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    },
    // Radial darkening at the screen edges; strength 0..1.
    vignette: function (ctx, strength, color) {
      if (strength <= 0) return;
      var g = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
      g.addColorStop(0, 'rgba(20,10,5,0)');
      g.addColorStop(1, (color || 'rgba(20,10,5,') + strength + ')');
      ctx.save();
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    },
    // Pulsing red heartbeat vignette when Hank is close (meter < 30).
    dangerPulse: function (ctx, t, meter) {
      if (meter >= 30) return;
      var pulse = 0.5 + 0.5 * Math.sin(t * 7);
      var strength = (1 - meter / 30) * (0.25 + 0.3 * pulse);
      var g = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
      g.addColorStop(0, 'rgba(160,20,10,0)');
      g.addColorStop(1, 'rgba(160,20,10,' + strength.toFixed(3) + ')');
      ctx.save();
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.restore();
    }
  };
})();
