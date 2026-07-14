const mongoose = require('mongoose');
const { PAYSLIP_STATUS } = require('../constants/enums');

const lineItemSchema = new mongoose.Schema({ name: String, amount: Number }, { _id: false });

const payslipSchema = new mongoose.Schema(
  {
    payrollRun: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PayrollRun',
      required: true,
      index: true,
    },
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      index: true,
    },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    basic: { type: Number, required: true },
    grossFull: { type: Number, required: true },
    grossEarned: { type: Number, required: true },
    lopDays: { type: Number, default: 0 },
    providentFund: { type: Number, default: 0 },
    incomeTax: { type: Number, default: 0 },
    totalDeductions: { type: Number, required: true },
    netPay: { type: Number, required: true },
    earnings: { type: [lineItemSchema], default: [] },
    deductions: { type: [lineItemSchema], default: [] },
    status: {
      type: String,
      enum: Object.values(PAYSLIP_STATUS),
      default: PAYSLIP_STATUS.GENERATED,
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// One payslip per employee per run.
payslipSchema.index({ payrollRun: 1, employee: 1 }, { unique: true });

module.exports = mongoose.model('Payslip', payslipSchema);
