const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const service = require('../services/department.service');

const list = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.list(req.query);
  sendSuccess(res, {
    message: 'Departments',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});

const getById = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Department', data: await service.getById(req.params.id) });
});

const create = asyncHandler(async (req, res) => {
  const dept = await service.create(req.body);
  res.locals.resourceId = dept._id.toString();
  sendSuccess(res, { statusCode: 201, message: 'Department created', data: dept });
});

const update = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Department updated',
    data: await service.update(req.params.id, req.body),
  });
});

const remove = asyncHandler(async (req, res) => {
  await service.remove(req.params.id);
  sendSuccess(res, { message: 'Department deleted' });
});

module.exports = { list, getById, create, update, remove };
