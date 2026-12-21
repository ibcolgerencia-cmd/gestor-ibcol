-- =====================================================================
--  AVISOS POR TELEGRAM DE MANTENIMIENTOS Y CALIBRACIONES PROGRAMADOS (v278)
--  Lee los cronogramas (mantenimiento y metrología) y la información de los equipos y envía al chat
--  de Telegram de IBCOL (el mismo bot de los reportes de daño) un mensaje por entidad con la sede, el
--  servicio y los equipos que tienen mantenimiento o calibración programada (marca P):
--    · cada lunes a las 7:00 a. m.: lo programado en la semana y lo que quedó pendiente de las semanas
--      anteriores del mes (P sin ejecutar);
--    · el día 1 de cada mes a las 7:00 a. m.: todo lo programado en el mes.
--  También avisa las calibraciones que vencen según la hoja de vida (próxima calibración) en ese periodo.
--  v280: las capacitaciones programadas (programa de tecnovigilancia y capacitaciones por equipo) salen en el
--  mensaje del lunes y del día 1, y cada día a las 7:00 a. m. llega el aviso de las de hoy y mañana.
--  Se puede volver a ejecutar: no borra ni cambia nada de lo ya configurado.
--  SOLO LEE: no cambia cronogramas, equipos ni reportes. Las semanas G (garantía), C (comodato),
--  E (ejecutado) y N no se avisan; tampoco los equipos dados de baja ni los quitados del cronograma.
--  Requiere haber ejecutado antes supabase/telegram_dano.sql (bot y chat conectados).
--  Ejecutar una vez en Supabase > SQL Editor.
-- =====================================================================
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.notif_crono (
  id int primary key default 1 check (id = 1),
  activo boolean not null default true,
  ultimo_semana date,
  ultimo_mes date,
  ultimo jsonb,
  updated_at timestamptz not null default now()
);
alter table public.notif_crono enable row level security;
alter table public.notif_crono add column if not exists ultimo_cap date;  -- v280
insert into public.notif_crono (id) values (1) on conflict (id) do nothing;

-- deja máximo n líneas de una lista y agrega «… y N más»
create or replace function public.tg_lineas(p text, n int) returns text language sql immutable as $$
  select case when coalesce(array_length(a, 1), 0) <= n then p else array_to_string(a[1:n], E'\n') || E'\n… y ' || (array_length(a, 1) - n) || ' más (ver el cronograma en el gestor)' end
  from (select string_to_array(coalesce(p, ''), E'\n') as a) x
$$;

-- una línea de una capacitación programada (tv_registros tipo 'sesion')
create or replace function public.tg_linea_cap(r public.tv_registros) returns text language sql stable as $$
  select '• ' || to_char(r.fecha, 'DD/MM') || coalesce(' ' || nullif(r.datos->>'hora_ini', ''), '') || ' · ' || coalesce(nullif(r.datos->>'tema', ''), 'Capacitación')
    || ' · ' || case when r.datos->>'programa' = 'equipos' then 'capacitación en equipos' else 'programa de tecnovigilancia' end
    || coalesce(' · sede ' || nullif(r.datos->>'sede', ''), '') || coalesce(' · ' || nullif(r.datos->>'modalidad', ''), '')
    || coalesce(' · ' || nullif(r.datos->>'capacitador', ''), '')
$$;

-- aviso diario: capacitaciones de hoy y de mañana (todas las entidades)
create or replace function public.tg_avisos_cap_dia(p_fecha date default null) returns int
language plpgsql security definer set search_path = public, extensions as $$
declare hoy date := coalesce(p_fecha, (now() at time zone 'America/Bogota')::date); e record; v_hoy text; n_hoy int; v_man text; n_man int; txt text; enviados int := 0;
begin
  for e in select en.id, en.razon_social from entidades en where coalesce(en.activo, true) and en.razon_social not ilike 'COTIZACI%' order by en.razon_social loop
    select string_agg(public.tg_linea_cap(r), E'\n' order by r.datos->>'hora_ini'), count(*) into v_hoy, n_hoy from tv_registros r
      where r.entidad_id = e.id and r.tipo = 'sesion' and coalesce(r.datos->>'estado', 'Programada') <> 'Ejecutada' and r.fecha = hoy;
    select string_agg(public.tg_linea_cap(r), E'\n' order by r.datos->>'hora_ini'), count(*) into v_man, n_man from tv_registros r
      where r.entidad_id = e.id and r.tipo = 'sesion' and coalesce(r.datos->>'estado', 'Programada') <> 'Ejecutada' and r.fecha = hoy + 1;
    if coalesce(n_hoy, 0) + coalesce(n_man, 0) = 0 then continue; end if;
    txt := '🎓 Capacitaciones · ' || e.razon_social;
    if n_hoy > 0 then txt := txt || E'\n\nHOY ' || to_char(hoy, 'DD/MM/YYYY') || ' (' || n_hoy || E'):\n' || public.tg_lineas(v_hoy, 15); end if;
    if n_man > 0 then txt := txt || E'\n\nMAÑANA ' || to_char(hoy + 1, 'DD/MM/YYYY') || ' (' || n_man || E'):\n' || public.tg_lineas(v_man, 15); end if;
    perform tg_enviar(left(txt, 3500), true); enviados := enviados + 1;
  end loop;
  return enviados;
