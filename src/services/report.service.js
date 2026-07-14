const Employee = require('../models/Employee');
const Asset = require('../models/Asset');
const Department = require('../models/Department');
const PayrollRun = require('../models/PayrollRun');
const LeaveRequest = require('../models/LeaveRequest');
const { ASSET_STATUS, EMPLOYEE_STATUS, LEAVE_STATUS } = require('../constants/enums');

/** High-level dashboard counters and aggregates. */
async function dashboard() {
  const [
    totalEmployees,
    activeEmployees,
    totalDepartments,
    totalAssets,
    assetsByStatus,
    pendingLeaves,
    lastRun,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: EMPLOYEE_STATUS.ACTIVE }),
    Department.countDocuments(),
    Asset.countDocuments(),
    Asset.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    LeaveRequest.countDocuments({ status: LEAVE_STATUS.PENDING }),
    PayrollRun.findOne().sort({ year: -1, month: -1 }),
  ]);

  const assetStatusMap = Object.fromEntries(Object.values(ASSET_STATUS).map((s) => [s, 0]));
  for (const row of assetsByStatus) assetStatusMap[row._id] = row.count;

  const assetValue = await Asset.aggregate([
    { $group: { _id: null, total: { $sum: '$purchaseCost' } } },
  ]);

  return {
    employees: { total: totalEmployees, active: activeEmployees },
    departments: totalDepartments,
    assets: {
      total: totalAssets,
      byStatus: assetStatusMap,
      totalPurchaseValue: assetValue[0]?.total || 0,
    },
    leave: { pending: pendingLeaves },
    lastPayrollRun: lastRun
      ? {
          month: lastRun.month,
          year: lastRun.year,
          status: lastRun.status,
          totalNet: lastRun.totalNet,
        }
      : null,
  };
}

/** Headcount grouped by department. */
async function headcountByDepartment() {
  return Employee.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'department' } },
    { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, department: '$department.name', count: 1 } },
    { $sort: { count: -1 } },
  ]);
}

module.exports = { dashboard, headcountByDepartment };
