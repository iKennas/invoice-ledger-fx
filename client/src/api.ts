export interface Invoice {
  id: string;
  customerName: string;
  currency: string;
  subtotalCents: number;
  vatRate: number;
  vatCents: number;
  totalCents: number;
  baseCurrency: string;
  fxRate: number;
  totalBaseCents: number;
  status: string;
}

const API = import.meta.env.VITE_API_URL ?? '';

export async function fetchInvoices(): Promise<Invoice[]> {
  const res = await fetch(`${API}/api/invoices`);
  if (!res.ok) throw new Error('Failed to load invoices');
  return res.json();
}

export async function createInvoice(data: {
  customerName: string;
  currency: string;
  subtotalCents: number;
  vatRate: number;
}): Promise<Invoice> {
  const res = await fetch(`${API}/api/invoices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, baseCurrency: 'EUR' }),
  });
  if (!res.ok) throw new Error('Failed to create invoice');
  return res.json();
}

export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).format(cents / 100);
}
