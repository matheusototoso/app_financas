-- App Finanças — Schema inicial
-- Execute este arquivo no SQL Editor do Supabase

-- Extensão para UUID
create extension if not exists "uuid-ossp";

-- Tabela de transações
create table if not exists public.transactions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  description text not null,
  amount      numeric(12, 2) not null check (amount > 0),
  date        date not null,
  type        text not null check (type in ('receita', 'despesa')),
  category    text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Índices para performance
create index if not exists transactions_user_id_idx on public.transactions(user_id);
create index if not exists transactions_date_idx on public.transactions(date desc);
create index if not exists transactions_type_idx on public.transactions(type);

-- Trigger para updated_at automático
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

-- Row Level Security
alter table public.transactions enable row level security;

-- Política: usuário vê apenas suas próprias transações
create policy "users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

-- Política: usuário insere apenas com seu próprio user_id
create policy "users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

-- Política: usuário atualiza apenas suas próprias transações
create policy "users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Política: usuário deleta apenas suas próprias transações
create policy "users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);
