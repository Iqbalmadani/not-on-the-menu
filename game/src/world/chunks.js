// Hand-designed obstacle chunks, one per zone. Each chunk is a short pattern with a length
// in metres; the director spaces chunks so the player always has at least 0.45 s of
// reaction time at the current speed. No impossible combinations by construction.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  // Item: {t: type, dx: metres into the chunk, y: 0 ground / 1 mid-air corn line, n: count}
  NOTM.Chunks = {
    kitchen: [
      { len: 6, items: [{ t: 'oven', dx: 0 }] },
      { len: 7, items: [{ t: 'pot', dx: 0 }] },
      { len: 7, items: [{ t: 'sack', dx: 0 }] },
      { len: 6, items: [{ t: 'pin', dx: 0 }] },
      { len: 9, items: [{ t: 'sack', dx: 0 }, { t: 'corn', dx: 4, y: 1 }] },
      { len: 12, items: [{ t: 'corn', dx: 0, y: 1 }, { t: 'corn', dx: 2, y: 1 }, { t: 'corn', dx: 4, y: 1 }, { t: 'corn', dx: 6, y: 1 }, { t: 'corn', dx: 8, y: 1 }] }
    ],
    barnyard: [
      { len: 6, items: [{ t: 'hay', dx: 0 }] },
      { len: 6, items: [{ t: 'fence', dx: 0 }] },
      { len: 9, items: [{ t: 'mud', dx: 0 }, { t: 'hay', dx: 5 }] },
      { len: 8, items: [{ t: 'chicken', dx: 0 }] },
      { len: 7, items: [{ t: 'tire', dx: 0 }] },
      { len: 11, items: [{ t: 'hay', dx: 0 }, { t: 'fence', dx: 6 }] },
      { len: 12, items: [{ t: 'corn', dx: 0, y: 0 }, { t: 'corn', dx: 2, y: 0 }, { t: 'corn', dx: 4, y: 1 }, { t: 'corn', dx: 6, y: 1 }, { t: 'corn', dx: 8, y: 1 }] }
    ],
    cornfield: [
      { len: 6, items: [{ t: 'pumpkin', dx: 0 }] },
      { len: 7, items: [{ t: 'scarecrow', dx: 0 }] },
      { len: 7, items: [{ t: 'pipe', dx: 0 }] },
      { len: 8, items: [{ t: 'crow', dx: 0 }] },
      { len: 10, items: [{ t: 'pumpkin', dx: 0 }, { t: 'pumpkin', dx: 4 }] },
      { len: 11, items: [{ t: 'pipe', dx: 0 }, { t: 'crow', dx: 5 }] },
      { len: 12, items: [{ t: 'corn', dx: 0, y: 1 }, { t: 'corn', dx: 2, y: 1 }, { t: 'corn', dx: 4, y: 1 }, { t: 'corn', dx: 6, y: 0 }, { t: 'corn', dx: 8, y: 0 }] }
    ],
    forest: [
      { len: 6, items: [{ t: 'log', dx: 0 }] },
      { len: 9, items: [{ t: 'river', dx: 0 }] },
      { len: 7, items: [{ t: 'roots', dx: 0 }] },
      { len: 10, items: [{ t: 'log', dx: 0 }, { t: 'roots', dx: 5 }] },
      { len: 12, items: [{ t: 'corn', dx: 0, y: 1 }, { t: 'corn', dx: 2, y: 1 }, { t: 'corn', dx: 4, y: 1 }, { t: 'corn', dx: 6, y: 1 }, { t: 'feather', dx: 9, y: 1 }] }
    ]
  };
  NOTM.Chunks.keys = ['kitchen', 'barnyard', 'cornfield', 'forest'];
})();
