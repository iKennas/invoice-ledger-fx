import { useEffect, useState } from 'react';
import { createInvoice, fetchInvoices, formatMoney, Invoice } from './api';

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customer, setCustomer] = useState('');
  const [amount, setAmount] = useState('100');
  const [currency, setCurrency] = useState('USD');

  const load = () => fetchInvoices().then(setInvoices).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createInvoice({
      customerName: customer,
      currency,
      subtotalCents: Math.round(parseFloat(amount) * 100),
      vatRate: 0.2,
    });
    setCustomer('');
    load();
  };

  return (
    <div className="app">
      <h1>Invoice Ledger FX</h1>
      <p className="meta">Cross-border invoices with VAT and FX conversion to EUR base currency.</p>

      <div className="card">
        <h2>New invoice</h2>
        <form onSubmit={handleSubmit}>
          <input placeholder="Customer" value={customer} onChange={(e) => setCustomer(e.target.value)} required />
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
            <option value="EUR">EUR</option>
          </select>
          <button type="submit">Create</button>
        </form>
      </div>

      <h2>Ledger</h2>
      {invoices.map((inv) => (
        <div key={inv.id} className="card">
          <strong>{inv.customerName}</strong>{' '}
          <span className={`badge badge-${inv.status}`}>{inv.status}</span>
          <p className="meta">
            {formatMoney(inv.totalCents, inv.currency)} incl. VAT ({(inv.vatRate * 100).toFixed(0)}%) ·{' '}
            {formatMoney(inv.totalBaseCents, inv.baseCurrency)} @ {inv.fxRate.toFixed(4)}
          </p>
        </div>
      ))}
      {invoices.length === 0 && <p className="meta">No invoices yet.</p>}
    </div>
  );
}
