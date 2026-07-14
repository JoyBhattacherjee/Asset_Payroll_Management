const express = require('express');
const ctrl = require('../controllers/leave.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam } = require('../validators/common');
const { reviewLeaveSchema } = require('../validators/leave.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.LEAVE_READ, PERMISSIONS.LEAVE_APPROVE), ctrl.list);
router.patch(
  '/:id/review',
  authorize(PERMISSIONS.LEAVE_APPROVE),
  validate(idParam, 'params'),
  validate(reviewLeaveSchema),
  auditLog('leave.review', 'LeaveRequest'),
  ctrl.review
);

module.exports = router;
