// Hit-stop: freezes the simulation for a few milliseconds when Pip is hit, so impacts
// land with weight. The loop asks active() before stepping the world.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var remaining = 0;
  NOTM.HitStop = {
    trigger: function (ms) { remaining = Math.max(remaining, ms / 1000); },
    update: function (dt) { if (remaining > 0) remaining -= dt; },
    active: function () { return remaining > 0; }
  };
})();
