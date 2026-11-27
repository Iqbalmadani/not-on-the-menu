// ESCAPE ROUTE BAR: the 2,000 m run as four zone segments (stove, barn, corn, tree) with
// Pip's icon riding along it and Hank's icon behind him — the chase, at a glance.
// Icons are drawn shapes, never emoji, so they render identically everywhere.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  function iconStove(ctx, x, y) {
    ctx.fillStyle = '#2E2A2A';
    ctx.fillRect(x - 8, y - 6, 16, 12);
    ctx.fillStyle = '#F2B33D';
    ctx.beginPath(); ctx.moveTo(x - 4, y - 2); ctx.lineTo(x, y - 10); ctx.lineTo(x + 4, y - 2); ctx.closePath(); ctx.fill();
  }
  function iconBarn(ctx, x, y) {
    ctx.fillStyle = '#9E2B25';
    ctx.beginPath(); ctx.moveTo(x - 9, y + 5); ctx.lineTo(x - 9, y - 3); ctx.lineTo(x, y - 10); ctx.lineTo(x + 9, y - 3); ctx.lineTo(x + 9, y + 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 9, y - 3); ctx.lineTo(x + 9, y + 5); ctx.moveTo(x + 9, y - 3); ctx.lineTo(x - 9, y + 5); ctx.stroke();
  }
  function iconCorn(ctx, x, y) {
    ctx.fillStyle = '#F2B33D';
    ctx.beginPath(); ctx.ellipse(x, y - 2, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7A8B3A';
    ctx.beginPath(); ctx.moveTo(x - 5, y + 2); ctx.lineTo(x - 8, y + 9); ctx.lineTo(x - 2, y + 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 5, y + 2); ctx.lineTo(x + 8, y + 9); ctx.lineTo(x + 2, y + 6); ctx.closePath(); ctx.fill();
  }
  function iconTree(ctx, x, y) {
    ctx.fillStyle = '#7A8B3A';
    ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x + 7, y + 1); ctx.lineTo(x - 7, y + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8A5A3B';
    ctx.fillRect(x - 2, y + 1, 4, 7);
  }
  function iconPip(ctx, x, y) {
    ctx.fillStyle = '#8A5A3B';
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B5432F';
    ctx.beginPath(); ctx.arc(x - 7, y - 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 7, y + 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#A8C8E0';
    ctx.beginPath(); ctx.arc(x + 3, y - 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2B33D';
    ctx.beginPath(); ctx.moveTo(x + 7, y - 2); ctx.lineTo(x + 12, y); ctx.lineTo(x + 7, y + 2); ctx.closePath(); ctx.fill();
  }
  function iconHank(ctx, x, y) {
    ctx.fillStyle = '#E8C872';
    ctx.beginPath(); ctx.ellipse(x, y - 5, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8B48A';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3D5A80';
    ctx.fillRect(x - 6, y + 4, 12, 7);
  }
  var SEG_ICONS = [iconStove, iconBarn, iconCorn, iconTree];
  NOTM.EscapeRouteBar = {
    draw: function (ctx, run) {
      var x = 380, y = 46, w = 520, h = 26;
      var frac = NOTM.Tween.clamp(run.distance / NOTM.C.FINISH_M, 0, 1);
      ctx.save();
      // Panel.
      ctx.fillStyle = 'rgba(255,243,214,.88)';
      ctx.beginPath(); ctx.roundRect(x - 14, y - 14, w + 28, h + 30, 12); ctx.fill();
      ctx.strokeStyle = '#3B2314'; ctx.lineWidth = 3; ctx.stroke();
      // Four zone segments.
      var segW = w / 4;
      var zoneCols = ['#3E8E8A', '#F2B33D', '#E8772E', '#5B3A6B'];
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = zoneCols[i];
        ctx.globalAlpha = run.zone >= i ? 0.9 : 0.35;
        ctx.beginPath(); ctx.roundRect(x + i * segW + 1, y, segW - 2, h, 6); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Progress fill.
      ctx.fillStyle = 'rgba(255,243,214,.85)';
      ctx.beginPath(); ctx.roundRect(x, y, Math.max(4, w * frac), h, 6); ctx.fill();
      // Zone icons.
      for (var j = 0; j < 4; j++) SEG_ICONS[j](ctx, x + j * segW + segW / 2, y + h / 2);
      // Hank icon behind Pip's.
      var hankFrac = NOTM.Tween.clamp((run.distance - (100 - run.meter) * 1.6) / NOTM.C.FINISH_M, 0, 1);
      iconHank(ctx, x + w * hankFrac - 10, y + h / 2);
      iconPip(ctx, x + w * frac, y + h / 2);
      // Distance text.
      ctx.fillStyle = '#3B2314';
      ctx.font = '900 15px "Arial Black", "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(Math.floor(run.distance).toLocaleString('en-US') + ' / 2,000 m', x + w / 2, y + h + 16);
      ctx.restore();
    }
  };
})();
