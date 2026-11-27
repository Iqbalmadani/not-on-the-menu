// Papercraft drawing helpers: every shape gets the warm dark-brown outline (#3B2314,
// never pure black) and soft cut-paper drop shadows. Shadows are rendered to offscreen
// canvases by the caller where they would otherwise cost a shadowBlur every frame.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var OUTLINE = '#3B2314';
  var SHADOW = 'rgba(40,20,10,.35)';
  NOTM.Paper = {
    OUTLINE: OUTLINE,
    SHADOW: SHADOW,
    // Fill + outline a path the caller has built. lineWidth defaults to 3.
    fillStroke: function (ctx, fill, lw) {
      ctx.fill();
      ctx.lineWidth = lw || 3;
      ctx.strokeStyle = OUTLINE;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    },
    circle: function (ctx, x, y, r, fill, lw) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    ellipse: function (ctx, x, y, rx, ry, rot, fill, lw) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    rrect: function (ctx, x, y, w, h, r, fill, lw) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    poly: function (ctx, pts, fill, lw) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    // Soft cut-paper shadow for one draw call (use sparingly; pre-render for static art).
    withShadow: function (ctx, fn) {
      ctx.save();
      ctx.shadowColor = SHADOW;
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      fn();
      ctx.restore();
    },
    // Hand-lettered text: cream fill, thick brown outline, orange drop shadow.
    storyText: function (ctx, text, x, y, size, opts) {
      opts = opts || {};
      ctx.save();
      ctx.font = (opts.weight || '900') + ' ' + size + 'px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = opts.baseline || 'middle';
      ctx.shadowColor = opts.shadow || 'rgba(232,119,46,.55)';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 4;
      ctx.lineWidth = Math.max(4, size / 7);
      ctx.strokeStyle = OUTLINE;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = opts.fill || '#FFF3D6';
      ctx.fillText(text, x, y);
      ctx.restore();
    }
  };
})();
