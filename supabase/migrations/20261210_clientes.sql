-- Vision Web: clientes reais + isolamento por administrador.
create extension if not exists pgcrypto;

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  site_url text not null,
  whatsapp text not null,
  endereco text,
  valor_mensal numeric(10,2) not null default 0 check (valor_mensal >= 0),
  status text not null default 'ativo' check (status in ('ativo','suspenso')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clientes_user_id_idx on public.clientes(user_id);
create index if not exists clientes_created_at_idx on public.clientes(created_at);
create index if not exists clientes_status_idx on public.clientes(status);

alter table public.clientes enable row level security;

drop policy if exists "clientes_select_own" on public.clientes;
drop policy if exists "clientes_insert_own" on public.clientes;
drop policy if exists "clientes_update_own" on public.clientes;
drop policy if exists "clientes_delete_own" on public.clientes;

create policy "clientes_select_own"
on public.clientes for select
to authenticated
using (user_id = auth.uid());

create policy "clientes_insert_own"
on public.clientes for insert
to authenticated
with check (user_id = auth.uid());

create policy "clientes_update_own"
on public.clientes for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "clientes_delete_own"
on public.clientes for delete
to authenticated
using (user_id = auth.uid());

create or replace function public.set_clientes_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists clientes_updated_at on public.clientes;
create trigger clientes_updated_at
before update on public.clientes
for each row execute function public.set_clientes_updated_at();

alter table public.clientes replica identity full;

-- Realtime é opcional; se o projeto já usa publicação realtime, mantenha-a.
do $$
begin
  alter publication supabase_realtime add table public.clientes;
exception when duplicate_object then
  null;
when undefined_object then
  null;
end $$;
