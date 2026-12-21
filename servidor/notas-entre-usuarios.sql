-- Notas entre usuarios de Ecomax Equipo (2026-12-21)
-- Cada fila es una nota de una persona (de) a otra (para). Si se manda a varias, hay una fila por persona.
create table if not exists public.eq_notas (
  id bigint generated always as identity primary key,
  empresa_id uuid not null default public.mi_empresa(),
  de uuid not null default auth.uid(),
  para uuid not null,
  texto text not null check (length(texto) between 1 and 2000),
  grupo text,
  created_at timestamptz not null default now(),
  leida_at timestamptz
);
create index if not exists eq_notas_para on public.eq_notas (para, leida_at);
create index if not exists eq_notas_de on public.eq_notas (de, created_at desc);
alter table public.eq_notas enable row level security;

drop policy if exists eq_notas_ver on public.eq_notas;
create policy eq_notas_ver on public.eq_notas for select to authenticated
  using (empresa_id = (select public.mi_empresa())
         and (de = (select auth.uid()) or para = (select auth.uid())
              or (select auth.uid()) = '4afd285b-e469-417e-95ac-7195be1cb620'::uuid));

drop policy if exists eq_notas_crear on public.eq_notas;
create policy eq_notas_crear on public.eq_notas for insert to authenticated
  with check (empresa_id = (select public.mi_empresa()) and de = (select auth.uid())
              and exists (select 1 from public.profiles p where p.id = para and p.empresa_id = (select public.mi_empresa()) and p.activo));

-- quien la recibe solo puede marcarla como leída
drop policy if exists eq_notas_leer on public.eq_notas;
create policy eq_notas_leer on public.eq_notas for update to authenticated
  using (para = (select auth.uid())) with check (para = (select auth.uid()));

-- quien la manda (o nando) puede borrarla
drop policy if exists eq_notas_borrar on public.eq_notas;
create policy eq_notas_borrar on public.eq_notas for delete to authenticated
  using (de = (select auth.uid()) or (select auth.uid()) = '4afd285b-e469-417e-95ac-7195be1cb620'::uuid);

revoke all on public.eq_notas from anon, authenticated;
grant select, insert, delete on public.eq_notas to authenticated;
grant update (leida_at) on public.eq_notas to authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='eq_notas') then
    alter publication supabase_realtime add table public.eq_notas;
  end if;
end $$;
