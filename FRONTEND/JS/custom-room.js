// ✅ Connect to socket server
const socket = io();

// ✅ DOM elements
const createBtn = document.querySelector('.create-room .btn-primary');
const joinBtn = document.querySelector('.join-room .btn-secondary');
const roomNameInput = document.querySelector('.create-room input[type="text"]');
const gameSelect = document.querySelector('.create-room select');
const entryFeeInput = document.querySelector('.create-room input[type="number"]');
const joinCodeInput = document.querySelector('.join-room input[type="text"]');
const shareCodeInput = document.querySelector('.share-room input[type="text"]');

// ✅ Create Room

createBtn.addEventListener('click', () => {
  const roomName = roomNameInput.value.trim();
  const game = gameSelect.value;
  const entryFee = parseInt(entryFeeInput.value);

  if (!roomName || !game || isNaN(entryFee) || entryFee <= 0) {
    alert('Please fill in all fields correctly.');
    return;
  }


    // Emit room creation request
  socket.emit('create-room', { roomName, game, entryFee });
});

// ✅ Join Room
joinBtn.addEventListener('click', () => {
  const roomCode = joinCodeInput.value.trim();
  if (!roomCode) return alert('Enter a valid Room Code');
  socket.emit('join-room', roomCode);
});


// ✅ Receive Room Code from server after creation

socket.on('room-created', (roomCode) => {
  shareCodeInput.value = roomCode;
  alert(`✅ Room Created Successfully! Code: ${roomCode}`);
});

// ✅ On join success

socket.on('room-joined', (roomCode) => {
  alert(`🎉 Joined Room: ${roomCode}`);
    // Redirect to game page or room lobby
  // window.location.href = /room/${roomCode};
});


// ✅ On error
socket.on('room-error', (message) => {
  alert(`❌ ${message}`);
});
