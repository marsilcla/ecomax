-- Catálogo de componentes SIN PRECIO para comerciales y captación (pestaña Componentes de la ficha de aerotermia).
-- La tabla eq_componentes sigue siendo solo de oficina y dirección; esta función devuelve los datos sin el campo precio.
create or replace function public.eq_componentes_cat()
returns table(id bigint, data jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select c.id::bigint, (c.data - 'precio') as data
  from public.eq_componentes c
  where c.empresa_id = public.mi_empresa()
  order by c.id
$$;
revoke all on function public.eq_componentes_cat() from public, anon;
grant execute on function public.eq_componentes_cat() to authenticated;
