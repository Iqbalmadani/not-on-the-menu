// The carving knife Hank throws. It spins with a motion streak, flies at head height
// (slide under it) or feet height (jump over it), and sticks in the ground if it misses.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Knife = {
    create: function (x, y, band) {
      return { x: x, y: y, band: band, vx: 780, rot: 0, vr: 18, state: 'fly', stickT: 0, shaved: false };
    },
    update: function (k, dt) {
      if (k.state === 'fly') {
        k.x += k.vx * dt;
        k.rot += k.vr * dt;
        if (k.x > 1250) { k.state = 'stuck'; k.stickT = 1.4; k.x = 1250; }
      } else {
        k.stickT -= dt;
      }
    },
    hitbox: function (k) { return { x: k.x - 22, y: k.y - 7, w: 44, h: 14 }; },
    draw: function (ctx, k) {
      ctx.save();
      ctx.translate(k.x, k.y);
      if (k.state === 'fly') {
        // Motion streak: translucent blades trailing behind.
        for (var i = 1; i <= 3; i++) {
          ctx.save();
          ctx.globalAlpha = 0.25 - i * 0.06;
          ctx.rotate(k.rot - i * 0.5);
          ctx.fillStyle = '#C8CCD4';
          ctx.fillRect(0, -3, 34, 6);
          ctx.restore();
        }
        ctx.rotate(k.rot);
      } else {
        ctx.rotate(0.7); // stuck at an angle in the dirt
      }
      // Silver blade with a sweeping white glint, wooden handle.
      var g = ctx.createLinearGradient(-20, 0, 24, 0);
      g.addColorStop(0, '#9AA0AA');
      g.addColorStop(0.6, '#E8ECF2');
      g.addColorStop(1, '#C8CCD4');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-20, -5); ctx.lineTo(18, -4); ctx.lineTo(26, 0); ctx.lineTo(18, 4); ctx.lineTo(-20, 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = '#8A5A3B';
      ctx.fillRect(-32, -5, 13, 10);
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.strokeRect(-32, -5, 13, 10);
      ctx.restore();
    }
  };
})();
