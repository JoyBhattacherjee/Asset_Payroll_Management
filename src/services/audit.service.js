const AuditLog = require('../models/AuditLog');
const { parsePagination } = require('../utils/pagination');

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.resource) filter.resource = query.resource;
  if (query.action) filter.action = query.action;
  if (query.actor) filter.actor = query.actor;

  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort(sort).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

module.exports = { list };
