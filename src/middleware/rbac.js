const ApiError = require('../utils/ApiError');
const { ROLES, ROLE_PERMISSIONS } = require('../constants/roles');

/** Does the user hold any of the required roles? ADMIN always passes. */
function hasRole(user, roles) {
  if (user.roles.includes(ROLES.ADMIN)) return true;
  return roles.some((r) => user.roles.includes(r));
}

/** Flatten a user's roles into the union of their permissions. */
function permissionsFor(user) {
  if (user.roles.includes(ROLES.ADMIN)) return new Set(ROLE_PERMISSIONS[ROLES.ADMIN]);
  const set = new Set();
  for (const role of user.roles) {
    for (const p of ROLE_PERMISSIONS[role] || []) set.add(p);
  }
  return set;
}

/** Guard a route by role(s). Usage: authorizeRoles(ROLES.HR, ROLES.ADMIN) */
function authorizeRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!hasRole(req.user, roles)) {
      return next(ApiError.forbidden('You do not have the required role for this action'));
    }
    next();
  };
}

/** Guard a route by permission(s). Usage: authorize(PERMISSIONS.ASSET_MANAGE) */
function authorize(...permissions) {
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    const held = permissionsFor(req.user);
    const ok = permissions.some((p) => held.has(p));
    if (!ok) {
      return next(ApiError.forbidden('You do not have permission for this action'));
    }
    next();
  };
}

module.exports = { authorize, authorizeRoles, hasRole, permissionsFor };
