const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');
const { LEAVE_STATUS, LEAVE_TYPE } = require('../constants/enums');

/** Inclusive whole-day count between two dates. */
function dayCount(start, end) {
  const ms = new Date(end).setHours(0, 0, 0, 0) - new Date(start).setHours(0, 0, 0, 0);
  return Math.floor(ms / 86400000) + 1;
}

const balanceKey = {
  [LEAVE_TYPE.CASUAL]: 'casual',
  [LEAVE_TYPE.SICK]: 'sick',
  [LEAVE_TYPE.EARNED]: 'earned',
};

async function createRequest(employeeId, data) {
  const employee = await Employee.findById(employeeId);
  if (!employee) throw ApiError.notFound('Employee profile not found');

  const days = dayCount(data.startDate, data.endDate);
  const key = balanceKey[data.type];

  // UNPAID leave has no balance check; paid leave must have sufficient balance.
  if (key && employee.leaveBalance[key] < days) {
    throw ApiError.badRequest(
      `Insufficient ${data.type} leave balance (${employee.leaveBalance[key]} left, requested ${days})`
    );
  }

  return LeaveRequest.create({ ...data, employee: employeeId, days });
}

async function review(id, { status, reviewNote }, reviewerId) {
  const leave = await LeaveRequest.findById(id);
  if (!leave) throw ApiError.notFound('Leave request not found');
  if (leave.status !== LEAVE_STATUS.PENDING) {
    throw ApiError.conflict(`Leave request already ${leave.status}`);
  }

  leave.status = status;
  leave.reviewedBy = reviewerId;
  leave.reviewedAt = new Date();
  leave.reviewNote = reviewNote;
  await leave.save();

  // Deduct balance only when approving a paid leave type.
  const key = balanceKey[leave.type];
  if (status === LEAVE_STATUS.APPROVED && key) {
    await Employee.findByIdAndUpdate(leave.employee, {
      $inc: { [`leaveBalance.${key}`]: -leave.days },
    });
  }
  return leave;
}

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.employee) filter.employee = query.employee;
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate({ path: 'employee', populate: { path: 'user', select: 'firstName lastName' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    LeaveRequest.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function forEmployee(employeeId) {
  return LeaveRequest.find({ employee: employeeId }).sort({ createdAt: -1 });
}

module.exports = { createRequest, review, list, forEmployee, dayCount };
