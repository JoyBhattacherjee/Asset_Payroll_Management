const { z } = require('zod');
const { objectId } = require('./common');

const componentSchema = z.object({
  name: z.string().min(1).max(60),
  amount: z.coerce.number().min(0),
});

const salaryStructureSchema = z.object({
  employee: objectId,
  basic: z.coerce.number().min(0),
  allowances: z.array(componentSchema).optional(),
  deductions: z.array(componentSchema).optional(),
  providentFundRate: z.coerce.number().min(0).max(1).optional(),
  taxable: z.boolean().optional(),
  effectiveFrom: z.coerce.date().optional(),
});

const createPayrollRunSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
  workingDays: z.coerce.number().int().min(1).max(31).optional(),
  notes: z.string().max(500).optional(),
  // Optional per-employee loss-of-pay overrides: { employeeId: lopDays }
  lopOverrides: z.record(z.string(), z.coerce.number().min(0)).optional(),
});

module.exports = { salaryStructureSchema, createPayrollRunSchema };
