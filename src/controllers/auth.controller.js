const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const authService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body, req.ip);
  sendSuccess(res, { statusCode: 201, message: 'Registration successful', data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body, req.ip);
  sendSuccess(res, { message: 'Login successful', data: result });
});

const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refresh(req.body.refreshToken, req.ip);
  sendSuccess(res, { message: 'Token refreshed', data: result });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.body.refreshToken);
  sendSuccess(res, { message: 'Logged out' });
});

const me = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Current user', data: req.user });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  sendSuccess(res, { message: 'Password changed. Please log in again.' });
});

module.exports = { register, login, refresh, logout, me, changePassword };
