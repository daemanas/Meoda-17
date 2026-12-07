// notification.js

// 1. Socket.io connect
const socket = io(); // Ensure you include socket.io in HTML

// 2. Get notification list container
const notificationList = document.querySelector('.notification-list');

// 3. Listen for new notifications
socket.on('new-notification', (data) => {
  const { type, message } = data;

  // Create notification element
  const div = document.createElement('div');
  div.classList.add('notification-item', type); // type: success, info, danger, warning
  div.textContent = message;

  // Add to DOM
  notificationList.prepend(div);
});