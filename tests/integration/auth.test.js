const request = require('supertest');
const createApp = require('../../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('../setup');
const config = require('../../src/config');

const app = createApp();
const prefix = config.apiPrefix;

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(closeTestDB);

const validUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@company.com',
  password: 'Passw0rd!',
};

describe('Auth flow', () => {
  test('health check works', async () => {
    const res = await request(app).get(`${prefix}/health`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('registers a user and returns tokens', async () => {
    const res = await request(app).post(`${prefix}/auth/register`).send(validUser);
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined(); // never leak the hash
  });

  test('rejects duplicate registration', async () => {
    await request(app).post(`${prefix}/auth/register`).send(validUser);
    const res = await request(app).post(`${prefix}/auth/register`).send(validUser);
    expect(res.status).toBe(409);
  });

  test('rejects weak passwords with 422', async () => {
    const res = await request(app)
      .post(`${prefix}/auth/register`)
      .send({ ...validUser, password: 'weak' });
    expect(res.status).toBe(422);
    expect(res.body.errors).toBeDefined();
  });

  test('logs in and accesses a protected route', async () => {
    await request(app).post(`${prefix}/auth/register`).send(validUser);
    const login = await request(app)
      .post(`${prefix}/auth/login`)
      .send({ email: validUser.email, password: validUser.password });
    expect(login.status).toBe(200);

    const token = login.body.data.accessToken;
    const me = await request(app).get(`${prefix}/auth/me`).set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(validUser.email);
  });

  test('blocks protected routes without a token', async () => {
    const res = await request(app).get(`${prefix}/auth/me`);
    expect(res.status).toBe(401);
  });

  test('refresh token rotation issues a new pair', async () => {
    const reg = await request(app).post(`${prefix}/auth/register`).send(validUser);
    const res = await request(app)
      .post(`${prefix}/auth/refresh`)
      .send({ refreshToken: reg.body.data.refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
  });
});
