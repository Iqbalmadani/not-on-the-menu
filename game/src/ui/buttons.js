// Paper menu buttons: cream fill, thick brown outline, hover grows 1.06x, press shrinks.
// The loop hands mouse clicks to the active scene's button list.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Buttons = {
    create: function () { return []; },
    add: function (list, x, y, w, h, label, action, opts) {
      list.push({ x: x, y: y, w: w, h: h, label: label, action: action, hover: false, press: false, opts: opts || {} });
      return list[list.length - 1];
    },
    update: function (list) {
      var m = NOTM.Input.mouse;
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        b.hover = m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h;
        if (b.hover && m.clicked) {
          b.press = true;
          NOTM.SFX.click();
          b.action();
        } else if (!m.left) { b.press = false; }
      }
      // A click is one action even when the frame runs several fixed steps.
      m.clicked = null;
    },
    draw: function (ctx, list) {
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var s = b.press ? 0.96 : (b.hover ? 1.06 : 1);
        var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.translate(-cx, -cy);
        NOTM.Paper.rrect(ctx, b.x, b.y, b.w, b.h, 12, b.hover ? '#FFE9B8' : '#FFF3D6', 3);
        NOTM.Paper.storyText(ctx, b.label, cx, cy + 1, b.opts.size || 26, { fill: '#3B2314', shadow: 'rgba(0,0,0,0)' });
        ctx.restore();
      }
    }
  };
})();
