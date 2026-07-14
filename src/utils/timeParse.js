/**
 * Parse a duration string like "15m", "7d", "24h", "30s" into milliseconds.
 * Falls back to treating a plain number as milliseconds.
 */
module.exports = function ms(value) {
  if (typeof value === 'number') return value;
  const match = /^(\d+)\s*(ms|s|m|h|d)$/.exec(String(value).trim());
  if (!match) {
    const n = Number(value);
    return Number.isNaN(n) ? 0 : n;
  }
  const num = Number(match[1]);
  const unit = match[2];
  const table = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return num * table[unit];
};
