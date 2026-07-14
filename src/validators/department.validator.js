const { z } = require('zod');
const { objectId } = require('./common');

const createDepartmentSchema = z.object({
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().max(500).optional(),
  manager: objectId.optional(),
});

const updateDepartmentSchema = createDepartmentSchema.partial().extend({
  isActive: z.boolean().optional(),
});

module.exports = { createDepartmentSchema, updateDepartmentSchema };
