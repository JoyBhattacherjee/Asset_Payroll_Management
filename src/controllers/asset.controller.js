const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const service = require('../services/asset.service');

/* Categories */
const createCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    statusCode: 201,
    message: 'Category created',
    data: await service.createCategory(req.body),
  });
});
const listCategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, { message: 'Categories', data: await service.listCategories() });
});

/* Assets */
const list = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.listAssets(req.query);
  sendSuccess(res, {
    message: 'Assets',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});
const getById = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Asset', data: await service.getAsset(req.params.id) });
});
const create = asyncHandler(async (req, res) => {
  const asset = await service.createAsset(req.body);
  res.locals.resourceId = asset._id.toString();
  sendSuccess(res, { statusCode: 201, message: 'Asset created', data: asset });
});
const update = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Asset updated',
    data: await service.updateAsset(req.params.id, req.body),
  });
});
const remove = asyncHandler(async (req, res) => {
  await service.deleteAsset(req.params.id);
  sendSuccess(res, { message: 'Asset deleted' });
});
const depreciation = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Depreciation',
    data: await service.getDepreciation(req.params.id, req.query.asOf),
  });
});

/* Assignments */
const assign = asyncHandler(async (req, res) => {
  const assignment = await service.assign(req.params.id, req.body, req.user._id);
  res.locals.auditMeta = { employee: req.body.employee };
  sendSuccess(res, { statusCode: 201, message: 'Asset assigned', data: assignment });
});
const returnAsset = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Asset returned',
    data: await service.returnAsset(req.params.id, req.body),
  });
});
const assignmentHistory = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Assignment history',
    data: await service.assignmentHistory(req.params.id),
  });
});

/* Maintenance */
const addMaintenance = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    statusCode: 201,
    message: 'Maintenance logged',
    data: await service.addMaintenance(req.params.id, req.body, req.user._id),
  });
});
const maintenanceHistory = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Maintenance history',
    data: await service.maintenanceHistory(req.params.id),
  });
});

module.exports = {
  createCategory,
  listCategories,
  list,
  getById,
  create,
  update,
  remove,
  depreciation,
  assign,
  returnAsset,
  assignmentHistory,
  addMaintenance,
  maintenanceHistory,
};
