const express = require('express');
const ctrl = require('../controllers/asset.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam } = require('../validators/common');
const {
  createCategorySchema,
  createAssetSchema,
  updateAssetSchema,
  assignAssetSchema,
  returnAssetSchema,
  maintenanceSchema,
} = require('../validators/asset.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

/* Categories */
router.get('/categories', authorize(PERMISSIONS.ASSET_READ), ctrl.listCategories);
router.post(
  '/categories',
  authorize(PERMISSIONS.ASSET_MANAGE),
  validate(createCategorySchema),
  auditLog('asset.category.create', 'AssetCategory'),
  ctrl.createCategory
);

/* Assets CRUD */
router.get('/', authorize(PERMISSIONS.ASSET_READ), ctrl.list);
router.post(
  '/',
  authorize(PERMISSIONS.ASSET_MANAGE),
  validate(createAssetSchema),
  auditLog('asset.create', 'Asset'),
  ctrl.create
);
router.get('/:id', authorize(PERMISSIONS.ASSET_READ), validate(idParam, 'params'), ctrl.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.ASSET_MANAGE),
  validate(idParam, 'params'),
  validate(updateAssetSchema),
  auditLog('asset.update', 'Asset'),
  ctrl.update
);
router.delete(
  '/:id',
  authorize(PERMISSIONS.ASSET_MANAGE),
  validate(idParam, 'params'),
  auditLog('asset.delete', 'Asset'),
  ctrl.remove
);

/* Depreciation */
router.get(
  '/:id/depreciation',
  authorize(PERMISSIONS.ASSET_READ),
  validate(idParam, 'params'),
  ctrl.depreciation
);

/* Assignment lifecycle */
router.post(
  '/:id/assign',
  authorize(PERMISSIONS.ASSET_ASSIGN),
  validate(idParam, 'params'),
  validate(assignAssetSchema),
  auditLog('asset.assign', 'Asset'),
  ctrl.assign
);
router.post(
  '/:id/return',
  authorize(PERMISSIONS.ASSET_ASSIGN),
  validate(idParam, 'params'),
  validate(returnAssetSchema),
  auditLog('asset.return', 'Asset'),
  ctrl.returnAsset
);
router.get(
  '/:id/assignments',
  authorize(PERMISSIONS.ASSET_READ),
  validate(idParam, 'params'),
  ctrl.assignmentHistory
);

/* Maintenance */
router.post(
  '/:id/maintenance',
  authorize(PERMISSIONS.ASSET_MANAGE),
  validate(idParam, 'params'),
  validate(maintenanceSchema),
  auditLog('asset.maintenance.create', 'MaintenanceLog'),
  ctrl.addMaintenance
);
router.get(
  '/:id/maintenance',
  authorize(PERMISSIONS.ASSET_READ),
  validate(idParam, 'params'),
  ctrl.maintenanceHistory
);

module.exports = router;
