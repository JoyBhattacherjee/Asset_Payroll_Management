const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./index');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Asset Management & Payroll API',
      version: '1.0.0',
      description:
        'A production-style backend with RBAC covering employees, departments, ' +
        'asset lifecycle (assignment, maintenance, depreciation) and payroll ' +
        '(salary structures, payroll runs, payslips, tax & PF).',
      license: { name: 'MIT' },
    },
    servers: [{ url: config.apiPrefix, description: 'API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['firstName', 'lastName', 'email', 'password'],
          properties: {
            firstName: { type: 'string', example: 'Ada' },
            lastName: { type: 'string', example: 'Lovelace' },
            email: { type: 'string', example: 'ada@company.com' },
            password: { type: 'string', example: 'Passw0rd!' },
            roles: { type: 'array', items: { type: 'string' }, example: ['EMPLOYEE'] },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'admin@company.com' },
            password: { type: 'string', example: 'Admin@12345' },
          },
        },
      },
    },
    tags: [
      { name: 'Auth' },
      { name: 'Users' },
      { name: 'Departments' },
      { name: 'Employees' },
      { name: 'Assets' },
      { name: 'Payroll' },
      { name: 'Leaves' },
      { name: 'Reports' },
    ],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
