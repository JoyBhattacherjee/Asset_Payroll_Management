const express = require('express');

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const departmentRoutes = require('./department.routes');
const employeeRoutes = require('./employee.routes');
const assetRoutes = require('./asset.routes');
const payrollRoutes = require('./payroll.routes');
const leaveRoutes = require('./leave.routes');
const reportRoutes = require('./report.routes');

const router = express.Router();

router.get('/health', (_req, res) =>
  res.json({ success: true, message: 'API is healthy', timestamp: new Date().toISOString() })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/departments', departmentRoutes);
router.use('/employees', employeeRoutes);
router.use('/assets', assetRoutes);
router.use('/payroll', payrollRoutes);
router.use('/leaves', leaveRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
