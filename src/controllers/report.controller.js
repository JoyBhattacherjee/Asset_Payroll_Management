const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const reportService = require('../services/report.service');
const auditService = require('../services/audit.service');
const { buildPaginationMeta } = require('../utils/ApiResponse');

const dashboard = asyncHandler(async (_req, res) => {
  sendSuccess(res, { message: 'Dashboard', data: await reportService.dashboard() });
});

const headcount = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    message: 'Headcount by department',
    data: await reportService.headcountByDepartment(),
  });
});

const auditLogs = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await auditService.list(req.query);
  sendSuccess(res, {
    message: 'Audit logs',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});

module.exports = { dashboard, headcount, auditLogs };
