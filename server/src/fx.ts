export interface FxRate {
  from: string;
  to: string;
  rate: number;
  asOf: string;
}

// Demo rates — production would call ECB or Open Exchange Rates
const RATES: Record<string, number> = {
  'USD:EUR': 0.92,
  'GBP:EUR': 1.17,
  'EUR:EUR': 1,
  'USD:USD': 1,
  'GBP:GBP': 1,
};

export function getFxRate(from: string, to: string): FxRate {
  const key = `${from.toUpperCase()}:${to.toUpperCase()}`;
  const direct = RATES[key];
  if (direct !== undefined) {
    return { from, to, rate: direct, asOf: new Date().toISOString() };
  }
  const reverseKey = `${to.toUpperCase()}:${from.toUpperCase()}`;
  const reverse = RATES[reverseKey];
  if (reverse !== undefined) {
    return { from, to, rate: 1 / reverse, asOf: new Date().toISOString() };
  }
  throw new Error(`No FX rate for ${from} → ${to}`);
}

export function convertCents(amountCents: number, rate: number): number {
  return Math.round(amountCents * rate);
}

export interface VatResult {
  subtotalCents: number;
  vatRate: number;
  vatCents: number;
  totalCents: number;
}

export function calculateVat(subtotalCents: number, vatRate: number): VatResult {
  const vatCents = Math.round(subtotalCents * vatRate);
  return {
    subtotalCents,
    vatRate,
    vatCents,
    totalCents: subtotalCents + vatCents,
  };
}

export interface InvoiceTotals extends VatResult {
  baseCurrency: string;
  fxRate: number;
  totalBaseCents: number;
}

export function buildInvoiceTotals(
  subtotalCents: number,
  currency: string,
  vatRate: number,
  baseCurrency: string
): InvoiceTotals {
  const vat = calculateVat(subtotalCents, vatRate);
  const fx = getFxRate(currency, baseCurrency);
  const totalBaseCents = convertCents(vat.totalCents, fx.rate);
  return {
    ...vat,
    baseCurrency,
    fxRate: fx.rate,
    totalBaseCents,
  };
}
