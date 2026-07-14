const express = require('express');
const ctrl = require('../controllers/department.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam } = require('../validators/common');
const {
  createDepartmentSchema,
  updateDepartmentSchema,
} = require('../validators/department.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.DEPARTMENT_READ), ctrl.list);
router.post(
  '/',
  authorize(PERMISSIONS.DEPARTMENT_MANAGE),
  validate(createDepartmentSchema),
  auditLog('department.create', 'Department'),
  ctrl.create
);
router.get(
  '/:id',
  authorize(PERMISSIONS.DEPARTMENT_READ),
  validate(idParam, 'params'),
  ctrl.getById
);
router.patch(
  '/:id',
  authorize(PERMISSIONS.DEPARTMENT_MANAGE),
  validate(idParam, 'params'),
  validate(updateDepartmentSchema),
  auditLog('department.update', 'Department'),
  ctrl.update
);
router.delete(
  '/:id',
  authorize(PERMISSIONS.DEPARTMENT_MANAGE),
  validate(idParam, 'params'),
  auditLog('department.delete', 'Department'),
  ctrl.remove
);

module.exports = router;
