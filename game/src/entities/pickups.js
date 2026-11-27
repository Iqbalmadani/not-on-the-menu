// Pickups: corn (+10 x combo), golden feather (restores a feather, or a shield when full),
// pumpkin pie (3 s turbo: smash through obstacles, Hank falls behind), and the fake
// moustache (Pip wears it, Hank stops dead with a "?", meter +40).
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Pickups = {
    create: function (type, x, y) {
      return { type: type, x: x, y: y, bob: Math.random() * 6, got: false };
    },
    update: function (p, dt) { p.bob += dt * 4; },
    hitbox: function (p) {
      // Q3: corn is 34 px on screen, so its hitbox is ~80% of that.
      var s = p.type === 'corn' ? 34 : 44;
      return { x: p.x - s / 2, y: p.y - s / 2, w: s, h: s };
    },
    draw: function (ctx, p) {
      var P = NOTM.Paper;
      var bobY = Math.sin(p.bob) * 5;
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      if (p.type === 'corn') {
        // Q3: 34 px tall ear (was 40).
        P.ellipse(ctx, 0, 0, 10, 17, 0.3, '#F2B33D', 2.5);
        ctx.save(); ctx.fillStyle = '#D8A020';
        for (var i = -1; i <= 1; i++) for (var j = -2; j <= 2; j++) {
          ctx.beginPath(); ctx.arc(i * 5, j * 6, 1.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = '#7A8B3A';
        ctx.beginPath(); ctx.moveTo(-10, 7); ctx.quadraticCurveTo(-17, 19, -12, 22); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, 7); ctx.quadraticCurveTo(17, 19, 12, 22); ctx.closePath(); ctx.fill();
      } else if (p.type === 'feather') {
        ctx.save(); ctx.globalAlpha = 0.35 + 0.2 * Math.sin(p.bob * 2);
        P.circle(ctx, 0, 0, 26, '#F2B33D', 0);
        ctx.restore();
        ctx.rotate(0.5);
        P.ellipse(ctx, 0, 0, 8, 20, 0, '#F2B33D', 2.5);
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
      } else if (p.type === 'pie') {
        P.poly(ctx, [[-20, 10], [20, 10], [0, -16]], '#E8772E', 3);
        ctx.fillStyle = '#C9A86B';
        ctx.fillRect(-20, 6, 40, 8);
        P.circle(ctx, 0, -8, 6, '#FFF3D6', 2);
      } else if (p.type === 'moustache') {
        // Grey handlebar moustache in a sparkle halo — the gag pickup.
        ctx.save(); ctx.globalAlpha = 0.35 + 0.2 * Math.sin(p.bob * 2);
        P.circle(ctx, 0, 0, 26, '#F2B33D', 0);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, 8, 22, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, 8, -22, 0); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  };
})();
