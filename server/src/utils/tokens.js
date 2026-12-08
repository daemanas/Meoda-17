const jwt = require('jsonwebtoken');
const env = require('../config/env');

const signUserToken = (userId) =>
  jwt.sign({ sub: String(userId), type: 'user' }, env.jwt.secret, {
    expiresIn: env.jwt.userExpires,
  });

const signAdminToken = (adminId, role) =>
  jwt.sign({ sub: String(adminId), type: 'admin', role }, env.jwt.secret, {
    expiresIn: env.jwt.adminExpires,
  });

const signGameToken = ({ userId, gameId, sessionId }) =>
  jwt.sign(
    { sub: String(userId), gid: String(gameId), sid: String(sessionId), type: 'game' },
    env.jwt.secret,
    { expiresIn: env.jwt.gameExpires }
  );

const verifyToken = (token) => jwt.verify(token, env.jwt.secret);

module.exports = { signUserToken, signAdminToken, signGameToken, verifyToken };
