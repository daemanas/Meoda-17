// snake-realtime.js

// 🟢 Socket connection
const socket = io('http://localhost:5000'); // Connect to backend server

// 🟩 Snake game canvas and state
const canvas = document.getElementById("snake-canvas");
const ctx = canvas.getContext("2d");
const tileSize = 20;
const canvasSize = 400;
canvas.width = canvasSize;
canvas.height = canvasSize;

let snake = [];
let food = {};
let direction = "right";
let gameInterval = null;

// 🎮 Draw a tile
function drawTile(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
}

// 🧠 Update and draw game state
function drawGame(state) {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  snake = state.snake;
  food = state.food;

  snake.forEach((segment, index) => {
    drawTile(segment.x, segment.y, index === 0 ? "green" : "lime");
  });

  drawTile(food.x, food.y, "red");
}

// 🎮 Keyboard input
window.addEventListener("keydown", (e) => {
  switch (e.key) {
    case "ArrowUp":
      direction = "up";
      break;
    case "ArrowDown":
      direction = "down";
      break;
    case "ArrowLeft":
      direction = "left";
      break;
    case "ArrowRight":
      direction = "right";
      break;
  }
  socket.emit("direction", direction);
});

// 📡 Receive game state from server
socket.on("gameState", (state) => {
  drawGame(state);
});

// ❌ Game over message
socket.on("gameOver", (winner) => {
  clearInterval(gameInterval);
  alert(`${winner} wins!`);
});

// ✅ Join the room (client emits)
function joinSnakeRoom(roomId, playerName) {
  socket.emit("joinSnakeRoom", {
    roomId,
    playerName,
  });
}

// Call this when loading the game:
// joinSnakeRoom("room1", "Player1");
