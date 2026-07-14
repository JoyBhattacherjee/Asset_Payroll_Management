const express = require('express');
const ctrl = require('../controllers/payroll.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const { auditLog } = require('../middleware/auditLogger');
const { idParam, objectId } = require('../validators/common');
const { z } = require('zod');
const {
  salaryStructureSchema,
  createPayrollRunSchema,
} = require('../validators/payroll.validator');
const { PERMISSIONS } = require('../constants/roles');

const router = express.Router();
router.use(authenticate);

/* Salary structures */
router.post(
  '/salary-structures',
  authorize(PERMISSIONS.PAYROLL_MANAGE),
  validate(salaryStructureSchema),
  auditLog('payroll.structure.set', 'SalaryStructure'),
  ctrl.setStructure
);
router.get(
  '/salary-structures/:employeeId',
  authorize(PERMISSIONS.PAYROLL_MANAGE),
  validate(z.object({ employeeId: objectId }), 'params'),
  ctrl.getStructure
);

/* Payroll runs */
router.get('/runs', authorize(PERMISSIONS.PAYSLIP_READ), ctrl.listRuns);
router.post(
  '/runs',
  authorize(PERMISSIONS.PAYROLL_RUN),
  validate(createPayrollRunSchema),
  auditLog('payroll.run.generate', 'PayrollRun'),
  ctrl.generateRun
);
router.get(
  '/runs/:id',
  authorize(PERMISSIONS.PAYSLIP_READ),
  validate(idParam, 'params'),
  ctrl.getRun
);
router.post(
  '/runs/:id/approve',
  authorize(PERMISSIONS.PAYROLL_RUN),
  validate(idParam, 'params'),
  auditLog('payroll.run.approve', 'PayrollRun'),
  ctrl.approveRun
);

/* Payslips */
router.get('/payslips', authorize(PERMISSIONS.PAYSLIP_READ), ctrl.listPayslips);
router.get(
  '/payslips/:id',
  authorize(PERMISSIONS.PAYSLIP_READ),
  validate(idParam, 'params'),
  ctrl.getPayslip
);

module.exports = router;
