// CAUGHT! end screen: the Thanksgiving table. Pip sits in the roasting pan wearing
// paper frills, grumpy, while Hank grins with fork and knife (never cutting). Funny,
// never gory. A random tip and the distance from freedom.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var TIPS = [
    'Tip: slide under head-high knives.',
    'Tip: jump the oven when its window stops flashing.',
    'Tip: hold jump while falling to glide further.',
    'Tip: corn builds your combo — five in a row raises it.',
    'Tip: pumpkin pie makes you smash straight through.',
    'Tip: watch the dashed red line — it shows where the knife flies.'
  ];
  NOTM.CaughtScene = {
    stats: null, t: 0, buttons: null, tip: '',
    enter: function (stats) {
      NOTM.CaughtScene.stats = stats;
      NOTM.CaughtScene.t = 0;
      NOTM.CaughtScene.tip = TIPS[Math.floor(Math.random() * TIPS.length)];
      NOTM.CaughtScene.buttons = NOTM.Buttons.create();
      NOTM.Buttons.add(NOTM.CaughtScene.buttons, 420, 620, 200, 56, 'TRY AGAIN', function () { NOTM.Scenes.go('run'); }, { size: 20 });
      NOTM.Buttons.add(NOTM.CaughtScene.buttons, 660, 620, 200, 56, 'MENU', function () { NOTM.Scenes.go('title'); }, { size: 20 });
    },
    update: function (dt) {
      var S = NOTM.CaughtScene;
      S.t += dt;
      NOTM.Buttons.update(S.buttons);
      if (NOTM.Input.wasPressed('KeyR') || NOTM.Input.wasPressed('Enter')) NOTM.Scenes.go('run');
      if (NOTM.Input.wasPressed('Escape')) NOTM.Scenes.go('title');
    },
    draw: function (ctx) {
      var S = NOTM.CaughtScene;
      var st = S.stats || { distance: 0 };
      var P = NOTM.Paper;
      // Warm dining room.
      ctx.fillStyle = '#5B3A4A'; ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#8A5A3B'; ctx.fillRect(0, 470, 1280, 250);
      ctx.fillStyle = '#FFF3D6';
      ctx.beginPath(); ctx.ellipse(640, 500, 420, 34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Candles.
      for (var c = -1; c <= 1; c += 2) {
        ctx.fillStyle = '#FFF3D6';
        ctx.fillRect(640 + c * 300 - 6, 420, 12, 60);
        ctx.fillStyle = '#F2B33D';
        ctx.beginPath(); ctx.ellipse(640 + c * 300, 410, 7, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Roasting pan with Pip inside, paper frills on his legs, grumpy face.
      ctx.save();
      ctx.translate(640, 480);
      P.ellipse(ctx, 0, 0, 150, 34, 0, '#3D5A80', 3);
      P.ellipse(ctx, 0, -6, 132, 26, 0, '#5A7A9A', 2.5);
      // Pip sitting in the pan.
      NOTM.Pip.draw(ctx, { x: 0, y: -6, state: 'run', squash: 0.85, phase: 0, invT: 0, spinT: 0, flapT: 0, glide: false }, { moustache: false });
      // Paper frills on the legs.
      ctx.fillStyle = '#FFF3D6';
      for (var f = -1; f <= 1; f += 2) {
        ctx.beginPath();
        ctx.moveTo(f * 14 - 8, -4); ctx.lineTo(f * 14, -18); ctx.lineTo(f * 14 + 8, -4);
        ctx.closePath(); ctx.fill();
      }
      // Grumpy brows.
      ctx.save();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-2, -74); ctx.lineTo(12, -70); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, -74); ctx.lineTo(10, -70); ctx.stroke();
      ctx.restore();
      ctx.restore();
      // Hank grinning at the side, fork and knife in hand (not cutting).
      ctx.save();
      ctx.translate(1050, 470);
      ctx.scale(0.9, 0.9);
      NOTM.Hank.draw(ctx, { x: 0, windup: 0, phase: S.t * 2 }, { meter: 100, time: 0, particles: NOTM.G.ambientParticles });
      ctx.restore();
      // CAUGHT! stamp.
      var stampT = NOTM.Tween.clamp(S.t / 0.5, 0, 1);
      var stampS = NOTM.Tween.easeOutBack(stampT);
      ctx.save();
      ctx.translate(640, 130);
      ctx.scale(stampS, stampS);
      ctx.rotate(0.03);
      NOTM.Paper.storyText(ctx, 'CAUGHT!', 0, 0, 84, { fill: '#D9342B' });
      ctx.restore();
      var left = Math.max(0, 2000 - st.distance);
      NOTM.Paper.storyText(ctx, 'So close… ' + left.toLocaleString('en-US') + ' m from freedom', 640, 200, 24, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
      ctx.fillStyle = '#FFF3D6';
      ctx.font = 'italic 600 20px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(S.tip, 640, 570);
      NOTM.Buttons.draw(ctx, S.buttons);
      NOTM.PaperGrain.draw(ctx, 0.05);
    }
  };
})();
