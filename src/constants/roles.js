/**
 * Role & permission definitions for the RBAC layer.
 *
 * Roles are coarse-grained job functions. Permissions are fine-grained
 * capabilities. The `authorize` middleware can guard a route by either
 * role or permission, which keeps controllers clean and policy centralised.
 */

const ROLES = Object.freeze({
  ADMIN: 'ADMIN', // full system access
  HR: 'HR', // manages employees, departments, leave
  PAYROLL: 'PAYROLL', // manages salary structures & payroll runs
  ASSET_MANAGER: 'ASSET_MANAGER', // manages assets & assignments
  MANAGER: 'MANAGER', // department head: approves leave, views team
  EMPLOYEE: 'EMPLOYEE', // self-service: own profile, payslips, assets
});

const PERMISSIONS = Object.freeze({
  // Users
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',

  // Departments
  DEPARTMENT_MANAGE: 'department:manage',
  DEPARTMENT_READ: 'department:read',

  // Employees
  EMPLOYEE_MANAGE: 'employee:manage',
  EMPLOYEE_READ: 'employee:read',
  EMPLOYEE_READ_SELF: 'employee:read:self',

  // Assets
  ASSET_MANAGE: 'asset:manage',
  ASSET_READ: 'asset:read',
  ASSET_ASSIGN: 'asset:assign',
  ASSET_READ_SELF: 'asset:read:self',

  // Payroll
  PAYROLL_MANAGE: 'payroll:manage',
  PAYROLL_RUN: 'payroll:run',
  PAYSLIP_READ: 'payslip:read',
  PAYSLIP_READ_SELF: 'payslip:read:self',

  // Leave
  LEAVE_REQUEST: 'leave:request',
  LEAVE_APPROVE: 'leave:approve',
  LEAVE_READ: 'leave:read',

  // Audit & reporting
  AUDIT_READ: 'audit:read',
  REPORT_READ: 'report:read',
});

/**
 * Map each role to the set of permissions it holds.
 * ADMIN implicitly holds everything (handled in the middleware).
 */
const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.ADMIN]: Object.values(PERMISSIONS),

  [ROLES.HR]: [
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.DEPARTMENT_MANAGE,
    PERMISSIONS.DEPARTMENT_READ,
    PERMISSIONS.EMPLOYEE_MANAGE,
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.REPORT_READ,
  ],

  [ROLES.PAYROLL]: [
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.DEPARTMENT_READ,
    PERMISSIONS.PAYROLL_MANAGE,
    PERMISSIONS.PAYROLL_RUN,
    PERMISSIONS.PAYSLIP_READ,
    PERMISSIONS.REPORT_READ,
  ],

  [ROLES.ASSET_MANAGER]: [
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.DEPARTMENT_READ,
    PERMISSIONS.ASSET_MANAGE,
    PERMISSIONS.ASSET_READ,
    PERMISSIONS.ASSET_ASSIGN,
    PERMISSIONS.REPORT_READ,
  ],

  [ROLES.MANAGER]: [
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.DEPARTMENT_READ,
    PERMISSIONS.ASSET_READ,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.PAYSLIP_READ_SELF,
    PERMISSIONS.EMPLOYEE_READ_SELF,
    PERMISSIONS.ASSET_READ_SELF,
    PERMISSIONS.LEAVE_REQUEST,
  ],

  [ROLES.EMPLOYEE]: [
    PERMISSIONS.EMPLOYEE_READ_SELF,
    PERMISSIONS.ASSET_READ_SELF,
    PERMISSIONS.PAYSLIP_READ_SELF,
    PERMISSIONS.LEAVE_REQUEST,
  ],
});

module.exports = { ROLES, PERMISSIONS, ROLE_PERMISSIONS };
