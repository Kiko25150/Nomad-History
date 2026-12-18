create table if not exists public.membership_payments (
  id uuid primary key,
  plan_id text not null check (plan_id in ('weekly', 'monthly', 'yearly')),
  email text not null,
  phone text not null,
  sender_invoice_no text not null unique,
  qpay_invoice_id text unique,
  amount_mnt integer not null check (amount_mnt > 0),
  paid_amount_mnt numeric,
  checkout_token_hash text not null,
  status text not null check (status in ('creating', 'pending', 'paid', 'failed')),
  paid_at timestamptz,
  membership_expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.membership_payments enable row level security;
revoke all on table public.membership_payments from anon, authenticated;
grant all on table public.membership_payments to service_role;