end $$;
revoke execute on function public.tg_avisos_cap_dia(date) from public, anon, authenticated;

-- arma y envía los mensajes; p_alcance: 'semana' o 'mes'; p_fecha: día de referencia (hoy en Colombia)
create or replace function public.tg_avisos_crono_enviar(p_alcance text, p_fecha date default null) returns int
language plpgsql security definer set search_path = public, extensions as $$
declare
  hoy date := coalesce(p_fecha, (now() at time zone 'America/Bogota')::date);
  v_anio int := extract(year from hoy)::int; v_mes int := extract(month from hoy)::int;
  ini date; fin date;
  meses text[] := array['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  e record; s record; x record; txt text; bloque text; enviados int := 0; hay boolean; v_cap text; n_cap int; v_venc text; n_venc int;
begin
  if p_alcance = 'mes' then ini := date_trunc('month', hoy)::date; fin := (date_trunc('month', hoy) + interval '1 month - 1 day')::date;
  else ini := hoy - ((extract(isodow from hoy)::int) - 1); fin := ini + 6; end if;

  for e in select en.id, en.razon_social, coalesce(en.config, '{}'::jsonb) as cfg from entidades en
           where coalesce(en.activo, true) and en.razon_social not ilike 'COTIZACI%' order by en.razon_social loop
    txt := ''; hay := false;
    for s in
      with semanas as (  -- semanas del cronograma (1 a 4 de cada mes) que tocan los días del lunes al domingo
        select distinct extract(year from d)::int as y, extract(month from d)::int as m, least(4, (extract(day from d)::int - 1) / 7 + 1) as w
        from generate_series(ini, fin, interval '1 day') d
      ), marcas as (
        select c.tipo, c.equipo_id, c.anio as y, split_part(k.key, '-', 1)::int as m, coalesce(nullif(split_part(k.key, '-', 2), '')::int, 1) as w
        from cronogramas c cross join lateral jsonb_each_text(coalesce(c.plan, '{}'::jsonb)) k
        where c.entidad_id = e.id and c.tipo in ('mantenimiento', 'metrologia') and c.anio in (v_anio, v_anio + 1) and k.value = 'P'
      ), sel as (
        select mk.tipo, mk.equipo_id, mk.m, mk.w,
               case when p_alcance = 'mes' then 'mes'
                    when exists (select 1 from semanas sw where sw.y = mk.y and sw.m = mk.m and sw.w = mk.w) then 'semana' else 'pendiente' end as cuando
        from marcas mk
        where (p_alcance = 'mes' and mk.y = v_anio and mk.m = v_mes)
           or (p_alcance <> 'mes' and (exists (select 1 from semanas sw where sw.y = mk.y and sw.m = mk.m and sw.w = mk.w)
               or (mk.y = v_anio and mk.m = v_mes and mk.w < (select min(sw.w) from semanas sw where sw.y = v_anio and sw.m = v_mes))))
      ), hv as (  -- calibraciones que vencen en el periodo según la hoja de vida (si no están ya en el cronograma)
        select 'metrologia'::text as tipo, q.id as equipo_id, v_mes as m, 0 as w, 'hv' as cuando
        from equipos q where q.entidad_id = e.id and q.fecha_prox_metro between ini and fin
          and not exists (select 1 from sel where sel.equipo_id = q.id and sel.tipo = 'metrologia')
      ), todo as (select * from sel union all select * from hv)
      select coalesce(nullif(co.sede, ''), 'Sede principal') as sede,
             string_agg(case when t.tipo = 'mantenimiento' and t.cuando in ('semana', 'mes') then '• ' || coalesce(q.codigo_inv, '') || ' · ' || coalesce(q.nombre, '') || coalesce(' · ' || nullif(trim(coalesce(q.marca, '') || ' ' || coalesce(q.modelo, '')), ''), '') || ' · ' || coalesce(co.nombre, '') || case when p_alcance = 'mes' then ' (sem. ' || t.w || ')' else '' end end, E'\n' order by t.w, co.orden, q.orden, q.codigo_inv) as mto,
             string_agg(case when t.tipo = 'metrologia' and t.cuando in ('semana', 'mes') then '• ' || coalesce(q.codigo_inv, '') || ' · ' || coalesce(q.nombre, '') || coalesce(' · ' || nullif(trim(coalesce(q.marca, '') || ' ' || coalesce(q.modelo, '')), ''), '') || ' · ' || coalesce(co.nombre, '') || case when p_alcance = 'mes' then ' (sem. ' || t.w || ')' else '' end || coalesce(' · ' || nullif(q.hv->>'met_proveedor', ''), '') end, E'\n' order by t.w, co.orden, q.orden, q.codigo_inv) as met,
             string_agg(case when t.cuando = 'pendiente' then '• ' || case when t.tipo = 'metrologia' then 'Calibración' else 'Mantenimiento' end || ' · ' || coalesce(q.codigo_inv, '') || ' · ' || coalesce(q.nombre, '') || ' (sem. ' || t.w || ')' end, E'\n' order by t.w, q.codigo_inv) as pend,
             string_agg(case when t.cuando = 'hv' then '• ' || coalesce(q.codigo_inv, '') || ' · ' || coalesce(q.nombre, '') || ' · vence ' || to_char(q.fecha_prox_metro, 'DD/MM/YYYY') end, E'\n' order by q.fecha_prox_metro) as hvv,
             count(*) filter (where t.tipo = 'mantenimiento' and t.cuando in ('semana', 'mes')) as n_mto,
             count(*) filter (where t.tipo = 'metrologia' and t.cuando in ('semana', 'mes')) as n_met,
             count(*) filter (where t.cuando = 'pendiente') as n_pend,
             count(*) filter (where t.cuando = 'hv') as n_hv
      from todo t join equipos q on q.id = t.equipo_id left join consultorios co on co.id = q.consultorio_id
      where coalesce(q.estado, '') <> 'Dado de baja'
        and not coalesce((e.cfg->'crono_fuera'->t.tipo) ? q.id::text, false)
      group by 1 order by 1
    loop
      if coalesce(s.n_mto, 0) + coalesce(s.n_met, 0) + coalesce(s.n_pend, 0) + coalesce(s.n_hv, 0) = 0 then continue; end if;
      hay := true;
      bloque := E'\n📍 Sede: ' || s.sede;
      if s.n_mto > 0 then bloque := bloque || E'\n🔧 Mantenimiento preventivo (' || s.n_mto || E'):\n' || public.tg_lineas(s.mto, 40); end if;
      if s.n_met > 0 then bloque := bloque || E'\n📏 Calibración / metrología (' || s.n_met || E'):\n' || public.tg_lineas(s.met, 40); end if;
      if s.n_hv > 0 then bloque := bloque || E'\n📅 Calibración que vence según la hoja de vida (' || s.n_hv || E'):\n' || public.tg_lineas(s.hvv, 20); end if;
      if s.n_pend > 0 then bloque := bloque || E'\n⏰ Pendientes de semanas anteriores del mes, sin ejecutar (' || s.n_pend || E'):\n' || public.tg_lineas(s.pend, 15); end if;
      -- si el mensaje se hace muy largo, se envía lo que va y se sigue en otro
      if length(txt) + length(bloque) > 3300 and txt <> '' then
        perform tg_enviar(txt, true); enviados := enviados + 1; txt := '';
      end if;
      if txt = '' then
        txt := case when p_alcance = 'mes' then '🗓 Programado en ' || meses[v_mes] || ' ' || v_anio else '🗓 Programado esta semana (' || to_char(ini, 'DD/MM') || ' al ' || to_char(fin, 'DD/MM') || ')' end
               || E'\n🏥 ' || e.razon_social;
      end if;
      txt := txt || E'\n' || bloque;
    end loop;
    -- v280 · capacitaciones programadas (programa de tecnovigilancia y capacitaciones por equipo) de la entidad
    select string_agg(public.tg_linea_cap(r), E'\n' order by r.fecha, r.datos->>'hora_ini'), count(*) into v_cap, n_cap
      from tv_registros r where r.entidad_id = e.id and r.tipo = 'sesion' and coalesce(r.datos->>'estado', 'Programada') <> 'Ejecutada'
       and r.fecha between ini and fin;
    v_venc := null; n_venc := 0;
    if p_alcance <> 'mes' then
      select string_agg(public.tg_linea_cap(r), E'\n' order by r.fecha), count(*) into v_venc, n_venc
        from tv_registros r where r.entidad_id = e.id and r.tipo = 'sesion' and coalesce(r.datos->>'estado', 'Programada') <> 'Ejecutada'
         and r.fecha between ini - 30 and ini - 1;
    end if;
    if coalesce(n_cap, 0) + coalesce(n_venc, 0) > 0 then
      bloque := '';
      if n_cap > 0 then bloque := bloque || E'\n🎓 Capacitaciones programadas (' || n_cap || E'):\n' || public.tg_lineas(v_cap, 20); end if;
      if n_venc > 0 then bloque := bloque || E'\n⏰ Capacitaciones de las últimas 4 semanas sin registrar como ejecutadas (' || n_venc || E'):\n' || public.tg_lineas(v_venc, 10); end if;
      if length(txt) + length(bloque) > 3300 and txt <> '' then perform tg_enviar(txt, true); enviados := enviados + 1; txt := ''; end if;
      if txt = '' then
        txt := case when p_alcance = 'mes' then '🗓 Programado en ' || meses[v_mes] || ' ' || v_anio else '🗓 Programado esta semana (' || to_char(ini, 'DD/MM') || ' al ' || to_char(fin, 'DD/MM') || ')' end
               || E'\n🏥 ' || e.razon_social;
      end if;
      txt := txt || E'\n' || bloque; hay := true;
    end if;
    if hay and txt <> '' then perform tg_enviar(left(txt, 3500), true); enviados := enviados + 1; end if;
  end loop;

  update public.notif_crono set ultimo = jsonb_build_object('alcance', p_alcance, 'fecha', hoy, 'mensajes', enviados, 'enviado', now()), updated_at = now() where id = 1;
  return enviados;
end $$;
revoke execute on function public.tg_avisos_crono_enviar(text, date) from public, anon, authenticated;

-- tarea diaria (7:00 a. m. Colombia = 12:00 UTC): el día 1 envía el resumen del mes; los lunes, el de la semana
create or replace function public.tg_avisos_crono_diario() returns void language plpgsql security definer set search_path = public, extensions as $$
declare c record; hoy date := (now() at time zone 'America/Bogota')::date;
begin
  select * into c from public.notif_crono where id = 1;
  if c is null or not c.activo then return; end if;
  if extract(day from hoy) = 1 and coalesce(c.ultimo_mes, '1900-01-01') <> hoy then
    perform tg_avisos_crono_enviar('mes', hoy); update public.notif_crono set ultimo_mes = hoy where id = 1;
  end if;
  if extract(isodow from hoy) = 1 and coalesce(c.ultimo_semana, '1900-01-01') <> hoy then
    perform tg_avisos_crono_enviar('semana', hoy); update public.notif_crono set ultimo_semana = hoy where id = 1;
  end if;
  if coalesce(c.ultimo_cap, '1900-01-01') <> hoy then
    perform tg_avisos_cap_dia(hoy); update public.notif_crono set ultimo_cap = hoy where id = 1;
  end if;
end $$;
revoke execute on function public.tg_avisos_crono_diario() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'ibcol_avisos_cronograma';
select cron.schedule('ibcol_avisos_cronograma', '0 12 * * *', $$select public.tg_avisos_crono_diario()$$);

-- para el gestor (solo propietario): activar / desactivar, ver estado y enviar ahora
create or replace function public.tg_crono_config(p_activo boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  update public.notif_crono set activo = coalesce(p_activo, true), updated_at = now() where id = 1;
end $$;
create or replace function public.tg_crono_estado() returns jsonb language plpgsql security definer set search_path = public as $$
declare c record;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select * into c from public.notif_crono where id = 1;
  return jsonb_build_object('activo', coalesce(c.activo, false), 'ultimo', c.ultimo, 'ultimo_semana', c.ultimo_semana, 'ultimo_mes', c.ultimo_mes);
end $$;
create or replace function public.tg_crono_ahora(p_alcance text) returns int language plpgsql security definer set search_path = public, extensions as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  return tg_avisos_crono_enviar(case when p_alcance = 'mes' then 'mes' else 'semana' end, null);
end $$;
grant execute on function public.tg_crono_config(boolean), public.tg_crono_estado(), public.tg_crono_ahora(text) to authenticated;
