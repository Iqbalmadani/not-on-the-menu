// In-run HUD (Q8): corn + score and combo badge (top left), the escape route bar +
// HANK-O-METER (top centre), feather lives and the pause button (top right). Framed in
// semi-transparent paper panels (alpha .88); text stays big, sharp and clear of gameplay.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.HUD = {
    draw: function (ctx, run) {
      var P = NOTM.Paper;
      ctx.save();
      // Top-left: corn icon + counter + score, combo badge under the score.
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(14, 14, 330, 110, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      NOTM.Icons.cornEar(ctx, 46, 52, 1);
      P.storyText(ctx, 'x' + run.corn, 68, 52, 26, { fill: '#FFF3D6', align: 'left' });
      // Score sits after the counter with a 20 px gap, so a big corn count never collides.
      ctx.font = '900 26px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      var scoreX = 68 + ctx.measureText('x' + run.corn).width + 20;
      P.storyText(ctx, run.score.toLocaleString('en-US'), scoreX, 52, 40, { fill: '#3B2314', align: 'left', noStroke: true, shadow: 'rgba(0,0,0,0)' });
      // Combo badge, 1.3x, under the score, with a ring filling toward the next 5-corn step.
      if (run.combo > 1) {
        var bx = 230, by = 98;
        var pulse = 1 + 0.08 * Math.sin(run.time * 10);
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(pulse, pulse);
        // Progress ring: (corn % 5) / 5 toward the next combo step.
        ctx.strokeStyle = 'rgba(59,35,20,.25)';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#F2B33D';
        ctx.beginPath(); ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((run.corn % 5) / 5)); ctx.stroke();
        P.rrect(ctx, -28, -15, 56, 30, 10, '#E8772E', 2.5);
        P.storyText(ctx, 'x' + run.combo, 0, 1, 20, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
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
