const socket = io("http://localhost:5000"); // Server URL

// Join room event
const roomId = "ludo_room_123";
const player = { name: "Player1", color: "red" };

socket.emit("join-room", { roomId, player });

// Listen for room updates
socket.on("room-update", (gameState) => {
  console.log("Updated Game State:", gameState);
  // Update your UI with game state
});

// Listen for move updates
socket.on("move-update", (moveData) => {
  console.log("Move Update:", moveData);
  // Update UI with new move
});

// Listen for turn updates
socket.on("turn-update", (turn) => {
  console.log("Current Turn:", turn);
  // Update current turn on the UI
});

// Listen for game end
socket.on("game-ended", (data) => {
    if (data && data.winnerId) {
        alert(`Game Over ! Winner: $ {data.winnerId}`);
    }
    else {
        alert("Game Over ! No Winner identified.");
    }

});

// Handle player move
document.getElementById('move-button').addEventListener('click', () => {
  const move = { x: Math.random(), y: Math.random() }; // Example move
  socket.emit('player-move', { roomId, moveData: move });
  socket.emit('turn-update', { roomId });
});