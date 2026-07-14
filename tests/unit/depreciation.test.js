const { straightLineDepreciation } = require('../../src/utils/depreciation');

describe('straightLineDepreciation', () => {
  test('book value equals cost at purchase time', () => {
    const now = new Date();
    const r = straightLineDepreciation({
      purchaseCost: 100000,
      salvageValue: 10000,
      usefulLifeYears: 5,
      purchaseDate: now,
      asOf: now,
    });
    expect(r.bookValue).toBe(100000);
    expect(r.accumulatedDepreciation).toBe(0);
  });

  test('depreciates linearly over time', () => {
    const purchaseDate = new Date('2020-01-01');
    const asOf = new Date('2022-01-01'); // ~2 years
    const r = straightLineDepreciation({
      purchaseCost: 100000,
      salvageValue: 0,
      usefulLifeYears: 10,
      purchaseDate,
      asOf,
    });
    // annual dep = 10,000 → ~20,000 after 2 years
    expect(r.accumulatedDepreciation).toBeGreaterThan(19000);
    expect(r.accumulatedDepreciation).toBeLessThan(21000);
  });

  test('never falls below salvage value', () => {
    const r = straightLineDepreciation({
      purchaseCost: 100000,
      salvageValue: 15000,
      usefulLifeYears: 2,
      purchaseDate: new Date('2000-01-01'),
      asOf: new Date('2030-01-01'),
    });
    expect(r.bookValue).toBe(15000);
    expect(r.fullyDepreciated).toBe(true);
  });

  test('throws on invalid useful life', () => {
    expect(() =>
      straightLineDepreciation({
        purchaseCost: 1000,
        usefulLifeYears: 0,
        purchaseDate: new Date(),
      })
    ).toThrow();
  });
});
