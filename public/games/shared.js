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

  /* Sound: tiny synthesized sfx, no assets. Merged kind table from
     cardduel/richman (note-sequence style). Mario/fighter use a
     frequency-ramp style with overlapping kind names (coin/power/win
     differ) — those games keep local sfx until their migration
     reconciles the tables; do not assume identical sound. */
  var audioCtx = null;
  var NOTES = {
    play: [520, 660], hit: [220, 140], power: [880, 1180],
    win: [523, 659, 784, 1046], turn: [440],
    dice: [300, 420, 560], step: [500], coin: [988, 1319],
    bad: [196, 147], event: [659, 880]
  };
  var Sound = {
    sfx: function (kind) {
      try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        var notes = NOTES[kind] || [440];
        notes.forEach(function (f, i) {
          var o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = "triangle"; o.frequency.value = f;
          g.gain.setValueAtTime(0.12, audioCtx.currentTime + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.09 + 0.16);
          o.connect(g).connect(audioCtx.destination);
          o.start(audioCtx.currentTime + i * 0.09);
          o.stop(audioCtx.currentTime + i * 0.09 + 0.18);
        });
      } catch (e) {}
    }
  };

  window.Stats = Stats;
  window.PlayerName = PlayerName;
  window.Scores = Scores;
  window.Sound = Sound;
  /* Backward-compat global so migrated games keep calling sfx(kind). */
  if (typeof window.sfx !== "function") window.sfx = Sound.sfx;
})();
