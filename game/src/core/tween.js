// Tiny tween / easing helpers shared by scenes, UI and juice.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Tween = {
    clamp: function (v, a, b) { return v < a ? a : (v > b ? b : v); },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    easeOutBack: function (t) { var c = 1.70158; var u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
    easeOutCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    easeInOut: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    // Frame-rate independent approach: returns the new value.
    damp: function (v, target, lambda, dt) { return v + (target - v) * (1 - Math.exp(-lambda * dt)); }
  };
})();
