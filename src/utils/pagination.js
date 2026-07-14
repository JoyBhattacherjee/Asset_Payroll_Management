/** Normalise page/limit/sort query params into safe values. */
function parsePagination(query, { defaultLimit = 20, maxLimit = 100 } = {}) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  page = Number.isNaN(page) || page < 1 ? 1 : page;
  limit = Number.isNaN(limit) || limit < 1 ? defaultLimit : Math.min(limit, maxLimit);

  const skip = (page - 1) * limit;

  let sort = { createdAt: -1 };
  if (query.sort) {
    sort = {};
    for (const field of String(query.sort).split(',')) {
      if (!field) continue;
      if (field.startsWith('-')) sort[field.slice(1)] = -1;
      else sort[field] = 1;
    }
  }
  return { page, limit, skip, sort };
}

module.exports = { parsePagination };
