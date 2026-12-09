-- ==========================================================================
-- LMC Imobiliária Ltda — Banco de dados da vitrine (Supabase / Postgres)
--
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run.
-- Pode rodar mais de uma vez sem problema (é idempotente).
--
-- Segurança (RLS):
--   • Visitantes (anon) só LEEM imóveis com status 'ativo'.
--   • Só quem está logado E tem o e-mail na tabela public.admins pode
--     cadastrar, editar, excluir, tirar da vitrine e enviar fotos.
-- ==========================================================================

-- 1) Quem pode administrar ------------------------------------------------
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;
-- Sem policies de propósito: ninguém lê nem altera esta tabela pela API.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2) Imóveis ---------------------------------------------------------------
create table if not exists public.imoveis (
  id            text primary key,
  titulo        text not null,
  finalidade    text not null default 'comprar' check (finalidade in ('comprar', 'alugar')),
  tipo          text not null default 'Apartamento',
  preco         numeric(14, 2) not null default 0,
  bairro        text not null default '',
  quartos       integer not null default 0,
  banheiros     integer not null default 0,
  area          numeric(10, 2) not null default 0,
  descricao     text not null default '',
  foto          text not null default '',
  destaque      boolean not null default false,
  status        text not null default 'ativo' check (status in ('ativo', 'indisponivel')),
  status_motivo text not null default '',
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists imoveis_status_criado_idx on public.imoveis (status, criado_em desc);

alter table public.imoveis enable row level security;

drop policy if exists "vitrine: todos leem imoveis ativos" on public.imoveis;
create policy "vitrine: todos leem imoveis ativos"
  on public.imoveis for select
  to anon, authenticated
  using (status = 'ativo' or public.is_admin());

drop policy if exists "painel: admin cadastra" on public.imoveis;
create policy "painel: admin cadastra"
  on public.imoveis for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "painel: admin edita" on public.imoveis;
create policy "painel: admin edita"
  on public.imoveis for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "painel: admin exclui" on public.imoveis;
create policy "painel: admin exclui"
  on public.imoveis for delete
  to authenticated
  using (public.is_admin());

-- 3) Fotos (Storage) -------------------------------------------------------
-- Bucket público: qualquer pessoa vê a foto pelo link; só a gestora envia/apaga.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('imoveis', 'imoveis', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "fotos: admin envia" on storage.objects;
create policy "fotos: admin envia"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'imoveis' and public.is_admin());

drop policy if exists "fotos: admin lista" on storage.objects;
create policy "fotos: admin lista"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'imoveis' and public.is_admin());

drop policy if exists "fotos: admin substitui" on storage.objects;
create policy "fotos: admin substitui"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'imoveis' and public.is_admin());

drop policy if exists "fotos: admin apaga" on storage.objects;
create policy "fotos: admin apaga"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'imoveis' and public.is_admin());

-- 4) Libere o e-mail da gestora (troque pelo e-mail real do login) ---------
-- insert into public.admins (email) values ('email-da-leticia@exemplo.com')
-- on conflict do nothing;
