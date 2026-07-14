const request = require('supertest');
const createApp = require('../../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('../setup');
const config = require('../../src/config');
const { ROLES } = require('../../src/constants/roles');
const User = require('../../src/models/User');
const Employee = require('../../src/models/Employee');

const app = createApp();
const prefix = config.apiPrefix;

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(closeTestDB);

/** Helper: create a user with roles directly, then log in for a token. */
async function makeUserAndLogin(roles) {
  const email = `${roles.join('_').toLowerCase()}_${Date.now()}@c.com`;
  await User.create({
    firstName: 'Role',
    lastName: 'User',
    email,
    password: 'Passw0rd!',
    roles,
  });
  const res = await request(app)
    .post(`${prefix}/auth/login`)
    .send({ email, password: 'Passw0rd!' });
  return { token: res.body.data.accessToken, userId: res.body.data.user.id };
}

describe('Asset lifecycle & RBAC', () => {
  test('asset manager can create a category and asset; employee cannot', async () => {
    const mgr = await makeUserAndLogin([ROLES.ASSET_MANAGER]);
    const emp = await makeUserAndLogin([ROLES.EMPLOYEE]);

    const cat = await request(app)
      .post(`${prefix}/assets/categories`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ name: 'Laptops', defaultUsefulLifeYears: 4 });
    expect(cat.status).toBe(201);

    const forbidden = await request(app)
      .post(`${prefix}/assets/categories`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ name: 'Phones' });
    expect(forbidden.status).toBe(403);

    const asset = await request(app)
      .post(`${prefix}/assets`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({
        assetTag: 'AST-001',
        name: 'MacBook',
        category: cat.body.data.id,
        purchaseDate: '2024-01-01',
        purchaseCost: 200000,
        usefulLifeYears: 4,
      });
    expect(asset.status).toBe(201);
    expect(asset.body.data.status).toBe('AVAILABLE');
  });

  test('assign then return updates asset status correctly', async () => {
    const mgr = await makeUserAndLogin([ROLES.ASSET_MANAGER]);

    // Create an employee to receive the asset.
    const empUser = await User.create({
      firstName: 'Recv',
      lastName: 'Er',
      email: `recv_${Date.now()}@c.com`,
      password: 'Passw0rd!',
      roles: [ROLES.EMPLOYEE],
    });
    const employee = await Employee.create({
      employeeCode: `E-${Date.now()}`,
      user: empUser._id,
      designation: 'Dev',
      dateOfJoining: new Date(),
    });

    const cat = await request(app)
      .post(`${prefix}/assets/categories`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ name: 'Laptops' });

    const asset = await request(app)
      .post(`${prefix}/assets`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({
        assetTag: 'AST-XYZ',
        name: 'ThinkPad',
        category: cat.body.data.id,
        purchaseDate: '2024-01-01',
        purchaseCost: 150000,
      });
    const assetId = asset.body.data.id;

    const assign = await request(app)
      .post(`${prefix}/assets/${assetId}/assign`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ employee: employee._id.toString() });
    expect(assign.status).toBe(201);

    const afterAssign = await request(app)
      .get(`${prefix}/assets/${assetId}`)
      .set('Authorization', `Bearer ${mgr.token}`);
    expect(afterAssign.body.data.status).toBe('ASSIGNED');

    // Assigning again should conflict.
    const doubleAssign = await request(app)
      .post(`${prefix}/assets/${assetId}/assign`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ employee: employee._id.toString() });
    expect(doubleAssign.status).toBe(409);

    const ret = await request(app)
      .post(`${prefix}/assets/${assetId}/return`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ conditionOnReturn: 'GOOD' });
    expect(ret.status).toBe(200);

    const afterReturn = await request(app)
      .get(`${prefix}/assets/${assetId}`)
      .set('Authorization', `Bearer ${mgr.token}`);
    expect(afterReturn.body.data.status).toBe('AVAILABLE');
  });

  test('depreciation endpoint returns a book value', async () => {
    const mgr = await makeUserAndLogin([ROLES.ASSET_MANAGER]);
    const cat = await request(app)
      .post(`${prefix}/assets/categories`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({ name: 'Laptops' });
    const asset = await request(app)
      .post(`${prefix}/assets`)
      .set('Authorization', `Bearer ${mgr.token}`)
      .send({
        assetTag: 'AST-DEP',
        name: 'Old Laptop',
        category: cat.body.data.id,
        purchaseDate: '2020-01-01',
        purchaseCost: 100000,
        salvageValue: 10000,
        usefulLifeYears: 5,
      });
    const res = await request(app)
      .get(`${prefix}/assets/${asset.body.data.id}/depreciation`)
      .set('Authorization', `Bearer ${mgr.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.bookValue).toBeLessThan(100000);
  });
});
