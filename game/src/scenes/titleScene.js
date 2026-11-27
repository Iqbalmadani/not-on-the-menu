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
      NOTM.Buttons.add(go.buttons, 490, 470, 300, 80, 'PLAY', function () { NOTM.Scenes.go('run'); }, { size: 34 });
      NOTM.Buttons.add(go.buttons, 490, 566, 300, 64, 'HOW TO PLAY', function () { NOTM.Scenes.go('howto'); }, { size: 22 });
      NOTM.Buttons.add(go.buttons, 490, 646, 300, 64, NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON', function () {
        NOTM.G.muted = !NOTM.G.muted;
        go.buttons[2].label = NOTM.G.muted ? 'SOUND: OFF' : 'SOUND: ON';
      }, { size: 18 });
      NOTM.TitleScene.bg = NOTM.TitleScene.buildBg();
      NOTM.Music.start();
    },
    // One pumpkin: 3 rib arcs, highlight, curled stem + vine, darker underside.
    pumpkin: function (ctx, x, y, r, color) {
      var P = NOTM.Paper;
      P.ellipse(ctx, x, y, r, r * 0.82, 0, color, 3);
      // Darker underside.
      ctx.fillStyle = 'rgba(59,35,20,.25)';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.9, r * 0.45, 0, 0, Math.PI); ctx.fill();
      // 3 rib arcs.
      ctx.strokeStyle = 'rgba(59,35,20,.35)'; ctx.lineWidth = 2.5;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.ellipse(x + i * r * 0.45, y, r * 0.45, r * 0.8, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      }
      // Highlight.
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.4, r * 0.25, r * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
      // Curled stem + vine.
      ctx.strokeStyle = '#5E6E2A'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.quadraticCurveTo(x + 6, y - r - 8, x + 14, y - r - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 4, y - r * 0.7); ctx.quadraticCurveTo(x + 18, y - r * 0.6, x + 22, y - r * 0.4); ctx.stroke();
    },
    // Paint the static scenery once: blue-hour sky, farmhouse (two-tone, clapboard,
    // shingles, door + porch lamp + steps, big lit window), white picket fence,
    // hanging signboard, pumpkin mound + hay bale + corn stalks, Pip's tail fan,
    // two-tone grass + dirt path.
    buildBg: function () {
      var c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      var ctx = c.getContext('2d');
      var P = NOTM.Paper;
      // BLUE HOUR sky: navy -> violet -> peach only at the horizon. No sun.
      var sky = ctx.createLinearGradient(0, 0, 0, 620);
      sky.addColorStop(0, '#1F2A4A'); sky.addColorStop(0.6, '#5B3A6B'); sky.addColorStop(1, '#F4A6A0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 620);
      // A few early stars in the navy.
      ctx.fillStyle = 'rgba(255,243,214,.8)';
      var stars = [[80, 60], [200, 40], [700, 50], [900, 80], [1150, 50], [1250, 120], [600, 90], [1000, 130]];
      for (var st = 0; st < stars.length; st++) {
        ctx.beginPath(); ctx.arc(stars[st][0], stars[st][1], 2, 0, Math.PI * 2); ctx.fill();
      }
      // Farmhouse body, two-tone: shaded left (#6B2B25) -> lit right (#C9773A).
      var wall = ctx.createLinearGradient(-30, 0, 470, 0);
      wall.addColorStop(0, '#6B2B25'); wall.addColorStop(0.55, '#8A3A2A'); wall.addColorStop(1, '#C9773A');
      ctx.fillStyle = wall;
      ctx.beginPath(); ctx.moveTo(-30, 600); ctx.lineTo(-30, 340); ctx.lineTo(470, 340); ctx.lineTo(470, 600); ctx.closePath(); ctx.fill();
      // Clapboard lines every 14 px at alpha .25.
      ctx.strokeStyle = 'rgba(59,35,20,.25)'; ctx.lineWidth = 2;
      for (var cl = 354; cl < 600; cl += 14) {
        ctx.beginPath(); ctx.moveTo(-30, cl); ctx.lineTo(470, cl); ctx.stroke();
      }
      // Roof: two-tone shingle rows.
      ctx.fillStyle = '#5E2A1E';
      ctx.beginPath(); ctx.moveTo(-50, 340); ctx.lineTo(220, 220); ctx.lineTo(490, 340); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,214,.25)'; ctx.lineWidth = 3;
      var roofRows = [[-20, 320, 460, 320], [20, 300, 420, 300], [60, 280, 380, 280], [100, 260, 340, 260], [150, 242, 290, 242]];
      for (var rr = 0; rr < roofRows.length; rr++) {
        ctx.beginPath(); ctx.moveTo(roofRows[rr][0], roofRows[rr][1]); ctx.lineTo(roofRows[rr][2], roofRows[rr][3]); ctx.stroke();
      }
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-50, 340); ctx.lineTo(220, 220); ctx.lineTo(490, 340); ctx.stroke();
      // Chimney on the right roof slope, with a cap (sits on the slope, not floating).
      ctx.fillStyle = '#4A3226';
      ctx.fillRect(300, 230, 26, 80);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(300, 230, 26, 80);
      ctx.fillStyle = '#5E4030';
      ctx.fillRect(294, 222, 38, 12);
      ctx.strokeRect(294, 222, 38, 12);
      // Warm glow halo around the lit kitchen window, then the window itself (110 px).
      var glow = ctx.createRadialGradient(135, 445, 10, 135, 445, 170);
      glow.addColorStop(0, 'rgba(255,220,140,.5)'); glow.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = glow; ctx.fillRect(-35, 275, 340, 340);
      ctx.fillStyle = '#FFD27A';
      ctx.fillRect(80, 400, 110, 90);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.strokeRect(80, 400, 110, 90);
      ctx.beginPath(); ctx.moveTo(135, 400); ctx.lineTo(135, 490); ctx.moveTo(80, 445); ctx.lineTo(190, 445); ctx.stroke();
      // Door + porch lamp + 3 steps (right side of the house).
      ctx.fillStyle = '#5E2A1E';
      ctx.fillRect(300, 470, 70, 130);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(300, 470, 70, 130);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(360, 535, 4, 0, Math.PI * 2); ctx.fill();
      // Porch lamp above the door.
      ctx.fillStyle = '#3B2314';
      ctx.fillRect(328, 440, 14, 10);
      ctx.fillStyle = '#FFD27A';
      ctx.beginPath(); ctx.moveTo(326, 450); ctx.lineTo(344, 450); ctx.lineTo(340, 462); ctx.lineTo(330, 462); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
      var lampGlow = ctx.createRadialGradient(335, 456, 4, 335, 456, 40);
      lampGlow.addColorStop(0, 'rgba(255,210,122,.45)'); lampGlow.addColorStop(1, 'rgba(255,210,122,0)');
      ctx.fillStyle = lampGlow; ctx.fillRect(295, 416, 80, 80);
      // 3 steps.
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(290, 600, 90, 12); ctx.fillRect(296, 612, 78, 12); ctx.fillRect(302, 624, 66, 12);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
      ctx.strokeRect(290, 600, 90, 12); ctx.strokeRect(296, 612, 78, 12); ctx.strokeRect(302, 624, 66, 12);
      // White picket fence in front of the house.
      ctx.fillStyle = '#FFF3D6';
      for (var pk = 0; pk < 470; pk += 28) {
        ctx.beginPath(); ctx.moveTo(pk, 600); ctx.lineTo(pk + 5, 560); ctx.lineTo(pk + 10, 560); ctx.lineTo(pk + 15, 548); ctx.lineTo(pk + 20, 560); ctx.lineTo(pk + 25, 560); ctx.lineTo(pk + 25, 600); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.fillStyle = '#FFF3D6';
      ctx.fillRect(0, 572, 470, 6);
      // Ground: 2-tone grass + a dirt path from the door to the bottom edge.
      ctx.fillStyle = '#7A8B3A'; ctx.fillRect(0, 600, 1280, 120);
      ctx.fillStyle = '#5E6E2A'; ctx.fillRect(0, 660, 1280, 60);
      ctx.fillStyle = '#C9A86B';
      ctx.beginPath(); ctx.moveTo(300, 636); ctx.quadraticCurveTo(420, 680, 480, 720); ctx.lineTo(340, 720); ctx.quadraticCurveTo(300, 680, 260, 636); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(59,35,20,.3)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#7A8B3A';
      for (var gx = 0; gx < 1280; gx += 90) { ctx.beginPath(); ctx.moveTo(gx, 620); ctx.lineTo(gx + 12, 600); ctx.lineTo(gx + 24, 620); ctx.fill(); }
      // Hanging wooden signboard behind the buttons (plank + two ropes + grain).
      // Beam at the top, ropes down to the plank.
      ctx.fillStyle = '#6B4129';
      ctx.fillRect(450, 428, 380, 14);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(450, 428, 380, 14);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(520, 442); ctx.lineTo(520, 458); ctx.moveTo(760, 442); ctx.lineTo(760, 458); ctx.stroke();
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(470, 458, 340, 262);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.strokeRect(470, 458, 340, 262);
      ctx.strokeStyle = 'rgba(59,35,20,.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(470, 520); ctx.lineTo(810, 520); ctx.moveTo(470, 590); ctx.lineTo(810, 590); ctx.moveTo(470, 660); ctx.lineTo(810, 660); ctx.stroke();
      // Hay bale + 2 corn stalks behind the pumpkin mound.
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
      // Pip's 7-feather TAIL FAN sticking up behind the pumpkins (signature).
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
      // Pumpkin mound: 12 pumpkins in 3 sizes, 3 rows, hues vary.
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
      // Static scenery, pre-rendered.
      ctx.drawImage(S.bg, 0, 0);
      // Chimney smoke: three puffs rising and fading in a loop.
      for (var sm = 0; sm < 3; sm++) {
        var ph = ((t * 0.22 + sm * 0.33) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - ph) * 0.45;
        ctx.fillStyle = '#D8C9A8';
        ctx.beginPath(); ctx.arc(313 + ph * 26, 218 - ph * 90, 8 + ph * 14, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // Hank's silhouette in the window, 2x bigger, with a visible carving knife;
      // star-glint every 3 s.
      ctx.fillStyle = '#3B2314';
      ctx.beginPath(); ctx.arc(135, 452, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(104, 476, 62, 14);
      // Straw hat brim on the silhouette.
      ctx.fillRect(100, 428, 70, 8);
      ctx.save();
      ctx.translate(162, 462); ctx.rotate(-0.6 + Math.sin(t * 1.4) * 0.25);
      ctx.fillRect(0, -3, 46, 6);
      // The carving knife: blade + handle, clearly visible.
      ctx.fillStyle = '#D8D8D8';
      ctx.beginPath(); ctx.moveTo(46, -3); ctx.lineTo(70, -3); ctx.lineTo(78, 0); ctx.lineTo(70, 3); ctx.lineTo(46, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3B2314';
      ctx.fillRect(38, -3, 10, 6);
      ctx.restore();
      if (S.glintT % 3 < 0.25) {
        ctx.save();
        ctx.globalAlpha = 1 - (S.glintT % 3) / 0.25;
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(196, 430); ctx.lineTo(212, 446); ctx.moveTo(212, 430); ctx.lineTo(196, 446); ctx.stroke();
        ctx.restore();
      }
      // Pip peeking over the pumpkin mound, 3x bigger (head + shoulders ~150 px),
      // eyes glancing LEFT toward the lit window, blink every 3 s, one sweat drop.
      var blink = (t % 3) < 0.15;
      ctx.save();
      ctx.translate(1100, 500 + Math.sin(t * 2) * 2);
      // Shoulders/body behind the mound.
      NOTM.Paper.ellipse(ctx, 0, 60, 70, 46, 0, '#8A5A3B', 3);
      NOTM.Paper.ellipse(ctx, -30, 52, 30, 24, -0.4, '#6B4129', 2.5);
      // Head.
      NOTM.Paper.circle(ctx, 0, 0, 52, '#8A5A3B', 3);
      // Face.
      NOTM.Paper.circle(ctx, -8, -14, 30, '#A8C8E0', 2.5);
      // Eyes glancing LEFT (pupils on the left side).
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
      // Determined brows.
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-28, -34); ctx.lineTo(-12, -30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(18, -34); ctx.stroke();
      // Beak + snood.
      NOTM.Paper.poly(ctx, [[14, -14], [38, -6], [14, 2]], '#F2B33D', 2);
      ctx.fillStyle = '#D9342B';
      ctx.beginPath(); ctx.ellipse(-2, -2, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
      // One sweat drop at the temple.
      ctx.fillStyle = '#A8C8E0';
      ctx.beginPath(); ctx.moveTo(44, -38); ctx.quadraticCurveTo(50, -28, 44, -24); ctx.quadraticCurveTo(38, -28, 44, -38); ctx.fill();
      ctx.restore();
      // Falling leaves.
      NOTM.Particles.draw(ctx, NOTM.G.ambientParticles);
      // Logo: hand-lettered, each letter tilted and bobbing gently. ~62% of the
      // frame width, top center.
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
      // Buttons on the signboard, best line (moved up, clear of the buttons).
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
