// Pip the turkey: auto-runner physics (variable jump, one flap, glide, slide), squash and
// stretch, and the full papercraft drawing with the 7-feather fan tail — his signature.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.C = { GROUND_Y: 600, PX_PER_M: 24, W: 1280, H: 720, FINISH_M: 2000 };
  var GRAV = 2200, JUMP_V = -1050, FLAP_V = -820, GLIDE_FALL = 120;
  NOTM.Pip = {
    create: function () {
      return {
        x: 420, y: NOTM.C.GROUND_Y, vy: 0, onGround: true,
        state: 'run', jumps: 0, slideT: 0, invT: 0, spinT: 0,
        squash: 1, phase: 0, flapT: 0, glide: false, stepDust: 0, jumpCut: false,
        drawScale: 1.7, scared: false
      };
    },
    update: function (pip, run, dt) {
      var input = NOTM.Input;
      // Jump / flap, buffered so an early press still fires on landing.
      if (input.jumpBuffered()) {
        if (pip.onGround) {
          pip.vy = JUMP_V; pip.onGround = false; pip.jumps = 1; pip.state = 'jump';
          pip.squash = 1.15; pip.jumpCut = false; input.consumeJumpBuffer();
          NOTM.SFX.jump();
          NOTM.Particles.dust(run.particles, pip.x, NOTM.C.GROUND_Y, 4);
        } else if (pip.jumps === 1) {
          pip.vy = FLAP_V; pip.jumps = 2; pip.state = 'flap'; pip.flapT = 0.3;
          input.consumeJumpBuffer();
          NOTM.SFX.flap();
          NOTM.Particles.burst(run.particles, pip.x - 20, pip.y - 20, { n: 6, color: '#FFF3D6', speed: 120, life: 0.5 });
        }
      }
      // Variable jump height: releasing early cuts the rise — once per jump, so a
      // quick tap to flap mid-air does not gut the jump that is already in the air.
      if (!input.jumpHeld() && pip.vy < -300 && !pip.glide && !pip.jumpCut) {
        pip.vy *= 0.55;
        pip.jumpCut = true;
      }
      // Glide: hold while falling to float down with wings spread.
      pip.glide = !pip.onGround && pip.vy > 0 && input.jumpHeld() && pip.jumps >= 1;
      if (pip.glide) { pip.vy = Math.min(pip.vy, GLIDE_FALL); pip.state = 'glide'; }
      // Slide: hold to duck under head-high hazards.
      if (input.slideHeld() && pip.onGround) {
        pip.slideT = 0.55; pip.state = 'slide';
        if (pip.stepDust <= 0) { NOTM.Particles.dust(run.particles, pip.x + 20, NOTM.C.GROUND_Y, 2); pip.stepDust = 0.08; }
      } else if (pip.slideT > 0) { pip.slideT -= dt; if (pip.slideT <= 0 && pip.onGround) pip.state = 'run'; }
      // Gravity + landing.
      pip.vy += GRAV * dt;
      if (pip.glide) pip.vy = Math.min(pip.vy, GLIDE_FALL);
      var wasAir = !pip.onGround;
      pip.y += pip.vy * dt;
      if (pip.y >= NOTM.C.GROUND_Y) {
        pip.y = NOTM.C.GROUND_Y;
        if (wasAir && pip.vy > 500) { NOTM.SFX.land(); NOTM.Particles.dust(run.particles, pip.x, NOTM.C.GROUND_Y, 6); }
        pip.vy = 0; pip.onGround = true; pip.jumps = 0;
        if (pip.state === 'jump' || pip.state === 'flap' || pip.state === 'glide') {
          pip.state = pip.slideT > 0 ? 'slide' : 'run';
          pip.squash = 0.8;
        }
      }
      pip.squash += (1 - pip.squash) * Math.min(1, dt * 10);
      pip.phase += dt * (6 + run.speed * 0.55);
      pip.flapT = Math.max(0, pip.flapT - dt);
      pip.invT = Math.max(0, pip.invT - dt);
      pip.spinT = Math.max(0, pip.spinT - dt);
      pip.stepDust -= dt;
      if (pip.onGround && pip.state === 'run') {
        pip.stepDust -= dt;
        if (pip.stepDust <= 0) { NOTM.Particles.dust(run.particles, pip.x - 10, NOTM.C.GROUND_Y, 1); pip.stepDust = 0.22; }
      }
    },
    // Hitbox: ~80% of the 120 px draw height, so overlaps never look unfair.
    hitbox: function (pip) {
      if (pip.state === 'slide') return { x: pip.x - 36, y: pip.y - 48, w: 72, h: 48 };
      return { x: pip.x - 30, y: pip.y - 96, w: 60, h: 96 };
    },
    draw: function (ctx, pip, run) {
      if (pip.invT > 0 && Math.floor(pip.invT * 12) % 2 === 0) return; // hit blink
      var P = NOTM.Paper;
      ctx.save();
      ctx.translate(pip.x, pip.y);
      // Q3 draw scale: 120 px tall on screen, physics unchanged. The escaped scene
      // passes drawScale 1 and scales the whole scene itself.
      var ds = pip.drawScale == null ? 1 : pip.drawScale;
      ctx.scale(ds, ds);
      if (pip.spinT > 0) ctx.rotate((0.5 - pip.spinT) * 6);
      var sq = pip.squash;
      // Slide flattens the body hard; jumps stretch it.
      if (pip.state === 'slide') ctx.scale(1.3, 0.55);
      else ctx.scale(2 - sq > 1.15 ? 1.15 : (2 - sq), sq); // squash & stretch
      // Fan tail: 7 feathers, brick / gold / wood with cream tips. Pip's signature silhouette.
      // A tint param (wild turkeys) swaps the palette; fanFlare spreads it wide.
      var tint = pip.tint || null;
      var tailCols = tint && tint.tail ? tint.tail : ['#B5432F', '#F2B33D', '#8A5A3B', '#B5432F', '#F2B33D', '#8A5A3B', '#B5432F'];
      var spread = pip.fanFlare ? 1.35 : (pip.state === 'glide' ? 1.25 : 1);
      for (var i = 0; i < 7; i++) {
        var a = (-0.9 + i * 0.3) * spread;
        var len = 44 + (i === 3 ? 8 : 0);
        ctx.save();
        ctx.rotate(a);
        ctx.translate(-len * 0.45, -8);
        P.ellipse(ctx, 0, 0, len * 0.5, 9, 0, tailCols[i], 2.5);
        P.ellipse(ctx, -len * 0.42, 0, 8, 6, 0, '#FFF3D6', 2);
        ctx.restore();
      }
      // Body: teardrop, warm brown.
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.bezierCurveTo(26, -58, 30, -28, 22, -6);
      ctx.bezierCurveTo(14, 6, -14, 6, -22, -6);
      ctx.bezierCurveTo(-30, -28, -26, -58, 0, -62);
      ctx.closePath();
      ctx.fillStyle = tint ? tint.body : '#8A5A3B';
      P.fillStroke(ctx, tint ? tint.body : '#8A5A3B', 3);
      // Rim light: a thin warm arc on the body's sunlit edge (bible: rim light on
      // characters facing the light source). Same for the head below.
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(2, -32, 27, -1.5, 0.5); ctx.stroke();
      ctx.restore();
      // Wing, darker, flaps on jump/flap/glide.
      var wingA = pip.state === 'flap' ? -0.9 + Math.sin(pip.flapT * 40) * 0.5
        : pip.state === 'glide' ? -1.1 : -0.25 + Math.sin(pip.phase) * 0.08;
      ctx.save();
      ctx.translate(-6, -34);
      ctx.rotate(wingA);
      P.ellipse(ctx, -16, 0, 20, 11, 0, tint ? tint.wing : '#6B4129', 2.5);
      ctx.restore();
      // Head + face.
      P.circle(ctx, 6, -62, 17, tint ? tint.face : '#A8C8E0', 3);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,233,176,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(6, -62, 15, -1.4, 0.4); ctx.stroke();
      ctx.restore();
      // Snood + wattle, red.
      ctx.beginPath(); ctx.moveTo(14, -58); ctx.quadraticCurveTo(24, -52, 18, -44); ctx.quadraticCurveTo(12, -50, 12, -58);
      ctx.fillStyle = '#D9342B'; P.fillStroke(ctx, '#D9342B', 2);
      // Beak, gold. When scared (a knife telegraph is live) it hangs open.
      if (pip.scared) {
        P.poly(ctx, [[20, -66], [34, -62], [20, -58]], '#F2B33D', 2);
        ctx.fillStyle = '#3B2314';
        ctx.beginPath(); ctx.ellipse(26, -58, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
        // One sweat drop by the temple.
        ctx.fillStyle = '#A8C8E0';
        ctx.beginPath(); ctx.moveTo(26, -82); ctx.quadraticCurveTo(32, -74, 26, -70); ctx.quadraticCurveTo(20, -74, 26, -82); ctx.fill();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 2; ctx.stroke();
      } else {
        P.poly(ctx, [[20, -64], [34, -60], [20, -56]], '#F2B33D', 2);
      }
      // Big eye (radius 9+ px at the 1.7x draw scale), white sclera, pupil glancing
      // LEFT toward the threat (Hank), thick inward-slanting brow (determined).
      ctx.beginPath(); ctx.arc(8, -66, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF3D6'; ctx.fill();
      ctx.beginPath(); ctx.arc(6, -66, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#3B2314'; ctx.fill();
      ctx.beginPath(); ctx.arc(5, -67, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF'; ctx.fill();
      ctx.save();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(16, -72); ctx.stroke();
      ctx.restore();
      // Big grin (escaped scene): a wide smile under the beak.
      if (pip.grin) {
        ctx.save();
        ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(12, -52, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.restore();
      }
      // Legs, gold, running in sine.
      var legSwing = pip.onGround ? Math.sin(pip.phase) * 10 : 4;
      ctx.save();
      ctx.strokeStyle = '#F2B33D'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-8 + legSwing, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(8 - legSwing, 0); ctx.stroke();
      ctx.restore();
      // Fake moustache gag (P2 pickup): grey handlebar under the beak.
      if (run && run.moustache) {
        ctx.save();
        ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(12, -54); ctx.quadraticCurveTo(22, -48, 30, -54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -54); ctx.quadraticCurveTo(4, -48, -4, -54); ctx.stroke();
        ctx.restore();
      }
      // Dizzy stars when caught.
      if (pip.spinT > 0) {
        for (var s = 0; s < 3; s++) {
          var sa = pip.spinT * 8 + s * 2.1;
          var sx = Math.cos(sa) * 22, sy = -84 + Math.sin(sa) * 6;
          NOTM.Paper.storyText(ctx, '*', sx, sy, 16, { fill: '#F2B33D', shadow: 'rgba(0,0,0,0)' });
        }
      }
      ctx.restore();
    }
  };
})();
