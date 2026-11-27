// Seeded RNG (mulberry32) so runs and screenshot stages are reproducible.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  NOTM.RNG = {
    create: mulberry32,
    range: function (rng, a, b) { return a + rng() * (b - a); },
    int: function (rng, a, b) { return Math.floor(a + rng() * (b - a + 1)); },
    pick: function (rng, arr) { return arr[Math.floor(rng() * arr.length)]; },
    chance: function (rng, p) { return rng() < p; }
  };
})();
