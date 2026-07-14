const { z } = require('zod');
const { LEAVE_TYPE } = require('../constants/enums');

const createLeaveSchema = z
  .object({
    type: z.nativeEnum(LEAVE_TYPE),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    reason: z.string().max(500).optional(),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });

const reviewLeaveSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().max(500).optional(),
});

module.exports = { createLeaveSchema, reviewLeaveSchema };
