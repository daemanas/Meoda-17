const User = require('../models/User');
const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/tokens');
const { can } = require('../config/constants');

function bearer(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

const requireUser = asyncHandler(async (req, _res, next) => {
  const token = bearer(req);
  if (!token) throw ApiError.unauthorized('Authentication token missing');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
  if (payload.type !== 'user') throw ApiError.unauthorized('Invalid token type');

  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  if (user.status === 'banned') throw ApiError.forbidden('This account is banned');
  if (user.status === 'suspended') throw ApiError.forbidden('This account is suspended');
  if (user.status === 'inactive') throw ApiError.forbidden('This account is inactive');

  req.user = user;
  next();
});

const optionalUser = asyncHandler(async (req, _res, next) => {
  const token = bearer(req);
  if (!token) return next();
  try {
    const payload = verifyToken(token);
    if (payload.type === 'user') {
      req.user = await User.findById(payload.sub);
    }
  } catch {
    /* ignore invalid token on optional routes */
  }
  next();
});

const requireAdmin = asyncHandler(async (req, _res, next) => {
  const token = bearer(req);
  if (!token) throw ApiError.unauthorized('Admin token missing');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid or expired admin token');
  }
  if (payload.type !== 'admin') throw ApiError.unauthorized('Invalid token type');

  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.isActive) throw ApiError.forbidden('Admin account is not active');

  req.admin = admin;
  next();
});

const requirePermission = (permission) => (req, _res, next) => {
  if (!req.admin) return next(ApiError.unauthorized('Admin authentication required'));
  if (!can(req.admin.role, permission)) {
    return next(ApiError.forbidden('You do not have permission to perform this action'));
  }
  return next();
};

const requireGame = asyncHandler(async (req, _res, next) => {
  const token = bearer(req);
  if (!token) throw ApiError.unauthorized('Game session token missing');
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw ApiError.unauthorized('Game session token is invalid or expired');
  }
  if (payload.type !== 'game') throw ApiError.unauthorized('Invalid token type');
  req.gameAuth = { userId: payload.sub, gameId: payload.gid, sessionId: payload.sid };
  next();
});

module.exports = { requireUser, optionalUser, requireAdmin, requirePermission, requireGame, bearer };
