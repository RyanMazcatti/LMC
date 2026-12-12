-- ==========================================================================
-- LMC Imobiliária Ltda — Instalação do banco da vitrine (Supabase / Postgres)
--
-- COMO USAR (uma vez só):
--   1. Troque o e-mail na linha marcada com "EDITE AQUI" logo abaixo.
--   2. Supabase > SQL Editor > New query > cole este arquivo inteiro > Run.
--
-- Pode rodar de novo quando quiser (por exemplo, para liberar outro e-mail):
-- nada é apagado nem duplicado.
--
-- Segurança (RLS):
--   • Visitantes só LEEM imóveis com status 'ativo'.
--   • Só quem faz login com um e-mail da tabela public.admins pode cadastrar,
--     editar, excluir, tirar da vitrine e enviar fotos.
-- ==========================================================================

-- >>> EDITE AQUI: e-mail(s) de login da gestora (separe vários por vírgula) <<<
select set_config('lmc.admin_emails', 'email-da-gestora@exemplo.com', false);


-- 1) Quem pode administrar ------------------------------------------------
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;

-- Cada pessoa logada só enxerga a PRÓPRIA linha (é assim que o painel sabe
-- se quem entrou é a gestora). Ninguém altera esta tabela pela API.
drop policy if exists "admins: cada um ve o proprio cadastro" on public.admins;
create policy "admins: cada um ve o proprio cadastro"
  on public.admins for select
  to authenticated
  using (email = lower(coalesce((select auth.jwt()) ->> 'email', '')));

-- Função usada pelas regras abaixo. Fica no schema "private", que NÃO é
-- exposto pela API do Supabase.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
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

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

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

-- Visitantes: só imóveis ativos
drop policy if exists "vitrine: todos leem imoveis ativos" on public.imoveis;
drop policy if exists "vitrine: visitantes leem imoveis ativos" on public.imoveis;
create policy "vitrine: visitantes leem imoveis ativos"
  on public.imoveis for select
  to anon
  using (status = 'ativo');

-- Logados: ativos + (se for gestora) também os que estão fora da vitrine
drop policy if exists "painel: logados leem ativos ou tudo se admin" on public.imoveis;
create policy "painel: logados leem ativos ou tudo se admin"
  on public.imoveis for select
  to authenticated
  using (status = 'ativo' or (select private.is_admin()));

drop policy if exists "painel: admin cadastra" on public.imoveis;
create policy "painel: admin cadastra"
  on public.imoveis for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "painel: admin edita" on public.imoveis;
create policy "painel: admin edita"
  on public.imoveis for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "painel: admin exclui" on public.imoveis;
create policy "painel: admin exclui"
  on public.imoveis for delete
  to authenticated
  using ((select private.is_admin()));

-- Acesso da API às tabelas. Projetos novos do Supabase não liberam tabelas
-- automaticamente; quem decide o que cada um vê/altera são as regras (RLS) acima.
grant usage on schema public to anon, authenticated;
grant select on public.imoveis to anon;
grant select, insert, update, delete on public.imoveis to authenticated;
grant select on public.admins to authenticated;
revoke truncate, trigger, references on public.imoveis, public.admins from anon, authenticated;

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
  with check (bucket_id = 'imoveis' and (select private.is_admin()));

drop policy if exists "fotos: admin lista" on storage.objects;
create policy "fotos: admin lista"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'imoveis' and (select private.is_admin()));

drop policy if exists "fotos: admin substitui" on storage.objects;
create policy "fotos: admin substitui"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'imoveis' and (select private.is_admin()));

drop policy if exists "fotos: admin apaga" on storage.objects;
create policy "fotos: admin apaga"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'imoveis' and (select private.is_admin()));

-- Versões antigas deste script criavam a função no schema public: remove.
drop function if exists public.is_admin();

-- 4) Libera o(s) e-mail(s) informado(s) no topo ------------------------------
insert into public.admins (email)
select lower(trim(e))
from unnest(string_to_array(coalesce(current_setting('lmc.admin_emails', true), ''), ',')) as e
where trim(e) like '%_@_%._%'
  and lower(trim(e)) not like '%@exemplo.com'
on conflict (email) do nothing;

-- Conferência: mostra quem está liberado como gestora
select email as gestoras_liberadas from public.admins order by email;
