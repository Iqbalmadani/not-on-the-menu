// Paper menu buttons (Q7): cream fill, 3 px brown outline, radius 14, white top
// highlight, 5 px "paper thickness" shadow underneath. Dark text on cream with NO
// stroke (the stroke is what made button text mushy). PLAY 34 px / 80 tall, secondary
// 22-24 px / 64 tall; width auto-fits text + 72 px padding when opts.autoW is set.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var meas = null;
  function measureCtx() {
    if (!meas) meas = document.createElement('canvas').getContext('2d');
    return meas;
  }
  NOTM.Buttons = {
    create: function () { return []; },
    add: function (list, x, y, w, h, label, action, opts) {
      opts = opts || {};
      if (opts.autoW) {
        var mc = measureCtx();
        mc.font = '900 ' + (opts.size || 24) + 'px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
        w = Math.ceil(mc.measureText(label.toUpperCase()).width) + 72;
      }
      list.push({ x: x, y: y, w: w, h: h, label: label, action: action, hover: false, press: false, opts: opts });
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
        // Paper thickness: a 5 px shadow slab under the button.
        NOTM.Paper.rrectPath(ctx, b.x, b.y + 5, b.w, b.h, 14);
        ctx.fillStyle = 'rgba(40,20,10,.45)';
        ctx.fill();
        NOTM.Paper.rrect(ctx, b.x, b.y, b.w, b.h, 14, b.hover ? '#FFE9B8' : '#FFF3D6', 3);
        // White top highlight, clipped to the button shape.
        ctx.save();
        NOTM.Paper.rrectPath(ctx, b.x, b.y, b.w, b.h, 14);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.fillRect(b.x, b.y, b.w, b.h * 0.38);
        ctx.restore();
        NOTM.Paper.storyText(ctx, b.label.toUpperCase(), cx, cy + 1, b.opts.size || 24, { fill: '#3B2314', shadow: 'rgba(0,0,0,0)', noStroke: true });
        ctx.restore();
      }
    }
  };
})();
