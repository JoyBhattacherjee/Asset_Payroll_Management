const mongoose = require('mongoose');

const assetCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    // Default useful life (years) used for depreciation of assets in this category.
    defaultUsefulLifeYears: { type: Number, default: 5, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssetCategory', assetCategorySchema);
