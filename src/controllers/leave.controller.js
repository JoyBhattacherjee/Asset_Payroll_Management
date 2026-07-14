const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPaginationMeta } = require('../utils/ApiResponse');
const service = require('../services/leave.service');

const list = asyncHandler(async (req, res) => {
  const { items, total, page, limit } = await service.list(req.query);
  sendSuccess(res, {
    message: 'Leave requests',
    data: items,
    meta: buildPaginationMeta(page, limit, total),
  });
});

const review = asyncHandler(async (req, res) => {
  const leave = await service.review(req.params.id, req.body, req.user._id);
  res.locals.auditMeta = { status: leave.status };
  sendSuccess(res, { message: `Leave ${leave.status.toLowerCase()}`, data: leave });
});

module.exports = { list, review };
