// Papercraft drawing helpers: every shape gets the warm dark-brown outline (#3B2314,
// never pure black) and soft cut-paper drop shadows. Shadows are rendered to offscreen
// canvases by the caller where they would otherwise cost a shadowBlur every frame.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var OUTLINE = '#3B2314';
  var SHADOW = 'rgba(40,20,10,.35)';
  var stickerOn = false;
  NOTM.Paper = {
    OUTLINE: OUTLINE,
    SHADOW: SHADOW,
    // Sticker outline (Q3): wrap a character draw in Paper.sticker and every shape
    sticker: function (fn) {
      stickerOn = true;
      try { fn(); } finally { stickerOn = false; }
    },
    fillStroke: function (ctx, fill, lw) {
      ctx.fill();
      if (stickerOn) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = (lw || 3) + 5;
        ctx.strokeStyle = '#FFF3D6';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      }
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
      NOTM.Paper.rrectPath(ctx, x, y, w, h, r);
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    rrectPath: function (ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    },
    poly: function (ctx, pts, fill, lw) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill; NOTM.Paper.fillStroke(ctx, fill, lw);
    },
    withShadow: function (ctx, fn) {
      ctx.save();
      ctx.shadowColor = SHADOW;
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      fn();
      ctx.restore();
    },
    // 2-tone gradients and tier shading so big flat shapes are never one value.
    shade: function (hex, f) {
      var n = parseInt(hex.slice(1), 16);
      var r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
      var g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
      var b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
      return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    },
    // Q7 typography: 0.06em letter spacing, uppercase, middle baseline, integer coords.
    storyText: function (ctx, text, x, y, size, opts) {
      opts = opts || {};
      ctx.save();
      ctx.font = (opts.weight || '900') + ' ' + size + 'px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = opts.align || 'center';
      ctx.textBaseline = opts.baseline || 'middle';
      ctx.letterSpacing = '0.06em';
      x = Math.round(x); y = Math.round(y);
      ctx.shadowColor = opts.shadow || 'rgba(232,119,46,.55)';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 4;
      if (!opts.noStroke) {
        ctx.lineWidth = opts.strokeW || Math.max(5, size / 7);
        ctx.strokeStyle = opts.stroke || OUTLINE;
        ctx.lineJoin = 'round';
        ctx.strokeText(text, x, y);
      }
      ctx.fillStyle = opts.fill || '#FFF3D6';
      ctx.fillText(text, x, y);
      ctx.restore();
    },
    // Dev bbox check (P4): boxes inside [24..1256]x[24..696], no two intersect.
    checkBoxes: function (b) {
      for (var i = 0; i < b.length; i++) {
        var x = b[i];
        console.assert(x.x >= 24 && x.y >= 24 && x.x + x.w <= 1256 && x.y + x.h <= 696, 'box out: ' + x.l);
        for (var j = i + 1; j < b.length; j++) {
          var c = b[j];
          console.assert(!(x.x < c.x + c.w && x.x + x.w > c.x && x.y < c.y + c.h && x.y + x.h > c.y), 'overlap: ' + x.l + '/' + c.l);
        }
      }
    }
  };
})();
