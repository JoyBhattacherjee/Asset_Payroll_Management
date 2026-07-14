const express = require('express');
const ctrl = require('../controllers/employee.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam } = require('../validators/common');
const { createEmployeeSchema, updateEmployeeSchema } = require('../validators/employee.validator');
const { createLeaveSchema } = require('../validators/leave.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

/* ── Self-service routes (any authenticated employee) ───── */
router.get('/me', authorize(PERMISSIONS.EMPLOYEE_READ_SELF), ctrl.myProfile);
router.get('/me/assets', authorize(PERMISSIONS.ASSET_READ_SELF), ctrl.myAssets);
router.get('/me/payslips', authorize(PERMISSIONS.PAYSLIP_READ_SELF), ctrl.myPayslips);
router.get('/me/leaves', authorize(PERMISSIONS.LEAVE_REQUEST), ctrl.myLeaves);
router.post(
  '/me/leaves',
  authorize(PERMISSIONS.LEAVE_REQUEST),
  validate(createLeaveSchema),
  auditLog('leave.request', 'LeaveRequest'),
  ctrl.requestLeave
);

/* ── HR / admin management routes ───────────────────────── */
router.get('/', authorize(PERMISSIONS.EMPLOYEE_READ), ctrl.list);
router.post(
  '/',
  authorize(PERMISSIONS.EMPLOYEE_MANAGE),
  validate(createEmployeeSchema),
  auditLog('employee.create', 'Employee'),
  ctrl.create
);
router.get('/:id', authorize(PERMISSIONS.EMPLOYEE_READ), validate(idParam, 'params'), ctrl.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.EMPLOYEE_MANAGE),
  validate(idParam, 'params'),
  validate(updateEmployeeSchema),
  auditLog('employee.update', 'Employee'),
  ctrl.update
);

module.exports = router;
