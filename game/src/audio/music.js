// Banjo-ish chiptune loop: fast-decaying triangle plucks on a major pentatonic scale.
// Tempo follows the run speed; a drum layer joins in when Hank is close (meter < 30).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  var BASE = 261.63; // C4
  var step = 0;
  var nextAt = 0;
  var playing = false;
  var drumAt = 0;
  NOTM.Music = {
    start: function () { playing = true; step = 0; nextAt = 0; },
    stop: function () { playing = false; },
    isPlaying: function () { return playing; },
    update: function (dt, speedNorm, hankClose) {
      if (!playing) return;
      var ctx = NOTM.Synth.ensure();
      if (!ctx || NOTM.G.muted) return;
      var now = ctx.currentTime;
      if (nextAt < now) nextAt = now + 0.05;
      var interval = 0.24 - 0.1 * speedNorm; // faster as Pip runs faster
      while (nextAt < now + 0.15) {
        var degree = PENTA[step % PENTA.length];
        var octave = Math.floor(step / PENTA.length) % 2;
        var freq = BASE * Math.pow(2, degree / 12) * (octave ? 2 : 1);
        NOTM.Synth.tone({ freq: freq, dur: 0.16, type: 'triangle', vol: 0.07, delay: nextAt - now });
        if (hankClose) {
          if (step % 2 === 0) NOTM.Synth.noise({ dur: 0.05, freq: 300, filter: 'lowpass', vol: 0.08, delay: nextAt - now });
        }
        step++;
        nextAt += interval;
      }
      void drumAt;
    }
  };
})();
