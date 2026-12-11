-- v263 · La entidad (usuario cliente) puede REPORTAR eventos / incidentes adversos (FT-PGTV-016)
-- desde el Programa de tecnovigilancia de su carpeta. Solo puede crear reportes de su propia
-- entidad; no puede modificarlos ni eliminarlos (eso sigue siendo solo de IBCOL).
drop policy if exists p_cliente_crear on public.eventos;
create policy p_cliente_crear on public.eventos for insert to authenticated
  with check (entidad_id is not null and entidad_id = mi_entidad());
