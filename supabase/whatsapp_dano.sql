-- =====================================================================
--  AVISO POR WHATSAPP DE CADA REPORTE DE DAÑO (v228)
--  Cuando se crea un reporte de daño (desde el panel, la carpeta de la entidad o el portal de calidad),
--  la base de datos envía un WhatsApp al número de IBCOL usando CallMeBot (servicio gratuito, uso personal).
--  El número y la clave (apikey) se guardan en una tabla que nadie puede leer desde la app;
--  solo el propietario la cambia desde el Panel de control › Reportes de daño › «WhatsApp».
--  Ejecutar una vez en Supabase > SQL Editor.
-- =====================================================================
create extension if not exists pg_net;

create table if not exists public.notif_whatsapp (
  id int primary key default 1 check (id = 1),
  telefono text,
  apikey text,
  activo boolean not null default false,
  ultimo_envio jsonb,
  updated_at timestamptz not null default now()
);
alter table public.notif_whatsapp enable row level security;
-- sin políticas: nadie la lee directamente; solo las funciones de abajo

create or replace function public.url_codificar(t text) returns text language sql immutable set search_path = public as $$
  select coalesce(string_agg(case when ch ~ '^[A-Za-z0-9_.~-]$' then ch
    else regexp_replace(upper(encode(convert_to(ch, 'UTF8'), 'hex')), '(..)', '%\1', 'g') end, ''), '')
  from regexp_split_to_table(coalesce(t, ''), '') as ch $$;

create or replace function public.wa_enviar(p_texto text) returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare c record; rid bigint;
begin
  select * into c from public.notif_whatsapp where id = 1;
  if c is null or not c.activo or coalesce(c.telefono, '') = '' or coalesce(c.apikey, '') = '' then return null; end if;
  select net.http_get('https://api.callmebot.com/whatsapp.php?phone=' || url_codificar(c.telefono) || '&text=' || url_codificar(left(p_texto, 1500)) || '&apikey=' || url_codificar(c.apikey)) into rid;
  update public.notif_whatsapp set ultimo_envio = jsonb_build_object('id', rid, 'fecha', now()) where id = 1;
  return rid;
end $$;
revoke execute on function public.wa_enviar(text) from public, anon, authenticated;

-- configuración (solo propietario)
create or replace function public.wa_config_guardar(p_telefono text, p_apikey text, p_activo boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  insert into public.notif_whatsapp (id, telefono, apikey, activo) values (1, p_telefono, nullif(p_apikey, ''), coalesce(p_activo, false))
  on conflict (id) do update set telefono = excluded.telefono, apikey = coalesce(nullif(p_apikey, ''), public.notif_whatsapp.apikey), activo = excluded.activo, updated_at = now();
end $$;
create or replace function public.wa_config_estado() returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare c record; r record;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select * into c from public.notif_whatsapp where id = 1;
  if c is null then return jsonb_build_object('telefono', null, 'activo', false, 'con_clave', false); end if;
  begin
    select status_code, left(content, 300) as content, error_msg into r from net._http_response where id = (c.ultimo_envio->>'id')::bigint;
  exception when others then r := null; end;
  return jsonb_build_object('telefono', c.telefono, 'activo', c.activo, 'con_clave', coalesce(c.apikey, '') <> '', 'ultimo', c.ultimo_envio,
    'respuesta', case when r is null then null else jsonb_build_object('estado', r.status_code, 'texto', r.content, 'error', r.error_msg) end);
end $$;
create or replace function public.wa_probar() returns bigint language plpgsql security definer set search_path = public as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  return public.wa_enviar('✅ *Gestor Biomédico IBCOL*' || chr(10) || 'Prueba de avisos por WhatsApp: los reportes de daño de equipos llegarán a este número.');
end $$;
revoke execute on function public.wa_config_guardar(text, text, boolean) from public, anon;
revoke execute on function public.wa_config_estado() from public, anon;
revoke execute on function public.wa_probar() from public, anon;
grant execute on function public.wa_config_guardar(text, text, boolean) to authenticated;
grant execute on function public.wa_config_estado() to authenticated;
grant execute on function public.wa_probar() to authenticated;

-- aviso automático al crear un reporte de daño
create or replace function public.fn_wa_reporte_dano() returns trigger language plpgsql security definer set search_path = public as $$
declare ent text; eq record; con text; msg text;
begin
  select razon_social into ent from public.entidades where id = new.entidad_id;
  select nombre, codigo_inv into eq from public.equipos where id = new.equipo_id;
  select nombre into con from public.consultorios where id = new.consultorio_id;
  msg := '⚠️ *Nuevo reporte de daño* ' || coalesce(new.numero, '') || chr(10)
    || '🏥 ' || coalesce(ent, '') || chr(10)
    || '📍 ' || concat_ws(' · ', nullif(new.sede, ''), coalesce(con, new.datos->>'servicio')) || chr(10)
    || '🔧 ' || coalesce(eq.nombre || ' (' || coalesce(eq.codigo_inv, '') || ')', new.datos->>'equipo_texto', 'Equipo') || case when new.fuera_servicio then ' — *FUERA DE SERVICIO*' else '' end || chr(10)
    || '👤 ' || coalesce(new.nombre, '') || ' · ' || coalesce(new.celular, '') || chr(10)
    || '📝 ' || left(coalesce(new.descripcion, ''), 600);
  begin perform public.wa_enviar(msg); exception when others then null; end;  -- nunca impide guardar el reporte
  return new;
end $$;
revoke execute on function public.fn_wa_reporte_dano() from public, anon, authenticated;
drop trigger if exists trg_wa_dano on public.reportes_dano;
create trigger trg_wa_dano after insert on public.reportes_dano for each row execute function public.fn_wa_reporte_dano();

notify pgrst, 'reload schema';
select 'Avisos por WhatsApp listos' as resultado;
