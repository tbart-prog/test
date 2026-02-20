const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const fallbackEl = document.getElementById("fallback");
const fallbackTimeEl = document.getElementById("fallback-time");
const fallbackScoreEl = document.getElementById("fallback-score");
const fallbackPlayBtn = document.getElementById("fallback-play");

function startFallbackGame() {
  canvas.classList.add("hidden");
  fallbackEl.classList.remove("hidden");

  let score = 0;
  let time = 20;
  let running = true;

  scoreEl.textContent = "0";
  livesEl.textContent = "∞";
  statusEl.textContent = "Fallback mode: tap the snack quickly!";
  fallbackTimeEl.textContent = String(time);
  fallbackScoreEl.textContent = String(score);

  fallbackPlayBtn.onclick = () => {
    if (!running) return;
    score += 1;
    fallbackScoreEl.textContent = String(score);
    scoreEl.textContent = String(score);
    fallbackPlayBtn.textContent = ["🍪 Catch snack", "🧁 Catch snack", "🍩 Catch snack"][score % 3];
  };

  restartBtn.onclick = () => {
    score = 0;
    time = 20;
    running = true;
    scoreEl.textContent = "0";
    fallbackScoreEl.textContent = "0";
    fallbackTimeEl.textContent = "20";
    statusEl.textContent = "Fallback mode: tap the snack quickly!";
  };

  setInterval(() => {
    if (!running) return;
    time -= 1;
    fallbackTimeEl.textContent = String(time);
    if (time <= 0) {
      running = false;
      statusEl.textContent = `Time up! Fallback score: ${score}. Hit Restart to try again.`;
    }
  }, 1000);
}

if (!ctx) {
  startFallbackGame();
} else {
  const state = {
    score: 0,
    lives: 3,
    running: true,
    keys: new Set(),
    player: {
      x: canvas.width / 2 - 28,
      y: canvas.height - 60,
      w: 56,
      h: 28,
      speed: 6,
    },
    items: [],
    stars: Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.5,
      vy: Math.random() * 1.2 + 0.4,
    })),
    spawnTimer: 0,
  };

  function resetGame() {
    state.score = 0;
    state.lives = 3;
    state.running = true;
    state.items = [];
    state.spawnTimer = 30;
    state.player.x = canvas.width / 2 - state.player.w / 2;
    scoreEl.textContent = state.score;
    livesEl.textContent = state.lives;
    statusEl.textContent = "Catch as many snacks as you can!";
  }

  function spawnItem() {
    const isSnack = Math.random() > 0.3;
    state.items.push({
      x: Math.random() * (canvas.width - 24),
      y: -30,
      w: 24,
      h: 24,
      vy: Math.random() * 2 + 2,
      type: isSnack ? "snack" : "asteroid",
    });
  }

  function drawPlayer() {
    const { x, y, w, h } = state.player;
    ctx.fillStyle = "#6aa2ff";
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffd15a";
    ctx.fillRect(x + w / 2 - 5, y + h - 4, 10, 10);
  }

  function drawItem(item) {
    if (item.type === "snack") {
      ctx.fillStyle = "#81f495";
      ctx.beginPath();
      ctx.arc(item.x + item.w / 2, item.y + item.h / 2, item.w / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.fillStyle = "#b8b8b8";
    ctx.beginPath();
    ctx.arc(item.x + item.w / 2, item.y + item.h / 2, item.w / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8d8d8d";
    ctx.fillRect(item.x + 6, item.y + 8, 5, 4);
    ctx.fillRect(item.x + 14, item.y + 13, 4, 4);
  }

  function intersects(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function update() {
    if (!state.running) return;

    if (state.keys.has("ArrowLeft") || state.keys.has("a")) {
      state.player.x -= state.player.speed;
    }
    if (state.keys.has("ArrowRight") || state.keys.has("d")) {
      state.player.x += state.player.speed;
    }

    state.player.x = Math.max(0, Math.min(canvas.width - state.player.w, state.player.x));

    state.spawnTimer += 1;
    if (state.spawnTimer > 32) {
      spawnItem();
      state.spawnTimer = 0;
    }

    state.stars.forEach((star) => {
      star.y += star.vy;
      if (star.y > canvas.height) {
        star.y = -3;
        star.x = Math.random() * canvas.width;
      }
    });

    state.items = state.items.filter((item) => {
      item.y += item.vy;

      if (intersects(item, state.player)) {
        if (item.type === "snack") {
          state.score += 1;
          scoreEl.textContent = state.score;
        } else {
          state.lives -= 1;
          livesEl.textContent = state.lives;
        }
        return false;
      }

      if (item.y > canvas.height) {
        if (item.type === "snack") {
          state.lives -= 1;
          livesEl.textContent = state.lives;
        }
        return false;
      }

      return true;
    });

    if (state.lives <= 0) {
      state.running = false;
      statusEl.textContent = `Game over! Final score: ${state.score}. Press Restart to play again.`;
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    state.stars.forEach((star) => {
      ctx.fillStyle = "#ffffffbb";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    state.items.forEach(drawItem);
    drawPlayer();

    if (!state.running) {
      ctx.fillStyle = "#00000099";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    }
  }

  function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("keydown", (event) => {
    state.keys.add(event.key);
  });

  window.addEventListener("keyup", (event) => {
    state.keys.delete(event.key);
  });

  restartBtn.addEventListener("click", resetGame);

  resetGame();
  gameLoop();
}
