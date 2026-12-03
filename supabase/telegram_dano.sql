-- =====================================================================
--  AVISO POR TELEGRAM DE CADA REPORTE DE DAÑO (v229)
--  Cuando se crea un reporte de daño (panel, carpeta de la entidad o portal de calidad),
--  la base de datos envía un mensaje de Telegram al chat de IBCOL con su propio bot (API oficial y gratuita de Telegram).
--  El token del bot y el chat se guardan en una tabla que nadie puede leer desde la app;
--  solo el propietario los configura en Panel de control › Reportes de daño › «Telegram».
--  Ejecutar una vez en Supabase > SQL Editor. (Si también se ejecutó whatsapp_dano.sql, ambos avisos funcionan.)
-- =====================================================================
create extension if not exists pg_net;

create table if not exists public.notif_telegram (
  id int primary key default 1 check (id = 1),
  token text,
  chat_id text,
  chat_nombre text,
  activo boolean not null default false,
  ultimo_envio jsonb,
  updated_at timestamptz not null default now()
);
alter table public.notif_telegram enable row level security;
-- sin políticas: nadie la lee directamente; solo las funciones de abajo

create or replace function public.tg_enviar(p_texto text, p_forzar boolean default false) returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare c record; rid bigint;
begin
  select * into c from public.notif_telegram where id = 1;
  if c is null or (not c.activo and not p_forzar) or coalesce(c.token, '') = '' or coalesce(c.chat_id, '') = '' then return null; end if;
  select net.http_post(url := 'https://api.telegram.org/bot' || c.token || '/sendMessage',
    body := jsonb_build_object('chat_id', c.chat_id, 'text', left(p_texto, 3500), 'disable_web_page_preview', true)) into rid;
  update public.notif_telegram set ultimo_envio = jsonb_build_object('id', rid, 'fecha', now()) where id = 1;
  return rid;
end $$;
revoke execute on function public.tg_enviar(text, boolean) from public, anon, authenticated;

