const Asset = require('../models/Asset');
const AssetCategory = require('../models/AssetCategory');
const AssetAssignment = require('../models/AssetAssignment');
const MaintenanceLog = require('../models/MaintenanceLog');
const Employee = require('../models/Employee');
const ApiError = require('../utils/ApiError');
const { parsePagination } = require('../utils/pagination');
const { straightLineDepreciation } = require('../utils/depreciation');
const { ASSET_STATUS, ASSIGNMENT_STATUS } = require('../constants/enums');

/* ── Categories ─────────────────────────────────────────── */

async function createCategory(data) {
  return AssetCategory.create(data);
}
async function listCategories() {
  return AssetCategory.find({ isActive: true }).sort({ name: 1 });
}

/* ── Assets ─────────────────────────────────────────────── */

async function listAssets(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.search) {
    filter.$or = [
      { name: new RegExp(query.search, 'i') },
      { assetTag: new RegExp(query.search, 'i') },
      { serialNumber: new RegExp(query.search, 'i') },
    ];
  }

  const [items, total] = await Promise.all([
    Asset.find(filter)
      .populate('category', 'name')
      .populate({ path: 'assignedTo', populate: { path: 'user', select: 'firstName lastName' } })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Asset.countDocuments(filter),
  ]);
  return { items, total, page, limit };
}

async function getAsset(id) {
  const asset = await Asset.findById(id)
    .populate('category')
    .populate({
      path: 'assignedTo',
      populate: { path: 'user', select: 'firstName lastName email' },
    });
  if (!asset) throw ApiError.notFound('Asset not found');
  return asset;
}

async function createAsset(data) {
  const category = await AssetCategory.findById(data.category);
  if (!category) throw ApiError.badRequest('Asset category does not exist');
  if (data.usefulLifeYears == null) data.usefulLifeYears = category.defaultUsefulLifeYears;
  return Asset.create(data);
}

async function updateAsset(id, data) {
  const asset = await Asset.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!asset) throw ApiError.notFound('Asset not found');
  return asset;
}

async function deleteAsset(id) {
  const asset = await Asset.findById(id);
  if (!asset) throw ApiError.notFound('Asset not found');
  if (asset.status === ASSET_STATUS.ASSIGNED) {
    throw ApiError.conflict('Cannot delete an asset that is currently assigned');
  }
  await asset.deleteOne();
  return asset;
}

/** Current book value via straight-line depreciation. */
async function getDepreciation(id, asOf) {
  const asset = await getAsset(id);
  const result = straightLineDepreciation({
    purchaseCost: asset.purchaseCost,
    salvageValue: asset.salvageValue,
    usefulLifeYears: asset.usefulLifeYears,
    purchaseDate: asset.purchaseDate,
    asOf: asOf ? new Date(asOf) : new Date(),
  });
  return { asset: { id: asset._id, assetTag: asset.assetTag, name: asset.name }, ...result };
}

/* ── Assignment lifecycle ───────────────────────────────── */

async function assign(assetId, { employee: employeeId, conditionOnAssign, notes }, actorId) {
  const asset = await Asset.findById(assetId);
  if (!asset) throw ApiError.notFound('Asset not found');
  if (asset.status !== ASSET_STATUS.AVAILABLE) {
    throw ApiError.conflict(`Asset is not available (current status: ${asset.status})`);
  }

  const employee = await Employee.findById(employeeId);
  if (!employee) throw ApiError.badRequest('Employee does not exist');

  const assignment = await AssetAssignment.create({
    asset: assetId,
    employee: employeeId,
    assignedBy: actorId,
    conditionOnAssign: conditionOnAssign || asset.condition,
    notes,
  });

  asset.status = ASSET_STATUS.ASSIGNED;
  asset.assignedTo = employeeId;
  await asset.save();

  return assignment.populate([
    { path: 'asset', select: 'assetTag name' },
    { path: 'employee', populate: { path: 'user', select: 'firstName lastName' } },
  ]);
}

async function returnAsset(assetId, { conditionOnReturn, notes }) {
  const asset = await Asset.findById(assetId);
  if (!asset) throw ApiError.notFound('Asset not found');

  const assignment = await AssetAssignment.findOne({
    asset: assetId,
    status: ASSIGNMENT_STATUS.ACTIVE,
  });
  if (!assignment) throw ApiError.conflict('Asset has no active assignment');

  assignment.status = ASSIGNMENT_STATUS.RETURNED;
  assignment.returnedAt = new Date();
  if (conditionOnReturn) assignment.conditionOnReturn = conditionOnReturn;
  if (notes) assignment.notes = notes;
  await assignment.save();

  asset.status = ASSET_STATUS.AVAILABLE;
  asset.assignedTo = null;
  if (conditionOnReturn) asset.condition = conditionOnReturn;
  await asset.save();

  return assignment;
}

async function assignmentHistory(assetId) {
  return AssetAssignment.find({ asset: assetId })
    .populate({ path: 'employee', populate: { path: 'user', select: 'firstName lastName' } })
    .populate('assignedBy', 'firstName lastName')
    .sort({ createdAt: -1 });
}

/** Assets currently assigned to a given employee. */
async function assetsForEmployee(employeeId) {
  return Asset.find({ assignedTo: employeeId }).populate('category', 'name');
}

/* ── Maintenance ────────────────────────────────────────── */

async function addMaintenance(assetId, data, actorId) {
  const asset = await Asset.findById(assetId);
  if (!asset) throw ApiError.notFound('Asset not found');

  const log = await MaintenanceLog.create({ ...data, asset: assetId, createdBy: actorId });

  // If scheduled but not completed, flip the asset under maintenance.
  if (!data.completedDate && asset.status === ASSET_STATUS.AVAILABLE) {
    asset.status = ASSET_STATUS.UNDER_MAINTENANCE;
    await asset.save();
  } else if (data.completedDate && asset.status === ASSET_STATUS.UNDER_MAINTENANCE) {
    asset.status = ASSET_STATUS.AVAILABLE;
    await asset.save();
  }
  return log;
}

async function maintenanceHistory(assetId) {
  return MaintenanceLog.find({ asset: assetId }).sort({ createdAt: -1 });
}

module.exports = {
  createCategory,
  listCategories,
  listAssets,
  getAsset,
  createAsset,
  updateAsset,
  deleteAsset,
  getDepreciation,
  assign,
  returnAsset,
  assignmentHistory,
  assetsForEmployee,
  addMaintenance,
  maintenanceHistory,
};
