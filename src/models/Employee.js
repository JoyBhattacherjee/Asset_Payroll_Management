const mongoose = require('mongoose');
const { EMPLOYMENT_TYPE, EMPLOYEE_STATUS } = require('../constants/enums');

const employeeSchema = new mongoose.Schema(
  {
    employeeCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    designation: { type: String, required: true, trim: true },
    employmentType: {
      type: String,
      enum: Object.values(EMPLOYMENT_TYPE),
      default: EMPLOYMENT_TYPE.FULL_TIME,
    },
    status: {
      type: String,
      enum: Object.values(EMPLOYEE_STATUS),
      default: EMPLOYEE_STATUS.ACTIVE,
    },
    dateOfJoining: { type: Date, required: true },
    dateOfExit: { type: Date },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    reportingManager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    bankDetails: {
      accountName: { type: String, trim: true },
      accountNumber: { type: String, trim: true, select: false },
      bankName: { type: String, trim: true },
      ifsc: { type: String, trim: true },
    },
    leaveBalance: {
      casual: { type: Number, default: 12 },
      sick: { type: Number, default: 12 },
      earned: { type: Number, default: 15 },
    },
  },
  { timestamps: true }
);

employeeSchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
