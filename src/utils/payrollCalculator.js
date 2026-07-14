/**
 * Pure payroll math. Kept free of DB/Express so it is trivially unit-testable
 * and reusable. All money values are treated as plain numbers (major units).
 */

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Progressive income-tax on annual taxable income using a slab table.
 * Slabs default to a simplified illustrative structure.
 * @returns {number} annual tax
 */
function calculateAnnualTax(annualTaxable, slabs = DEFAULT_TAX_SLABS) {
  if (annualTaxable <= 0) return 0;
  let tax = 0;
  for (const slab of slabs) {
    if (annualTaxable > slab.from) {
      const upper = slab.to === null ? annualTaxable : Math.min(annualTaxable, slab.to);
      tax += (upper - slab.from) * slab.rate;
    }
  }
  return round2(tax);
}

const DEFAULT_TAX_SLABS = [
  { from: 0, to: 300000, rate: 0 },
  { from: 300000, to: 600000, rate: 0.05 },
  { from: 600000, to: 900000, rate: 0.1 },
  { from: 900000, to: 1200000, rate: 0.15 },
  { from: 1200000, to: 1500000, rate: 0.2 },
  { from: 1500000, to: null, rate: 0.3 },
];

/**
 * Compute a full monthly payslip breakdown from a salary structure.
 *
 * @param {Object} params
 * @param {number} params.basic                 monthly basic pay
 * @param {Array<{name,amount}>} [params.allowances]  monthly allowances
 * @param {Array<{name,amount}>} [params.deductions]  fixed monthly deductions
 * @param {number} [params.providentFundRate]   fraction of basic (e.g. 0.12)
 * @param {number} [params.lopDays]             loss-of-pay days
 * @param {number} [params.workingDays]         days in the pay period
 * @param {boolean}[params.taxable]             whether to apply income tax
 * @param {Array}  [params.taxSlabs]            optional custom slab table
 */
function computePayslip({
  basic,
  allowances = [],
  deductions = [],
  providentFundRate = 0.12,
  lopDays = 0,
  workingDays = 30,
  taxable = true,
  taxSlabs = DEFAULT_TAX_SLABS,
}) {
  if (basic == null || basic < 0) throw new Error('basic must be a non-negative number');
  if (workingDays <= 0) throw new Error('workingDays must be positive');

  const allowanceTotal = allowances.reduce((s, a) => s + (a.amount || 0), 0);
  const grossFull = basic + allowanceTotal;

  // Pro-rate gross for loss-of-pay days.
  const effectiveLop = Math.min(Math.max(lopDays, 0), workingDays);
  const perDay = grossFull / workingDays;
  const lopDeduction = round2(perDay * effectiveLop);
  const grossEarned = round2(grossFull - lopDeduction);

  // Statutory + fixed deductions.
  const providentFund = round2(basic * providentFundRate);
  const fixedDeductionTotal = deductions.reduce((s, d) => s + (d.amount || 0), 0);

  // Income tax on annualised earned gross (simplified).
  const incomeTax = taxable ? round2(calculateAnnualTax(grossEarned * 12, taxSlabs) / 12) : 0;

  const totalDeductions = round2(providentFund + fixedDeductionTotal + incomeTax + lopDeduction);
  const netPay = round2(grossFull - totalDeductions);

  return {
    basic: round2(basic),
    allowanceTotal: round2(allowanceTotal),
    grossFull: round2(grossFull),
    lopDays: effectiveLop,
    lopDeduction,
    grossEarned,
    providentFund,
    fixedDeductionTotal: round2(fixedDeductionTotal),
    incomeTax,
    totalDeductions,
    netPay,
    breakdown: {
      allowances: allowances.map((a) => ({ name: a.name, amount: round2(a.amount || 0) })),
      deductions: [
        { name: 'Provident Fund', amount: providentFund },
        ...deductions.map((d) => ({ name: d.name, amount: round2(d.amount || 0) })),
        { name: 'Income Tax', amount: incomeTax },
        ...(lopDeduction > 0 ? [{ name: 'Loss of Pay', amount: lopDeduction }] : []),
      ],
    },
  };
}

module.exports = { computePayslip, calculateAnnualTax, DEFAULT_TAX_SLABS, round2 };
