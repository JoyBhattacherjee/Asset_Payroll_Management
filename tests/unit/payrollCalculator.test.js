const {
  computePayslip,
  calculateAnnualTax,
  DEFAULT_TAX_SLABS,
} = require('../../src/utils/payrollCalculator');

describe('calculateAnnualTax', () => {
  test('returns 0 for income within the tax-free slab', () => {
    expect(calculateAnnualTax(250000)).toBe(0);
  });

  test('applies 5% on the second slab only', () => {
    // 400,000 => 0 on first 300k, 5% on next 100k = 5000
    expect(calculateAnnualTax(400000)).toBe(5000);
  });

  test('is progressive across multiple slabs', () => {
    // 1,000,000 => 0 + 15000 (5% of 300k) + 30000 (10% of 300k) + 15000 (15% of 100k)
    expect(calculateAnnualTax(1000000)).toBe(60000);
  });

  test('never taxes negative income', () => {
    expect(calculateAnnualTax(-5000)).toBe(0);
  });

  test('uses the top marginal rate for very high income', () => {
    const tax = calculateAnnualTax(2000000, DEFAULT_TAX_SLABS);
    // top slab is 30% on amount above 1.5M => 150000 of that portion
    expect(tax).toBeGreaterThan(150000);
  });
});

describe('computePayslip', () => {
  const base = {
    basic: 50000,
    allowances: [{ name: 'HRA', amount: 20000 }],
    deductions: [{ name: 'Insurance', amount: 1000 }],
    providentFundRate: 0.12,
    workingDays: 30,
  };

  test('computes gross as basic + allowances', () => {
    const p = computePayslip(base);
    expect(p.grossFull).toBe(70000);
  });

  test('computes provident fund as a fraction of basic', () => {
    const p = computePayslip(base);
    expect(p.providentFund).toBe(6000); // 12% of 50000
  });

  test('net pay = gross - total deductions', () => {
    const p = computePayslip(base);
    expect(p.netPay).toBe(p.grossFull - p.totalDeductions);
  });

  test('loss-of-pay reduces earned gross and net pay', () => {
    const withLop = computePayslip({ ...base, lopDays: 3 });
    const noLop = computePayslip(base);
    expect(withLop.lopDeduction).toBeGreaterThan(0);
    expect(withLop.netPay).toBeLessThan(noLop.netPay);
  });

  test('caps loss-of-pay days at the number of working days', () => {
    const p = computePayslip({ ...base, lopDays: 999, workingDays: 30 });
    expect(p.lopDays).toBe(30);
  });

  test('skips income tax when taxable is false', () => {
    const p = computePayslip({ ...base, taxable: false });
    expect(p.incomeTax).toBe(0);
  });

  test('throws on negative basic', () => {
    expect(() => computePayslip({ ...base, basic: -1 })).toThrow();
  });

  test('throws on non-positive working days', () => {
    expect(() => computePayslip({ ...base, workingDays: 0 })).toThrow();
  });

  test('deduction breakdown always includes Provident Fund and Income Tax', () => {
    const names = computePayslip(base).breakdown.deductions.map((d) => d.name);
    expect(names).toContain('Provident Fund');
    expect(names).toContain('Income Tax');
  });
});
