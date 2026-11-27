// Keyboard + mouse input. Jump / flap / glide on Space, W, Up or left mouse (hold to glide);
// slide on S, Down or right mouse (hold); P / Esc pauses, R restarts, M mutes, F2 freezes a frame.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var held = {};
  var justPressed = {};
  var mouse = { x: 0, y: 0, left: false, right: false, clicked: null, clickedButton: null };
  var jumpBuf = 0; // buffered jump press, forgiving a few frames of early input
  var JUMP_KEYS = { Space: 1, KeyW: 1, ArrowUp: 1 };
  var SLIDE_KEYS = { KeyS: 1, ArrowDown: 1 };

  function toLogical(e, canvas) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 };
  }

  NOTM.Input = {
    mouse: mouse,
    init: function (canvas) {
      window.addEventListener('keydown', function (e) {
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
        if (!e.repeat) {
          justPressed[e.code] = true;
          if (JUMP_KEYS[e.code]) jumpBuf = 0.12;
        }
        held[e.code] = true;
      });
      window.addEventListener('keyup', function (e) { held[e.code] = false; });
      canvas.addEventListener('mousedown', function (e) {
        var p = toLogical(e, canvas);
        mouse.x = p.x; mouse.y = p.y;
        if (e.button === 0) { mouse.left = true; mouse.clicked = { x: p.x, y: p.y, button: 0 }; justPressed.MouseLeft = true; jumpBuf = 0.12; }
        if (e.button === 2) { mouse.right = true; justPressed.MouseRight = true; }
        e.preventDefault();
      });
      window.addEventListener('mouseup', function (e) {
        if (e.button === 0) mouse.left = false;
        if (e.button === 2) mouse.right = false;
      });
      canvas.addEventListener('mousemove', function (e) {
        var p = toLogical(e, canvas);
        mouse.x = p.x; mouse.y = p.y;
      });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    },
    // Edge-triggered: true only on the frame the key/button went down.
    wasPressed: function (code) { return !!justPressed[code]; },
    // Consume an edge press so a multi-step frame cannot fire it twice.
    consume: function (code) { justPressed[code] = false; },
    isHeld: function (code) { return !!held[code]; },
    jumpHeld: function () {
      return !!(held.Space || held.KeyW || held.ArrowUp || mouse.left);
    },
    slideHeld: function () {
      return !!(held.KeyS || held.ArrowDown || mouse.right);
    },
    jumpBuffered: function () { return jumpBuf > 0; },
    consumeJumpBuffer: function () { jumpBuf = 0; },
    // Called by the loop at the end of every frame.
    endFrame: function (dt) {
      for (var k in justPressed) justPressed[k] = false;
      mouse.clicked = null;
      if (jumpBuf > 0) jumpBuf -= dt;
    }
  };
})();
