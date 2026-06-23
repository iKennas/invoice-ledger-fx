import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';
import { z } from 'zod';
import { buildInvoiceTotals } from './fx.js';

const PORT = Number(process.env.PORT) || 3001;
const stripeKey = process.env.STRIPE_SECRET_KEY ?? 'sk_test_demo';
const stripe = new Stripe(stripeKey, { apiVersion: '2024-11-20.acacia' });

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
  status: 'draft' | 'sent' | 'paid' | 'void';
  stripePaymentIntentId?: string;
  createdAt: string;
}

const invoices: Invoice[] = [];

const createSchema = z.object({
  customerName: z.string().min(1),
  currency: z.string().length(3),
  subtotalCents: z.number().int().positive(),
  vatRate: z.number().min(0).max(1).default(0.2),
  baseCurrency: z.string().length(3).default('EUR'),
});

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/invoices', (_req, res) => {
    res.json(invoices);
  });

  app.post('/api/invoices', (req, res) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error.flatten());
    }
    const { customerName, currency, subtotalCents, vatRate, baseCurrency } = parsed.data;
    const totals = buildInvoiceTotals(subtotalCents, currency, vatRate, baseCurrency);

    const invoice: Invoice = {
      id: crypto.randomUUID(),
      customerName,
      currency: currency.toUpperCase(),
      subtotalCents: totals.subtotalCents,
      vatRate: totals.vatRate,
      vatCents: totals.vatCents,
      totalCents: totals.totalCents,
      baseCurrency,
      fxRate: totals.fxRate,
      totalBaseCents: totals.totalBaseCents,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    invoices.push(invoice);
    res.status(201).json(invoice);
  });

  app.post('/api/invoices/:id/pay', async (req, res) => {
    const invoice = invoices.find((i) => i.id === req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Not found' });
    if (invoice.status === 'paid') return res.status(400).json({ error: 'Already paid' });

    try {
      const intent = await stripe.paymentIntents.create({
        amount: invoice.totalCents,
        currency: invoice.currency.toLowerCase(),
        metadata: { invoiceId: invoice.id },
      });
      invoice.stripePaymentIntentId = intent.id;
      invoice.status = 'sent';
      res.json({ clientSecret: intent.client_secret, invoice });
    } catch {
      invoice.status = 'sent';
      invoice.stripePaymentIntentId = `pi_demo_${invoice.id.slice(0, 8)}`;
      res.json({ clientSecret: 'demo_secret', invoice });
    }
  });

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  createApp().listen(PORT, () => console.log(`Invoice API on :${PORT}`));
}
