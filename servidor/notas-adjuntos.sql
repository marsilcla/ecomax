-- Notas entre usuarios: imágenes y PDF adjuntos (2026-12-23)
-- 1) Columna para la lista de adjuntos de cada nota: [{fid, n, t, sz}]
alter table public.eq_notas add column if not exists adjuntos jsonb;

-- 2) Quien recibe (o manda) la nota puede descargar sus adjuntos del almacén eq-archivos (ruta empresa/fid).
--    Es la misma función de antes con un bloque nuevo al principio para las notas.
CREATE OR REPLACE FUNCTION public.eq_archivo_ok(p_name text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_emp uuid := public.mi_empresa(); v_fid text := split_part(p_name,'/',2); v_q text;
begin
  if v_emp is null or split_part(p_name,'/',1) is distinct from v_emp::text or coalesce(v_fid,'') = '' then return false; end if;
  v_q := '"' || v_fid || '"';
  -- adjuntos de notas: los ven quien la manda, quien la recibe y nando
  if exists(select 1 from public.eq_notas n where n.empresa_id = v_emp and n.adjuntos is not null
            and (n.de = auth.uid() or n.para = auth.uid() or auth.uid() = '4afd285b-e469-417e-95ac-7195be1cb620'::uuid)
            and strpos(n.adjuntos::text, v_q) > 0) then return true; end if;
  if public.mi_rol() = 'instalador' then
    -- sin cambios: el instalador solo ve fotos y vídeos de sus expedientes
    return exists(
      select 1 from public.eq_exp x, jsonb_array_elements(coalesce(x.data->'files','[]'::jsonb)) f
      where x.empresa_id = v_emp and public.eq_ve(x.data)
        and f->>'fid' = v_fid and ((f->>'t') like 'image/%' or (f->>'t') like 'video/%'));
  end if;
  return exists(select 1 from public.eq_exp x where x.empresa_id = v_emp and public.eq_ve(x.data) and strpos(x.data::text, v_q) > 0)
      or exists(select 1 from public.eq_comp c where c.empresa_id = v_emp and strpos(c.data::text, v_q) > 0)
      or exists(select 1 from public.eq_fin f where f.empresa_id = v_emp and public.eq_ve_fin(f.id) and strpos(f.data::text, v_q) > 0)
      or exists(select 1 from public.eq_ajustes a where a.empresa_id = v_emp and strpos(a.data::text, v_q) > 0)
      or (public.mi_rol() in ('captcom','oficina','direccion')
          and exists(select 1 from public.eq_reclut r where r.empresa_id = v_emp and strpos(r.data::text, v_q) > 0));
end $function$;
