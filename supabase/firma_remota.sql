-- =====================================================================
--  FIRMA EN EL CELULAR DE DOCUMENTOS PDF (v231)
--  El propietario elige en el PDF dónde va la firma y envía un enlace (firma.html?t=…) a quien recibe
--  (p. ej. la encargada del servicio). Esa persona ve el documento, escribe nombre, cédula y cargo y firma con el dedo.
--  La firma queda aquí y el gestor del propietario la estampa en el PDF (nueva versión del documento).
--  v234: también reportes de mantenimiento preventivo y correctivo (columna mantenimiento_id).
--  Ejecutar en Supabase > SQL Editor (se puede ejecutar de nuevo sin problema).
-- =====================================================================
create table if not exists public.firmas_remotas (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  documento_id uuid references public.documentos(id) on delete cascade,
  entidad_id uuid references public.entidades(id) on delete cascade,
  nombre_doc text,
  url_pdf text,
  pos jsonb not null default '{}'::jsonb,
  para text,
  estado text not null default 'pendiente',
  firmante jsonb,
  firma text,
  aplicado boolean not null default false,
  creado_por text,
  created_at timestamptz not null default now(),
  firmado_at timestamptz,
  expira timestamptz not null default now() + interval '7 days'
);
-- v234: también reportes de mantenimiento (la firma va a la casilla «Recibido a satisfacción»)
alter table public.firmas_remotas add column if not exists mantenimiento_id uuid references public.mantenimientos(id) on delete cascade;
create index if not exists ix_firmas_remotas_mto on public.firmas_remotas(mantenimiento_id);
create index if not exists ix_firmas_remotas_doc on public.firmas_remotas(documento_id);
create index if not exists ix_firmas_remotas_pend on public.firmas_remotas(estado, aplicado);
alter table public.firmas_remotas enable row level security;
drop policy if exists p_prop on public.firmas_remotas;
create policy p_prop on public.firmas_remotas for all to authenticated using (es_propietario()) with check (es_propietario());

-- página pública: datos del documento (sin iniciar sesión, solo con el enlace)
create or replace function public.firma_rem_info(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare f record; ent record;
begin
  select * into f from public.firmas_remotas where token = p_token;
  if f.id is null then return null; end if;
  select razon_social, logo into ent from public.entidades where id = f.entidad_id;
  return jsonb_build_object('estado', case when f.estado = 'pendiente' and f.expira < now() then 'vencido' else f.estado end,
    'documento', f.nombre_doc, 'entidad', ent.razon_social, 'logo', case when ent.logo like 'data:image/%' and length(ent.logo) < 300000 then ent.logo else null end,
    'para', f.para, 'url_pdf', case when f.estado = 'pendiente' and f.expira >= now() then f.url_pdf else null end,
    'firmante', case when f.estado = 'firmado' then f.firmante->>'nombre' else null end, 'firmado_at', f.firmado_at, 'expira', f.expira);
end $$;

create or replace function public.firma_rem_firmar(p_token text, p_nombre text, p_cedula text, p_cargo text, p_firma text) returns boolean language plpgsql security definer set search_path = public as $$
declare f record;
begin
  select * into f from public.firmas_remotas where token = p_token for update;
  if f.id is null then raise exception 'Enlace no válido'; end if;
  if f.estado <> 'pendiente' then raise exception 'Este documento ya fue firmado'; end if;
  if f.expira < now() then raise exception 'El enlace venció; pida uno nuevo'; end if;
  if length(trim(coalesce(p_nombre, ''))) < 3 then raise exception 'Escriba su nombre completo'; end if;
  if coalesce(p_firma, '') !~ '^data:image/(png|jpeg);base64,' or length(p_firma) > 400000 then raise exception 'Firma no válida'; end if;
  update public.firmas_remotas set estado = 'firmado', firma = p_firma, firmado_at = now(),
    firmante = jsonb_build_object('nombre', left(trim(p_nombre), 120), 'cedula', left(trim(coalesce(p_cedula, '')), 20), 'cargo', left(trim(coalesce(p_cargo, '')), 100))
  where id = f.id;
  begin perform public.tg_enviar('✍️ Documento firmado desde el celular' || chr(10) || coalesce(f.nombre_doc, '') || chr(10) || '👤 ' || trim(p_nombre) || coalesce(' · ' || nullif(trim(p_cargo), ''), '')); exception when others then null; end;
  return true;
end $$;

revoke all on function public.firma_rem_info(text) from public;
revoke all on function public.firma_rem_firmar(text, text, text, text, text) from public;
grant execute on function public.firma_rem_info(text) to anon, authenticated;
grant execute on function public.firma_rem_firmar(text, text, text, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
select 'Firma en el celular lista' as resultado;
