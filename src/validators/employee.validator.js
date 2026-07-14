const { z } = require('zod');
const { objectId } = require('./common');
const { EMPLOYMENT_TYPE, EMPLOYEE_STATUS } = require('../constants/enums');

const createEmployeeSchema = z.object({
  user: objectId,
  employeeCode: z.string().min(1).max(20),
  department: objectId.optional(),
  designation: z.string().min(1).max(100),
  employmentType: z.nativeEnum(EMPLOYMENT_TYPE).optional(),
  dateOfJoining: z.coerce.date(),
  phone: z.string().max(20).optional(),
  address: z.string().max(300).optional(),
  reportingManager: objectId.optional(),
  bankDetails: z
    .object({
      accountName: z.string().optional(),
      accountNumber: z.string().optional(),
      bankName: z.string().optional(),
      ifsc: z.string().optional(),
    })
    .optional(),
});

const updateEmployeeSchema = z.object({
  department: objectId.optional(),
  designation: z.string().min(1).max(100).optional(),
  employmentType: z.nativeEnum(EMPLOYMENT_TYPE).optional(),
  status: z.nativeEnum(EMPLOYEE_STATUS).optional(),
  dateOfExit: z.coerce.date().optional(),
  phone: z.string().max(20).optional(),
  address: z.string().max(300).optional(),
  reportingManager: objectId.optional(),
  bankDetails: z
    .object({
      accountName: z.string().optional(),
      accountNumber: z.string().optional(),
      bankName: z.string().optional(),
      ifsc: z.string().optional(),
    })
    .optional(),
});

module.exports = { createEmployeeSchema, updateEmployeeSchema };
