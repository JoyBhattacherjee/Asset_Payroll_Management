const mongoose = require('mongoose');
const { PAYROLL_RUN_STATUS } = require('../constants/enums');

/**
 * A payroll run represents processing salaries for a single month/year.
 * Payslips reference the run; the run tracks aggregate totals & lifecycle.
 */
const payrollRunSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true, min: 2000 },
    status: {
      type: String,
      enum: Object.values(PAYROLL_RUN_STATUS),
      default: PAYROLL_RUN_STATUS.DRAFT,
      index: true,
    },
    workingDays: { type: Number, default: 30, min: 1 },
    totalGross: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },
    totalNet: { type: Number, default: 0 },
    employeeCount: { type: Number, default: 0 },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    processedAt: { type: Date },
    approvedAt: { type: Date },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// Only one run per month/year.
payrollRunSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('PayrollRun', payrollRunSchema);
