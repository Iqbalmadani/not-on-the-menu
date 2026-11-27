// Best score / distance persistence, wrapped so a blocked localStorage never breaks the game.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Storage = {
    loadBest: function () {
      var best = { score: 0, distance: 0 };
      try {
        best.score = parseInt(window.localStorage.getItem('notm_best_score') || '0', 10) || 0;
        best.distance = parseInt(window.localStorage.getItem('notm_best_distance') || '0', 10) || 0;
      } catch (e) { /* storage unavailable: bests stay zero */ }
      return best;
    },
    saveBest: function (score, distance) {
      try {
        var cur = NOTM.Storage.loadBest();
        if (score > cur.score) window.localStorage.setItem('notm_best_score', String(score));
        if (distance > cur.distance) window.localStorage.setItem('notm_best_distance', String(distance));
        return score > cur.score || distance > cur.distance;
      } catch (e) { return false; }
    }
  };
})();
