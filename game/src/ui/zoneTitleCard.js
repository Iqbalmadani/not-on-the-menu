// Zone title card: slides in when the run enters a new zone ("ZONE 2 · THE BARNYARD")
// and slides out after a couple of seconds.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.ZoneCard = {
    create: function () { return { t: 0, active: false, zone: 0 }; },
    show: function (card, zone) { card.zone = zone; card.t = 0; card.active = true; },
    update: function (card, dt) {
      if (!card.active) return;
      card.t += dt;
      if (card.t > 2.6) card.active = false;
    },
    draw: function (ctx, card) {
      if (!card.active) return;
      var z = NOTM.Zones[card.zone];
      var t = card.t;
      var inA = NOTM.Tween.easeOutCubic(Math.min(1, t / 0.4));
      var outA = t > 2.0 ? 1 - (t - 2.0) / 0.6 : 1;
      var a = Math.min(inA, outA);
      var x = NOTM.Tween.lerp(-360, 640, inA);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(x, 300);
      NOTM.Paper.rrect(ctx, -330, -52, 660, 104, 14, 'rgba(255,243,214,.94)', 3);
      NOTM.Paper.storyText(ctx, 'ZONE ' + z.num + ' · ' + z.name, 0, -14, 34, { fill: '#3B2314', shadow: 'rgba(0,0,0,0)' });
      ctx.font = 'italic 600 19px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#6B4129';
      ctx.textAlign = 'center';
      ctx.fillText(z.intro, 0, 26);
      ctx.restore();
    }
  };
})();
