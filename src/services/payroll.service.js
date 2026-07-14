const SalaryStructure = require('../models/SalaryStructure');
const PayrollRun = require('../models/PayrollRun');
const Payslip = require('../models/Payslip');
const Employee = require('../models/Employee');
const LeaveRequest = require('../models/LeaveRequest');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');
const { computePayslip, round2 } = require('../utils/payrollCalculator');
const {
  PAYROLL_RUN_STATUS,
  PAYSLIP_STATUS,
  EMPLOYEE_STATUS,
  LEAVE_TYPE,
  LEAVE_STATUS,
} = require('../constants/enums');

/* ── Salary structures ──────────────────────────────────── */

/**
 * Set an employee's salary structure. Any existing active structure is
 * deactivated so exactly one remains active (see partial unique index).
 */
async function setSalaryStructure(data, actorId) {
  const employee = await Employee.findById(data.employee);
  if (!employee) throw ApiError.badRequest('Employee does not exist');

  await SalaryStructure.updateMany(
    { employee: data.employee, isActive: true },
    { isActive: false }
  );

  return SalaryStructure.create({ ...data, isActive: true, createdBy: actorId });
}

async function getActiveStructure(employeeId) {
  const structure = await SalaryStructure.findOne({ employee: employeeId, isActive: true });
  if (!structure) throw ApiError.notFound('No active salary structure for this employee');
  return structure;
}

/* ── Payroll runs ───────────────────────────────────────── */

/** Count approved UNPAID-leave days for an employee within a month. */
async function unpaidLeaveDays(employeeId, month, year) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);
  const leaves = await LeaveRequest.find({
    employee: employeeId,
    type: LEAVE_TYPE.UNPAID,
    status: LEAVE_STATUS.APPROVED,
    startDate: { $lte: end },
    endDate: { $gte: start },
  });
  return leaves.reduce((sum, l) => sum + l.days, 0);
}

/**
 * Generate a payroll run for a month/year. Creates a DRAFT run and a payslip
 * for every active employee that has an active salary structure.
 *
 * Note: for brevity this is not wrapped in a Mongo transaction. In production
 * with a replica set you would wrap the writes in a session to keep the run
 * and its payslips atomic.
 */
async function generatePayrollRun(data, actorId) {
  const { month, year, workingDays = 30, lopOverrides = {}, notes } = data;

  const existing = await PayrollRun.findOne({ month, year });
  if (existing) {
    throw ApiError.conflict(`A payroll run already exists for ${month}/${year}`);
  }

  const employees = await Employee.find({ status: EMPLOYEE_STATUS.ACTIVE });
  const structures = await SalaryStructure.find({
    employee: { $in: employees.map((e) => e._id) },
    isActive: true,
  });
  const structureByEmp = new Map(structures.map((s) => [s.employee.toString(), s]));

  const run = await PayrollRun.create({
    month,
    year,
    workingDays,
    status: PAYROLL_RUN_STATUS.PROCESSING,
    processedBy: actorId,
    notes,
  });

  let totalGross = 0;
  let totalDeductions = 0;
  let totalNet = 0;
  let count = 0;
  const payslipDocs = [];

  for (const emp of employees) {
    const structure = structureByEmp.get(emp._id.toString());
    if (!structure) continue; // skip employees without a salary structure

    const overrideLop = lopOverrides[emp._id.toString()];
    const lopDays = overrideLop != null ? overrideLop : await unpaidLeaveDays(emp._id, month, year);

    const result = computePayslip({
      basic: structure.basic,
      allowances: structure.allowances,
      deductions: structure.deductions,
      providentFundRate: structure.providentFundRate,
      lopDays,
      workingDays,
      taxable: structure.taxable,
    });

    payslipDocs.push({
      payrollRun: run._id,
      employee: emp._id,
      month,
      year,
      basic: result.basic,
      grossFull: result.grossFull,
      grossEarned: result.grossEarned,
      lopDays: result.lopDays,
      providentFund: result.providentFund,
      incomeTax: result.incomeTax,
      totalDeductions: result.totalDeductions,
      netPay: result.netPay,
      earnings: [{ name: 'Basic', amount: result.basic }, ...result.breakdown.allowances],
      deductions: result.breakdown.deductions,
      status: PAYSLIP_STATUS.GENERATED,
    });

    totalGross += result.grossFull;
    totalDeductions += result.totalDeductions;
    totalNet += result.netPay;
    count += 1;
  }

  if (payslipDocs.length > 0) {
    await Payslip.insertMany(payslipDocs);
  }

  run.status = PAYROLL_RUN_STATUS.COMPLETED;
  run.totalGross = round2(totalGross);
  run.totalDeductions = round2(totalDeductions);
  run.totalNet = round2(totalNet);
  run.employeeCount = count;
  run.processedAt = new Date();
  await run.save();

  return run;
}

async function listRuns(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.year) filter.year = Number(query.year);
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    PayrollRun.find(filter).sort(sort).skip(skip).limit(limit),
    PayrollRun.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getRun(id) {
  const run = await PayrollRun.findById(id)
    .populate('processedBy', 'firstName lastName')
    .populate('approvedBy', 'firstName lastName');
  if (!run) throw ApiError.notFound('Payroll run not found');
  return run;
}

async function approveRun(id, actorId) {
  const run = await PayrollRun.findById(id);
  if (!run) throw ApiError.notFound('Payroll run not found');
  if (run.status !== PAYROLL_RUN_STATUS.COMPLETED) {
    throw ApiError.conflict(`Only COMPLETED runs can be approved (current: ${run.status})`);
  }
  run.status = PAYROLL_RUN_STATUS.APPROVED;
  run.approvedBy = actorId;
  run.approvedAt = new Date();
  await run.save();

  await Payslip.updateMany({ payrollRun: id }, { status: PAYSLIP_STATUS.APPROVED });
  return run;
}

/* ── Payslips ───────────────────────────────────────────── */

async function listPayslips(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.payrollRun) filter.payrollRun = query.payrollRun;
  if (query.employee) filter.employee = query.employee;
  if (query.month) filter.month = Number(query.month);
  if (query.year) filter.year = Number(query.year);

  const [items, total] = await Promise.all([
    Payslip.find(filter)
      .populate({ path: 'employee', populate: { path: 'user', select: 'firstName lastName' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Payslip.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getPayslip(id) {
  const payslip = await Payslip.findById(id).populate({
    path: 'employee',
    populate: [
      { path: 'user', select: 'firstName lastName email' },
      { path: 'department', select: 'name' },
    ],
  });
  if (!payslip) throw ApiError.notFound('Payslip not found');
  return payslip;
}

async function payslipsForEmployee(employeeId) {
  return Payslip.find({ employee: employeeId }).sort({ year: -1, month: -1 });
}

module.exports = {
  setSalaryStructure,
  getActiveStructure,
  generatePayrollRun,
  listRuns,
  getRun,
  approveRun,
  listPayslips,
  getPayslip,
  payslipsForEmployee,
  unpaidLeaveDays,
};
