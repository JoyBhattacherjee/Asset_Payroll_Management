const Department = require('../models/Department');
const Employee = require('../models/Employee');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.search) filter.name = new RegExp(query.search, 'i');

  const [items, total] = await Promise.all([
    Department.find(filter)
      .populate({ path: 'manager', populate: { path: 'user', select: 'firstName lastName email' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Department.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getById(id) {
  const dept = await Department.findById(id).populate('manager');
  if (!dept) throw ApiError.notFound('Department not found');
  return dept;
}

async function create(data) {
  return Department.create(data);
}

async function update(id, data) {
  const dept = await Department.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!dept) throw ApiError.notFound('Department not found');
  return dept;
}

async function remove(id) {
  const inUse = await Employee.countDocuments({ department: id });
  if (inUse > 0) {
    throw ApiError.conflict('Cannot delete a department that still has employees');
  }
  const dept = await Department.findByIdAndDelete(id);
  if (!dept) throw ApiError.notFound('Department not found');
  return dept;
}

module.exports = { list, getById, create, update, remove };
