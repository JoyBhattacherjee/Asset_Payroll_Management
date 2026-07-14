const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const service = require('../services/employee.service');
const assetService = require('../services/asset.service');
const payrollService = require('../services/payroll.service');
const leaveService = require('../services/leave.service');

const list = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.list(req.query);
  sendSuccess(res, {
    message: 'Employees',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});

const getById = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Employee', data: await service.getById(req.params.id) });
});

const create = asyncHandler(async (req, res) => {
  const emp = await service.create(req.body);
  res.locals.resourceId = emp._id.toString();
  sendSuccess(res, { statusCode: 201, message: 'Employee created', data: emp });
});

const update = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Employee updated',
    data: await service.update(req.params.id, req.body),
  });
});

/* ── Self-service (the logged-in employee) ──────────────── */

const myProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'My profile', data: await service.getByUser(req.user._id) });
});

const myAssets = asyncHandler(async (req, res) => {
  const emp = await service.getByUser(req.user._id);
  sendSuccess(res, { message: 'My assets', data: await assetService.assetsForEmployee(emp._id) });
});

const myPayslips = asyncHandler(async (req, res) => {
  const emp = await service.getByUser(req.user._id);
  sendSuccess(res, {
    message: 'My payslips',
    data: await payrollService.payslipsForEmployee(emp._id),
  });
});

const myLeaves = asyncHandler(async (req, res) => {
  const emp = await service.getByUser(req.user._id);
  sendSuccess(res, { message: 'My leave requests', data: await leaveService.forEmployee(emp._id) });
});

const requestLeave = asyncHandler(async (req, res) => {
  const emp = await service.getByUser(req.user._id);
  const leave = await leaveService.createRequest(emp._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Leave requested', data: leave });
});

module.exports = {
  list,
  getById,
  create,
  update,
  myProfile,
  myAssets,
  myPayslips,
  myLeaves,
  requestLeave,
};
