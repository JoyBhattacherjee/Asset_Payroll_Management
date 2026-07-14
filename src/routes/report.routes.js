const express = require('express');
const ctrl = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

router.get('/dashboard', authorize(PERMISSIONS.REPORT_READ), ctrl.dashboard);
router.get('/headcount', authorize(PERMISSIONS.REPORT_READ), ctrl.headcount);
router.get('/audit-logs', authorize(PERMISSIONS.AUDIT_READ), ctrl.auditLogs);

module.exports = router;
