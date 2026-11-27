// How to Play: a paper panel with drawn keycaps, obstacle icons and pickup icons,
// each with a one-line caption. BACK returns to the title.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.HowToPlayScene = {
    buttons: null,
    enter: function () {
      NOTM.HowToPlayScene.buttons = NOTM.Buttons.create();
      NOTM.Buttons.add(NOTM.HowToPlayScene.buttons, 540, 620, 200, 52, 'BACK', function () { NOTM.Scenes.go('title'); }, { size: 20 });
    },
    update: function () {
      NOTM.Buttons.update(NOTM.HowToPlayScene.buttons);
      if (NOTM.Input.wasPressed('Escape') || NOTM.Input.wasPressed('Enter')) NOTM.Scenes.go('title');
    },
    draw: function (ctx) {
      var P = NOTM.Paper;
      // Dim backdrop: reuse the title sky.
      var sky = ctx.createLinearGradient(0, 0, 0, 720);
      sky.addColorStop(0, '#5B3A6B'); sky.addColorStop(1, '#E8772E');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
      // Paper panel.
      P.rrect(ctx, 240, 60, 800, 540, 18, 'rgba(255,243,214,.96)', 3);
      P.storyText(ctx, 'HOW TO PLAY', 640, 108, 36, { fill: '#3B2314', shadow: 'rgba(0,0,0,0)' });
      ctx.fillStyle = '#3B2314';
      ctx.font = '700 19px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      function keycap(x, y, label) {
        P.rrect(ctx, x, y, 74, 40, 8, '#FFF3D6', 2.5);
        ctx.fillStyle = '#3B2314';
        ctx.font = '900 16px "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + 37, y + 21);
        ctx.font = '700 19px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'left';
      }
      // Controls.
      keycap(300, 150, 'SPACE');
      ctx.fillStyle = '#3B2314';
      ctx.fillText('Jump — hold longer to jump higher. Press again in the air to flap.', 392, 170);
      keycap(300, 205, 'HOLD');
      ctx.fillText('Hold while falling to glide down slowly, wings spread.', 392, 225);
      keycap(300, 260, 'S / \u2193');
      ctx.fillText('Slide under hanging pots and head-high knives.', 392, 280);
      keycap(300, 315, 'MOUSE');
      ctx.fillText('Left click = jump / glide. Right click (hold) = slide.', 392, 335);
      // Dangers.
      ctx.fillStyle = '#3B2314';
      ctx.font = '900 20px "Arial Black", sans-serif';
      ctx.fillText('DODGE', 300, 392);
      ctx.font = '700 18px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#B5432F';
      ctx.fillText('Oven bursts — jump it when the window stops flashing.', 300, 420);
      ctx.fillText('Carving knives — slide under head-high, jump over low ones.', 300, 448);
      ctx.fillText('Hank catches you when his meter hits zero or feathers run out.', 300, 476);
      // Pickups.
      ctx.fillStyle = '#3B2314';
      ctx.font = '900 20px "Arial Black", sans-serif';
      ctx.fillText('GRAB', 300, 522);
      ctx.font = '700 18px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#7A8B3A';
      ctx.fillText('Corn +10 x combo · Golden feather +1 life · Pumpkin pie = turbo!', 300, 550);
      NOTM.Buttons.draw(ctx, NOTM.HowToPlayScene.buttons);
      NOTM.PaperGrain.draw(ctx, 0.05);
    }
  };
})();
