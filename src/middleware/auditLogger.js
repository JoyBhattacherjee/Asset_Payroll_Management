const AuditLog = require('../models/AuditLog');
const logger = require('../utils/logger');

/**
 * Records an audit entry after a successful state-changing response.
 * Attach to routes that mutate data: auditLog('asset.assign', 'Asset').
 * Never blocks the response — failures are logged, not thrown.
 */
function auditLog(action, resource) {
  return (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        AuditLog.create({
          actor: req.user?._id,
          actorEmail: req.user?.email,
          action,
          resource,
          resourceId: req.params.id || res.locals.resourceId,
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          ip: req.ip,
          metadata: res.locals.auditMeta,
        }).catch((err) => logger.error(`Audit log failed: ${err.message}`));
      }
    });
    next();
  };
}

module.exports = { auditLog };
