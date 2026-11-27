// WebAudio synthesis helpers. No audio files: every sound is built from oscillators and
// filtered noise. The context resumes on the first user gesture (autoplay policy).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var ctx = null;
  NOTM.Synth = {
    ensure: function () {
      if (!ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    },
    context: function () { return ctx; },
    // A pitched blip: freq slides to freq2 over dur seconds.
    tone: function (opts) {
      if (!ctx || NOTM.G.muted) return;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      var t = ctx.currentTime + (opts.delay || 0);
      o.type = opts.type || 'square';
      o.frequency.setValueAtTime(opts.freq || 440, t);
      if (opts.freq2) o.frequency.exponentialRampToValueAtTime(Math.max(1, opts.freq2), t + (opts.dur || 0.15));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(opts.vol || 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (opts.dur || 0.15));
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + (opts.dur || 0.15) + 0.05);
    },
    // Filtered noise burst (whoosh / thud / swoosh).
    noise: function (opts) {
      if (!ctx || NOTM.G.muted) return;
      var dur = opts.dur || 0.2;
      var buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var f = ctx.createBiquadFilter();
      f.type = opts.filter || 'bandpass';
      f.frequency.value = opts.freq || 1200;
      f.Q.value = opts.q || 1;
      var g = ctx.createGain();
      var t = ctx.currentTime + (opts.delay || 0);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(opts.vol || 0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(ctx.destination);
      src.start(t); src.stop(t + dur + 0.05);
    }
  };
})();
