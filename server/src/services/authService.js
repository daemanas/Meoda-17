const bcrypt = require('bcryptjs');
const User = require('../models/User');
const WebsiteSettings = require('../models/WebsiteSettings');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { signUserToken } = require('../utils/tokens');
const { randomToken, hashToken } = require('../utils/random');
const emailService = require('./emailService');
const { createNotification } = require('./notificationService');

const publicUser = (user) => user.toJSON();

async function registrationSettings() {
  const settings = await WebsiteSettings.getSingleton();
  return settings.registration;
}

async function register({ username, email, password, phone }) {
  const registration = await registrationSettings();
  if (!registration.enabled) {
    throw ApiError.forbidden('Registration is currently disabled');
  }

  const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
  if (existing) {
    throw ApiError.conflict(
      existing.email === email.toLowerCase() ? 'An account with this email already exists' : 'Username is taken'
    );
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const verificationToken = randomToken(32);

  const user = await User.create({
    username,
    email: email.toLowerCase(),
    phone: phone || '',
    passwordHash,
    emailVerified: false,
    emailVerificationToken: hashToken(verificationToken),
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    lastLoginAt: new Date(),
  });

  const verificationRequired = env.requireEmailVerification || registration.requireEmailVerification;

  // Best-effort emails — never fail registration because SMTP is unavailable.
  emailService.sendVerificationEmail(user, verificationToken).catch((err) => {
    console.error('[auth] verification email failed:', err.message);
  });

  await createNotification({
    user: user._id,
    type: 'account',
    title: 'Welcome to MEODA-17',
    message: 'Your account is ready. Verify your email and jump into your first game!',
    link: '/games',
  }).catch(() => {});

  return {
    user: publicUser(user),
    verificationRequired,
    ...(verificationRequired ? {} : { token: signUserToken(user._id) }),
  };
}

async function login({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  const registration = await registrationSettings();
  if ((env.requireEmailVerification || registration.requireEmailVerification) && !user.emailVerified) {
    throw ApiError.forbidden('Verify your email before signing in');
  }

  if (user.status === 'banned') throw ApiError.forbidden('This account has been banned');
  if (user.status === 'suspended') throw ApiError.forbidden('This account is suspended');
  if (user.status === 'inactive') throw ApiError.forbidden('This account is inactive');

  user.lastLoginAt = new Date();
  await user.save();

  return { user: publicUser(user), token: signUserToken(user._id) };
}

async function verifyEmail(token) {
  const user = await User.findOne({
    emailVerificationToken: hashToken(token),
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw ApiError.badRequest('Verification link is invalid or has expired');
  if (user.emailVerified) return publicUser(user);

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  await createNotification({
    user: user._id,
    type: 'account',
    title: 'Email verified',
    message: 'Thanks for verifying your email. Your account is fully set up.',
  }).catch(() => {});

  return publicUser(user);
}

async function resendVerification(email) {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+emailVerificationToken +emailVerificationExpires'
  );
  if (user && !user.emailVerified) {
    const token = randomToken(32);
    user.emailVerificationToken = hashToken(token);
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    await emailService.sendVerificationEmail(user, token).catch((err) => {
      console.error('[auth] verification email resend failed:', err.message);
    });
  }
  return true;
}

async function forgotPassword(email) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordResetToken +passwordResetExpires');
  // Always resolve to avoid leaking which emails exist.
  if (!user) return true;

  const token = randomToken(32);
  user.passwordResetToken = hashToken(token);
  user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  await emailService.sendPasswordResetEmail(user, token);
  return true;
}

async function resetPassword(token, password) {
  const user = await User.findOne({
    passwordResetToken: hashToken(token),
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires +passwordHash');

  if (!user) throw ApiError.badRequest('Reset link is invalid or has expired');

  user.passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await createNotification({
    user: user._id,
    type: 'account',
    title: 'Password changed',
    message: 'Your password was reset. If this was not you, contact support immediately.',
  }).catch(() => {});

  return true;
}

async function changePassword(user, currentPassword, newPassword) {
  const account = await User.findById(user._id).select('+passwordHash');
  const valid = await bcrypt.compare(currentPassword, account.passwordHash);
  if (!valid) throw ApiError.badRequest('Current password is incorrect');
  account.passwordHash = await bcrypt.hash(newPassword, env.bcryptRounds);
  await account.save();
  return true;
}

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
  registrationSettings,
};
