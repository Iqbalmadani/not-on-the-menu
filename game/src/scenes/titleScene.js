// Title screen: the farmhouse at dusk, Hank's silhouette sharpening his knife in the lit
// kitchen window (a glint every 3 s), Pip peeking from the pumpkin pile, falling leaves,
// and the hand-lettered logo. PLAY / HOW TO PLAY / SOUND buttons, best line, blinking hint.
//
// The static scenery (sky, sun, house, ground, pumpkins) is pre-rendered once to an
// offscreen canvas at enter(); only the animated bits (Hank's arm, glint, chimney smoke,
// Pip's peek, leaves, logo) are painted every frame — shadowBlur and gradients are
// expensive to rebuild 60 times a second.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var LOGO = 'NOT ON THE MENU';
  var letterRot = [];
  for (var i = 0; i < LOGO.length; i++) letterRot.push((Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.14 - 0.07);
  NOTM.TitleScene = {
    t: 0, buttons: null, best: null, glintT: 0, bg: null,
    enter: function () {
      NOTM.TitleScene.t = 0;
      NOTM.TitleScene.best = NOTM.Storage.loadBest();
      NOTM.TitleScene.buttons = NOTM.Buttons.create();
      var go = NOTM.TitleScene;
      NOTM.Buttons.add(go.buttons, 490, 470, 300, 80, 'PLAY', function () { NOTM.Scenes.go('run'); }, { size: 34 });
      NOTM.Buttons.add(go.buttons, 490, 566, 300, 64, 'HOW TO PLAY', function () { NOTM.Scenes.go('howto'); }, { size: 22 });
      NOTM.Buttons.add(go.buttons, 490, 646, 300, 64, NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON', function () {
        NOTM.G.muted = !NOTM.G.muted;
        go.buttons[2].label = NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON';
      }, { size: 18 });
      NOTM.TitleScene.bg = NOTM.TitleScene.buildBg();
      NOTM.Music.start();
    },
    // Paint the static scenery once: dusk sky, low sun, farmhouse with shingled roof,
    // chimney, door with porch light, lit kitchen window with a warm glow, stone path,
    // ground, grass and the pumpkin pile Pip hides behind.
    buildBg: function () {
      var c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      var ctx = c.getContext('2d');
      var P = NOTM.Paper;
      // Dusk sky.
      var sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#5B3A6B'); sky.addColorStop(0.55, '#E8772E'); sky.addColorStop(1, '#F4A6A0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
      // Low sun.
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(1050, 430, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Farmhouse body.
      ctx.fillStyle = '#3D2A22';
      ctx.beginPath(); ctx.moveTo(120, 620); ctx.lineTo(120, 340); ctx.lineTo(330, 240); ctx.lineTo(540, 340); ctx.lineTo(540, 620); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(540, 620); ctx.lineTo(540, 420); ctx.lineTo(700, 420); ctx.lineTo(700, 620); ctx.closePath(); ctx.fill();
      // Roof shingle lines across the triangle.
      ctx.strokeStyle = 'rgba(255,243,214,.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(246, 280); ctx.lineTo(414, 280); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(204, 300); ctx.lineTo(456, 300); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(162, 320); ctx.lineTo(498, 320); ctx.stroke();
      // Chimney on the right roof slope, with a cap.
      ctx.fillStyle = '#4A3226';
      ctx.fillRect(432, 212, 26, 78);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(432, 212, 26, 78);
      ctx.fillStyle = '#5E4030';
      ctx.fillRect(426, 204, 38, 12);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(426, 204, 38, 12);
      // Warm glow halo around the lit kitchen window, then the window itself.
      var glow = ctx.createRadialGradient(265, 445, 10, 265, 445, 150);
      glow.addColorStop(0, 'rgba(255,220,140,.4)'); glow.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = glow; ctx.fillRect(115, 295, 300, 300);
      ctx.fillStyle = '#FFF3D6';
      ctx.fillRect(210, 400, 110, 90);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.strokeRect(210, 400, 110, 90);
      ctx.beginPath(); ctx.moveTo(265, 400); ctx.lineTo(265, 490); ctx.moveTo(210, 445); ctx.lineTo(320, 445); ctx.stroke();
      // Woodpile + barrel by the house's left wall (the wing's door is behind the
      // buttons, so the visible props live on the open left ground instead).
      ctx.fillStyle = '#6B4129';
      var logs = [[48, 592, 18], [76, 592, 18], [62, 574, 18], [48, 556, 18], [76, 556, 18]];
      for (var lg = 0; lg < logs.length; lg++) {
        ctx.beginPath(); ctx.arc(logs[lg][0], logs[lg][1], logs[lg][2], 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#D8C9A8';
        ctx.beginPath(); ctx.arc(logs[lg][0], logs[lg][1], 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6B4129';
      }
      // Ground + grass tufts.
      ctx.fillStyle = '#4A3A2A'; ctx.fillRect(0, 620, 1280, 100);
      ctx.fillStyle = '#7A8B3A';
      for (var gx = 0; gx < 1280; gx += 90) { ctx.beginPath(); ctx.moveTo(gx, 620); ctx.lineTo(gx + 12, 600); ctx.lineTo(gx + 24, 620); ctx.fill(); }
      // Pumpkin pile Pip hides behind.
      for (var pi = 0; pi < 4; pi++) {
        var px = 880 + pi * 62, py = 600 - (pi % 2) * 14;
        P.ellipse(ctx, px, py, 34, 28, 0, '#E8772E', 3);
      }
      return c;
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
      // Static scenery, pre-rendered.
      ctx.drawImage(S.bg, 0, 0);
      // Chimney smoke: three puffs rising and fading in a loop.
      for (var sm = 0; sm < 3; sm++) {
        var ph = ((t * 0.22 + sm * 0.33) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - ph) * 0.45;
        ctx.fillStyle = '#D8C9A8';
        ctx.beginPath(); ctx.arc(445 + ph * 26, 200 - ph * 90, 8 + ph * 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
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
      // Pip peeking: head + eye above the pumpkins, looking left and right.
      var look = Math.sin(t * 0.7) * 10;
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
      ctx.font = '700 18px "Trebuchet MS", system-ui, sans-serif';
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
