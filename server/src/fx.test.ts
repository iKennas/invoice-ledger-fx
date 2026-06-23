import { describe, expect, it } from '@jest/globals';
import { buildInvoiceTotals, calculateVat, convertCents, getFxRate } from './fx.js';

describe('fx', () => {
  it('returns identity rate for same currency', () => {
    const r = getFxRate('EUR', 'EUR');
    expect(r.rate).toBe(1);
  });

  it('converts USD to EUR', () => {
    const r = getFxRate('USD', 'EUR');
    expect(convertCents(10000, r.rate)).toBe(9200);
  });
});

describe('vat', () => {
  it('calculates 20% VAT', () => {
    const v = calculateVat(10000, 0.2);
    expect(v.vatCents).toBe(2000);
    expect(v.totalCents).toBe(12000);
  });
});

describe('buildInvoiceTotals', () => {
  it('combines VAT and FX for cross-border invoice', () => {
    const t = buildInvoiceTotals(10000, 'USD', 0.2, 'EUR');
    expect(t.vatCents).toBe(2000);
    expect(t.totalCents).toBe(12000);
    expect(t.totalBaseCents).toBe(11040); // 12000 * 0.92
  });
});
