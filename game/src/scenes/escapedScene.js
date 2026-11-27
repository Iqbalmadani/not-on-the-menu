// ESCAPED! end screen: a forest clearing under the big moon. Pip stands on a log,
// ringed by wild-turkey silhouettes, fireflies drifting. The ESCAPED! stamp bounces in,
// then the stats panel with the rank and a NEW BEST! ribbon when earned.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.EscapedScene = {
    stats: null, t: 0, buttons: null,
    enter: function (stats) {
      NOTM.EscapedScene.stats = stats;
      NOTM.EscapedScene.t = 0;
      NOTM.EscapedScene.buttons = NOTM.Buttons.create();
      NOTM.Buttons.add(NOTM.EscapedScene.buttons, 420, 600, 200, 56, 'RUN AGAIN', function () { NOTM.Scenes.go('run'); }, { size: 20 });
      NOTM.Buttons.add(NOTM.EscapedScene.buttons, 660, 600, 200, 56, 'MENU', function () { NOTM.Scenes.go('title'); }, { size: 20 });
    },
    update: function (dt) {
      var S = NOTM.EscapedScene;
      S.t += dt;
      NOTM.Buttons.update(S.buttons);
      if (NOTM.Input.wasPressed('KeyR') || NOTM.Input.wasPressed('Enter')) NOTM.Scenes.go('run');
      if (NOTM.Input.wasPressed('Escape')) NOTM.Scenes.go('title');
      NOTM.Particles.ambient(NOTM.G.ambientParticles, 3, dt, Math.random);
      NOTM.Particles.update(NOTM.G.ambientParticles, dt);
    },
    draw: function (ctx) {
      var S = NOTM.EscapedScene;
      var st = S.stats || { distance: 2000, corn: 0, shaves: 0, time: 120, score: 0, rank: 'C', newBest: false };
      // Night forest sky + big moon.
      var sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#1F2A4A'); sky.addColorStop(1, '#5B3A6B');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#FFF3D6';
      ctx.beginPath(); ctx.arc(1000, 140, 64, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Pine silhouettes.
      ctx.fillStyle = '#241E3A';
      for (var px = 0; px < 1280; px += 130) {
        ctx.beginPath(); ctx.moveTo(px, 620); ctx.lineTo(px + 40, 380); ctx.lineTo(px + 80, 620); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#4A3A2A'; ctx.fillRect(0, 620, 1280, 100);
      // ESCAPED! stamp with scale-bounce.
      var stampT = NOTM.Tween.clamp(S.t / 0.5, 0, 1);
      var stampS = NOTM.Tween.easeOutBack(stampT);
      ctx.save();
      ctx.translate(640, 140);
      ctx.scale(stampS, stampS);
      ctx.rotate(-0.04);
      NOTM.Paper.storyText(ctx, 'ESCAPED!', 0, 0, 84, { fill: '#7FB069' });
      ctx.restore();
      NOTM.Paper.storyText(ctx, 'Pip made it to the wild flock!', 640, 205, 24, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
      // Stats panel.
      NOTM.Paper.rrect(ctx, 400, 240, 480, 270, 16, 'rgba(255,243,214,.95)', 3);
      ctx.fillStyle = '#3B2314';
      ctx.font = '700 21px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      var rows = [
        ['Distance', st.distance.toLocaleString('en-US') + ' m'],
        ['Corn', String(st.corn)],
        ['Close shaves', String(st.shaves)],
        ['Time', Math.floor(st.time / 60) + ':' + String(Math.floor(st.time % 60)).padStart(2, '0')],
        ['Score', st.score.toLocaleString('en-US')]
      ];
      for (var i = 0; i < rows.length; i++) {
        ctx.fillText(rows[i][0], 440, 282 + i * 36);
        ctx.textAlign = 'right';
        ctx.fillText(rows[i][1], 840, 282 + i * 36);
        ctx.textAlign = 'left';
      }
      // Rank, big letter.
      ctx.font = '900 15px "Arial Black", sans-serif';
      ctx.fillStyle = '#3B2314';
      ctx.textAlign = 'center';
      ctx.fillText('RANK', 640, 452);
      NOTM.Paper.storyText(ctx, st.rank, 640, 484, 48, { fill: '#E8772E' });
      if (st.newBest) {
        ctx.save();
        ctx.translate(880, 290);
        ctx.rotate(0.12);
        NOTM.Paper.rrect(ctx, -70, -18, 140, 36, 8, '#E8772E', 2.5);
        NOTM.Paper.storyText(ctx, 'NEW BEST!', 0, 1, 20, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
      // Log with Pip standing on it, wild turkeys around — drawn AFTER the panel so
      // Pip is never hidden behind it.
      ctx.fillStyle = '#8A5A3B';
      ctx.beginPath(); ctx.roundRect(480, 600, 320, 34, 16); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#2E2A2A';
      for (var w = 0; w < 4; w++) {
        var wx = 300 + w * 240;
        ctx.beginPath(); ctx.ellipse(wx, 590, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(wx + 8, 548, 12, 0, Math.PI * 2); ctx.fill();
      }
      // Pip on the log, triumphant.
      ctx.save();
      ctx.translate(640, 600);
      NOTM.Pip.draw(ctx, { x: 0, y: 0, state: 'run', squash: 1, phase: S.t * 4, invT: 0, spinT: 0, flapT: 0, glide: false }, { moustache: false });
      ctx.restore();
      NOTM.Particles.draw(ctx, NOTM.G.ambientParticles);
      NOTM.Buttons.draw(ctx, S.buttons);
      NOTM.PaperGrain.draw(ctx, 0.05);
    }
  };
})();
