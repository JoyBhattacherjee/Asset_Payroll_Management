const mongoose = require('mongoose');
const { ASSIGNMENT_STATUS, ASSET_CONDITION } = require('../constants/enums');

const assetAssignmentSchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      index: true,
    },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAt: { type: Date, default: Date.now },
    returnedAt: { type: Date },
    status: {
      type: String,
      enum: Object.values(ASSIGNMENT_STATUS),
      default: ASSIGNMENT_STATUS.ACTIVE,
      index: true,
    },
    conditionOnAssign: { type: String, enum: Object.values(ASSET_CONDITION) },
    conditionOnReturn: { type: String, enum: Object.values(ASSET_CONDITION) },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// An asset can only have one ACTIVE assignment at a time.
assetAssignmentSchema.index(
  { asset: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: ASSIGNMENT_STATUS.ACTIVE } }
);

module.exports = mongoose.model('AssetAssignment', assetAssignmentSchema);
