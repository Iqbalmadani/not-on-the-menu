// Title screen (Q6): blue-hour sky, three columns — the farmhouse LEFT bleeding off
// the edge, the menu (buttons on a hanging wooden signboard) CENTER, the pumpkin
// patch + a 3x bigger Pip RIGHT bleeding off — and the warm lit window as the
// strongest contrast in the frame. No sun (saved for the cornfield).
//
// The static scenery (sky, house, fence, signboard, pumpkin mound, tail fan, ground)
// is pre-rendered once to an offscreen canvas at enter(); only the animated bits
// (Hank's arm, glint, chimney smoke, Pip's peek + blink + sweat drop, leaves, logo)
// are painted every frame.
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
      NOTM.Buttons.add(go.buttons, 490, 440, 300, 80, 'PLAY', function () { NOTM.Scenes.go('run'); }, { size: 34 });
      NOTM.Buttons.add(go.buttons, 490, 536, 300, 64, 'HOW TO PLAY', function () { NOTM.Scenes.go('howto'); }, { size: 22 });
      NOTM.Buttons.add(go.buttons, 490, 616, 300, 64, NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON', function () {
        NOTM.G.muted = !NOTM.G.muted;
        go.buttons[2].label = NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON';
      }, { size: 18 });
      NOTM.TitleScene.bg = NOTM.TitleScene.buildBg();
      NOTM.Music.start();
    },
    pumpkin: function (ctx, x, y, r, color) {
      var P = NOTM.Paper;
      P.ellipse(ctx, x, y, r, r * 0.82, 0, color, 3);
      ctx.fillStyle = 'rgba(59,35,20,.25)';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.9, r * 0.45, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(59,35,20,.35)'; ctx.lineWidth = 2.5;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.ellipse(x + i * r * 0.45, y, r * 0.45, r * 0.8, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.4, r * 0.25, r * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5E6E2A'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.quadraticCurveTo(x + 6, y - r - 8, x + 14, y - r - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 4, y - r * 0.7); ctx.quadraticCurveTo(x + 18, y - r * 0.6, x + 22, y - r * 0.4); ctx.stroke();
    },
    buildBg: function () {
      var c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      var ctx = c.getContext('2d');
      var P = NOTM.Paper;
      var sky = ctx.createLinearGradient(0, 0, 0, 620);
      sky.addColorStop(0, '#1F2A4A'); sky.addColorStop(0.6, '#5B3A6B'); sky.addColorStop(1, '#F4A6A0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 620);
      ctx.fillStyle = 'rgba(255,243,214,.8)';
      var stars = [[80, 60], [200, 40], [700, 50], [900, 80], [1150, 50], [1250, 120], [600, 90], [1000, 130]];
      for (var st = 0; st < stars.length; st++) {
        ctx.beginPath(); ctx.arc(stars[st][0], stars[st][1], 2, 0, Math.PI * 2); ctx.fill();
      }
      var wall = ctx.createLinearGradient(-30, 0, 470, 0);
      wall.addColorStop(0, '#6B2B25'); wall.addColorStop(0.55, '#8A3A2A'); wall.addColorStop(1, '#C9773A');
      ctx.fillStyle = wall;
      ctx.beginPath(); ctx.moveTo(-30, 600); ctx.lineTo(-30, 340); ctx.lineTo(470, 340); ctx.lineTo(470, 600); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(59,35,20,.25)'; ctx.lineWidth = 2;
      for (var cl = 354; cl < 600; cl += 14) {
        ctx.beginPath(); ctx.moveTo(-30, cl); ctx.lineTo(470, cl); ctx.stroke();
      }
      ctx.fillStyle = '#5E2A1E';
      ctx.beginPath(); ctx.moveTo(-50, 340); ctx.lineTo(220, 220); ctx.lineTo(490, 340); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,214,.25)'; ctx.lineWidth = 3;
      var roofRows = [[-20, 320, 460, 320], [20, 300, 420, 300], [60, 280, 380, 280], [100, 260, 340, 260], [150, 242, 290, 242]];
      for (var rr = 0; rr < roofRows.length; rr++) {
        ctx.beginPath(); ctx.moveTo(roofRows[rr][0], roofRows[rr][1]); ctx.lineTo(roofRows[rr][2], roofRows[rr][3]); ctx.stroke();
      }
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-50, 340); ctx.lineTo(220, 220); ctx.lineTo(490, 340); ctx.stroke();
      ctx.fillStyle = '#4A3226';
      ctx.fillRect(300, 230, 26, 80);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(300, 230, 26, 80);
      ctx.fillStyle = '#5E4030';
      ctx.fillRect(294, 222, 38, 12);
      ctx.strokeRect(294, 222, 38, 12);
      // Window 150x120 (P4): the warm lit window, Hank's silhouette big inside it.
      var glow = ctx.createRadialGradient(155, 460, 10, 155, 460, 170);
      glow.addColorStop(0, 'rgba(255,220,140,.5)'); glow.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = glow; ctx.fillRect(-15, 290, 340, 340);
      ctx.fillStyle = '#FFD27A';
      ctx.fillRect(80, 400, 150, 120);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.strokeRect(80, 400, 150, 120);
      ctx.beginPath(); ctx.moveTo(155, 400); ctx.lineTo(155, 520); ctx.moveTo(80, 460); ctx.lineTo(230, 460); ctx.stroke();
      ctx.fillStyle = '#5E2A1E';
      ctx.fillRect(300, 470, 70, 130);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(300, 470, 70, 130);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(360, 535, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3B2314';
      ctx.fillRect(328, 440, 14, 10);
      ctx.fillStyle = '#FFD27A';
      ctx.beginPath(); ctx.moveTo(326, 450); ctx.lineTo(344, 450); ctx.lineTo(340, 462); ctx.lineTo(330, 462); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
      var lampGlow = ctx.createRadialGradient(335, 456, 4, 335, 456, 40);
      lampGlow.addColorStop(0, 'rgba(255,210,122,.45)'); lampGlow.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.fillStyle = lampGlow; ctx.fillRect(295, 416, 80, 80);
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(290, 600, 90, 12); ctx.fillRect(296, 612, 78, 12); ctx.fillRect(302, 624, 66, 12);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
      ctx.strokeRect(290, 600, 90, 12); ctx.strokeRect(296, 612, 78, 12); ctx.strokeRect(302, 624, 66, 12);
      ctx.fillStyle = '#FFF3D6';
      for (var pk = 0; pk < 470; pk += 28) {
        ctx.beginPath(); ctx.moveTo(pk, 600); ctx.lineTo(pk + 5, 560); ctx.lineTo(pk + 10, 560); ctx.lineTo(pk + 15, 548); ctx.lineTo(pk + 20, 560); ctx.lineTo(pk + 25, 560); ctx.lineTo(pk + 25, 600); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.fillStyle = '#FFF3D6';
      ctx.fillRect(0, 572, 470, 6);
      ctx.fillStyle = '#7A8B3A'; ctx.fillRect(0, 600, 1280, 120);
      ctx.fillStyle = '#5E6E2A'; ctx.fillRect(0, 660, 1280, 60);
      ctx.fillStyle = '#C9A86B';
      ctx.beginPath(); ctx.moveTo(300, 636); ctx.quadraticCurveTo(420, 680, 480, 720); ctx.lineTo(340, 720); ctx.quadraticCurveTo(300, 680, 260, 636); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(59,35,20,.3)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#7A8B3A';
      for (var gx = 0; gx < 1280; gx += 90) { ctx.beginPath(); ctx.moveTo(gx, 620); ctx.lineTo(gx + 12, 600); ctx.lineTo(gx + 24, 620); ctx.fill(); }
      // Signboard (P4): beam = board width + 12 (352), whole sign lifted 30 px so
      // its base sits on the grass (y 690) with a contact shadow + 2 grass tufts.
      ctx.fillStyle = '#6B4129';
      ctx.fillRect(464, 398, 352, 14);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(464, 398, 352, 14);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(520, 412); ctx.lineTo(520, 428); ctx.moveTo(760, 412); ctx.lineTo(760, 428); ctx.stroke();
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(470, 428, 340, 262);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(470, 428, 340, 262);
      ctx.strokeStyle = 'rgba(59,35,20,.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(470, 490); ctx.lineTo(810, 490); ctx.moveTo(470, 560); ctx.lineTo(810, 560); ctx.moveTo(470, 630); ctx.lineTo(810, 630); ctx.stroke();
      ctx.fillStyle = 'rgba(59,35,20,.35)';
      ctx.beginPath(); ctx.ellipse(640, 692, 180, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7A8B3A';
      for (var gt = 0; gt < 2; gt++) {
        var gx2 = gt === 0 ? 500 : 780;
        ctx.beginPath(); ctx.moveTo(gx2, 692); ctx.lineTo(gx2 + 6, 676); ctx.lineTo(gx2 + 12, 692); ctx.fill();
      }
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.ellipse(960, 540, 70, 40, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(59,35,20,.4)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(900, 540); ctx.lineTo(1020, 540); ctx.moveTo(960, 505); ctx.lineTo(960, 575); ctx.stroke();
      for (var cs = 0; cs < 2; cs++) {
        var cx = cs === 0 ? 915 : 1265;
        ctx.strokeStyle = '#5E6E2A'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx, 600); ctx.quadraticCurveTo(cx + 8, 500, cx - 4, 420); ctx.stroke();
        ctx.fillStyle = '#7A8B3A';
        ctx.beginPath(); ctx.ellipse(cx - 20, 470, 26, 8, -0.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 22, 500, 26, 8, 0.6, 0, Math.PI * 2); ctx.fill();
      }
      var tailCols = ['#B5432F', '#F2B33D', '#8A5A3B', '#B5432F', '#F2B33D', '#8A5A3B', '#B5432F'];
      for (var tf = 0; tf < 7; tf++) {
        var ang = (-70 + tf * 23) * Math.PI / 180;
        ctx.save();
        ctx.translate(1100, 520);
        ctx.rotate(ang);
        ctx.fillStyle = tailCols[tf];
        ctx.beginPath(); ctx.ellipse(0, -70, 14, 62, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#FFF3D6';
        ctx.beginPath(); ctx.ellipse(0, -118, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      var S = NOTM.TitleScene;
      var hues = ['#E8772E', '#D9642A', '#F2B33D'];
      var mound = [
        [920, 585, 46], [1010, 590, 48], [1100, 592, 46], [1190, 590, 48], [1255, 585, 44],
        [965, 545, 36], [1055, 548, 38], [1145, 545, 36], [1235, 545, 34],
        [1010, 512, 28], [1100, 510, 30], [1190, 512, 28]
      ];
      for (var mi = 0; mi < mound.length; mi++) {
        S.pumpkin(ctx, mound[mi][0], mound[mi][1], mound[mi][2], hues[mi % 3]);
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
      ctx.drawImage(S.bg, 0, 0);
      for (var sm = 0; sm < 3; sm++) {
        var ph = ((t * 0.22 + sm * 0.33) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - ph) * 0.45;
        ctx.fillStyle = '#D8C9A8';
        ctx.beginPath(); ctx.arc(313 + ph * 26, 218 - ph * 90, 8 + ph * 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Hank's silhouette in the window (P4): ~1.8x bigger — hat brim, curled
      // moustache profile, a raised knife with a 16 px glint star. The knife joke
      // must read at thumbnail size.
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(150, 468, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(100, 505, 100, 15);
      ctx.fillRect(95, 420, 110, 10);
      ctx.beginPath(); ctx.ellipse(150, 420, 30, 14, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(128, 484, 16, 8, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(172, 484, 16, 8, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(190, 500); ctx.lineTo(205, 450); ctx.stroke();
      ctx.strokeStyle = '#D8D8D8'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(205, 450); ctx.lineTo(218, 406); ctx.stroke();
      ctx.restore();
      if (S.glintT % 3 < 0.25) {
        ctx.save();
        ctx.globalAlpha = 1 - (S.glintT % 3) / 0.25;
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(218, 397); ctx.lineTo(218, 413); ctx.moveTo(210, 405); ctx.lineTo(226, 405); ctx.stroke();
        ctx.restore();
      }
      var blink = (t % 3) < 0.15;
      ctx.save();
      ctx.translate(1100, 500 + Math.sin(t * 2) * 2);
      NOTM.Paper.ellipse(ctx, 0, 60, 70, 46, 0, '#8A5A3B', 3);
      NOTM.Paper.ellipse(ctx, -30, 52, 30, 24, -0.4, '#6B4129', 2.5);
      NOTM.Paper.circle(ctx, 0, 0, 52, '#8A5A3B', 3);
      NOTM.Paper.circle(ctx, -8, -14, 30, '#A8C8E0', 2.5);
      if (blink) {
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-26, -22); ctx.lineTo(-14, -22); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(16, -22); ctx.stroke();
      } else {
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(-20, -22, 9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, -22, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.arc(-24, -22, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -22, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath(); ctx.arc(-26, -25, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -25, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-28, -34); ctx.lineTo(-12, -30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(18, -34); ctx.stroke();
      NOTM.Paper.poly(ctx, [[14, -14], [38, -6], [14, 2]], '#F2B33D', 2);
      ctx.fillStyle = '#D9342B';
      ctx.beginPath(); ctx.ellipse(-2, -2, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#A8C8E0';
      ctx.beginPath(); ctx.moveTo(44, -38); ctx.quadraticCurveTo(50, -28, 44, -24); ctx.quadraticCurveTo(38, -28, 44, -38); ctx.fill();
      ctx.restore();
      NOTM.Particles.draw(ctx, NOTM.G.ambientParticles);
      ctx.save();
      ctx.translate(640, 150);
      var totalW = 0;
      var sizes = 84;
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
      NOTM.Paper.storyText(ctx, "A Turkey's Great Escape", 640, 222, 26, { fill: '#F2B33D', shadow: 'rgba(59,35,20,.6)' });
      NOTM.Buttons.draw(ctx, S.buttons);
      if (S.best.score > 0) {
        ctx.fillStyle = '#FFF3D6';
        ctx.font = '700 18px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BEST: ' + S.best.distance.toLocaleString('en-US') + ' m · ' + S.best.score.toLocaleString('en-US') + ' pts', 640, 300);
      }
      NOTM.PaperGrain.draw(ctx, 0.10);
    }
  };
})();
