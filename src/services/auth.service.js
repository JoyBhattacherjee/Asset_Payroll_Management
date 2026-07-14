const ms = require('../utils/timeParse');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const config = require('../config');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../utils/token');

/** Build the JWT payload from a user document. */
function buildPayload(user) {
  return { sub: user._id.toString(), email: user.email, roles: user.roles };
}

/** Issue an access + refresh pair and persist the (hashed) refresh token. */
async function issueTokens(user, ip) {
  const payload = buildPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + ms(config.jwt.refreshExpiresIn)),
    createdByIp: ip,
  });

  return { accessToken, refreshToken };
}

async function register(data, ip) {
  const exists = await User.findOne({ email: data.email });
  if (exists) throw ApiError.conflict('Email already registered');

  const user = await User.create(data);
  const tokens = await issueTokens(user, ip);
  return { user: user.toJSON(), ...tokens };
}

async function login({ email, password }, ip) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Account is deactivated');

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user, ip);
  return { user: user.toJSON(), ...tokens };
}

/** Rotate refresh token: verify, revoke old, issue new pair. */
async function refresh(rawToken, ip) {
  let payload;
  try {
    payload = verifyRefreshToken(rawToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const stored = await RefreshToken.findOne({ tokenHash: hashToken(rawToken) });
  if (!stored || !stored.isActive()) {
    throw ApiError.unauthorized('Refresh token is no longer valid');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw ApiError.unauthorized('User no longer active');

  stored.revokedAt = new Date();
  await stored.save();

  const tokens = await issueTokens(user, ip);
  return { user: user.toJSON(), ...tokens };
}

/** Revoke a specific refresh token (logout). */
async function logout(rawToken) {
  if (!rawToken) return;
  await RefreshToken.findOneAndUpdate(
    { tokenHash: hashToken(rawToken), revokedAt: null },
    { revokedAt: new Date() }
  );
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  // Revoke all refresh tokens so other sessions must re-authenticate.
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
}

module.exports = { register, login, refresh, logout, changePassword };
