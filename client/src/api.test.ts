import { describe, expect, it } from 'vitest';
import { formatMoney } from './api';

describe('formatMoney', () => {
  it('formats cents as currency', () => {
    expect(formatMoney(12050, 'USD')).toMatch(/120\.50/);
  });
});
