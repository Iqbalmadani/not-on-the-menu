// In-run HUD: corn + score and combo badge (top left), the escape route bar + HANK-O-METER
// (top centre), feather lives and the pause button (top right). Framed in semi-transparent
// paper panels with outlines; text stays big, sharp and clear of the gameplay.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.HUD = {
    draw: function (ctx, run) {
      var P = NOTM.Paper;
      ctx.save();
      // Top-left: corn count + score + combo badge.
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(14, 14, 250, 62, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Corn icon.
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.ellipse(44, 45, 11, 16, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#FFF3D6';
      ctx.font = '900 26px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('x' + run.corn, 62, 45);
      ctx.fillStyle = '#3B2314';
      ctx.font = '900 22px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText(run.score.toLocaleString('en-US'), 130, 45);
      // Combo badge, pulsing when it climbs.
      if (run.combo > 1) {
        var pulse = 1 + 0.12 * Math.sin(run.time * 10);
        ctx.save();
        ctx.translate(240, 30);
        ctx.scale(pulse, pulse);
        P.rrect(ctx, -22, -15, 44, 30, 8, '#E8772E', 2.5);
        P.storyText(ctx, 'x' + run.combo, 0, 1, 18, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
      // Route bar + Hank meter (centre top).
      NOTM.EscapeRouteBar.draw(ctx, run);
      NOTM.HankOMeter.draw(ctx, run);
      // Top-right: feather lives + pause button.
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(1090, 14, 176, 62, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      for (var i = 0; i < 3; i++) {
        var fx = 1116 + i * 34;
        ctx.save();
        ctx.translate(fx, 45);
        ctx.rotate(-0.4 + i * 0.1);
        ctx.globalAlpha = i < run.feathers ? 1 : 0.25;
        ctx.fillStyle = '#F2B33D';
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
      // Shield icon when a golden feather is banked.
      if (run.shield) {
        ctx.save();
        ctx.translate(1218, 45);
        ctx.fillStyle = '#A8C8E0';
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, -6); ctx.lineTo(10, 4); ctx.quadraticCurveTo(10, 12, 0, 16);
        ctx.quadraticCurveTo(-10, 12, -10, 4); ctx.lineTo(-10, -6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
      // Pause button.
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(1224, 14, 42, 62, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#3B2314';
      ctx.fillRect(1238, 32, 6, 26);
      ctx.fillRect(1250, 32, 6, 26);
      ctx.restore();
      // Zone title card + floating texts on top of everything.
      NOTM.ZoneCard.draw(ctx, run.zoneCard);
      NOTM.FloatText.draw(ctx, run.texts);
    },
    // Pause button hit area, in logical coords.
    pauseRect: { x: 1224, y: 14, w: 42, h: 62 }
  };
})();
