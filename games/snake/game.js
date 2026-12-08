/* Neon Snake — MEODA-17 */
(function () {
  'use strict';

  var COLS = 30;
  var ROWS = 20;
  var START_SPEED = 135;
  var MIN_SPEED = 62;
  var POINTS_PER_ORB = 10;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var overlay = document.getElementById('overlay');
  var startBtn = document.getElementById('start-btn');

  var view = { cell: 20, offsetX: 0, offsetY: 0, width: 0, height: 0 };
  var game = null;
  var rafId = null;
  var lastFrame = 0;
  var accumulator = 0;
  var started = false;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cell = Math.min(width / COLS, height / ROWS);
    view.cell = cell;
    view.width = width;
    view.height = height;
    view.offsetX = (width - cell * COLS) / 2;
    view.offsetY = (height - cell * ROWS) / 2;
    draw();
  }

  function resetGame() {
    var midX = Math.floor(COLS / 2);
    var midY = Math.floor(ROWS / 2);
    game = {
      snake: [
        { x: midX, y: midY },
        { x: midX - 1, y: midY },
        { x: midX - 2, y: midY },
      ],
      dir: { x: 1, y: 0 },
      queue: [],
      food: null,
      score: 0,
      speed: START_SPEED,
      over: false,
    };
    placeFood();
    accumulator = 0;
    draw();
  }

  function placeFood() {
    var free = [];
    for (var y = 0; y < ROWS; y += 1) {
      for (var x = 0; x < COLS; x += 1) {
        if (!game.snake.some(function (s) { return s.x === x && s.y === y; })) free.push({ x: x, y: y });
      }
    }
    game.food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function setDirection(dx, dy) {
    if (!game || game.over) return;
    var base = game.queue.length ? game.queue[game.queue.length - 1] : game.dir;
    if (base.x === -dx && base.y === -dy) return;
    if (base.x === dx && base.y === dy) return;
    if (game.queue.length < 2) game.queue.push({ x: dx, y: dy });
  }

  function step() {
    if (game.queue.length) game.dir = game.queue.shift();
    var head = game.snake[0];
    var next = { x: head.x + game.dir.x, y: head.y + game.dir.y };

    if (next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS) return endRun();
    for (var i = 0; i < game.snake.length - 1; i += 1) {
      if (game.snake[i].x === next.x && game.snake[i].y === next.y) return endRun();
    }

    game.snake.unshift(next);

    if (game.food && next.x === game.food.x && next.y === game.food.y) {
      game.score = Math.min(5000, game.score + POINTS_PER_ORB);
      game.speed = Math.max(MIN_SPEED, game.speed - 4);
      placeFood();
      if (window.MeodaSDK) window.MeodaSDK.score(game.score);
    } else {
      game.snake.pop();
    }
  }

  function endRun() {
    if (!game || game.over) return;
    game.over = true;
    draw();
    if (window.MeodaSDK) window.MeodaSDK.finish({ score: game.score, result: 'loss' });
    showOverlay(
      '<p class="result-label">Run over</p>' +
        '<p class="final-score">' + game.score + '</p>' +
        '<p class="hint">' + (game.snake.length - 3) + ' orbs collected</p>',
      'Play again'
    );
  }

  function drawRounded(x, y, size, radius) {
    var r = Math.min(radius, size / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + size, y, x + size, y + size, r);
    ctx.arcTo(x + size, y + size, x, y + size, r);
    ctx.arcTo(x, y + size, x, y, r);
    ctx.arcTo(x, y, x + size, y, r);
    ctx.closePath();
  }

  function draw() {
    if (!game) return;
    var cell = view.cell;
    ctx.clearRect(0, 0, view.width, view.height);

    // Play field
    ctx.save();
    drawRounded(view.offsetX - 6, view.offsetY - 6, COLS * cell + 12, ROWS * cell + 12, 16);
    ctx.fillStyle = 'rgba(10, 14, 30, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(69, 255, 178, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    for (var gx = 1; gx < COLS; gx += 1) {
      ctx.beginPath();
      ctx.moveTo(view.offsetX + gx * cell, view.offsetY);
      ctx.lineTo(view.offsetX + gx * cell, view.offsetY + ROWS * cell);
      ctx.stroke();
    }
    for (var gy = 1; gy < ROWS; gy += 1) {
      ctx.beginPath();
      ctx.moveTo(view.offsetX, view.offsetY + gy * cell);
      ctx.lineTo(view.offsetX + COLS * cell, view.offsetY + gy * cell);
      ctx.stroke();
    }

    // Food
    if (game.food) {
      var fx = view.offsetX + game.food.x * cell + cell / 2;
      var fy = view.offsetY + game.food.y * cell + cell / 2;
      var pulse = 1 + Math.sin(Date.now() / 180) * 0.12;
      ctx.shadowColor = '#ff4d9d';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ff4d9d';
      ctx.beginPath();
      ctx.arc(fx, fy, (cell * 0.32) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Snake
    for (var i = game.snake.length - 1; i >= 0; i -= 1) {
      var seg = game.snake[i];
      var t = i / Math.max(1, game.snake.length - 1);
      var sx = view.offsetX + seg.x * cell + 1.5;
      var sy = view.offsetY + seg.y * cell + 1.5;
      var size = cell - 3;
      ctx.shadowColor = 'rgba(69, 255, 178, 0.75)';
      ctx.shadowBlur = i === 0 ? 20 : 8;
      ctx.fillStyle = i === 0 ? '#b9ffe3' : mixNeon(t);
      drawRounded(sx, sy, size, cell * 0.28);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Eyes on head
    if (game.snake.length) {
      var head = game.snake[0];
      var hx = view.offsetX + head.x * cell + cell / 2;
      var hy = view.offsetY + head.y * cell + cell / 2;
      var ex = game.dir.x * cell * 0.16;
      var ey = game.dir.y * cell * 0.16;
      var px = game.dir.x === 0 ? cell * 0.16 : 0;
      var py = game.dir.y === 0 ? cell * 0.16 : 0;
      ctx.fillStyle = '#053b2c';
      ctx.beginPath();
      ctx.arc(hx + ex + px, hy + ey + py, cell * 0.075, 0, Math.PI * 2);
      ctx.arc(hx + ex - px, hy + ey - py, cell * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Score badge
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(231, 236, 255, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', view.offsetX + 2, Math.max(16, view.offsetY - 16));
    ctx.font = '700 18px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#45ffb2';
    ctx.fillText(String(game.score), view.offsetX + 54, Math.max(18, view.offsetY - 14));
  }

  function mixNeon(t) {
    // green -> teal
    var g = Math.round(255 - t * 40);
    var b = Math.round(178 + t * 50);
    return 'rgb(69,' + g + ',' + Math.min(255, b) + ')';
  }

  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (!game || !started) return;
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(80, ts - lastFrame);
    lastFrame = ts;

    if (!game.over && !(window.MeodaSDK && window.MeodaSDK.paused)) {
      accumulator += dt;
      while (accumulator >= game.speed) {
        accumulator -= game.speed;
        step();
        if (game.over) break;
      }
      draw();
    }
  }

  function showOverlay(html, buttonLabel) {
    overlay.innerHTML =
      '<div class="panel">' +
      (html.indexOf('<h1') === 0 ? '' : '<h1>Neon Snake</h1>') +
      html +
      (buttonLabel ? '<button id="start-btn" type="button">' + buttonLabel + '</button>' : '') +
      '</div>';
    overlay.classList.remove('hidden');
    var btn = document.getElementById('start-btn');
    if (btn) btn.addEventListener('click', start);
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
  }

  function start() {
    hideOverlay();
    started = true;
    lastFrame = 0;
    resetGame();
  }

  var KEY_DIRS = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    w: [0, -1],
    s: [0, 1],
    a: [-1, 0],
    d: [1, 0],
    W: [0, -1],
    S: [0, 1],
    A: [-1, 0],
    D: [1, 0],
  };

  window.addEventListener('keydown', function (event) {
    if (!started) return;
    var dir = KEY_DIRS[event.key];
    if (dir) {
      event.preventDefault();
      setDirection(dir[0], dir[1]);
    }
  });

  var touchStart = null;
  canvas.addEventListener('touchstart', function (event) {
    var t = event.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  canvas.addEventListener('touchend', function (event) {
    if (!touchStart || !started) return;
    var t = event.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
    else setDirection(0, dy > 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });

  startBtn.addEventListener('click', start);
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);

  if (window.MeodaSDK) {
    window.MeodaSDK.onReady(function () {
      // Theme only affects the canvas backdrop; colors are neon either way.
      resize();
    });
    window.MeodaSDK.onPause(function () {
      lastFrame = 0;
    });
    window.MeodaSDK.onResume(function () {
      lastFrame = 0;
    });
  }

  resize();
  resetGame();
  started = false;
  rafId = requestAnimationFrame(loop);
})();
