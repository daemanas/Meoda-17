const authService = require('../services/authService');
const { ok, created } = require('../utils/response');
const online = require('../services/onlineService');

const register = async (req, res) => {
  const data = await authService.register(req.body);
  return created(res, data, 'Account created');
};

const login = async (req, res) => {
  const data = await authService.login(req.body);
  return ok(res, data, 'Logged in');
};

const me = async (req, res) => {
  return ok(res, { user: req.user.toJSON(), online: true });
};

const verifyEmail = async (req, res) => {
  const user = await authService.verifyEmail(req.body.token);
  return ok(res, { user }, 'Email verified');
};

const resendVerification = async (req, res) => {
  await authService.resendVerification(req.body.email);
  return ok(res, null, 'Verification email sent');
};

const forgotPassword = async (req, res) => {
  await authService.forgotPassword(req.body.email);
  return ok(res, null, 'If that email exists, a reset link has been sent');
};

const resetPassword = async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  return ok(res, null, 'Password reset successfully');
};

const changePassword = async (req, res) => {
  await authService.changePassword(req.user, req.body.currentPassword, req.body.newPassword);
  return ok(res, null, 'Password updated');
};

const logout = async (req, res) => {
  // JWT is stateless; the client discards the token. Presence is handled by sockets.
  return ok(res, { online: online.isOnline(req.user._id) }, 'Logged out');
};

module.exports = { register, login, me, verifyEmail, resendVerification, forgotPassword, resetPassword, changePassword, logout };
