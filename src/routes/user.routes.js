const express = require('express');
const ctrl = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam } = require('../validators/common');
const { createUserSchema, updateUserSchema } = require('../validators/user.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize(PERMISSIONS.USER_READ), ctrl.list);
router.post(
  '/',
  authorize(PERMISSIONS.USER_CREATE),
  validate(createUserSchema),
  auditLog('user.create', 'User'),
  ctrl.create
);
router.get('/:id', authorize(PERMISSIONS.USER_READ), validate(idParam, 'params'), ctrl.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.USER_UPDATE),
  validate(idParam, 'params'),
  validate(updateUserSchema),
  auditLog('user.update', 'User'),
  ctrl.update
);
router.delete(
  '/:id',
  authorize(PERMISSIONS.USER_DELETE),
  validate(idParam, 'params'),
  auditLog('user.deactivate', 'User'),
  ctrl.deactivate
);

module.exports = router;
