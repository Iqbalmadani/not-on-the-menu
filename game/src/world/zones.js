// The four zones of the escape. Each has its own time of day, sky, ground, color grade and
// obstacle set, so the four screenshots read as four different worlds.
(function () {
  'use strict';
  var NOTM = window.NOTM || (window.NOTM = {});
  NOTM.Zones = [
    {
      name: 'THE KITCHEN', num: 1, from: 0, to: 400,
      skyTop: '#2E2A44', skyMid: '#5B3A4A', skyBot: '#8A5A3B',
      ground: '#7A6A4A', groundDark: '#5E4F38',
      grade: '#3E8E8A', gradeAlpha: 0.10,
      ambient: 'flour', music: 0.0,
      obstacles: ['oven', 'pot', 'sack', 'pin'],
      intro: 'Midnight in the kitchen'
    },
    {
      name: 'THE BARNYARD', num: 2, from: 400, to: 1000,
      skyTop: '#F4A6A0', skyMid: '#F2B33D', skyBot: '#E8772E',
      ground: '#9A7B4A', groundDark: '#7A5F38',
      grade: '#F2B33D', gradeAlpha: 0.08,
      ambient: 'gold', music: 0.25,
      obstacles: ['hay', 'fence', 'mud', 'chicken', 'tire'],
      intro: 'Golden afternoon'
    },
    {
      name: 'THE CORNFIELD', num: 3, from: 1000, to: 1600,
      skyTop: '#5B3A6B', skyMid: '#E8772E', skyBot: '#F4A6A0',
      ground: '#8A5A3B', groundDark: '#6B4129',
      grade: '#E8772E', gradeAlpha: 0.10,
      ambient: 'leaf', music: 0.55,
      obstacles: ['pumpkin', 'scarecrow', 'pipe', 'crow'],
      intro: 'Sunset among the corn'
    },
    {
      name: 'THE FOREST EDGE', num: 4, from: 1600, to: 2000,
      skyTop: '#1F2A4A', skyMid: '#3A2E5A', skyBot: '#5B3A6B',
      ground: '#4A3A2A', groundDark: '#382A1E',
      grade: '#5B3A6B', gradeAlpha: 0.12,
      ambient: 'firefly', music: 0.85,
      obstacles: ['log', 'river', 'roots'],
      intro: 'Moonrise at the treeline'
    }
  ];
  NOTM.Zones.FINISH_M = 2000;
  NOTM.Zones.zoneAt = function (distance) {
    for (var i = 0; i < NOTM.Zones.length; i++) {
      if (distance < NOTM.Zones[i].to) return i;
    }
    return NOTM.Zones.length - 1;
  };
})();
