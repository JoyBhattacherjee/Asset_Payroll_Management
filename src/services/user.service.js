const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.search) {
    filter.$or = [
      { firstName: new RegExp(query.search, 'i') },
      { lastName: new RegExp(query.search, 'i') },
      { email: new RegExp(query.search, 'i') },
    ];
  }
  if (query.role) filter.roles = query.role;

  const [items, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getById(id) {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

async function create(data) {
  const exists = await User.findOne({ email: data.email });
  if (exists) throw ApiError.conflict('Email already registered');
  return User.create(data);
}

async function update(id, data) {
  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

async function deactivate(id) {
  const user = await User.findByIdAndUpdate(id, { isActive: false }, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

module.exports = { list, getById, create, update, deactivate };
