const { z } = require('zod');
const { objectId } = require('./common');
const { ASSET_STATUS, ASSET_CONDITION, MAINTENANCE_TYPE } = require('../constants/enums');

const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  defaultUsefulLifeYears: z.coerce.number().int().min(1).max(50).optional(),
});

const createAssetSchema = z.object({
  assetTag: z.string().min(1).max(30),
  name: z.string().min(1).max(150),
  category: objectId,
  serialNumber: z.string().max(100).optional(),
  manufacturer: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  condition: z.nativeEnum(ASSET_CONDITION).optional(),
  purchaseDate: z.coerce.date(),
  purchaseCost: z.coerce.number().min(0),
  salvageValue: z.coerce.number().min(0).optional(),
  usefulLifeYears: z.coerce.number().int().min(1).max(50).optional(),
  warrantyExpiry: z.coerce.date().optional(),
  location: z.string().max(150).optional(),
  notes: z.string().max(500).optional(),
});

const updateAssetSchema = createAssetSchema.partial().extend({
  status: z.nativeEnum(ASSET_STATUS).optional(),
});

const assignAssetSchema = z.object({
  employee: objectId,
  conditionOnAssign: z.nativeEnum(ASSET_CONDITION).optional(),
  notes: z.string().max(500).optional(),
});

const returnAssetSchema = z.object({
  conditionOnReturn: z.nativeEnum(ASSET_CONDITION).optional(),
  notes: z.string().max(500).optional(),
});

const maintenanceSchema = z.object({
  type: z.nativeEnum(MAINTENANCE_TYPE).optional(),
  description: z.string().min(1).max(500),
  cost: z.coerce.number().min(0).optional(),
  performedBy: z.string().max(100).optional(),
  scheduledDate: z.coerce.date().optional(),
  completedDate: z.coerce.date().optional(),
});

module.exports = {
  createCategorySchema,
  createAssetSchema,
  updateAssetSchema,
  assignAssetSchema,
  returnAssetSchema,
  maintenanceSchema,
};
