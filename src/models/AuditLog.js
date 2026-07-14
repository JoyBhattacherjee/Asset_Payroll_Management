const mongoose = require('mongoose');

/**
 * Append-only record of state-changing actions for compliance & debugging.
 * Written by the auditLogger middleware and selected services.
 */
const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorEmail: { type: String },
    action: { type: String, required: true }, // e.g. "asset.assign"
    resource: { type: String, required: true }, // e.g. "Asset"
    resourceId: { type: String },
    method: { type: String },
    path: { type: String },
    statusCode: { type: Number },
    ip: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ resource: 1, resourceId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
