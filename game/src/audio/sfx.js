// All game sound effects, built on the synth. Gobble is three square-wave chirps with
// ~20 Hz frequency wobble; corn dings climb the pentatonic scale with the combo.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  NOTM.SFX = {
    click: function () { NOTM.Synth.tone({ freq: 700, freq2: 900, dur: 0.06, type: 'triangle', vol: 0.1 }); },
    jump: function () { NOTM.Synth.tone({ freq: 300, freq2: 640, dur: 0.14, type: 'triangle', vol: 0.14 }); },
    flap: function () { NOTM.Synth.noise({ dur: 0.12, freq: 900, vol: 0.12 }); },
    slide: function () { NOTM.Synth.noise({ dur: 0.18, freq: 500, filter: 'lowpass', vol: 0.1 }); },
    land: function () { NOTM.Synth.noise({ dur: 0.08, freq: 220, filter: 'lowpass', vol: 0.1 }); },
    hit: function () {
      NOTM.Synth.noise({ dur: 0.2, freq: 160, filter: 'lowpass', vol: 0.25 });
      NOTM.Synth.tone({ freq: 220, freq2: 90, dur: 0.25, type: 'sawtooth', vol: 0.12 });
      NOTM.SFX.gobble(0.05);
    },
    corn: function (combo) {
      var n = PENTA[Math.min(Math.max(combo - 1, 0), PENTA.length - 1)];
      NOTM.Synth.tone({ freq: n, dur: 0.12, type: 'triangle', vol: 0.14 });
      NOTM.Synth.tone({ freq: n * 2, dur: 0.1, type: 'sine', vol: 0.06, delay: 0.02 });
    },
    feather: function () {
      NOTM.Synth.tone({ freq: 660, dur: 0.1, type: 'sine', vol: 0.12 });
      NOTM.Synth.tone({ freq: 990, dur: 0.16, type: 'sine', vol: 0.12, delay: 0.08 });
    },
    pie: function () {
      NOTM.Synth.tone({ freq: 440, freq2: 1320, dur: 0.3, type: 'triangle', vol: 0.14 });
    },
    moustache: function () {
      // A comic "ta-da" two-note whistle, then a gobble of triumph.
      NOTM.Synth.tone({ freq: 660, freq2: 990, dur: 0.16, type: 'triangle', vol: 0.14 });
      NOTM.Synth.tone({ freq: 990, freq2: 1320, dur: 0.2, type: 'triangle', vol: 0.12, delay: 0.14 });
      NOTM.SFX.gobble(0.3);
    },
    knife: function () {
      NOTM.Synth.noise({ dur: 0.25, freq: 2400, vol: 0.12 });
      NOTM.Synth.tone({ freq: 1800, freq2: 2400, dur: 0.08, type: 'sine', vol: 0.08 });
    },
    oven: function () {
      NOTM.Synth.tone({ freq: 90, dur: 0.5, type: 'sawtooth', vol: 0.1 });
      NOTM.Synth.noise({ dur: 0.4, freq: 800, vol: 0.14 });
    },
    closeShave: function () {
      NOTM.Synth.tone({ freq: 1320, dur: 0.12, type: 'sine', vol: 0.14 });
      NOTM.Synth.tone({ freq: 1760, dur: 0.2, type: 'sine', vol: 0.12, delay: 0.07 });
    },
    gobble: function (delay) {
      for (var i = 0; i < 3; i++) {
        NOTM.Synth.tone({ freq: 420 + i * 60, freq2: 300, dur: 0.09, type: 'square', vol: 0.08, delay: (delay || 0) + i * 0.09 });
      }
    },
    escape: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < seq.length; i++) {
        NOTM.Synth.tone({ freq: seq[i], dur: 0.22, type: 'triangle', vol: 0.14, delay: i * 0.11 });
      }
      NOTM.SFX.gobble(0.55);
    },
    caught: function () {
      var seq = [392, 370, 349, 330];
      for (var i = 0; i < seq.length; i++) {
        NOTM.Synth.tone({ freq: seq[i], dur: 0.28, type: 'sawtooth', vol: 0.09, delay: i * 0.22 });
      }
    }
  };
})();
