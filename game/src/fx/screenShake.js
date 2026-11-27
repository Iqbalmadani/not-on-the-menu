// Screen shake: a decaying trauma value; the loop offsets the camera by it each frame.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Shake = {
    trauma: 0,
    add: function (amount) { NOTM.Shake.trauma = Math.min(1, NOTM.Shake.trauma + amount); },
    update: function (dt) { NOTM.Shake.trauma = Math.max(0, NOTM.Shake.trauma - dt * 2.2); },
    offset: function () {
      var t = NOTM.Shake.trauma;
      var mag = t * t * 10;
      return { x: (Math.random() * 2 - 1) * mag, y: (Math.random() * 2 - 1) * mag };
    }
  };
})();
