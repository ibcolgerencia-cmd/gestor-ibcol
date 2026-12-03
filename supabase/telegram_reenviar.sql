-- =====================================================================
--  REENVIAR A TELEGRAM UN REPORTE DE DAÑO YA REGISTRADO (v230)
--  Botón «Telegram» en cada reporte de daño (Panel de control / carpeta de la entidad), solo propietario.
--  Requiere haber ejecutado antes supabase/telegram_dano.sql. Ejecutar una vez en Supabase > SQL Editor.
-- =====================================================================
create or replace function public.fn_msg_dano(r public.reportes_dano, p_titulo text default 'Nuevo reporte de daño') returns text language plpgsql stable security definer set search_path = public as $$
declare ent text; eq record; con text; lugar text; equipo text;
begin
  select razon_social into ent from public.entidades where id = r.entidad_id;
  select nombre, codigo_inv into eq from public.equipos where id = r.equipo_id;
  select nombre into con from public.consultorios where id = r.consultorio_id;
  lugar := concat_ws(' · ', nullif(r.sede, ''), coalesce(con, r.datos->>'servicio'));
  equipo := coalesce(eq.nombre || ' (' || coalesce(eq.codigo_inv, '') || ')', r.datos->>'equipo_texto', 'Equipo');
  return '⚠️ ' || p_titulo || ' ' || coalesce(r.numero, '') || chr(10)
    || '🗓 ' || to_char(r.created_at at time zone 'America/Bogota', 'DD/MM/YYYY HH12:MI am') || chr(10)
    || '🏥 ' || coalesce(ent, '') || chr(10)
    || '📍 ' || coalesce(lugar, '') || chr(10)
    || '🔧 ' || equipo || case when r.fuera_servicio then ' — FUERA DE SERVICIO' else '' end || chr(10)
    || '👤 ' || coalesce(r.nombre, '') || ' · ' || coalesce(r.celular, '') || chr(10)
    || '📝 ' || left(coalesce(r.descripcion, ''), 1500) || chr(10)
    || '📌 Estado: ' || coalesce(r.estado, '');
end $$;
revoke execute on function public.fn_msg_dano(public.reportes_dano, text) from public, anon, authenticated;

create or replace function public.tg_reenviar_dano(p_id uuid) returns bigint language plpgsql security definer set search_path = public as $$
declare r public.reportes_dano; rid bigint;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select * into r from public.reportes_dano where id = p_id;
  if r.id is null then raise exception 'Reporte no encontrado'; end if;
  rid := public.tg_enviar(public.fn_msg_dano(r, 'Reporte de daño'), true);
  if rid is null then raise exception 'Configure primero el bot de Telegram (token y chat)'; end if;
  return rid;
end $$;
revoke execute on function public.tg_reenviar_dano(uuid) from public, anon;
grant execute on function public.tg_reenviar_dano(uuid) to authenticated;

-- el aviso automático usa el mismo mensaje
create or replace function public.fn_wa_reporte_dano() returns trigger language plpgsql security definer set search_path = public as $$
declare msg text;
begin
  msg := public.fn_msg_dano(new, 'Nuevo reporte de daño');
  begin perform public.tg_enviar(msg); exception when others then null; end;   -- nunca impide guardar el reporte
  begin perform public.wa_enviar(msg); exception when others then null; end;
  return new;
end $$;

notify pgrst, 'reload schema';
select 'Reenvío a Telegram listo' as resultado;
