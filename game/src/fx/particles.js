// Particle system: feathers, dust, sparkles and per-zone ambient motes (flour, gold dust,
// leaves, fireflies). One pool, gravity + drag, drawn as small paper shapes.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Particles = {
    create: function () { return []; },
    burst: function (list, x, y, opts) {
      opts = opts || {};
      var n = opts.n || 10;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = (opts.speed || 220) * (0.4 + Math.random() * 0.8);
        list.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.up || 60),
          life: 0, max: (opts.life || 0.8) * (0.6 + Math.random() * 0.7),
          size: (opts.size || 5) * (0.7 + Math.random() * 0.6),
          color: opts.color || '#FFF3D6', grav: opts.grav == null ? 500 : opts.grav,
          drag: opts.drag == null ? 0.6 : opts.drag, rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 10, shape: opts.shape || 'feather'
        });
      }
    },
    dust: function (list, x, y, n) {
      for (var i = 0; i < (n || 4); i++) {
        list.push({
          x: x + (Math.random() - 0.5) * 20, y: y - Math.random() * 6,
          vx: -40 - Math.random() * 60, vy: -20 - Math.random() * 40,
          life: 0, max: 0.5 + Math.random() * 0.3, size: 3 + Math.random() * 4,
          color: '#D8C9A8', grav: -40, drag: 1.2, rot: 0, vr: 0, shape: 'dot'
        });
      }
    },
    sparkle: function (list, x, y, color) {
      for (var i = 0; i < 8; i++) {
        var a = Math.random() * Math.PI * 2;
        list.push({
          x: x, y: y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
          life: 0, max: 0.5, size: 3 + Math.random() * 3,
          color: color || '#F2B33D', grav: 0, drag: 1.5, rot: 0, vr: 0, shape: 'star'
        });
      }
    },
    ambient: function (list, zone, dt, rng) {
      if (Math.random() > dt * 14) return;
      var kinds = ['flour', 'gold', 'leaf', 'firefly'];
      var kind = kinds[zone] || 'leaf';
      var colors = { flour: '#FFF3D6', gold: '#F2B33D', leaf: '#E8772E', firefly: '#D8F7A0' };
      list.push({
        x: 1280 + 10, y: 60 + rng() * 420,
        vx: -30 - rng() * 40, vy: kind === 'leaf' ? 40 + rng() * 40 : (rng() - 0.5) * 20,
        life: 0, max: 6, size: kind === 'firefly' ? 3 : 5 + rng() * 4,
        color: colors[kind], grav: 0, drag: 0, rot: rng() * 6, vr: 1, shape: kind === 'leaf' ? 'feather' : 'dot'
      });
    },
    update: function (list, dt) {
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i];
        p.life += dt;
        if (p.life >= p.max) { list.splice(i, 1); continue; }
        p.vy += p.grav * dt;
        var d = Math.exp(-p.drag * dt);
        p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }
    },
    draw: function (ctx, list) {
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var a = 1 - p.life / p.max;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'feather') {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        } else if (p.shape === 'star') {
          ctx.fillRect(-p.size / 2, -1, p.size, 2);
          ctx.fillRect(-1, -p.size / 2, 2, p.size);
        } else {
          ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
  };
})();
