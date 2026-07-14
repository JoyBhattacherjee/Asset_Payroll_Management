const { hasRole, permissionsFor } = require('../../src/middleware/rbac');
const { ROLES, PERMISSIONS } = require('../../src/constants/roles');

describe('RBAC helpers', () => {
  test('ADMIN passes any role check', () => {
    const admin = { roles: [ROLES.ADMIN] };
    expect(hasRole(admin, [ROLES.HR])).toBe(true);
    expect(hasRole(admin, [ROLES.EMPLOYEE])).toBe(true);
  });

  test('ADMIN holds every permission', () => {
    const perms = permissionsFor({ roles: [ROLES.ADMIN] });
    expect(perms.has(PERMISSIONS.PAYROLL_RUN)).toBe(true);
    expect(perms.has(PERMISSIONS.ASSET_MANAGE)).toBe(true);
  });

  test('EMPLOYEE only has self-service permissions', () => {
    const perms = permissionsFor({ roles: [ROLES.EMPLOYEE] });
    expect(perms.has(PERMISSIONS.PAYSLIP_READ_SELF)).toBe(true);
    expect(perms.has(PERMISSIONS.PAYROLL_RUN)).toBe(false);
    expect(perms.has(PERMISSIONS.USER_CREATE)).toBe(false);
  });

  test('permissions union across multiple roles', () => {
    const perms = permissionsFor({ roles: [ROLES.HR, ROLES.ASSET_MANAGER] });
    expect(perms.has(PERMISSIONS.EMPLOYEE_MANAGE)).toBe(true); // from HR
    expect(perms.has(PERMISSIONS.ASSET_MANAGE)).toBe(true); // from ASSET_MANAGER
  });

  test('non-matching role is rejected', () => {
    expect(hasRole({ roles: [ROLES.EMPLOYEE] }, [ROLES.HR])).toBe(false);
  });
});
