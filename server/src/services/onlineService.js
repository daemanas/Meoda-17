const socketsByUser = new Map();

function add(userId, socketId) {
  const key = String(userId);
  if (!socketsByUser.has(key)) socketsByUser.set(key, new Set());
  socketsByUser.get(key).add(socketId);
}

function remove(userId, socketId) {
  const key = String(userId);
  const set = socketsByUser.get(key);
  if (!set) return;
  set.delete(socketId);
  if (!set.size) socketsByUser.delete(key);
}

function isOnline(userId) {
  return socketsByUser.has(String(userId));
}

function count() {
  return socketsByUser.size;
}

function ids() {
  return Array.from(socketsByUser.keys());
}

module.exports = { add, remove, isOnline, count, ids };
