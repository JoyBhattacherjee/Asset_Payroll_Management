const Employee = require('../models/Employee');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');

const POPULATE = [
  { path: 'user', select: 'firstName lastName email roles isActive' },
  { path: 'department', select: 'name code' },
  { path: 'reportingManager', populate: { path: 'user', select: 'firstName lastName' } },
];

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.department) filter.department = query.department;
  if (query.status) filter.status = query.status;
  if (query.search) filter.$or = [{ employeeCode: new RegExp(query.search, 'i') }];

  const [items, total] = await Promise.all([
    Employee.find(filter).populate(POPULATE).sort(sort).skip(skip).limit(limit),
    Employee.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getById(id) {
  const emp = await Employee.findById(id).populate(POPULATE);
  if (!emp) throw ApiError.notFound('Employee not found');
  return emp;
}

/** Look up the employee profile tied to a given user account. */
async function getByUser(userId) {
  const emp = await Employee.findOne({ user: userId }).populate(POPULATE);
  if (!emp) throw ApiError.notFound('No employee profile linked to this account');
  return emp;
}

async function create(data) {
  const user = await User.findById(data.user);
  if (!user) throw ApiError.badRequest('Linked user does not exist');

  const existing = await Employee.findOne({ user: data.user });
  if (existing) throw ApiError.conflict('This user already has an employee profile');

  return Employee.create(data);
}

async function update(id, data) {
  const emp = await Employee.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate(POPULATE);
  if (!emp) throw ApiError.notFound('Employee not found');
  return emp;
}

module.exports = { list, getById, getByUser, create, update };
