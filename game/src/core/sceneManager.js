// Scene manager: title, howto, run, escaped, caught. Switches with a quick fade so
// scene changes feel like turning a storybook page.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var SCENES = {};
  var current = null;
  var currentName = '';
  var fade = 0; // 0 = clear, 1 = fully faded
  var pending = null;
  var pendingParams = null;
  NOTM.Scenes = {
    register: function (name, scene) { SCENES[name] = scene; },
    go: function (name, params) {
      if (pending) return; // one transition at a time
      pending = name;
      pendingParams = params;
    },
    // Switch immediately, no fade (screenshot staging).
    goNow: function (name, params) {
      pending = null;
      fade = 0;
      if (current && current.exit) current.exit();
      current = SCENES[name];
      currentName = name;
      if (current && current.enter) current.enter(params);
    },
    currentName: function () { return currentName; },
    update: function (dt) {
      if (pending) {
        if (!current) {
          // First scene at boot: switch at once, no fade from nothing.
          var name0 = pending;
          pending = null;
          current = SCENES[name0];
          currentName = name0;
          if (current && current.enter) current.enter(pendingParams);
          pendingParams = null;
        } else {
          fade += dt / 0.22;
          if (fade >= 1) {
            fade = 1;
            var name = pending;
            pending = null;
            if (current && current.exit) current.exit();
            current = SCENES[name];
            currentName = name;
            if (current && current.enter) current.enter(pendingParams);
            pendingParams = null;
          }
        }
      } else if (fade > 0) {
        fade = Math.max(0, fade - dt / 0.22);
      }
      if (current && current.update) current.update(dt);
    },
    draw: function (ctx) {
      if (current && current.draw) current.draw(ctx);
      if (fade > 0) {
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#1F2A4A';
        ctx.fillRect(0, 0, 1280, 720);
        ctx.restore();
      }
    }
  };
})();
