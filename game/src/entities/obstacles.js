// Generic obstacles: every zone's hazards in one table. Kinds: 'jump' (clear it in the
// air), 'slide' (duck under it), 'mud' (slows you, feeds Hank), 'crosser' (walks across
// the lane), 'diver' (swoops to head height), 'river' (water gap with stepping stones).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var DEFS = {
    sack:      { w: 60, h: 70, kind: 'jump' },
    pin:       { w: 80, h: 30, kind: 'jump', roll: true },
    hay:       { w: 90, h: 80, kind: 'jump' },
    fence:     { w: 40, h: 90, kind: 'jump' },
    mud:       { w: 140, h: 16, kind: 'mud' },
    chicken:   { w: 50, h: 45, kind: 'crosser' },
    tire:      { w: 70, h: 70, kind: 'jump' },
    pumpkin:   { w: 70, h: 60, kind: 'jump' },
    scarecrow: { w: 60, h: 130, kind: 'jump' },
    pipe:      { w: 120, h: 40, kind: 'jump' },
    crow:      { w: 60, h: 40, kind: 'diver' },
    log:       { w: 130, h: 50, kind: 'jump' },
    river:     { w: 200, h: 20, kind: 'river' },
    roots:     { w: 80, h: 40, kind: 'jump' },
    pot:       { w: 90, h: 140, kind: 'slide' }
  };
  NOTM.Obstacles = {
    defs: DEFS,
    create: function (type, x, rng) {
      var d = DEFS[type];
      return { type: type, x: x, w: d.w, h: d.h, kind: d.kind, roll: !!d.roll,
        phase: rng ? rng() * 6 : 0, rot: 0, diveT: 0, yOff: type === 'crow' ? -260 : 0 };
    },
    update: function (o, dt, speed) {
      o.phase += dt * 6;
      if (o.roll) o.rot -= (speed * 24 / (o.h / 2)) * dt;
      if (o.type === 'chicken') o.yOff = Math.abs(Math.sin(o.phase)) * -8;
      if (o.type === 'crow') {
        // Dive from the sky to head height, then cruise left.
        if (o.yOff < -100) o.yOff += 260 * dt;
        else o.yOff = Math.min(20, o.yOff + 40 * dt);
      }
    },
    hitbox: function (o) {
      var GY = NOTM.C.GROUND_Y;
      if (o.type === 'pot') return { x: o.x - o.w / 2, y: GY - 90, w: o.w, h: 40 };
      if (o.type === 'river') return { x: o.x - o.w / 2, y: GY - 4, w: o.w, h: 8 };
      if (o.type === 'crow') return { x: o.x - o.w / 2, y: GY - 100 + o.yOff, w: o.w, h: o.h };
      return { x: o.x - o.w / 2, y: GY - o.h, w: o.w, h: o.h };
    },
    draw: function (ctx, o) {
      var P = NOTM.Paper;
      var GY = NOTM.C.GROUND_Y;
      var x = o.x, w = o.w, h = o.h;
      ctx.save();
      ctx.translate(x, GY);
      switch (o.type) {
        case 'sack':
          P.poly(ctx, [[-w / 2, 0], [-w / 2 + 6, -h], [w / 2 - 6, -h], [w / 2, 0]], '#D8C9A8', 3);
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -h + 12); ctx.lineTo(w / 2 - 8, -h + 12); ctx.stroke();
          break;
        case 'pin':
          ctx.save(); ctx.translate(0, -h / 2); ctx.rotate(o.rot);
          P.rrect(ctx, -w / 2, -10, w, 20, 10, '#C9A86B', 3);
          ctx.fillStyle = '#8A5A3B';
          ctx.fillRect(-w / 2 - 8, -4, 8, 8); ctx.fillRect(w / 2, -4, 8, 8);
          ctx.restore();
          break;
        case 'hay':
          P.ellipse(ctx, 0, -h / 2, w / 2, h / 2, 0, '#F2B33D', 3);
          ctx.save(); ctx.strokeStyle = '#B5432F'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -h / 2); ctx.lineTo(w / 2 - 8, -h / 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -h + 6); ctx.lineTo(0, -6); ctx.stroke();
          ctx.restore();
          break;
        case 'fence':
          ctx.fillStyle = '#8A5A3B';
          ctx.fillRect(-w / 2, -h, 8, h); ctx.fillRect(w / 2 - 8, -h, 8, h);
          P.rrect(ctx, -w / 2 - 6, -h + 8, w + 12, 10, 4, '#A8763E', 2.5);
          P.rrect(ctx, -w / 2 - 6, -h + 44, w + 12, 10, 4, '#A8763E', 2.5);
          break;
        case 'mud':
          ctx.fillStyle = '#6B4A2F';
          ctx.beginPath(); ctx.ellipse(0, -4, w / 2, 10, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = 'rgba(255,243,214,.35)';
          ctx.beginPath(); ctx.ellipse(-w / 4, -6, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
          break;
        case 'chicken': {
          var bob = Math.sin(o.phase * 2) * 4;
          P.ellipse(ctx, 0, -22 + bob, 22, 18, 0, '#FFF3D6', 3);
          P.circle(ctx, 16, -38 + bob, 10, '#FFF3D6', 2.5);
          ctx.fillStyle = '#D9342B';
          ctx.beginPath(); ctx.moveTo(14, -48 + bob); ctx.lineTo(14, -52 + bob); ctx.lineTo(18, -48 + bob); ctx.closePath(); ctx.fill();
          P.poly(ctx, [[24, -40 + bob], [32, -37 + bob], [24, -34 + bob]], '#F2B33D', 2);
          ctx.strokeStyle = '#F2B33D'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-6 + Math.sin(o.phase) * 8, 0); ctx.stroke();
          break;
        }
        case 'tire':
          ctx.fillStyle = '#2E2A2A';
          ctx.beginPath(); ctx.arc(0, -h / 2, h / 2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#8A8B8A';
          ctx.beginPath(); ctx.arc(0, -h / 2, h / 4, 0, Math.PI * 2); ctx.fill();
          break;
        case 'pumpkin':
          P.ellipse(ctx, 0, -h / 2, w / 2, h / 2, 0, '#E8772E', 3);
          ctx.save(); ctx.strokeStyle = '#B5432F'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(0, -h / 2, w / 4, h / 2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = '#7A8B3A'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(4, -h - 12, 10, -h - 10); ctx.stroke();
          break;
        case 'scarecrow':
          ctx.fillStyle = '#8A5A3B';
          ctx.fillRect(-4, -h, 8, h);
          ctx.fillRect(-26, -h + 26, 52, 8);
          P.circle(ctx, 0, -h - 2, 14, '#F2B33D', 3);
          ctx.fillStyle = '#B5432F';
          ctx.beginPath(); ctx.moveTo(-16, -h - 12); ctx.lineTo(16, -h - 12); ctx.lineTo(0, -h - 26); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
          break;
        case 'pipe':
          P.rrect(ctx, -w / 2, -h, w, h, 12, '#7A8B8A', 3);
          ctx.fillStyle = 'rgba(255,255,255,.25)';
          ctx.fillRect(-w / 2 + 6, -h + 6, w - 12, 6);
          break;
        case 'crow':
          ctx.translate(0, o.yOff);
          ctx.fillStyle = '#2E2A2A';
          ctx.beginPath(); ctx.ellipse(0, -78, 26, 12, -0.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(22, -82); ctx.lineTo(34, -78); ctx.lineTo(22, -74); ctx.closePath(); ctx.fill();
          ctx.save(); ctx.translate(-8, -84);
          ctx.rotate(Math.sin(o.phase * 3) * 0.7 - 0.5);
          ctx.beginPath(); ctx.ellipse(-12, 0, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#F2B33D';
          ctx.beginPath(); ctx.arc(18, -82, 2.5, 0, Math.PI * 2); ctx.fill();
          break;
        case 'log':
          ctx.save(); ctx.rotate(0.02);
          P.rrect(ctx, -w / 2, -h, w, h, 20, '#8A5A3B', 3);
          ctx.fillStyle = '#D8C9A8';
          ctx.beginPath(); ctx.arc(w / 2, -h / 2, h / 2 - 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#8A5A3B'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(w / 2, -h / 2, h / 4, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
          break;
        case 'river': {
          ctx.fillStyle = '#3E8E8A';
          ctx.beginPath(); ctx.ellipse(0, 0, w / 2, 12, 0, 0, Math.PI); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.4)';
          ctx.beginPath(); ctx.ellipse(-w / 4, -2, 20, 3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(w / 5, -4, 16, 3, 0, 0, Math.PI * 2); ctx.fill();
          // Stepping stones.
          ctx.fillStyle = '#9A9A8A';
          ctx.beginPath(); ctx.arc(-w / 4, -8, 12, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(w / 4, -8, 12, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(-w / 4, -8, 12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(w / 4, -8, 12, 0, Math.PI * 2); ctx.stroke();
          break;
        }
        case 'roots':
          ctx.strokeStyle = '#6B4129'; ctx.lineWidth = 8; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w / 4, -h, 0, -h / 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.quadraticCurveTo(w / 4, -h - 6, 0, -h / 2); ctx.stroke();
          break;
        case 'pot': {
          // Ducking pan (Q4): a big copper pot hanging close to the foreground —
          // bigger and nearer than the background pots, so it reads as a hazard.
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(0, -260); ctx.lineTo(0, -110); ctx.stroke();
          var potG = ctx.createLinearGradient(-w / 2, -110, w / 2, -110);
          potG.addColorStop(0, '#C9773A'); potG.addColorStop(1, '#8A4B24');
          ctx.fillStyle = potG;
          ctx.beginPath(); ctx.ellipse(0, -70, w / 2, 40, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3.5; ctx.stroke();
          ctx.fillStyle = '#5A3418';
          ctx.beginPath(); ctx.ellipse(0, -104, w / 2 - 8, 10, 0, 0, Math.PI); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, -70, w / 2 - 10, -2.5, -1.1); ctx.stroke();
          ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(w / 2, -80); ctx.quadraticCurveTo(w / 2 + 18, -70, w / 2, -58); ctx.stroke();
          break;
        }
        default:
          break;
      }
      ctx.restore();
    }
  };
})();
