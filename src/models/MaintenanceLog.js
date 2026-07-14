const mongoose = require('mongoose');
const { MAINTENANCE_TYPE } = require('../constants/enums');

const maintenanceLogSchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    type: {
      type: String,
      enum: Object.values(MAINTENANCE_TYPE),
      default: MAINTENANCE_TYPE.SERVICE,
    },
    description: { type: String, required: true, trim: true },
    cost: { type: Number, default: 0, min: 0 },
    performedBy: { type: String, trim: true },
    scheduledDate: { type: Date },
    completedDate: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MaintenanceLog', maintenanceLogSchema);
