/**
 * MEODA-17 Game SDK v1.0.0
 *
 * Include this file inside every game:
 *   <script src="../sdk/meoda-sdk.js"></script>
 *
 * The SDK talks to the MEODA-17 game loader with window.postMessage.
 * It never touches wallets, tokens or the network directly — the host
 * window is responsible for authenticated score submission.
 *
 * Typical game flow:
 *   MeodaSDK.onReady(function (state) { startGame(); });
 *   MeodaSDK.score(120);                     // during play (throttled)
 *   MeodaSDK.finish({ score: 340, result: 'loss' });
 *   MeodaSDK.onPause(pauseGame).onResume(resumeGame);
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var parentWindow = global.parent && global.parent !== global ? global.parent : null;
  var SCORE_THROTTLE_MS = 700;

  var listeners = { ready: [], pause: [], resume: [] };
  var state = {
    initialized: false,
    standalone: !parentWindow,
    paused: false,
    finished: false,
    sessionId: null,
    player: null,
    game: null,
    theme: 'dark',
  };

  var startedAt = Date.now();
  var lastSentScore = -1;
  var lastSentAt = 0;
  var pendingScore = null;
  var flushTimer = null;
  var announceTimer = null;
  var announceAttempts = 0;

  function elapsedSeconds() {
    return Math.max(0, Math.round((Date.now() - startedAt) / 1000));
  }

  function post(type, payload) {
    if (!parentWindow) return false;
    try {
      parentWindow.postMessage({ type: type, payload: payload }, '*');
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeCall(fn, arg) {
    try {
      fn(arg);
    } catch (err) {
      reportError(err);
    }
  }

  function reportError(err) {
    var message = err && err.message ? err.message : String(err || 'Unknown error');
    post('meoda:error', { message: message, stack: err && err.stack ? String(err.stack).slice(0, 2000) : null });
  }

  function initialize(payload) {
    if (state.initialized) return;
    payload = payload || {};
    state.initialized = true;
    state.standalone = Boolean(payload.standalone);
    state.sessionId = payload.sessionId || null;
    state.player = payload.player || null;
    state.game = payload.game || null;
    state.theme = payload.theme === 'light' ? 'light' : 'dark';
    state.paused = false;
    state.finished = false;
    startedAt = Date.now();
    if (announceTimer) {
      clearInterval(announceTimer);
      announceTimer = null;
    }
    listeners.ready.slice().forEach(function (fn) {
      safeCall(fn, state);
    });
  }

  function handleCommand(payload) {
    var action = payload && payload.action;
    if (action === 'pause' && !state.paused) {
      state.paused = true;
      listeners.pause.slice().forEach(function (fn) {
        safeCall(fn);
      });
    } else if (action === 'resume' && state.paused) {
      state.paused = false;
      listeners.resume.slice().forEach(function (fn) {
        safeCall(fn);
      });
    }
  }

  global.addEventListener('message', function (event) {
    if (parentWindow && event.source !== parentWindow) return;
    var data = event.data;
    if (!data || typeof data.type !== 'string') return;
    if (data.type === 'meoda:init') {
      initialize(data.payload);
    } else if (data.type === 'meoda:command') {
      handleCommand(data.payload);
    }
  });

  function announce() {
    if (state.initialized) return;
    if (!parentWindow) {
      initialize({
        standalone: true,
        sessionId: null,
        player: { id: 'local', username: 'Guest' },
        game: null,
        theme: 'dark',
      });
      return;
    }
    post('meoda:ready');
  }

  function flushScore() {
    flushTimer = null;
    if (pendingScore === null) return;
    var value = pendingScore;
    pendingScore = null;
    if (state.standalone) return;
    lastSentAt = Date.now();
    lastSentScore = value;
    post('meoda:score', {
      score: value,
      durationSeconds: elapsedSeconds(),
      result: null,
      meta: null,
    });
  }

  var MeodaSDK = {
    version: VERSION,

    /** True when running inside the MEODA-17 loader. */
    get isEmbedded() {
      return Boolean(parentWindow);
    },
    get ready() {
      return state.initialized;
    },
    get paused() {
      return state.paused;
    },
    get player() {
      return state.player;
    },
    get game() {
      return state.game;
    },
    get theme() {
      return state.theme;
    },

    /**
     * Register a callback for when the host is ready.
     * The callback receives { sessionId, player, game, theme }.
     */
    onReady: function (fn) {
      if (typeof fn !== 'function') return this;
      if (state.initialized) safeCall(fn, state);
      else listeners.ready.push(fn);
      return this;
    },

    onPause: function (fn) {
      if (typeof fn === 'function') listeners.pause.push(fn);
      return this;
    },

    onResume: function (fn) {
      if (typeof fn === 'function') listeners.resume.push(fn);
      return this;
    },

    /** Report the current score. Throttled; the host saves it in the background. */
    score: function (value) {
      if (state.finished) return this;
      var score = Math.max(0, Math.floor(Number(value) || 0));
      if (score === lastSentScore && pendingScore === null) return this;
      if (score === pendingScore) return this;
      pendingScore = score;
      var now = Date.now();
      if (now - lastSentAt >= SCORE_THROTTLE_MS) {
        flushScore();
      } else if (!flushTimer) {
        flushTimer = setTimeout(flushScore, SCORE_THROTTLE_MS - (now - lastSentAt));
      }
      return this;
    },

    /**
     * Finish the run and open the results screen.
     * options: { score?, result?: 'win'|'loss'|'draw'|'none', meta? }
     */
    finish: function (options) {
      if (state.finished) return this;
      options = options || {};
      var score =
        options.score !== undefined && options.score !== null
          ? Math.floor(Number(options.score) || 0)
          : pendingScore !== null
            ? pendingScore
            : lastSentScore >= 0
              ? lastSentScore
              : 0;
      score = Math.max(0, score);
      state.finished = true;
      if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      pendingScore = null;
      if (state.standalone) return this;
      post('meoda:finish', {
        score: score,
        durationSeconds:
          options.durationSeconds !== undefined ? options.durationSeconds : elapsedSeconds(),
        result: options.result || 'none',
        meta: options.meta || null,
      });
      return this;
    },

    /** Ask the host to pause this run (e.g. a game menu opened). */
    pause: function () {
      post('meoda:pause');
      return this;
    },

    /** Ask the host to resume after a pause. */
    resume: function () {
      post('meoda:resume');
      return this;
    },

    error: reportError,

    /** Announce readiness. Called automatically; safe to call manually. */
    start: function () {
      announce();
      return this;
    },
  };

  global.MeodaSDK = MeodaSDK;

  // Give the host a moment to wire its listener, then announce and retry a few times.
  setTimeout(announce, 30);
  global.addEventListener('load', announce);
  announceTimer = setInterval(function () {
    if (state.initialized || !parentWindow) {
      clearInterval(announceTimer);
      announceTimer = null;
      return;
    }
    announceAttempts += 1;
    announce();
    if (announceAttempts >= 40) {
      clearInterval(announceTimer);
      announceTimer = null;
    }
  }, 250);
})(window);
