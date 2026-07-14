const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const service = require('../services/payroll.service');

/* Salary structures */
const setStructure = asyncHandler(async (req, res) => {
  const structure = await service.setSalaryStructure(req.body, req.user._id);
  sendSuccess(res, { statusCode: 201, message: 'Salary structure set', data: structure });
});
const getStructure = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Active salary structure',
    data: await service.getActiveStructure(req.params.employeeId),
  });
});

/* Payroll runs */
const generateRun = asyncHandler(async (req, res) => {
  const run = await service.generatePayrollRun(req.body, req.user._id);
  res.locals.resourceId = run._id.toString();
  res.locals.auditMeta = { month: run.month, year: run.year, employeeCount: run.employeeCount };
  sendSuccess(res, { statusCode: 201, message: 'Payroll run generated', data: run });
});
const listRuns = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.listRuns(req.query);
  sendSuccess(res, {
    message: 'Payroll runs',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});
const getRun = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Payroll run', data: await service.getRun(req.params.id) });
});
const approveRun = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Payroll run approved',
    data: await service.approveRun(req.params.id, req.user._id),
  });
});

/* Payslips */
const listPayslips = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.listPayslips(req.query);
  sendSuccess(res, {
    message: 'Payslips',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});
const getPayslip = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: 'Payslip', data: await service.getPayslip(req.params.id) });
});

module.exports = {
  setStructure,
  getStructure,
  generateRun,
  listRuns,
  getRun,
  approveRun,
  listPayslips,
  getPayslip,
};
