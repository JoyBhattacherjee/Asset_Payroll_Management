const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const userService = require('../services/user.service');

const list = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await userService.list(req.query);
  sendSuccess(res, {
    message: 'Users',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});

const getById = asyncHandler(async (req, res) => {
  const user = await userService.getById(req.params.id);
  sendSuccess(res, { message: 'User', data: user });
});

const create = asyncHandler(async (req, res) => {
  const user = await userService.create(req.body);
  res.locals.resourceId = user._id.toString();
  sendSuccess(res, { statusCode: 201, message: 'User created', data: user });
});

const update = asyncHandler(async (req, res) => {
  const user = await userService.update(req.params.id, req.body);
  sendSuccess(res, { message: 'User updated', data: user });
});

const deactivate = asyncHandler(async (req, res) => {
  const user = await userService.deactivate(req.params.id);
  sendSuccess(res, { message: 'User deactivated', data: user });
});

module.exports = { list, getById, create, update, deactivate };
