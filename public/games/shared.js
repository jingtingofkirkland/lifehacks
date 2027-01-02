/* LifeHacks games shared modules (refactor stage 1 pilot).
   Loaded via <script src="../shared.js"></script> from each game page
   (online: /games/shared.js). Keep APIs backward compatible with the
   copy-paste originals so games migrate by deleting local copies. */
(function () {
  "use strict";
  var RELAY = "https://lifehacks-relay.lifehacks-zeey.workers.dev";

  /* Stats: page-view ping (was a 213-byte inline script in 5 games). */
  var Stats = {
    view: function () {
      try {
        fetch(RELAY + "/stats", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ page: location.pathname, event: "view" })
        }).catch(function () {});
      } catch (e) {}
    }
  };

  /* PlayerName: localStorage playerName, default Stream.
     get() returns stored name or null (with the Austin->Stream fixup);
     ensure() prompts once if missing, same wording as the originals. */
  var PlayerName = {
    get: function () {
      try {
        var name = localStorage.getItem("playerName");
        if (name === "Austin") { name = "Stream"; localStorage.setItem("playerName", name); }
        return name || null;
      } catch (e) { return null; }
    },
    set: function (name) {
      try { localStorage.setItem("playerName", name); } catch (e) {}
    },
    ensure: function () {
      var name = PlayerName.get();
      if (!name) {
        name = prompt("上排行榜！你的名字？", "Stream") || "玩家";
        PlayerName.set(name);
      }
      return name;
    }
  };

  /* Scores: leaderboard submit (mathladder/cardduel/mario original). */
  var Scores = {
    submit: function (game, score) {
      try {
        var name = PlayerName.ensure();
        fetch(RELAY + "/scores", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ game: game, name: name, score: score })
        });
      } catch (e) {}
    }
  };

  /* Sound: tiny synthesized sfx, no assets. Two styles exist in the
     games and kind names overlap with different pitches, so each game
     registers its own table and keeps its exact original sound:
       var sfx = Sound.registerNotes({punch:[220,160],...},
                     {type:"square",gain:.08,step:.07,dur:.14}); // fighter
       var sfx = Sound.registerSlide({jump:[300,700],...});     // mario
     Sound.sfx(kind) is the cardduel/richman merged note table. */
  var audioCtx = null;
  function ctx() {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }
  var NOTES = {
    play: [520, 660], hit: [220, 140], power: [880, 1180],
    win: [523, 659, 784, 1046], turn: [440],
    dice: [300, 420, 560], step: [500], coin: [988, 1319],
    bad: [196, 147], event: [659, 880]
  };
  var Sound = {
    /* Note-sequence style: each note a short beep, staggered. */
    registerNotes: function (table, opts) {
      opts = opts || {};
      var type = opts.type || "triangle", gain = opts.gain || 0.12,
          step = opts.step || 0.09, dur = opts.dur || 0.16;
      return function (kind) {
        try {
          var ac = ctx(), notes = table[kind] || [440];
          notes.forEach(function (f, i) {
            var o = ac.createOscillator(), g = ac.createGain();
            o.type = type; o.frequency.value = f;
            g.gain.setValueAtTime(gain, ac.currentTime + i * step);
            g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + i * step + dur);
            o.connect(g).connect(ac.destination);
            o.start(ac.currentTime + i * step);
            o.stop(ac.currentTime + i * step + dur + 0.02);
          });
        } catch (e) {}
      };
    },
    /* Frequency-ramp style: one oscillator sliding f0 -> f1 (mario). */
    registerSlide: function (table) {
      return function (kind) {
        try {
          var ac = ctx(), o = ac.createOscillator(), g = ac.createGain();
          o.connect(g); g.connect(ac.destination);
          var f = table[kind] || [440, 440];
          o.frequency.setValueAtTime(f[0], ac.currentTime);
          o.frequency.exponentialRampToValueAtTime(f[1], ac.currentTime + 0.15);
          g.gain.setValueAtTime(0.12, ac.currentTime);
          g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
          o.start(); o.stop(ac.currentTime + 0.2);
        } catch (e) {}
      };
    }
  };
  Sound.sfx = Sound.registerNotes(NOTES);

  window.Stats = Stats;
  window.PlayerName = PlayerName;
  window.Scores = Scores;
  window.Sound = Sound;
  /* Backward-compat global so migrated games keep calling sfx(kind). */
  if (typeof window.sfx !== "function") window.sfx = Sound.sfx;
})();
