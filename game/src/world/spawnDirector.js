// Spawn director: picks hand-designed chunks for the current zone and spaces them so the
// player always has a fair reaction window. Also sprinkles rare bonus pickups in the gaps.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  var PX_PER_M = 24;
  NOTM.SpawnDirector = {
    reset: function (run) {
      run.nextSpawnAt = 30; // first obstacle after a gentle 30 m warm-up
      run.lastChunkEnd = 0;
    },
    update: function (run, dt) {
      if (run.distance < run.nextSpawnAt || run.over) return;
      // The climax: a Runaway Oven rolls in twice in the final stretch, at ~1,680 m
      // and ~1,860 m. It replaces whatever chunk would have spawned there.
      if (run.zone === 3 && run.runawayCount < 2) {
        var at = run.runawayCount === 0 ? 1680 : 1860;
        if (run.distance >= at) {
          run.runaways.push(NOTM.RunawayOven.create(1280 + 80));
          run.runawayCount++;
          run.nextSpawnAt = run.distance + 20;
          return;
        }
      }
      var zoneKey = NOTM.Chunks.keys[run.zone];
      var list = NOTM.Chunks[zoneKey];
      // Never repeat a chunk back-to-back, and never put an oven right after an oven:
      // two signature hazards in a row are a wall, not a challenge.
      var chunk = null;
      for (var tries = 0; tries < 6; tries++) {
        var cand = NOTM.RNG.pick(run.rng, list);
        var candHasOven = cand.items.some(function (it) { return it.t === 'oven'; });
        var lastHasOven = run.lastChunkHasOven;
        if (cand !== run.lastChunk && !(candHasOven && lastHasOven)) { chunk = cand; break; }
      }
      if (!chunk) chunk = NOTM.RNG.pick(run.rng, list);
      run.lastChunk = chunk;
      run.lastChunkHasOven = chunk.items.some(function (it) { return it.t === 'oven'; });
      var baseX = 1280 + 80;
      for (var i = 0; i < chunk.items.length; i++) {
        var it = chunk.items[i];
        var x = baseX + it.dx * PX_PER_M;
        if (it.t === 'corn' || it.t === 'feather' || it.t === 'pie') {
          var y = it.y === 1 ? 470 : 560;
          run.pickups.push(NOTM.Pickups.create(it.t, x, y));
        } else if (it.t === 'oven') {
          run.ovens.push(NOTM.Oven.create(x));
        } else {
          run.obstacles.push(NOTM.Obstacles.create(it.t, x, run.rng));
        }
      }
      // Reaction gap: at least 0.6 s of travel at the current speed, plus a breather,
      // so chunks never pile into an unavoidable wall.
      var gapM = Math.max(8, run.speed * 0.6 + 3 + run.rng() * 4);
      run.nextSpawnAt = run.distance + chunk.len + gapM;
      // Rare bonus in the gap: a golden feather, a pumpkin pie, or (rarest) the
      // fake moustache gag.
      var r = run.rng();
      if (r < 0.10) {
        run.pickups.push(NOTM.Pickups.create('feather', baseX + (chunk.len + gapM * 0.5) * PX_PER_M, 470));
      } else if (r < 0.22) {
        run.pickups.push(NOTM.Pickups.create('pie', baseX + (chunk.len + gapM * 0.5) * PX_PER_M, 520));
      } else if (r < 0.26) {
        run.pickups.push(NOTM.Pickups.create('moustache', baseX + (chunk.len + gapM * 0.5) * PX_PER_M, 520));
      }
    }
  };
})();
