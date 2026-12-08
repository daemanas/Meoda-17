const bcrypt = require('bcryptjs');
const Admin = require('../../models/Admin');
const ApiError = require('../../utils/ApiError');
const { ok } = require('../../utils/response');
const { signAdminToken } = require('../../utils/tokens');
const { logAdminActivity } = require('../../services/activityService');
const { ROLE_PERMISSIONS } = require('../../config/constants');

const login = async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!admin) throw ApiError.unauthorized('Invalid email or password');
  if (!admin.isActive) throw ApiError.forbidden('This admin account is disabled');

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  admin.lastLoginAt = new Date();
  await admin.save();

  req.admin = admin;
  await logAdminActivity(req, { action: 'admin.login', targetType: 'Admin', targetId: admin.id });

  return ok(
    res,
    {
      admin: admin.toJSON(),
      permissions: ROLE_PERMISSIONS[admin.role] || [],
      token: signAdminToken(admin._id, admin.role),
    },
    'Welcome back'
  );
};

const me = async (req, res) =>
  ok(res, {
    admin: req.admin.toJSON(),
    permissions: ROLE_PERMISSIONS[req.admin.role] || [],
  });

const logout = async (req, res) => {
  await logAdminActivity(req, { action: 'admin.logout', targetType: 'Admin', targetId: req.admin.id });
  return ok(res, null, 'Logged out');
};

module.exports = { login, me, logout };
