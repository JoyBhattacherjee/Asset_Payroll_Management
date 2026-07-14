const mongoose = require('mongoose');
const { ASSET_STATUS, ASSET_CONDITION } = require('../constants/enums');

const assetSchema = new mongoose.Schema(
  {
    assetTag: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'AssetCategory', required: true },
    serialNumber: { type: String, trim: true, index: true },
    manufacturer: { type: String, trim: true },
    model: { type: String, trim: true },
    status: {
      type: String,
      enum: Object.values(ASSET_STATUS),
      default: ASSET_STATUS.AVAILABLE,
      index: true,
    },
    condition: {
      type: String,
      enum: Object.values(ASSET_CONDITION),
      default: ASSET_CONDITION.NEW,
    },
    purchaseDate: { type: Date, required: true },
    purchaseCost: { type: Number, required: true, min: 0 },
    salvageValue: { type: Number, default: 0, min: 0 },
    usefulLifeYears: { type: Number, default: 5, min: 1 },
    warrantyExpiry: { type: Date },
    location: { type: String, trim: true },
    // Denormalised pointer to the currently assigned employee (null when free).
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);
