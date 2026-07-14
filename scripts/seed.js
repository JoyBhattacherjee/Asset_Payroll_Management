/* eslint-disable no-console */
/**
 * Seed the database with demo data so the API is explorable immediately.
 * Usage: npm run seed
 *
 * Idempotent-ish: it wipes the core collections first, then recreates data.
 * DO NOT run against a production database.
 */
require('dotenv').config();
const mongoose = require('mongoose');

const { connectDB, disconnectDB } = require('../src/config/database');
const config = require('../src/config');
const { ROLES } = require('../src/constants/roles');
const { EMPLOYMENT_TYPE, ASSET_CONDITION } = require('../src/constants/enums');

const User = require('../src/models/User');
const Department = require('../src/models/Department');
const Employee = require('../src/models/Employee');
const AssetCategory = require('../src/models/AssetCategory');
const Asset = require('../src/models/Asset');
const SalaryStructure = require('../src/models/SalaryStructure');

async function wipe() {
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Employee.deleteMany({}),
    AssetCategory.deleteMany({}),
    Asset.deleteMany({}),
    SalaryStructure.deleteMany({}),
  ]);
}

async function seed() {
  await connectDB();
  console.log('Connected. Wiping existing demo data...');
  await wipe();

  /* ── Users ────────────────────────────────────────────── */
  const password = config.seed.adminPassword;

  const admin = await User.create({
    firstName: 'System',
    lastName: 'Admin',
    email: config.seed.adminEmail,
    password,
    roles: [ROLES.ADMIN],
  });

  // Only manager/emp1/emp2 are referenced later; the rest are demo login
  // accounts persisted for exploration, so we skip binding them.
  const [, , , manager, emp1, emp2] = await User.create([
    { firstName: 'Hedy', lastName: 'HR', email: 'hr@company.com', password, roles: [ROLES.HR] },
    {
      firstName: 'Pat',
      lastName: 'Payroll',
      email: 'payroll@company.com',
      password,
      roles: [ROLES.PAYROLL],
    },
    {
      firstName: 'Sam',
      lastName: 'Assets',
      email: 'assets@company.com',
      password,
      roles: [ROLES.ASSET_MANAGER],
    },
    {
      firstName: 'Mona',
      lastName: 'Manager',
      email: 'manager@company.com',
      password,
      roles: [ROLES.MANAGER],
    },
    {
      firstName: 'Eve',
      lastName: 'Engineer',
      email: 'eve@company.com',
      password,
      roles: [ROLES.EMPLOYEE],
    },
    {
      firstName: 'Ola',
      lastName: 'Operator',
      email: 'ola@company.com',
      password,
      roles: [ROLES.EMPLOYEE],
    },
  ]);

  /* ── Departments ──────────────────────────────────────── */
  const [engineering, operations] = await Department.create([
    { name: 'Engineering', code: 'ENG', description: 'Software & platform' },
    { name: 'Operations', code: 'OPS', description: 'Business operations' },
  ]);

  /* ── Employees ────────────────────────────────────────── */
  const managerEmp = await Employee.create({
    employeeCode: 'EMP-001',
    user: manager._id,
    department: engineering._id,
    designation: 'Engineering Manager',
    employmentType: EMPLOYMENT_TYPE.FULL_TIME,
    dateOfJoining: new Date('2021-03-01'),
  });

  const [eveEmp, olaEmp] = await Employee.create([
    {
      employeeCode: 'EMP-002',
      user: emp1._id,
      department: engineering._id,
      designation: 'Senior Engineer',
      employmentType: EMPLOYMENT_TYPE.FULL_TIME,
      dateOfJoining: new Date('2022-06-15'),
      reportingManager: managerEmp._id,
    },
    {
      employeeCode: 'EMP-003',
      user: emp2._id,
      department: operations._id,
      designation: 'Operations Analyst',
      employmentType: EMPLOYMENT_TYPE.FULL_TIME,
      dateOfJoining: new Date('2023-01-10'),
    },
  ]);

  engineering.manager = managerEmp._id;
  await engineering.save();

  /* ── Salary structures ────────────────────────────────── */
  await SalaryStructure.create([
    {
      employee: managerEmp._id,
      basic: 90000,
      allowances: [
        { name: 'House Rent', amount: 36000 },
        { name: 'Transport', amount: 8000 },
      ],
      deductions: [{ name: 'Health Insurance', amount: 2000 }],
      createdBy: admin._id,
    },
    {
      employee: eveEmp._id,
      basic: 70000,
      allowances: [
        { name: 'House Rent', amount: 28000 },
        { name: 'Transport', amount: 6000 },
      ],
      deductions: [{ name: 'Health Insurance', amount: 1500 }],
      createdBy: admin._id,
    },
    {
      employee: olaEmp._id,
      basic: 45000,
      allowances: [{ name: 'House Rent', amount: 18000 }],
      deductions: [],
      createdBy: admin._id,
    },
  ]);

  /* ── Asset catalogue ──────────────────────────────────── */
  const [laptops, monitors] = await AssetCategory.create([
    { name: 'Laptops', description: 'Portable computers', defaultUsefulLifeYears: 4 },
    { name: 'Monitors', description: 'External displays', defaultUsefulLifeYears: 6 },
  ]);

  await Asset.create([
    {
      assetTag: 'AST-LAP-001',
      name: 'MacBook Pro 14"',
      category: laptops._id,
      serialNumber: 'C02XYZ123',
      manufacturer: 'Apple',
      model: 'MBP14 M3',
      condition: ASSET_CONDITION.NEW,
      purchaseDate: new Date('2024-01-15'),
      purchaseCost: 220000,
      salvageValue: 20000,
      usefulLifeYears: 4,
      location: 'HQ - Floor 3',
    },
    {
      assetTag: 'AST-LAP-002',
      name: 'ThinkPad X1 Carbon',
      category: laptops._id,
      serialNumber: 'LN0099887',
      manufacturer: 'Lenovo',
      model: 'X1 Gen 11',
      condition: ASSET_CONDITION.GOOD,
      purchaseDate: new Date('2023-05-20'),
      purchaseCost: 160000,
      salvageValue: 15000,
      usefulLifeYears: 4,
      location: 'HQ - Floor 3',
    },
    {
      assetTag: 'AST-MON-001',
      name: 'Dell UltraSharp 27"',
      category: monitors._id,
      serialNumber: 'DL27U778',
      manufacturer: 'Dell',
      model: 'U2723QE',
      condition: ASSET_CONDITION.NEW,
      purchaseDate: new Date('2024-02-01'),
      purchaseCost: 45000,
      salvageValue: 5000,
      usefulLifeYears: 6,
      location: 'HQ - Floor 3',
    },
  ]);

  console.log('\nSeed complete. Demo accounts (password = SEED_ADMIN_PASSWORD):');
  console.table([
    { role: 'ADMIN', email: config.seed.adminEmail },
    { role: 'HR', email: 'hr@company.com' },
    { role: 'PAYROLL', email: 'payroll@company.com' },
    { role: 'ASSET_MANAGER', email: 'assets@company.com' },
    { role: 'MANAGER', email: 'manager@company.com' },
    { role: 'EMPLOYEE', email: 'eve@company.com' },
    { role: 'EMPLOYEE', email: 'ola@company.com' },
  ]);
  console.log(`\nDefault password: ${password}`);

  await disconnectDB();
  await mongoose.connection.close();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