-- configuración (solo propietario)
create or replace function public.tg_config_guardar(p_token text, p_activo boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  insert into public.notif_telegram (id, token, activo) values (1, nullif(trim(p_token), ''), coalesce(p_activo, false))
  on conflict (id) do update set token = coalesce(nullif(trim(p_token), ''), public.notif_telegram.token), activo = excluded.activo, updated_at = now();
end $$;

create or replace function public.tg_config_estado() returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare c record; r record;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select * into c from public.notif_telegram where id = 1;
  if c is null then return jsonb_build_object('con_token', false, 'chat_id', null, 'activo', false); end if;
  begin
    select status_code, left(content, 400) as content, error_msg into r from net._http_response where id = (c.ultimo_envio->>'id')::bigint;
  exception when others then r := null; end;
  return jsonb_build_object('con_token', coalesce(c.token, '') <> '', 'chat_id', c.chat_id, 'chat_nombre', c.chat_nombre, 'activo', c.activo, 'ultimo', c.ultimo_envio,
    'respuesta', case when r is null then null else jsonb_build_object('estado', r.status_code, 'texto', r.content, 'error', r.error_msg) end);
end $$;

-- detectar el chat: el propietario abre su bot en Telegram y pulsa «Iniciar»; luego el gestor pide los mensajes del bot
create or replace function public.tg_pedir_chat() returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare c record; rid bigint;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select * into c from public.notif_telegram where id = 1;
  if c is null or coalesce(c.token, '') = '' then raise exception 'Primero guarde el token del bot'; end if;
  select net.http_get('https://api.telegram.org/bot' || c.token || '/getUpdates?limit=50') into rid;
  return rid;
end $$;

create or replace function public.tg_leer_chat(p_id bigint) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r record; j jsonb; m jsonb; cid text; nom text;
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  select status_code, content, error_msg into r from net._http_response where id = p_id;
  if r is null then return jsonb_build_object('estado', 'esperando'); end if;
  begin j := r.content::jsonb; exception when others then return jsonb_build_object('estado', 'error', 'detalle', left(coalesce(r.content, r.error_msg, ''), 300)); end;
  if coalesce((j->>'ok')::boolean, false) = false then return jsonb_build_object('estado', 'error', 'detalle', j->>'description'); end if;
  select e into m from jsonb_array_elements(j->'result') as e where e ? 'message' or e ? 'my_chat_member' order by (e->>'update_id')::bigint desc limit 1;
  if m is null then return jsonb_build_object('estado', 'sin_mensajes'); end if;
  cid := coalesce(m->'message'->'chat'->>'id', m->'my_chat_member'->'chat'->>'id');
  nom := coalesce(m->'message'->'chat'->>'first_name', m->'message'->'chat'->>'title', m->'my_chat_member'->'chat'->>'first_name', '') || coalesce(' ' || (m->'message'->'chat'->>'last_name'), '');
  update public.notif_telegram set chat_id = cid, chat_nombre = nullif(trim(nom), ''), updated_at = now() where id = 1;
  return jsonb_build_object('estado', 'ok', 'chat_id', cid, 'nombre', trim(nom));
end $$;

create or replace function public.tg_probar() returns bigint language plpgsql security definer set search_path = public as $$
begin
  if not es_propietario() then raise exception 'No tiene permiso para esta acción'; end if;
  return public.tg_enviar('✅ Gestor Biomédico IBCOL' || chr(10) || 'Prueba de avisos por Telegram: los reportes de daño de equipos llegarán a este chat.', true);
end $$;

revoke execute on function public.tg_config_guardar(text, boolean) from public, anon;
revoke execute on function public.tg_config_estado() from public, anon;
revoke execute on function public.tg_pedir_chat() from public, anon;
revoke execute on function public.tg_leer_chat(bigint) from public, anon;
revoke execute on function public.tg_probar() from public, anon;
grant execute on function public.tg_config_guardar(text, boolean) to authenticated;
grant execute on function public.tg_config_estado() to authenticated;
grant execute on function public.tg_pedir_chat() to authenticated;
grant execute on function public.tg_leer_chat(bigint) to authenticated;
grant execute on function public.tg_probar() to authenticated;

-- aviso automático al crear un reporte de daño (Telegram y, si está configurado, WhatsApp)
create or replace function public.fn_wa_reporte_dano() returns trigger language plpgsql security definer set search_path = public as $$
declare ent text; eq record; con text; lugar text; equipo text; msg text;
begin
  select razon_social into ent from public.entidades where id = new.entidad_id;
  select nombre, codigo_inv into eq from public.equipos where id = new.equipo_id;
  select nombre into con from public.consultorios where id = new.consultorio_id;
  lugar := concat_ws(' · ', nullif(new.sede, ''), coalesce(con, new.datos->>'servicio'));
  equipo := coalesce(eq.nombre || ' (' || coalesce(eq.codigo_inv, '') || ')', new.datos->>'equipo_texto', 'Equipo');
  msg := '⚠️ Nuevo reporte de daño ' || coalesce(new.numero, '') || chr(10)
    || '🏥 ' || coalesce(ent, '') || chr(10)
    || '📍 ' || coalesce(lugar, '') || chr(10)
    || '🔧 ' || equipo || case when new.fuera_servicio then ' — FUERA DE SERVICIO' else '' end || chr(10)
    || '👤 ' || coalesce(new.nombre, '') || ' · ' || coalesce(new.celular, '') || chr(10)
    || '📝 ' || left(coalesce(new.descripcion, ''), 1500);
  begin perform public.tg_enviar(msg); exception when others then null; end;   -- nunca impide guardar el reporte
  begin perform public.wa_enviar(msg); exception when others then null; end;
  return new;
end $$;
revoke execute on function public.fn_wa_reporte_dano() from public, anon, authenticated;
drop trigger if exists trg_wa_dano on public.reportes_dano;
create trigger trg_wa_dano after insert on public.reportes_dano for each row execute function public.fn_wa_reporte_dano();

notify pgrst, 'reload schema';
select 'Avisos por Telegram listos' as resultado;
