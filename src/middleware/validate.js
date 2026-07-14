const ApiError = require('../utils/ApiError');

/**
 * Validate req[part] against a Zod schema. On success the parsed (and
 * coerced) value replaces the raw input so controllers get clean data.
 *
 * @param {import('zod').ZodTypeAny} schema
 * @param {'body'|'query'|'params'} part
 */
const validate =
  (schema, part = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return next(ApiError.unprocessable('Validation failed', details));
    }
    req[part] = result.data;
    next();
  };

module.exports = { validate };
