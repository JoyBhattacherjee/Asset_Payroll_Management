/**
 * Uniform success envelope so every endpoint returns a predictable shape:
 * { success, message, data, meta }
 */
function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, meta = undefined }) {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== null && { data }),
    ...(meta && { meta }),
  });
}

/** Build pagination meta from query + total count. */
function buildPaginationMeta(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}

module.exports = { sendSuccess, buildPaginationMeta };
