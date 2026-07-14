/**
 * Straight-line depreciation helper for assets.
 * bookValue = cost - (annualDepreciation * yearsElapsed), floored at salvage.
 */
function straightLineDepreciation({
  purchaseCost,
  salvageValue = 0,
  usefulLifeYears,
  purchaseDate,
  asOf = new Date(),
}) {
  if (purchaseCost < 0) throw new Error('purchaseCost must be non-negative');
  if (usefulLifeYears <= 0) throw new Error('usefulLifeYears must be positive');

  const start = new Date(purchaseDate);
  const yearsElapsed = Math.max(0, (asOf - start) / (365.25 * 24 * 60 * 60 * 1000));
  const depreciableBase = Math.max(0, purchaseCost - salvageValue);
  const annualDepreciation = depreciableBase / usefulLifeYears;
  const accumulated = Math.min(depreciableBase, annualDepreciation * yearsElapsed);
  const bookValue = Math.max(salvageValue, purchaseCost - accumulated);

  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  return {
    yearsElapsed: round2(yearsElapsed),
    annualDepreciation: round2(annualDepreciation),
    accumulatedDepreciation: round2(accumulated),
    bookValue: round2(bookValue),
    fullyDepreciated: bookValue <= salvageValue,
  };
}

module.exports = { straightLineDepreciation };
