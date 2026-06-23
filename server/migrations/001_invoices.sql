CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (char_length(currency) = 3),
  subtotal_cents BIGINT NOT NULL,
  vat_rate NUMERIC(5,4) NOT NULL DEFAULT 0,
  vat_cents BIGINT NOT NULL DEFAULT 0,
  total_cents BIGINT NOT NULL,
  base_currency TEXT NOT NULL DEFAULT 'EUR',
  fx_rate NUMERIC(12,6) NOT NULL DEFAULT 1,
  total_base_cents BIGINT NOT NULL,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'void')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
