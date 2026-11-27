// ESCAPED! end screen (Q9 layout): the stats panel lives on the LEFT so the right
// 55% belongs to the payoff — Pip on a real log under the big moon, ringed by the wild
// flock, fireflies glowing. The rank is a medal on the panel's top-right corner; the
// NEW BEST ribbon hangs off the top-left, fully clear of the stat rows.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var PANEL = { x: 60, y: 230, w: 400, h: 330 };
  var FLOCK_TINT = {
    body: '#7A5A6B', wing: '#5E4460', face: '#B8C8D8',
    tail: ['#8A5A6B', '#B5432F', '#7A5A6B', '#8A5A6B', '#B5432F', '#7A5A6B', '#8A5A6B']
  };
  // Wild flock around the log: x, ground y, draw scale (70-130 px tall).
  var FLOCK = [
    { x: 600, y: 624, s: 1.0 }, { x: 690, y: 624, s: 1.25 }, { x: 930, y: 624, s: 1.05 },
    { x: 1010, y: 624, s: 1.35 }, { x: 1100, y: 624, s: 1.1 }, { x: 1190, y: 624, s: 0.95 }
  ];
  NOTM.EscapedScene = {
    stats: null, t: 0, buttons: null, fireflies: null,
    enter: function (stats) {
      var S = NOTM.EscapedScene;
      S.stats = stats;
      S.t = 0;
      S.buttons = NOTM.Buttons.create();
      NOTM.Buttons.add(S.buttons, 60, 600, 240, 64, 'RUN AGAIN', function () { NOTM.Scenes.go('run'); }, { size: 22 });
      NOTM.Buttons.add(S.buttons, 320, 600, 140, 64, 'MENU', function () { NOTM.Scenes.go('title'); }, { size: 22 });
      // 14 fireflies, seeded so the staged screenshot is deterministic.
      var rng = NOTM.RNG.create(7);
      S.fireflies = [];
      for (var i = 0; i < 14; i++) {
        S.fireflies.push({
          x: 540 + rng() * 700, y: 120 + rng() * 460,
          ph: rng() * 6.28, r: 3 + rng() * 3
        });
      }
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
    // 3-tier pine: trunk + three stacked triangles, each tier a shade lighter so
    // the tiers read as separate layers instead of one flat triangle.
    pine: function (ctx, x, baseY, size, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x - size * 0.04, baseY - size * 0.18, size * 0.08, size * 0.18);
      var tiers = [[0.52, 0.30], [0.40, 0.52], [0.28, 0.74]];
      var shades = [0.82, 1.0, 1.18];
      for (var i = 0; i < 3; i++) {
        var w = size * tiers[i][0], topY = baseY - size * tiers[i][1];
        ctx.fillStyle = NOTM.Paper.shade(color, shades[i]);
        ctx.beginPath();
        ctx.moveTo(x - w, baseY - size * (tiers[i][1] - 0.22));
        ctx.lineTo(x, topY);
        ctx.lineTo(x + w, baseY - size * (tiers[i][1] - 0.22));
        ctx.closePath(); ctx.fill();
      }
    },
    draw: function (ctx) {
      var S = NOTM.EscapedScene;
      var st = S.stats || { distance: 2000, corn: 0, shaves: 0, time: 120, score: 0, rank: 'C', newBest: false };
      // Night forest sky + big moon (r 120) with halo + 4 craters.
      var sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#1F2A4A'); sky.addColorStop(1, '#5B3A6B');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
      var halo = ctx.createRadialGradient(1080, 150, 60, 1080, 150, 260);
      halo.addColorStop(0, 'rgba(255,243,214,.35)'); halo.addColorStop(1, 'rgba(255,243,214,0)');
      ctx.fillStyle = halo; ctx.fillRect(820, -110, 520, 520);
      ctx.fillStyle = '#FFF3D6';
      ctx.beginPath(); ctx.arc(1080, 150, 120, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#D8C9A8';
      var craters = [[1030, 110, 16], [1120, 180, 20], [1060, 210, 12], [1140, 110, 10]];
      for (var ci = 0; ci < craters.length; ci++) {
        ctx.beginPath(); ctx.arc(craters[ci][0], craters[ci][1], craters[ci][2], 0, Math.PI * 2); ctx.fill();
      }
      // Pines: far layer (small, hazy) + pale blue fog + near layer (tall, dark).
      for (var fx = 40; fx < 1280; fx += 170) S.pine(ctx, fx, 624, 190, '#3A3260');
      var fog = ctx.createLinearGradient(0, 300, 0, 624);
      fog.addColorStop(0, 'rgba(168,200,224,0)'); fog.addColorStop(1, 'rgba(168,200,224,.28)');
      ctx.fillStyle = fog; ctx.fillRect(0, 300, 1280, 324);
      for (var nx = -20; nx < 1300; nx += 260) S.pine(ctx, nx, 624, 300, '#241E3A');
      // Ground: moss/grass gradient + tufts (not a flat brown band).
      var gnd = ctx.createLinearGradient(0, 624, 0, 720);
      gnd.addColorStop(0, '#5E7A2A'); gnd.addColorStop(1, '#3A4A1A');
      ctx.fillStyle = gnd; ctx.fillRect(0, 624, 1280, 96);
      ctx.fillStyle = '#7A8B3A';
      for (var gx = 0; gx < 1280; gx += 70) {
        ctx.beginPath(); ctx.moveTo(gx, 624); ctx.lineTo(gx + 8, 606); ctx.lineTo(gx + 16, 624); ctx.fill();
      }
      // The log Pip stands on: real log with rings on the cut end + moss.
      ctx.save();
      ctx.translate(800, 600);
      ctx.fillStyle = '#8A5A3B';
      ctx.beginPath(); ctx.roundRect(-160, 0, 320, 30, 14); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#C9A86B';
      ctx.beginPath(); ctx.ellipse(160, 15, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(160, 15, 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(160, 15, 4, 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#7A8B3A';
      ctx.beginPath(); ctx.ellipse(-100, 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(40, 1, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Wild flock around the log (Pip's own routine, plum tint, tail fans flared).
      for (var f = 0; f < FLOCK.length; f++) {
        var fl = FLOCK[f];
        ctx.save();
        ctx.translate(fl.x, fl.y);
        ctx.scale(fl.s, fl.s);
        NOTM.Pip.draw(ctx, {
          x: 0, y: 0, state: 'run', squash: 1, phase: S.t * 2 + f * 1.3,
          onGround: true, invT: 0, spinT: 0, flapT: 0, glide: false,
          tint: FLOCK_TINT, fanFlare: true
        }, { moustache: false });
        ctx.restore();
      }
      // Pip on the log, 170 px tall, tail fan flared, wing up, big grin.
      ctx.save();
      ctx.translate(800, 600);
      ctx.scale(2.4, 2.4);
      NOTM.Pip.draw(ctx, {
        x: 0, y: 0, state: 'flap', squash: 1, phase: S.t * 4,
        onGround: true, invT: 0, spinT: 0, flapT: 0.3, glide: false,
        fanFlare: true, grin: true
      }, { moustache: false });
      ctx.restore();
      // 14 fireflies with real glow.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var fi = 0; fi < S.fireflies.length; fi++) {
        var ff = S.fireflies[fi];
        var fy = ff.y + Math.sin(S.t * 0.8 + ff.ph) * 14;
        var fx2 = ff.x + Math.cos(S.t * 0.5 + ff.ph) * 18;
        var pulse = 0.5 + 0.5 * Math.sin(S.t * 2 + ff.ph * 3);
        var gl = ctx.createRadialGradient(fx2, fy, 0, fx2, fy, 22);
        gl.addColorStop(0, 'rgba(216,247,160,' + (0.55 * pulse).toFixed(3) + ')');
        gl.addColorStop(1, 'rgba(216,247,160,0)');
        ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(fx2, fy, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D8F7A0';
        ctx.beginPath(); ctx.arc(fx2, fy, ff.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // ESCAPED! stamp above the panel, with scale-bounce.
      var stampT = NOTM.Tween.clamp(S.t / 0.5, 0, 1);
      var stampS = NOTM.Tween.easeOutBack(stampT);
      ctx.save();
      ctx.translate(260, 145);
      ctx.scale(stampS, stampS);
      ctx.rotate(-0.04);
      NOTM.Paper.storyText(ctx, 'ESCAPED!', 0, 0, 84, { fill: '#7FB069' });
      ctx.restore();
      NOTM.Paper.storyText(ctx, 'Pip made it to the flock!', 260, 215, 20, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
      // Stats panel, LEFT.
      NOTM.Paper.rrect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16, 'rgba(255,243,214,.95)', 3);
      ctx.fillStyle = '#3B2314';
      ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      var rows = [
        ['Distance', st.distance.toLocaleString('en-US') + ' m'],
        ['Corn', String(st.corn)],
        ['Close shaves', String(st.shaves)],
        ['Time', Math.floor(st.time / 60) + ':' + String(Math.floor(st.time % 60)).padStart(2, '0')],
        ['Score', st.score.toLocaleString('en-US')]
      ];
      for (var i = 0; i < rows.length; i++) {
        ctx.fillText(rows[i][0], PANEL.x + 32, 292 + i * 44);
        ctx.textAlign = 'right';
        ctx.fillText(rows[i][1], PANEL.x + PANEL.w - 32, 292 + i * 44);
        ctx.textAlign = 'left';
      }
      // RANK medal: a 110 px round medal overlapping the panel's top-right corner.
      ctx.save();
      ctx.translate(PANEL.x + PANEL.w, PANEL.y);
      ctx.fillStyle = '#F2B33D';
      ctx.beginPath(); ctx.arc(0, 0, 55, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#B5432F';
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 2; ctx.stroke();
      NOTM.Paper.storyText(ctx, st.rank, 0, 2, 52, { fill: '#FFF3D6' });
      ctx.restore();
      // NEW BEST ribbon off the panel's top-LEFT corner, rotated -8 deg, clear of the rows.
      if (st.newBest) {
        var ribX = PANEL.x, ribY = PANEL.y;
        ctx.save();
        ctx.translate(ribX, ribY);
        ctx.rotate(-8 * Math.PI / 180);
        NOTM.Paper.rrect(ctx, -70, -18, 140, 36, 8, '#E8772E', 2.5);
        NOTM.Paper.storyText(ctx, 'NEW BEST!', 0, 1, 20, { fill: '#FFF3D6', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
        // Dev-mode bbox assertion: the ribbon must not overlap any stat row.
        if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('dev')) {
          var ribBottom = ribY + 26; // 18 half-height + rotation slack
          var firstRowTop = 292 - 16;
          console.assert(ribBottom < firstRowTop, 'NEW BEST ribbon overlaps the stat rows');
        }
      }
      NOTM.Particles.draw(ctx, NOTM.G.ambientParticles);
      NOTM.Buttons.draw(ctx, S.buttons);
      NOTM.PaperGrain.draw(ctx, 0.10);
    }
  };
})();
