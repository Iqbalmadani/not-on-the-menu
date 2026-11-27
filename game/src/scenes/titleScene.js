// Title screen: the farmhouse at dusk, Hank's silhouette sharpening his knife in the lit
// kitchen window (a glint every 3 s), Pip peeking from the pumpkin pile, falling leaves,
// and the hand-lettered logo. PLAY / HOW TO PLAY / SOUND buttons, best line, blinking hint.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var LOGO = 'NOT ON THE MENU';
  var letterRot = [];
  for (var i = 0; i < LOGO.length; i++) letterRot.push((Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.14 - 0.07);
  NOTM.TitleScene = {
    t: 0, buttons: null, best: null, glintT: 0,
    enter: function () {
      NOTM.TitleScene.t = 0;
      NOTM.TitleScene.best = NOTM.Storage.loadBest();
      NOTM.TitleScene.buttons = NOTM.Buttons.create();
      var go = NOTM.TitleScene;
      NOTM.Buttons.add(go.buttons, 490, 470, 300, 64, 'PLAY', function () { NOTM.Scenes.go('run'); });
      NOTM.Buttons.add(go.buttons, 490, 548, 300, 52, 'HOW TO PLAY', function () { NOTM.Scenes.go('howto'); }, { size: 20 });
      NOTM.Buttons.add(go.buttons, 490, 612, 300, 44, NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON', function () {
        NOTM.G.muted = !NOTM.G.muted;
        go.buttons[2].label = NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON';
      }, { size: 18 });
      NOTM.Music.start();
    },
    update: function (dt) {
      var S = NOTM.TitleScene;
      S.t += dt;
      S.glintT += dt;
      NOTM.Buttons.update(S.buttons);
      var input = NOTM.Input;
      if (input.wasPressed('Space') || input.wasPressed('Enter')) NOTM.Scenes.go('run');
      if (input.wasPressed('KeyM')) {
        input.consume('KeyM');
        NOTM.G.muted = !NOTM.G.muted;
        S.buttons[2].label = NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON';
      }
      NOTM.Particles.ambient(NOTM.G.ambientParticles, 2, dt, Math.random);
      NOTM.Particles.update(NOTM.G.ambientParticles, dt);
    },
    draw: function (ctx) {
      var S = NOTM.TitleScene;
      var t = S.t;
      // Dusk sky.
      var sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#5B3A6B'); sky.addColorStop(0.55, '#E8772E'); sky.addColorStop(1, '#F4A6A0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
      // Low sun.
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(1050, 430, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Farmhouse silhouette with a lit kitchen window.
      ctx.fillStyle = '#3D2A22';
      ctx.beginPath(); ctx.moveTo(120, 620); ctx.lineTo(120, 340); ctx.lineTo(330, 240); ctx.lineTo(540, 340); ctx.lineTo(540, 620); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(540, 620); ctx.lineTo(540, 420); ctx.lineTo(700, 420); ctx.lineTo(700, 620); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFF3D6';
      ctx.fillRect(210, 400, 110, 90);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.strokeRect(210, 400, 110, 90);
      ctx.beginPath(); ctx.moveTo(265, 400); ctx.lineTo(265, 490); ctx.moveTo(210, 445); ctx.lineTo(320, 445); ctx.stroke();
      // Hank's silhouette sharpening his knife in the window; glint every 3 s.
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(265, 462, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(248, 476, 34, 14);
      ctx.save();
      ctx.translate(292, 470); ctx.rotate(-0.6 + Math.sin(t * 1.4) * 0.25);
      ctx.fillRect(0, -2, 34, 4);
      ctx.restore();
      if (S.glintT % 3 < 0.25) {
        ctx.save();
        ctx.globalAlpha = 1 - (S.glintT % 3) / 0.25;
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(310, 452); ctx.lineTo(326, 468); ctx.moveTo(326, 452); ctx.lineTo(310, 468); ctx.stroke();
        ctx.restore();
      }
      // Ground + pumpkin pile with Pip peeking out, looking left and right.
      ctx.fillStyle = '#4A3A2A'; ctx.fillRect(0, 620, 1280, 100);
      ctx.fillStyle = '#7A8B3A';
      for (var gx = 0; gx < 1280; gx += 90) { ctx.beginPath(); ctx.moveTo(gx, 620); ctx.lineTo(gx + 12, 600); ctx.lineTo(gx + 24, 620); ctx.fill(); }
      var look = Math.sin(t * 0.7) * 10;
      for (var pi = 0; pi < 4; pi++) {
        var px = 880 + pi * 62, py = 600 - (pi % 2) * 14;
        NOTM.Paper.ellipse(ctx, px, py, 34, 28, 0, '#E8772E', 3);
      }
      // Pip peeking: head + eye above the pumpkins.
      ctx.save();
      ctx.translate(960 + look * 0.4, 556 + Math.sin(t * 2) * 2);
      NOTM.Paper.circle(ctx, 0, 0, 22, '#8A5A3B', 3);
      NOTM.Paper.circle(ctx, 8, -8, 13, '#A8C8E0', 2.5);
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(11 + look * 0.3, -10, 3, 0, Math.PI * 2); ctx.fill();
      NOTM.Paper.poly(ctx, [[18, -8], [30, -4], [18, 0]], '#F2B33D', 2);
      ctx.restore();
      // Falling leaves.
      NOTM.Particles.draw(ctx, NOTM.G.ambientParticles);
      // Logo: hand-lettered, each letter tilted and bobbing gently.
      ctx.save();
      ctx.translate(640, 170);
      var totalW = 0;
      var sizes = 64;
      ctx.font = '900 ' + sizes + 'px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      for (var li = 0; li < LOGO.length; li++) totalW += ctx.measureText(LOGO[li]).width + 2;
      var lx = -totalW / 2;
      for (var lj = 0; lj < LOGO.length; lj++) {
        var ch = LOGO[lj];
        var cw = ctx.measureText(ch).width + 2;
        ctx.save();
        ctx.translate(lx + cw / 2, Math.sin(t * 2 + lj * 0.7) * 4);
        ctx.rotate(letterRot[lj] + Math.sin(t * 1.5 + lj) * 0.02);
        NOTM.Paper.storyText(ctx, ch, 0, 0, sizes, { fill: '#FFF3D6' });
        ctx.restore();
        lx += cw;
      }
      ctx.restore();
      NOTM.Paper.storyText(ctx, "A Turkey's Great Escape", 640, 232, 26, { fill: '#F2B33D', shadow: 'rgba(59,35,20,.6)' });
      // Buttons, best line, blinking hint.
      NOTM.Buttons.draw(ctx, S.buttons);
      ctx.fillStyle = '#FFF3D6';
      ctx.font = '700 17px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      if (S.best.score > 0) ctx.fillText('BEST: ' + S.best.distance.toLocaleString('en-US') + ' m · ' + S.best.score.toLocaleString('en-US') + ' pts', 640, 688);
      if (Math.floor(t * 2) % 2 === 0) {
        ctx.globalAlpha = 0.85;
        NOTM.Paper.storyText(ctx, 'Press SPACE or click PLAY', 640, 440, 20, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.globalAlpha = 1;
      }
      NOTM.PaperGrain.draw(ctx, 0.05);
    }
  };
})();
