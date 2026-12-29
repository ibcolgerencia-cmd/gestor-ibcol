// =====================================================================
//  Módulos: registros generados, formularios y vistas de administración
// =====================================================================
(() => {
  const A = window.APP, S = A.S, st = A.st;
  const { h, I, toast, modal, confirmar, leer, f } = UI;
  const esProp = A.esProp;
  const anioAct = new Date().getFullYear();
  const nrmQ = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  // ------------------------------------------------------------ filas repetibles
  const rep = (id, cols, filas) => `<div class="repeat" data-rep="${id}">
      ${(filas.length ? filas : [{}]).map((r) => repFila(cols, r)).join('')}
      <button type="button" class="btn sm" data-addrep='${JSON.stringify(cols).replace(/'/g, '&#39;')}' style="justify-self:start">${I.mas} Agregar fila</button></div>`;
  const repFila = (cols, r = {}) => `<div class="ri" style="grid-template-columns:${cols.map((c) => c.w || '1fr').join(' ')} auto">${cols.map((c) => c.opts
    ? `<select data-k="${c.k}" aria-label="${h(c.ph)}">${c.opts.map((o) => `<option ${o === r[c.k] ? 'selected' : ''}>${h(o)}</option>`).join('')}</select>`
    : `<input data-k="${c.k}" placeholder="${h(c.ph)}" aria-label="${h(c.ph)}" value="${h(r[c.k] ?? '')}" ${c.type ? `type="${c.type}"` : ''}>`).join('')}<button type="button" class="icon-btn bad" data-delrep aria-label="Quitar fila">${I.x}</button></div>`;
  // v264 · protocolo de mantenimiento preventivo por tipo de equipo y marca (formatos.protocolos_grupo)
  const nrmG = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
  A.grupoProtKey = (eq) => { const n = nrmG(eq?.nombre), mc = nrmG(eq?.marca); return n && mc && !/^(NO REGISTRA|N ?A|NR|NO APLICA|SIN MARCA|GENERICO)$/.test(mc) ? `${n}|${mc}` : null; };
  A.editarProtGrupo = async (eq, actual = {}, alGuardar = null) => {
    const key = A.grupoProtKey(eq); if (!key) return toast('El equipo necesita nombre y marca para tener protocolo de marca', true);
    let todos = {}; try { const r = (await S.list('formatos')).find((x) => x.clave === 'protocolos_grupo'); todos = r?.datos || {}; } catch {}
    const g0 = todos[key] || {};
    const eqs = (await S.list('equipos')).filter((x) => A.grupoProtKey(x) === key);
    const ents = new Set(eqs.map((x) => x.entidad_id)).size;
    const tt0 = g0.tiempo ? null : (A.cargarTiemposMto ? A.tiempoTipico(eqs, await A.cargarTiemposMto()) : null);
    let pr = [...(g0.pruebas || actual.pruebas || [])], ac = [...(g0.actividades || actual.actividades || [])], ob = [...(g0.observaciones || A.protKB?.(eq.nombre).observaciones || [])];
    let op = [...(g0.act_opciones || (A.protKBOpc?.(eq.nombre) || []).filter((x) => !ac.includes(x)))];
    const lista = (k, arr) => `<div data-pl="${k}">${arr.map((t, i) => `<div style="display:grid;grid-template-columns:28px 1fr${k === 'op' ? ' auto' : ''} auto auto auto;gap:6px;align-items:center;margin-bottom:5px"><span class="muted" style="text-align:right">${i + 1}.</span><input data-pi="${i}" value="${h(t)}" maxlength="90">${k === 'op' ? `<button type="button" class="icon-btn" data-pro="${i}" aria-label="Pasar a las actividades del protocolo" title="Pasar a las actividades del protocolo (salen marcadas)">✓</button>` : ''}<button type="button" class="icon-btn" data-up="${i}" aria-label="Subir" title="Subir" ${i ? '' : 'disabled'}>↑</button><button type="button" class="icon-btn" data-dn="${i}" aria-label="Bajar" title="Bajar" ${i < arr.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="icon-btn bad" data-rm="${i}" aria-label="Quitar" title="Quitar">${I.x}</button></div>`).join('') || '<p class="muted" style="margin:0 0 6px">Sin elementos.</p>'}
      <button type="button" class="btn sm" data-add="${k}">${I.mas} Agregar</button>${arr.length > 12 ? ' <span class="pill warn">El formato FMB-004 imprime máximo 12</span>' : ''}</div>`;
    modal({ titulo: `Protocolo de mantenimiento preventivo · ${String(eq.nombre).toUpperCase()} · ${String(eq.marca).toUpperCase()}`, size: 'wide',
      cuerpo: `<p class="muted" style="margin:0 0 10px">Las pruebas cualitativas y actividades de este protocolo salen en todos los reportes de mantenimiento preventivo <b>nuevos</b> de los equipos «${h(eq.nombre)}» marca «${h(eq.marca)}»: <b>${eqs.length}</b> equipo(s) en ${ents} entidad(es), de cualquier modelo. En cada reporte se pueden ajustar. Los reportes ya guardados no cambian.${g0.fecha ? ` Última modificación: ${UI.fecha(g0.fecha)}.` : ''}</p>
        <div class="actions" style="margin-bottom:8px">${actual.pruebas || actual.actividades ? `<button type="button" class="btn sm" data-tomar title="Reemplaza las listas por las pruebas y actividades marcadas en el reporte que está abierto">Tomar las del reporte abierto</button>` : ''}<button type="button" class="btn sm" data-kb title="Reemplaza las tres listas por las de la base de IBCOL para este tipo de equipo">Cargar base de IBCOL</button></div>
        <div class="grid2"><fieldset><legend>Pruebas cualitativas</legend><div data-box="pr"></div></fieldset><fieldset><legend>Actividades de mantenimiento</legend><div data-box="ac"></div></fieldset></div>
        <fieldset style="margin-top:8px"><legend>Más actividades para elegir en el reporte (salen sin marcar; «✓» la pasa a las del protocolo)</legend><div data-box="op"></div></fieldset>
        <fieldset style="margin-top:8px"><legend>Observaciones establecidas (en el reporte se agregan con un clic)</legend><div data-box="ob"></div></fieldset>
        <div class="fields" style="margin-top:8px"><div class="field"><label for="pg_tiempo">Tiempo empleado establecido (hh:mm)</label><input id="pg_tiempo" data-pgt value="${h(g0.tiempo || tt0 || '01:00')}" placeholder="01:00" pattern="\\d{1,2}:\\d{2}"></div><p class="muted" style="font-size:.82rem;align-self:end">Sale en «Tiempo empleado» de los reportes nuevos; se calcula con los reportes ya hechos de estos equipos y se puede cambiar.</p></div>`,
      alAbrir: (mm) => {
        const B = mm.body;
        const leerL = () => { pr = [...B.querySelectorAll('[data-pl=pr] [data-pi]')].map((i) => i.value.trim()); ac = [...B.querySelectorAll('[data-pl=ac] [data-pi]')].map((i) => i.value.trim()); ob = [...B.querySelectorAll('[data-pl=ob] [data-pi]')].map((i) => i.value.trim()); op = [...B.querySelectorAll('[data-pl=op] [data-pi]')].map((i) => i.value.trim()); };
        const pintar = () => { B.querySelector('[data-box=pr]').innerHTML = lista('pr', pr); B.querySelector('[data-box=ac]').innerHTML = lista('ac', ac); B.querySelector('[data-box=op]').innerHTML = lista('op', op).replace(/<span class="pill warn">El formato FMB-004 imprime máximo 12<\/span>/, ''); B.querySelector('[data-box=ob]').innerHTML = lista('ob', ob).replace(/maxlength="90"/g, 'maxlength="300"').replace(/<span class="pill warn">El formato FMB-004 imprime máximo 12<\/span>/, ''); };
        B.addEventListener('click', (e) => {
          const t = e.target.closest('button'); if (!t) return; const box = t.closest('[data-pl]'); const k = box?.dataset.pl;
          if (t.matches('[data-tomar]')) { leerL(); pr = [...(actual.pruebas || [])]; ac = [...(actual.actividades || [])]; pintar(); return; }
          if (t.matches('[data-kb]')) { const kb = A.protKB(eq.nombre); pr = kb.pruebas; ac = kb.actividades; ob = kb.observaciones; op = (A.protKBOpc?.(eq.nombre) || []).filter((x) => !ac.includes(x)); pintar(); return; }
          if (!k) return; leerL(); const arr = k === 'pr' ? pr : k === 'ac' ? ac : k === 'op' ? op : ob;
          if (t.dataset.pro != null) { const [x] = op.splice(+t.dataset.pro, 1); if (x && !ac.includes(x)) ac.push(x); pintar(); return; }
          if (t.dataset.add) { arr.push(''); pintar(); const ins = B.querySelectorAll(`[data-pl=${k}] [data-pi]`); ins[ins.length - 1]?.focus(); return; }
          if (t.dataset.rm != null) arr.splice(+t.dataset.rm, 1);
          if (t.dataset.up != null) { const i = +t.dataset.up; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; }
          if (t.dataset.dn != null) { const i = +t.dataset.dn; [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; }
          pintar();
        });
        pintar(); mm.leerL = leerL;
      },
      acciones: [{ t: 'Cancelar' }, ...(g0.fecha ? [{ t: 'Eliminar protocolo', cls: 'bad', fn: async () => { if (!(await confirmar('¿Eliminar el protocolo de esta marca? Los reportes nuevos volverán a usar el protocolo de cada equipo o el del formato.', 'Eliminar'))) return false; const nx = { ...todos }; delete nx[key]; await S.upsert('formatos', { clave: 'protocolos_grupo', datos: nx }); st.fmt.protocolos_grupo = nx; S.log('EDITAR', 'formatos', null, `Protocolo de mantenimiento eliminado: ${eq.nombre} · ${eq.marca}`); toast('Protocolo de la marca eliminado'); } }] : []),
        { t: 'Guardar protocolo', cls: 'pri', fn: async (mm) => {
          mm.leerL(); const g = { nombre: String(eq.nombre).toUpperCase(), marca: String(eq.marca).toUpperCase(), pruebas: pr.filter(Boolean), actividades: ac.filter(Boolean), observaciones: ob.filter(Boolean), act_opciones: op.filter(Boolean).filter((x) => !ac.includes(x)), tiempo: (mm.body.querySelector('[data-pgt]')?.value || '').trim() || g0.tiempo || '', fecha: UI.hoy(), por: st.perfil?.usuario || '' };
          if (!g.pruebas.length && !g.actividades.length) { toast('Agregue al menos una prueba o actividad', true); return false; }
          let base = {}; try { base = (await S.list('formatos')).find((x) => x.clave === 'protocolos_grupo')?.datos || {}; } catch {}
          const nx = { ...base, [key]: g };
          await S.upsert('formatos', { clave: 'protocolos_grupo', datos: nx }); st.fmt.protocolos_grupo = nx;
          S.log('EDITAR', 'formatos', null, `Protocolo de mantenimiento de ${g.nombre} · ${g.marca}: ${g.pruebas.length} pruebas, ${g.actividades.length} actividades (${eqs.length} equipos)`);
          toast(`Protocolo guardado para ${eqs.length} equipo(s) ${g.nombre} · ${g.marca}`); alGuardar?.(g);
        } }] });
  };
  // guarda (o crea si no existe) el protocolo de la marca a partir de una búsqueda / IA
  A.guardarProtGrupo = async (eq, prot, { reemplazar = false, origen = '' } = {}) => {
    const key = A.grupoProtKey(eq); if (!key || !prot || (!(prot.pruebas || []).length && !(prot.actividades || []).length)) return false;
    let base = {}; try { base = (await S.list('formatos')).find((x) => x.clave === 'protocolos_grupo')?.datos || {}; } catch {}
    if (base[key] && !reemplazar) return false;
    const nx = { ...base, [key]: { nombre: String(eq.nombre).toUpperCase(), marca: String(eq.marca).toUpperCase(), pruebas: (prot.pruebas || []).filter(Boolean), actividades: (prot.actividades || []).filter(Boolean), observaciones: base[key]?.observaciones || A.protKB?.(eq.nombre).observaciones || [], tiempo: base[key]?.tiempo || '', act_opciones: base[key]?.act_opciones || (A.protKBOpc?.(eq.nombre) || []).filter((x) => !(prot.actividades || []).includes(x)), fecha: UI.hoy(), por: st.perfil?.usuario || '', origen } };
    await S.upsert('formatos', { clave: 'protocolos_grupo', datos: nx }); st.fmt.protocolos_grupo = nx;
    S.log('EDITAR', 'formatos', null, `Protocolo de mantenimiento de ${nx[key].nombre} · ${nx[key].marca} (${origen || 'búsqueda'})`);
    return true;
  };
  const repLeer = (root, id) => [...root.querySelectorAll(`[data-rep="${id}"] .ri`)].map((ri) => { const o = {}; ri.querySelectorAll('[data-k]').forEach((i) => { o[i.dataset.k] = i.value.trim(); }); return o; }).filter((o) => Object.values(o).some((v) => v && !['Pasa', 'No pasa', 'N/A'].includes(v)));
  const repBind = (root) => root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-addrep]'); if (a) { a.insertAdjacentHTML('beforebegin', repFila(JSON.parse(a.dataset.addrep))); return; }
    const d = e.target.closest('[data-delrep]'); if (d) { const box = d.closest('.repeat'); if (box.querySelectorAll('.ri').length > 1) d.closest('.ri').remove(); else d.closest('.ri').querySelectorAll('input').forEach((i) => (i.value = '')); }
  });

  // pestañas dentro de un modal
  const tabs = (lista) => `<div class="tabs" role="tablist">${lista.map((t, i) => `<button type="button" role="tab" data-tab="${i}" class="${i ? '' : 'on'}">${h(t)}</button>`).join('')}</div>`;
  const tabBind = (root) => root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    root.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
    root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
  });

  const firmaBtn = (nombre, actual) => `<div class="field"><span class="lbl">${nombre}</span><div class="sig-prev" data-sigprev>${actual ? `<img src="${actual}" alt="Firma">` : '<span class="muted">Sin firma</span>'}</div><button type="button" class="btn sm" data-sig>${I.firma} Firmar o subir imagen</button></div>`;
  const firmaBind = (root, get, set, opts = {}) => root.querySelectorAll('[data-sig]').forEach((b, i) => {
    b.onclick = async () => { const d = await UI.pedirFirma({ titulo: opts.titulos?.[i] || 'Firma', actual: opts.actual?.[i] }); if (d) { set(i, d); b.previousElementSibling.innerHTML = `<img src="${d}" alt="Firma">`; } };
  });

  // v272 · guardar en una carpeta de la entidad el PDF de lo que se está viendo (cada actualización como archivo aparte con su fecha)
  A.guardarPdfEnCarpeta = async ({ ent, carpeta, carpetaTxt, sede = null, sugeridas = [], nombre: nom0, generar, descripcion = '' }) => {
    const docsC = (await S.list('documentos', { entidad_id: ent.id, carpeta })).filter((d) => !d.equipo_id);
    const pref = sede ? sede + '/' : '';
    const subsExist = [...new Set(docsC.map((d) => d.subcarpeta || '').filter((x) => x && (!sede || x === sede || x.startsWith(pref))).map((x) => (sede ? x.slice(pref.length) : x)).filter(Boolean))];
    const opciones = [...new Set(['', ...sugeridas, ...subsExist])];
    const hoy = UI.hoy();
    modal({ titulo: `Guardar el PDF en ${carpetaTxt}`, size: 'sm',
      cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="font-size:.86rem">${descripcion}Se guarda en <b>${h(carpetaTxt)}${sede ? ' › ' + h(sede) : ''}</b>. Cada actualización queda como un archivo aparte con su fecha, así se conserva el historial.</p><div class="fields">
        <div class="field full"><label for="f_gpsub">Subcarpeta</label><select id="f_gpsub" name="sub">${opciones.map((o, i) => `<option value="${h(o)}" ${i === (sugeridas.length ? 1 : 0) ? 'selected' : ''}>${o ? h(o.replace(/\//g, ' › ')) : '(sin subcarpeta)'}</option>`).join('')}<option value="__nueva">+ Subcarpeta nueva…</option></select></div>
        <div class="field full" data-gpnueva hidden><label for="f_gpnv">Nombre de la subcarpeta nueva (con / se crea dentro de otra, ej. INVENTARIOS 2026/ACTUALIZACIONES)</label><input id="f_gpnv" name="nueva"></div>
        <div class="field full"><label for="f_gpnom">Nombre del archivo</label><input id="f_gpnom" name="nombre" value="${h(nom0)}" maxlength="180"></div>
        <label class="checks full radio-line"><input type="checkbox" name="reemplazar" data-single> Si ya hay un archivo con el mismo nombre en esa subcarpeta, reemplazarlo (la versión anterior queda en su historial)</label></div></form>`,
      alAbrir: (m) => { const sl = m.body.querySelector('[name=sub]'), nv = m.body.querySelector('[data-gpnueva]'); sl.onchange = () => { nv.hidden = sl.value !== '__nueva'; }; },
      acciones: [{ t: 'Cancelar' }, { t: 'Guardar PDF', cls: 'pri', fn: async (m) => {
        const v = leer(m.body); const subR = v.sub === '__nueva' ? (v.nueva || '').trim().toUpperCase().replace(/\s*\/\s*/g, '/').replace(/^\/|\/$/g, '') : v.sub;
        if (v.sub === '__nueva' && !subR) { toast('Escriba el nombre de la subcarpeta', true); return false; }
        const sub = [sede, subR].filter(Boolean).join('/') || null;
        const nombre = `${(v.nombre || nom0).trim().replace(/\.pdf$/i, '')}.pdf`.replace(/[\\/:*?"<>|]+/g, '-');
        toast('Generando el PDF…');
        const blob = await generar();
        const ruta = `${ent.id}/general/${carpeta}/${Date.now()}-${nombre.normalize('NFD').replace(/[^\w.-]+/g, '_')}`;
        await S.upload(ruta, blob);
        const datos = { archivo: ruta, mime: 'application/pdf', tamano: blob.size, fecha_documento: hoy };
        const prev = v.reemplazar ? docsC.find((d) => (d.subcarpeta || null) === sub && d.nombre === nombre) : null;
        if (prev) await S.update('documentos', prev.id, { ...datos, versiones: [...(prev.versiones || []), { archivo: prev.archivo, fecha: prev.updated_at || prev.created_at }] });
        else await S.insert('documentos', { entidad_id: ent.id, equipo_id: null, carpeta, subcarpeta: sub, nombre, visible_cliente: true, ...datos });
        S.log('CREAR', 'documentos', ent.id, `PDF ${nombre} guardado en ${carpetaTxt}${sub ? ' › ' + sub : ''}`);
        toast(`PDF guardado en ${carpetaTxt}${sub ? ' › ' + sub.replace(/\//g, ' › ') : ''}`);
      } }] });
  };

  // =================================================================== GENERADORES DE CARPETA
  // ------------------------------------------------------------ Inventario
  A.G.inventario = async (el, { ent, sede: sedeCtx = null }) => {
    const [eqs, cons] = await Promise.all([S.list('equipos', { entidad_id: ent.id }, 'codigo_inv'), S.list('consultorios', { entidad_id: ent.id })]).then(([e, c]) => { const co = A.ordenar(c); const idx = (x) => co.findIndex((k) => k.id === x.consultorio_id); return [[...e].sort((a, b) => (idx(a) - idx(b)) || ((a.orden ?? 9999) - (b.orden ?? 9999)) || String(a.codigo_inv).localeCompare(String(b.codigo_inv))), co]; });
    let filtro = '', q = '', editar = false, sedeF = sedeCtx || '', porServ = true, borrar = false, modoSel = 'borrar', vista = ''; const selB = new Set();
    // carpetas de servicios (ej. EXTRAMURAL con KIT 1…5): van aparte, después de los servicios
    const carpDe = (c) => (ent.config?.carpetas_serv || {})[c?.id] || '';
    // solo las carpetas de la sede que se está viendo (cada sede tiene las suyas)
    const carpetasL = () => [...new Set(cons.filter((c) => !sedeF || sedeC(c) === sedeF).map(carpDe).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const consIdx = (id) => cons.findIndex((k) => k.id === id);
    // orden del inventario: cada carpeta va en la posición de su primer servicio; dentro, servicio y orden del equipo
    const posCarp = (c) => { const cp = carpDe(c); if (!cp) return consIdx(c?.id); return Math.min(...cons.filter((k) => carpDe(k) === cp && sedeC(k) === sedeC(c)).map((k) => consIdx(k.id))); };
    const claveEq = (e) => { const c = cons.find((k) => k.id === e.consultorio_id); return [sedeC(c), posCarp(c), consIdx(e.consultorio_id), e.orden ?? 9999, String(e.codigo_inv || '')]; };
    const cmpEq = (a, b) => { const x = claveEq(a), y = claveEq(b); for (let i = 0; i < x.length; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; } return 0; };
    const cn = (id) => cons.find((c) => c.id === id)?.nombre || '—';
    const sedeC = (c) => c?.sede || 'Sede principal';
    const sedesL = [...new Set(cons.map(sedeC))];
    const sedeDeEq = (e) => sedeC(cons.find((c) => c.id === e.consultorio_id));
    const visibles = () => eqs.filter((e) => (!sedeF || sedeDeEq(e) === sedeF) && (!vista || (vista === '__serv' ? !carpDe(cons.find((c) => c.id === e.consultorio_id)) : carpDe(cons.find((c) => c.id === e.consultorio_id)) === vista)) && (!filtro || e.consultorio_id === filtro) && (!q || nrmQ([e.codigo_inv, e.activo_fijo, e.nombre, e.marca, e.modelo, e.serie, e.ubicacion, e.registro_sanitario, cn(e.consultorio_id)].join(' ')).includes(q))).sort(cmpEq);
    const pintar = () => {
      const lista = visibles();
      el.querySelector('[data-edit]')?.classList.toggle('pri', editar);
      const nCol = A.COLS_EQ.length + 1 + (borrar ? 1 : 0);
      el.querySelector('[data-thsel]').hidden = !borrar;
      let antes = null, antesCarp = null, n = 0;
      el.querySelector('tbody').innerHTML = lista.map((e, i) => {
        let cab = '';
        if (porServ && e.consultorio_id !== antes) {
          antes = e.consultorio_id; n = 0; const c = cons.find((k) => k.id === e.consultorio_id); const enS = lista.filter((x) => x.consultorio_id === e.consultorio_id);
          const cp = carpDe(c) || ''; const clvC = sedeC(c) + '|' + cp;
          if (clvC !== antesCarp) { antesCarp = clvC; if (cp) { const enC = lista.filter((x) => carpDe(cons.find((k) => k.id === x.consultorio_id)) === cp && sedeDeEq(x) === sedeC(c)); cab += `<tr class="inv-carp"><th colspan="${nCol}">${I.carpeta} ${h(cp)} <small>${enC.length} equipo${enC.length === 1 ? '' : 's'}</small></th></tr>`; } }
          cab += `<tr class="inv-grp ${cp ? 'en-carp' : ''}"><th colspan="${nCol}">${esProp() && !borrar ? `<button class="btn sm inv-add" data-act="nuevoEqServ" data-c="${e.consultorio_id}" title="Agregar un equipo a este servicio">${I.mas} Equipo</button>${c ? `<button class="icon-btn bad inv-add" data-act="delServ" data-c="${c.id}" aria-label="Eliminar este servicio" title="Eliminar este servicio o consultorio (si tiene equipos, primero se pasan a otro)">${I.del}</button>` : ''}` : ''}${borrar ? `<input type="checkbox" data-selserv="${e.consultorio_id}" ${enS.every((x) => selB.has(x.id)) ? 'checked' : ''} aria-label="Seleccionar todo el servicio"> ` : ''}${sedesL.length > 1 && !sedeF ? `<span class="muted">${h(sedeC(c))} ›</span> ` : ''}${h(c?.nombre || 'SIN SERVICIO')} <small class="muted">${enS.length} equipo${enS.length === 1 ? '' : 's'}</small></th></tr>`;
        }
        const k = porServ ? n++ : i;
        return `${cab}<tr ${editar || borrar ? '' : `class="clic" data-act="abrirEq" data-id="${e.id}"`}>${borrar ? `<td><input type="checkbox" data-selb="${e.id}" ${selB.has(e.id) ? 'checked' : ''} aria-label="Seleccionar ${h(e.nombre)}"></td>` : ''}${A.COLS_EQ.map((c) => `<td class="${c.mono && !editar ? 'mono' : ''} ${c.k === 'item' ? 'num' : ''}">${editar ? A.celdaEdit(e, c.k, k, cons) : A.celdaVer(e, c.k, k, cons)}</td>`).join('')}<td>${A.estadoPill(e.estado)}</td></tr>`;
      }).join('') || `<tr><td colspan="${nCol}" class="empty">Sin equipos.</td></tr>`;
      const bb = el.querySelector('[data-borrarbar]');
      if (bb) {
        bb.hidden = !borrar; bb.querySelector('[data-nsel]').textContent = selB.size;
        bb.classList.toggle('mover', modoSel === 'mover');
        bb.querySelector('[data-seltxt]').textContent = modoSel === 'mover' ? 'Marque los equipos (o un servicio completo) que desea pasar a otro servicio, carpeta o sede' : 'Marque los equipos (o un servicio completo) que desea eliminar';
        bb.querySelectorAll('[data-solo]').forEach((x) => { x.hidden = x.dataset.solo !== modoSel; });
      }
      el.querySelector('[data-act=porServ]')?.classList.toggle('pri', porServ);
      const cl = carpetasL(); if (vista && vista !== '__serv' && !cl.includes(vista)) vista = ''; const vv = el.querySelector('[data-vistas]');
      vv.innerHTML = `${cl.length ? `<span class="muted">Ver:</span><button class="chip ${!vista ? 'on' : ''}" data-act="vistaInv" data-v="">Todo el inventario</button><button class="chip ${vista === '__serv' ? 'on' : ''}" data-act="vistaInv" data-v="__serv">Servicios</button>${cl.map((x) => { const sds = [...new Set(cons.filter((c) => carpDe(c) === x).map(sedeC))]; return `<button class="chip ${vista === x ? 'on' : ''}" data-act="vistaInv" data-v="${h(x)}">${I.carpeta} ${h(x)}${!sedeF && sedesL.length > 1 ? ` <small class="muted">· ${h(sds.join(', '))}</small>` : ''}</button>`; }).join('')}` : ''}${esProp() ? `<span class="sp"></span>${vista && vista !== '__serv' ? `<button class="btn sm" data-act="carpInv" data-n="${h(vista)}">${I.edit} Carpeta ${h(vista)}</button><button class="btn sm" data-act="pasarInv">⇄ Pasar equipos de ${h(vista)} a otro servicio</button><button class="btn sm danger" data-act="carpQuitarInv" data-n="${h(vista)}" title="Quitar la carpeta (los servicios y equipos no se borran)">${I.del} Quitar carpeta ${h(vista)}</button>` : ''}<button class="btn sm" data-act="carpInv" data-n="">${I.carpeta} Nueva subcarpeta de servicios</button><button class="btn sm" data-act="nuevoServInv">${I.mas} Servicio${vista && vista !== '__serv' ? ' en ' + h(vista) : ''}</button>` : ''}`;
      el.querySelector('[data-act=modoBorrar]')?.classList.toggle('danger', borrar && modoSel === 'borrar');
      el.querySelector('[data-act=modoMover]')?.classList.toggle('pri', borrar && modoSel === 'mover');
      if (borrar) {
        el.querySelectorAll('[data-selb]').forEach((x) => { x.onchange = () => { x.checked ? selB.add(x.dataset.selb) : selB.delete(x.dataset.selb); pintar(); }; });
        el.querySelectorAll('[data-selserv]').forEach((x) => { x.onchange = () => { lista.filter((e) => e.consultorio_id === x.dataset.selserv).forEach((e) => (x.checked ? selB.add(e.id) : selB.delete(e.id))); pintar(); }; });
      }
      el.querySelector('[data-cuenta]').textContent = `${lista.length} de ${eqs.length} equipos`;
      if (editar) A.bindCeldas(el.querySelector('tbody'), eqs);
    };
    el.innerHTML = `<section class="panel"><header><div><h2>Equipos registrados por servicio</h2><span class="muted" style="font-size:.85rem">Se crean al cargar el inventario. Cada equipo queda dentro de su servicio en “3. Información del equipo”.</span></div><div class="actions">
        ${esProp() ? `<button class="btn pri" data-act="cargarInv">${I.subir} Cargar inventario (PDF o Excel)</button>` : ''}
        <button class="btn" data-act="invPDF">${I.pdf} PDF (FMB-001)</button>${esProp() ? `<button class="btn" data-act="invGuardar" title="Guarda el PDF del inventario que se está viendo en la carpeta 1. Inventarios, en la subcarpeta que usted elija">${I.subir} Guardar PDF en la carpeta</button>` : ''}${esProp() ? `<button class="btn" data-act="invXLS">${I.excel} Excel</button>` : ''}${esProp() ? `<button class="btn" data-act="nuevoEq">${I.mas} Equipo</button>` : ''}</div></header>
      <div class="tbl-tools">${sedesL.length > 1 ? `<div class="field" style="min-width:170px"><select aria-label="Filtrar por sede" data-sedef><option value="">Todas las sedes</option>${sedesL.map((x) => `<option value="${h(x)}" ${sedeF === x ? 'selected' : ''}>${h(x)}</option>`).join('')}</select></div>` : ''}<div class="field" style="min-width:180px"><select aria-label="Filtrar por consultorio" data-filtro><option value="">Todos los consultorios</option>${cons.map((c) => `<option value="${c.id}">${h(c.nombre)}${sedesL.length > 1 ? ' · ' + h(sedeC(c)) : ''}</option>`).join('')}</select></div>
        <input type="search" data-q placeholder="Buscar código, equipo, marca, serie…" aria-label="Buscar en el inventario">
        <span class="muted" data-cuenta></span>
        ${esProp() ? `<span class="sp"></span><button class="btn" data-act="googleInv">${I.ia} Buscar con Google</button><button class="btn" data-act="editTabla" data-edit>${I.edit} Modificar datos</button><button class="btn" data-act="llenarArch">${I.subir} Llenar con archivos cargados</button><button class="btn" data-act="llenarNR">Completar vacíos con NO REGISTRA</button>` : ''}<button class="btn pri" data-act="porServ" title="Agrupar el inventario por servicio">${I.carpeta} Por servicios</button>${esProp() ? `<button class="btn" data-act="pasarInv" title="Marcar uno o varios equipos y pasarlos a otro servicio o trasladarlos a otra sede con toda su documentación">⇄ Pasar a otro servicio o sede</button><button class="btn" data-act="ordenInv" title="Dejar los equipos en el mismo orden del inventario anexado (Excel o PDF)">⇅ Ordenar según el inventario</button><button class="btn" data-act="modoBorrar">${I.del} Borrar equipos</button>` : ''}</div>
      ${esProp() ? `<div class="borrar-bar" data-borrarbar hidden><span data-seltxt></span> · <b data-nsel>0</b> seleccionados<span class="sp"></span><button class="btn sm" data-act="selTodosB">Seleccionar los visibles</button><button class="btn sm" data-act="selNingunoB">Quitar selección</button><button class="btn sm pri" data-act="moverSel" data-solo="mover">${I.carpeta} Mover a otro servicio…</button><button class="btn sm pri danger" data-act="borrarSel" data-solo="borrar">${I.del} Eliminar seleccionados</button></div>` : ''}
      <div class="inv-vistas" data-vistas></div>
      ${esProp() ? '<p class="muted edit-hint" data-hint hidden>Modo edición: cambie cualquier dato y presione Enter o salga de la casilla para guardar. Escriba o elija <b>NO REGISTRA</b> cuando el dato no exista o <b>NO APLICA</b> cuando no corresponda (ej. equipos sin registro sanitario).</p>' : ''}
      ${A.datalistNR}
      <div class="tbl-wrap"><table class="tbl tbl-eq"><thead><tr><th data-thsel hidden></th>${A.COLS_EQ.map((c) => `<th style="min-width:${c.w}px">${c.t}</th>`).join('')}<th>Estado</th></tr></thead><tbody></tbody></table></div></section>`;
    pintar();
    el.querySelector('[data-filtro]').onchange = (e) => { filtro = e.target.value; pintar(); };
    const sf = el.querySelector('[data-sedef]');
    const ocultarCons = () => { const fs = el.querySelector('[data-filtro]'); [...fs.options].forEach((o) => { if (o.value) o.hidden = !!sedeF && sedeC(cons.find((c) => c.id === o.value)) !== sedeF; }); };
    if (sf) sf.onchange = (e) => { sedeF = e.target.value; filtro = ''; if (vista && vista !== '__serv' && !carpetasL().includes(vista)) vista = ''; el.querySelector('[data-filtro]').value = ''; ocultarCons(); pintar(); };
    ocultarCons();
    let tq; el.querySelector('[data-q]').oninput = (e) => { clearTimeout(tq); tq = setTimeout(() => { q = nrmQ(e.target.value); pintar(); }, 150); };
    A.acts({
      editTabla: () => { editar = !editar; const hn = el.querySelector('[data-hint]'); if (hn) hn.hidden = !editar; pintar(); },
      llenarNR: () => A.completarNR(visibles(), pintar),
      porServ: () => { porServ = !porServ; pintar(); },
      vistaInv: (d) => { vista = d.v; pintar(); },
      // quitar una carpeta de servicios (ej. 1. INVENTARIO GENERAL): los servicios y equipos no se borran, vuelven a la lista de servicios
      carpQuitarInv: async (d) => {
        const nombre = d.n; const enC = cons.filter((c) => carpDe(c) === nombre && (!sedeF || sedeC(c) === sedeF));
        if (!(await confirmar(`¿Quitar la carpeta “${nombre}”? Sus ${enC.length} servicio${enC.length === 1 ? '' : 's'} y equipos NO se borran: vuelven a verse en la lista de servicios.`, 'Quitar carpeta'))) return;
        const ids = new Set(cons.map((c) => c.id)); const nm = {};
        // se quitan las de esa carpeta y, de paso, las de servicios que ya no existen
        Object.entries(ent.config?.carpetas_serv || {}).forEach(([k, v]) => { if (!ids.has(k)) return; if (v === nombre && (!sedeF || sedeC(cons.find((c) => c.id === k)) === sedeF)) return; nm[k] = v; });
        if (await A.guardarConfig(ent, { ...(ent.config || {}), carpetas_serv: nm })) { vista = ''; toast(`Carpeta ${nombre} quitada`); pintar(); }
      },
      delServ: (d) => A.eliminarArea(cons.find((x) => x.id === d.c)),
      nuevoEqServ: (d) => A.formEquipo({ entidad_id: ent.id, consultorio_id: d.c, orden: eqs.filter((e) => e.consultorio_id === d.c).reduce((m, e) => Math.max(m, e.orden || 0), 0) + 1 }, cons),
      // crear o editar una subcarpeta de servicios (ej. EXTRAMURAL, CENTRÍFUGA ALMACÉN) y elegir qué servicios quedan dentro
      carpInv: (d) => {
        const actual = d.n || ''; const sedesOp = sedesL.length ? sedesL : ['Sede principal'];
        const sedeIni = sedeF || (actual ? sedeC(cons.find((c) => carpDe(c) === actual)) : sedesOp[0]) || sedesOp[0];
        const lista = (sd) => cons.filter((c) => sedeC(c) === sd);
        const filas = (sd) => lista(sd).map((c) => { const otra = carpDe(c) && carpDe(c) !== actual; return `<label class="checks cfg-carp"><input type="checkbox" name="cons" value="${c.id}" ${actual && carpDe(c) === actual ? 'checked' : ''}> ${h(c.nombre)} <small class="muted">(${eqs.filter((e) => e.consultorio_id === c.id).length} equipos${otra ? ' · hoy en ' + h(carpDe(c)) : ''})</small></label>`; }).join('') || '<span class="muted">Sin servicios en esta sede</span>';
        modal({ titulo: actual ? `Carpeta ${actual}` : 'Nueva subcarpeta de servicios', size: 'wide',
          cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.input('nombre', 'Nombre de la carpeta (ej. EXTRAMURAL, CENTRÍFUGA ALMACÉN, HOME CARE)', actual, { full: true })}${sedesOp.length > 1 ? f.sel('sede', 'Sede', sedesOp, sedeIni) : ''}</div>
            <p class="muted">Marque los servicios que van dentro de la carpeta. En el inventario y en la información de equipos se muestran aparte, después de los servicios. Para crear un servicio nuevo dentro de la carpeta use “+ Servicio”.</p>
            <div class="cfg-cols"><fieldset data-lista>${filas(sedeIni)}</fieldset></div></form>`,
          alAbrir: (m) => { const ss = m.body.querySelector('[name=sede]'); if (ss) ss.onchange = () => { m.body.querySelector('[data-lista]').innerHTML = filas(ss.value); }; },
          acciones: [{ t: 'Cancelar' }, ...(actual ? [{ t: 'Quitar carpeta', cls: 'danger', fn: async () => {
            if (!(await confirmar(`¿Quitar la carpeta ${actual}? Sus servicios y equipos no se borran: vuelven a la lista de servicios.`, 'Quitar'))) return false;
            const nm = { ...(ent.config?.carpetas_serv || {}) }; Object.keys(nm).forEach((k) => { if (nm[k] === actual && (!sedesL.length || sedeC(cons.find((c) => c.id === k)) === (sedeF || sedeIni))) delete nm[k]; });
            await A.guardarConfig(ent, { ...(ent.config || {}), carpetas_serv: nm }); vista = ''; toast('Carpeta quitada'); pintar();
          } }] : []), { t: 'Guardar', cls: 'pri', fn: async (m) => {
            const v = leer(m.body); const nombre = (v.nombre || '').toUpperCase().trim(); if (!nombre) { toast('Escriba el nombre de la carpeta', true); return false; }
            const sd = v.sede || sedeIni; const sel = new Set(v.cons || []);
            const nm = { ...(ent.config?.carpetas_serv || {}) };
            lista(sd).forEach((c) => { if (sel.has(c.id)) nm[c.id] = nombre; else if (nm[c.id] === actual && actual) delete nm[c.id]; });
            if (!sel.size) { toast('Marque al menos un servicio (o cree uno nuevo con “+ Servicio” eligiendo “Otra carpeta nueva”)', true); return false; }
            if (await A.guardarConfig(ent, { ...(ent.config || {}), carpetas_serv: nm })) { vista = nombre; toast(`Carpeta ${nombre} guardada con ${sel.size} servicio${sel.size === 1 ? '' : 's'}`); pintar(); }
          } }] });
      },
      nuevoServInv: () => {
        const sedesOp = sedesL.length ? sedesL : ['Sede principal'];
        const cl = carpetasL();
        modal({ titulo: 'Nuevo servicio', size: 'sm', cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.input('nombre', 'Nombre del servicio (ej. CONSULTORIO 5, KIT 6)', '', { full: true })}
            ${sedesOp.length > 1 ? f.sel('sede', 'Sede', sedesOp, sedeF || sedesOp[0]) : ''}
            ${f.sel('carpeta', 'Ubicarlo en', [['', 'Servicios (consultorios, toma de muestras, terapia, residuos…)'], ...cl.map((x) => [x, 'Carpeta ' + x]), ['__nueva', 'Otra carpeta nueva…']], vista && vista !== '__serv' ? vista : '', { full: true })}
            ${f.input('carpetaNueva', 'Nombre de la carpeta nueva (si eligió “Otra carpeta nueva”)', '', { full: true })}</div></form>`,
          acciones: [{ t: 'Cancelar' }, { t: 'Crear', cls: 'pri', fn: async (m) => {
            const v = leer(m.body); const nombre = (v.nombre || '').toUpperCase().trim(); if (!nombre) { toast('Escriba el nombre del servicio', true); return false; }
            const sede = v.sede || sedesOp[0];
            const carpeta = v.carpeta === '__nueva' ? (v.carpetaNueva || '').toUpperCase().trim() : v.carpeta;
            const deSede = cons.filter((c) => sedeC(c) === sede);
            const c = await S.insert('consultorios', { entidad_id: ent.id, nombre, sede, orden: deSede.reduce((mx, x) => Math.max(mx, x.orden || 0), 0) + 1 });
            if (carpeta) { const cfg = { ...(ent.config || {}), carpetas_serv: { ...(ent.config?.carpetas_serv || {}), [c.id]: carpeta } }; await A.guardarConfig(ent, cfg); }
            toast(`Servicio ${nombre} creado${carpeta ? ' en ' + carpeta : ''}`); A.recargar();
          } }] });
      },
      modoBorrar: () => { if (borrar && modoSel !== 'borrar') { modoSel = 'borrar'; return pintar(); } borrar = !borrar; modoSel = 'borrar'; if (!borrar) selB.clear(); if (borrar) editar = false; pintar(); },
      modoMover: () => { if (borrar && modoSel !== 'mover') { modoSel = 'mover'; return pintar(); } borrar = !borrar; modoSel = 'mover'; if (!borrar) selB.clear(); if (borrar) editar = false; pintar(); },
      // marcar en una lista los equipos (de lo que se está viendo) y pasarlos a otro servicio
      ordenInv: () => A.formOrdenInventario(ent, sedeF || ''),
      pasarInv: () => {
        const items = visibles(); if (!items.length) return toast('No hay equipos en esta vista', true);
        const servDe = (e) => cons.find((c) => c.id === e.consultorio_id);
        modal({ titulo: 'Pasar equipos a otro servicio o sede', size: 'wide',
          cuerpo: `<form class="form" onsubmit="return false"><p class="muted">Marque los equipos y pulse <b>Siguiente</b> para elegir la sede y el servicio de destino. Cada equipo se va con toda su documentación (hoja de vida, mantenimientos, metrología, registro sanitario, facturas, manuales, actas) y su cronograma.</p>
            <div class="field full"><input type="search" data-eqbus placeholder="Buscar código, equipo, serie, servicio…" aria-label="Buscar equipo"></div>
            <div style="display:flex;gap:8px;margin:6px 0;flex-wrap:wrap"><button type="button" class="btn sm" data-eqtodos="1">Marcar todos los visibles</button><button type="button" class="btn sm" data-eqtodos="0">Desmarcar visibles</button><span class="muted" data-eqn></span></div>
            <div style="max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:8px">${items.map((e) => { const c = servDe(e); return `<label class="eq-li" data-txt="${h(nrmQ([e.codigo_inv, e.activo_fijo, e.nombre, e.marca, e.modelo, e.serie, c?.nombre, carpDe(c || {})].join(' ')))}" style="display:flex;gap:10px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--line)"><input type="checkbox" data-eq="${e.id}" ${selB.has(e.id) ? 'checked' : ''}><span class="mono" style="min-width:140px">${h(e.codigo_inv || '')}</span><b>${h(e.nombre || '')}</b><span class="muted">${h([e.marca, e.serie].filter(Boolean).join(' · '))}</span><span class="sp"></span><span class="pill">${h(c?.nombre || 'Sin servicio')}</span></label>`; }).join('')}</div></form>`,
          alAbrir: (m) => {
            const cuenta = () => { m.body.querySelector('[data-eqn]').textContent = `${m.body.querySelectorAll('[data-eq]:checked').length} marcados`; };
            m.body.querySelector('[data-eqbus]').oninput = (ev) => { const qq = nrmQ(ev.target.value); m.body.querySelectorAll('.eq-li').forEach((l) => { l.style.display = !qq || l.dataset.txt.includes(qq) ? '' : 'none'; }); };
            m.body.querySelectorAll('[data-eqtodos]').forEach((b) => (b.onclick = () => { m.body.querySelectorAll('.eq-li').forEach((l) => { if (l.style.display !== 'none') l.querySelector('[data-eq]').checked = b.dataset.eqtodos === '1'; }); cuenta(); }));
            m.body.querySelectorAll('[data-eq]').forEach((c) => (c.onchange = cuenta)); cuenta();
          },
          acciones: [{ t: 'Cancelar' }, { t: 'Siguiente', cls: 'pri', fn: (m) => {
            const marc = [...m.body.querySelectorAll('[data-eq]:checked')].map((c) => c.dataset.eq);
            if (!marc.length) { toast('Marque al menos un equipo', true); return false; }
            selB.clear(); marc.forEach((id) => selB.add(id)); setTimeout(() => st.acts.moverSel(), 60);
          } }] });
      },
      // mover los equipos marcados a otro servicio (o carpeta / sede): salen de su inventario y quedan solo en el nuevo
      moverSel: () => {
        const lista = eqs.filter((e) => selB.has(e.id)); if (!lista.length) return toast('Marque al menos un equipo', true);
        const sedesAll = A.sedesDe ? A.sedesDe(cons, ent) : sedesL;
        const sedesOp = sedesAll.length ? sedesAll : ['Sede principal'];
        const sedeIni = sedeF || sedeDeEq(lista[0]) || sedesOp[0];
        const opciones = (sd) => { const cs = cons.filter((c) => sedeC(c) === sd); const sueltos = cs.filter((c) => !carpDe(c)); const porC = {}; cs.filter((c) => carpDe(c)).forEach((c) => { (porC[carpDe(c)] = porC[carpDe(c)] || []).push(c); });
          return `${sueltos.length ? `<optgroup label="Servicios">${sueltos.map((c) => `<option value="${c.id}">${h(c.nombre)}</option>`).join('')}</optgroup>` : ''}${Object.entries(porC).map(([n, l]) => `<optgroup label="Carpeta ${h(n)}">${l.map((c) => `<option value="${c.id}">${h(c.nombre)}</option>`).join('')}</optgroup>`).join('')}<option value="__nuevo">+ Servicio nuevo…</option>`; };
        modal({ titulo: `Mover ${lista.length} equipo${lista.length === 1 ? '' : 's'}`, size: 'sm',
          cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="font-size:.86rem">${lista.slice(0, 8).map((e) => `${h(e.codigo_inv)} ${h(e.nombre)}`).join('<br>')}${lista.length > 8 ? `<br>… y ${lista.length - 8} más` : ''}</p><div class="fields">
            ${sedesOp.length > 1 ? f.sel('sede', 'Sede de destino (para trasladar a otra sede)', sedesOp, sedeIni, { full: true }) : ''}
            <div class="field full"><label for="f_destino">Servicio de destino</label><select id="f_destino" name="destino">${opciones(sedeIni)}</select></div>
            <div class="field full" data-nuevo hidden><label for="f_nuevoServ">Nombre del servicio nuevo</label><input id="f_nuevoServ" name="nuevoServ" placeholder="ej. CENTRÍFUGA ALMACÉN"></div>
            <label class="checks full radio-line"><input type="checkbox" name="ubic" data-single checked> Cambiar también la “Ubicación / área” al nombre del nuevo servicio</label></div>
            <p class="muted" style="font-size:.84rem">Los equipos salen de su servicio actual y quedan solo en el nuevo, con toda su documentación: hoja de vida, mantenimientos preventivos y correctivos, metrología, registro sanitario, facturas, manuales, actas, fotos y cronogramas. Si cambian de sede, también pasan a los cronogramas de la sede nueva y dejan de verse en la anterior.</p><p class="muted" data-mvdocs style="font-size:.84rem"></p></form>`,
          alAbrir: (m) => { const ss = m.body.querySelector('[name=sede]'), ds = m.body.querySelector('[name=destino]'), nv = m.body.querySelector('[data-nuevo]');
            (async () => { try { const ids = new Set(lista.map((e) => e.id)); const [dd, mt] = await Promise.all([S.list('documentos', { entidad_id: ent.id }), S.list('mantenimientos', { entidad_id: ent.id })]); const nd = dd.filter((d) => ids.has(d.equipo_id)).length, nm = mt.filter((x) => ids.has(x.equipo_id)).length; const el = m.body.querySelector('[data-mvdocs]'); if (el) el.innerHTML = `Se trasladan <b>${nd}</b> documento${nd === 1 ? '' : 's'} y <b>${nm}</b> reporte${nm === 1 ? '' : 's'} de mantenimiento / metrología.`; } catch {} })();
            const ver = () => { nv.hidden = ds.value !== '__nuevo'; }; ds.onchange = ver; if (ss) ss.onchange = () => { ds.innerHTML = opciones(ss.value); ver(); }; ver(); },
          acciones: [{ t: 'Cancelar' }, { t: 'Mover', cls: 'pri', fn: async (m) => {
            const v = leer(m.body); const sd = v.sede || sedeIni; let destino = cons.find((c) => c.id === v.destino);
            if (v.destino === '__nuevo') {
              const n = (v.nuevoServ || '').toUpperCase().trim(); if (!n) { toast('Escriba el nombre del servicio nuevo', true); return false; }
              const deSede = cons.filter((c) => sedeC(c) === sd);
              destino = await S.insert('consultorios', { entidad_id: ent.id, nombre: n, sede: sd, orden: deSede.reduce((mx, x) => Math.max(mx, x.orden || 0), 0) + 1 });
            }
            if (!destino) { toast('Elija el servicio de destino', true); return false; }
            const sdDest = sedeC(destino), cambianSede = lista.filter((e) => e.consultorio_id !== destino.id && sedeDeEq(e) !== sdDest);
            if (cambianSede.length && !(await confirmar(`¿Trasladar ${cambianSede.length} equipo${cambianSede.length === 1 ? '' : 's'} a la sede ${sdDest} (servicio ${destino.nombre})? Se van con toda su documentación y dejan de aparecer en el inventario, los cronogramas y las carpetas de su sede actual.`, 'Trasladar'))) return false;
            let ord = eqs.filter((e) => e.consultorio_id === destino.id).reduce((mx, e) => Math.max(mx, e.orden || 0), 0); const nuevoOrd = new Map();
            for (const e of lista) {
              if (e.consultorio_id === destino.id) continue;
              const c0 = cons.find((c) => c.id === e.consultorio_id), desde = c0?.nombre || '', sd0 = sedeC(c0);
              nuevoOrd.set(e.id, ord + 1);
              await S.update('equipos', e.id, { consultorio_id: destino.id, orden: ++ord, ...(v.ubic ? { ubicacion: destino.nombre } : {}) });
              S.log('EDITAR', 'equipos', e.id, sd0 !== sdDest ? `${e.codigo_inv} trasladado de la sede ${sd0} (${desde}) a la sede ${sdDest} (${destino.nombre}) con toda su documentación` : `${e.codigo_inv} movido de ${desde} a ${destino.nombre}`);
            }
            // v268 · traslado entre sedes: el equipo pasa a los cronogramas cargados de la sede nueva y sale de los de la anterior
            if (cambianSede.length) {
              const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) }; const ids = cambianSede.map((e) => e.id); let cambio = false;
              if (cfg.crono_orden) { const co = {}; Object.entries(cfg.crono_orden).forEach(([tp, porS]) => { const nS = {}; Object.entries(porS || {}).forEach(([sd, o]) => { let l = (o.ids || []).filter((x) => sd === sdDest || !ids.includes(x)); if (sd === sdDest && o.solo) { const eqsN = eqs.map((x) => (nuevoOrd.has(x.id) ? { ...x, consultorio_id: destino.id, orden: nuevoOrd.get(x.id) } : x)); ids.filter((x) => !l.includes(x)).forEach((x) => { l = A.insertarOrdenInv(l, x, eqsN, cons); }); } if (l.length !== (o.ids || []).length) cambio = true; nS[sd] = { ...o, ids: l }; }); co[tp] = nS; }); cfg.crono_orden = co; }
              if (cfg.crono_eq) { const grupos = cfg.crono_grupos || []; const ce = { ...cfg.crono_eq }; ids.forEach((id) => { const g = grupos.find((x) => x.id === ce[id]); if (ce[id] && (!g || (g.sede && g.sede !== sdDest))) { delete ce[id]; cambio = true; } }); cfg.crono_eq = ce; }
              if (cambio) { await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg; }
            }
            toast(cambianSede.length ? `${cambianSede.length} equipo${cambianSede.length === 1 ? '' : 's'} trasladado${cambianSede.length === 1 ? '' : 's'} a la sede ${sdDest} con toda su documentación` : `${lista.length} equipo${lista.length === 1 ? '' : 's'} movido${lista.length === 1 ? '' : 's'} a ${destino.nombre}`); selB.clear(); borrar = false; A.recargar();
          } }] });
      },
      selTodosB: () => { visibles().forEach((e) => selB.add(e.id)); pintar(); },
      selNingunoB: () => { selB.clear(); pintar(); },
      borrarSel: async () => {
        const lista = eqs.filter((e) => selB.has(e.id)); if (!lista.length) return toast('Marque al menos un equipo', true);
        const docs = (await S.list('documentos', { entidad_id: ent.id })).filter((d) => d.equipo_id && selB.has(d.equipo_id));
        if (!(await confirmar(`¿Eliminar definitivamente ${lista.length} equipo${lista.length === 1 ? '' : 's'}${docs.length ? ` y sus ${docs.length} documento${docs.length === 1 ? '' : 's'}` : ''} (hoja de vida, mantenimientos, cronogramas)? No se puede deshacer. Si solo salieron de servicio, es mejor cambiar su estado a “Dado de baja”.`, 'Eliminar'))) return;
        for (const d of docs) { try { await S.removeFile(d.archivo); } catch {} }
        for (const e of lista) { await S.remove('equipos', e.id); S.log('ELIMINAR', 'equipos', e.id, `${e.codigo_inv} ${e.nombre}`); }
        toast(`${lista.length} equipo${lista.length === 1 ? '' : 's'} eliminado${lista.length === 1 ? '' : 's'}`); selB.clear(); borrar = false; A.recargar();
      },
      llenarArch: () => A.llenarDesdeArchivos(ent, { sede: sedeCtx || sedeF || null, alTerminar: () => A.recargar() }),
      googleInv: () => A.buscarGoogleInventario(ent, visibles()),
      abrirEq: (d) => A.go('equipo', { id: d.id }),
      nuevoEq: () => A.formEquipo({ entidad_id: ent.id, consultorio_id: filtro || null, _sede: sedeF || undefined }, cons),
      cargarInv: () => A.cargarInventario(ent),
      invPDF: async () => {
        const lista = visibles();
        const blob = await FMT.inventario({ ent, equipos: lista, consultorios: cons, fmt: st.fmt.inventario, cons: cons.find((c) => c.id === filtro) || (sedeF ? { sede: sedeF } : undefined) });
        S.log('CONSULTA', 'equipos', ent.id, 'Inventario PDF');
        UI.verPDF({ titulo: `Inventario${sedeF ? ' · ' + sedeF : ''}`, blob, nombre: `Inventario_${ent.razon_social}${sedeF ? '_' + sedeF : ''}.pdf` });
      },
      invGuardar: () => {
        const consF = cons.find((c) => c.id === filtro);
        const fTxt = UI.hoy().split('-').reverse().join('-');
        A.guardarPdfEnCarpeta({ ent, carpeta: 'inventarios', carpetaTxt: '1. Inventarios', sede: sedeCtx || null,
          nombre: `Inventario ${ent.razon_social}${sedeF ? ' ' + sedeF : ''}${consF ? ' ' + consF.nombre : ''} - actualizado ${fTxt}`.replace(/\s+/g, ' '),
          descripcion: `Se guarda el PDF (FMB-001) de los ${visibles().length} equipos que se están viendo. `,
          generar: () => FMT.inventario({ ent, equipos: visibles(), consultorios: cons, fmt: st.fmt.inventario, cons: consF || (sedeF ? { sede: sedeF } : undefined) }) });
      },
      invXLS: () => {
        if (!esProp()) return;
        const lista = visibles(); const V = FMT.val;
        const aoa = [[`INVENTARIO · ${st.fmt.inventario.codigo} · Versión ${st.fmt.inventario.version}`], [ent.razon_social], [`NIT: ${ent.nit || ''}`, '', `REPS: ${ent.reps || ''}`], [],
          ['ÍTEM', 'CÓDIGO DE INV.', 'N° DE A.F.', 'EQUIPO', 'MARCA', 'MODELO', 'SERIE', 'UBICACIÓN / ÁREA', 'CLASIFICACIÓN POR RIESGO SANITARIO', 'REGISTRO SANITARIO O PERMISO DE COMERCIALIZACIÓN', 'ESTADO'],
          ...lista.map((e, i) => [i + 1, V(e, 'codigo_inv'), V(e, 'activo_fijo'), V(e, 'nombre'), V(e, 'marca'), V(e, 'modelo'), V(e, 'serie'), e.hv?.nr?.ubicacion ? FMT.marca(e, 'ubicacion') : (e.ubicacion || cn(e.consultorio_id)), e.hv?.nr?.clase_riesgo ? FMT.marca(e, 'clase_riesgo') : e.clase_riesgo || '', V(e, 'registro_sanitario'), e.estado])];
        const ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = [6, 14, 12, 28, 16, 16, 16, 26, 12, 24, 14].map((w) => ({ wch: w }));
        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'FMB-001');
        UI.descargar(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Inventario_${ent.razon_social}.xlsx`);
        S.log('DESCARGA', 'equipos', ent.id, 'Inventario Excel');
      },
    });
  };

  // ------------------------------------------------------------ Cronogramas
  // Fechas de un ciclo que puede pasar de un año a otro: paso en meses desde (mes, año)
  //  alcance '12' = 12 meses, '24' = 24 meses, 'anio' = hasta diciembre del año de inicio
  A.fechasCiclo = (paso, mes, anio, alcance = '12') => {
    if (!paso) return [];
    const fin = alcance === 'anio' ? 12 - mes + 1 : +alcance || 12, r = [];
    for (let k = 0; k < fin; k += paso) { const abs = mes - 1 + k; r.push({ anio: anio + Math.floor(abs / 12), mes: (abs % 12) + 1 }); }
    return r;
  };
  A.planDesde = (per, mesIni = 1, semana = 2) => { const p = {}, paso = CAT.PERIODICIDAD[per] || 0; if (!paso) return p; for (let m = +mesIni; m <= 12; m += paso) p[`${m}-${semana}`] = 'P'; return p; };
  A.G.crono = async (el, { ent, sede: sedeCtx = null }, tipo) => {
    let anio = st.cronoAnio || anioAct;
    const [eqs, consAll] = await Promise.all([S.list('equipos', { entidad_id: ent.id }, 'codigo_inv'), S.list('consultorios', { entidad_id: ent.id })]);
    const cons = A.ordenar(consAll);
    const titulo = { mantenimiento: 'Cronograma de mantenimiento preventivo', metrologia: 'Cronograma de metrología y calibración', capacitacion: 'Cronograma de capacitación' }[tipo];
    const cap = tipo === 'capacitacion';
    const fk = `${ent.id}|${tipo}`; st.cronoF = st.cronoF || {}; const nuevoF = !st.cronoF[fk]; const F = (st.cronoF[fk] = st.cronoF[fk] || { mes: 0, q: '', estado: '', editar: false, mesIni: 1, serv: '' });
    if (!F.mesIni) F.mesIni = 1;
    // v214: el periodo que se ve (año o entre dos años, ej. abr 2026 – mar 2027) se guarda por entidad, sede y tipo de cronograma,
    // así al cerrar y volver a abrir el gestor (en cualquier equipo) el cronograma abre en el mismo periodo
    const kPer = `${tipo}|${sedeCtx || ''}`, perG = ent.config?.crono_periodo?.[kPer];
    st.cronoPerVisto = st.cronoPerVisto || {};
    if (perG && (nuevoF || !st.cronoPerVisto[`${ent.id}|${kPer}`])) { F.mesIni = +perG.mesIni || 1; if (+perG.anio) anio = +perG.anio; }
    st.cronoPerVisto[`${ent.id}|${kPer}`] = true;
    let tPer = null;
    const guardarPeriodo = () => { clearTimeout(tPer); tPer = setTimeout(async () => {
      const act = ent.config?.crono_periodo?.[kPer]; if (act && +act.mesIni === F.mesIni && +act.anio === anio) return;
      if (!A.esProp?.()) return;
      try { const fr = await S.get('entidades', ent.id); const cfg = { ...(fr?.config || ent.config || {}) }; cfg.crono_periodo = { ...(cfg.crono_periodo || {}), [kPer]: { mesIni: F.mesIni, anio } }; await A.guardarConfig(ent, cfg); } catch (e) { console.warn('periodo', e); }
    }, 800); };
    if (sedeCtx) F.serv = 'sede:' + sedeCtx;
    const eqd = (id) => eqs.find((e) => e.id === id) || {};
    const sedeC = (c) => c?.sede || 'Sede principal';
    const sedes = [...new Set(cons.map(sedeC))];
    const ordenEq = (() => { const idx = (x) => cons.findIndex((k) => k.id === x.consultorio_id); return (a, b) => (idx(a) - idx(b)) || ((a.orden ?? 9999) - (b.orden ?? 9999)) || String(a.codigo_inv || '').localeCompare(String(b.codigo_inv || '')); })();
    const mesDe = (c, m) => Object.entries(c?.plan || {}).filter(([k, v]) => v && +k.split('-')[0] === m).map(([k, v]) => ({ k, v }));
    const M3 = (m) => CAT.MESES[m - 1].slice(0, 3);
    const pintar = async () => {
      st.cronoAnio = anio; guardarPeriodo();
      // Periodo de 12 meses: de enero a diciembre, o desde otro mes hasta el mismo mes del año siguiente (ej. oct 2026 – sep 2027)
      const ventana = [...Array(12).keys()].map((i) => { const abs = F.mesIni - 1 + i; return { y: anio + Math.floor(abs / 12), m: (abs % 12) + 1, p: i }; });
      const dosAnios = F.mesIni > 1;
      const yDe = (m) => ventana.find((v) => v.m === m).y;
      const fin = ventana[11];
      const periodoTxt = dosAnios ? `${M3(F.mesIni)} ${anio} – ${M3(fin.m)} ${fin.y}` : String(anio);
      const anios = dosAnios ? [anio, anio + 1] : [anio];
      const todos = (await Promise.all(anios.map((y) => S.list('cronogramas', { entidad_id: ent.id, tipo, anio: y })))).flat();
      // Una fila por equipo (o por tema de capacitación) con su programación de cada año del periodo
      const mapa = new Map();
      todos.forEach((c) => {
        const key = cap ? `t|${(c.tema || '').trim().toLowerCase()}|${c.equipo_id || ''}` : `e|${c.equipo_id || c.id}`;
        if (!mapa.has(key)) mapa.set(key, { key, equipo_id: c.equipo_id, tema: c.tema, cr: {} });
        const r = mapa.get(key); if (!r.cr[c.anio]) r.cr[c.anio] = c; if (!r.tema && c.tema) r.tema = c.tema;
      });
      // enlazado con el inventario: todos los equipos activos aparecen (aunque aún no tengan programación), en el orden del inventario
      if (!cap) eqs.filter((e) => e.estado !== 'Dado de baja' && !(A.esCarpetaDoc && A.esCarpetaDoc(e.nombre)) && (tipo !== 'metrologia' || e.periodicidad_metro !== 'No aplica')).forEach((e) => { const k = `e|${e.id}`; if (!mapa.has(k)) mapa.set(k, { key: k, equipo_id: e.id, tema: null, cr: {} }); });
      // cronograma cargado desde un archivo (Excel / PDF): mismo orden y solo sus equipos en esa sede (config.crono_orden[tipo][sede])
      const co = cap ? {} : (ent.config?.crono_orden?.[tipo] || {});
      // cronograma cargado desde un archivo (Excel / PDF): cada sede es independiente. En la sede donde se cargó se ven
      // solo los equipos de esa sede que trae el archivo, en su orden.
      const sedeVista = sedeCtx || (F.serv.startsWith('sede:') ? F.serv.slice(5) : '');
      const sedeEq = (e) => sedeC(cons.find((c) => c.id === e?.consultorio_id));
      const enLista = (sd, id) => !!co[sd]?.ids?.includes(id);
      if (!cap) Object.entries(co).forEach(([sd, o]) => (o.ids || []).forEach((id) => { const k = `e|${id}`; const e = eqs.find((x) => x.id === id); if (!mapa.has(k) && e && sedeEq(e) === sd) mapa.set(k, { key: k, equipo_id: id, tema: null, cr: {} }); }));
      let ocultosCO = 0, ocultosFuera = 0;
      // equipos quitados solo de este cronograma (config.crono_fuera[tipo]); siguen en el inventario y en los demás programas
      const fuera = new Set(cap ? [] : (ent.config?.crono_fuera?.[tipo] || []));
      if (!cap && !F.todosEq) [...mapa.values()].forEach((r) => { if (fuera.has(r.equipo_id)) { mapa.delete(r.key); if (!sedeVista || sedeEq(eqd(r.equipo_id)) === sedeVista) ocultosFuera++; } });
      if (!cap && !F.todosEq) [...mapa.values()].forEach((r) => { const e = eqd(r.equipo_id); const sd = sedeEq(e); const o = co[sd]; if (o?.solo && !enLista(sd, e.id) && (!sedeVista || sedeVista === sd)) { mapa.delete(r.key); ocultosCO++; } });
      const ordBase = cap ? null : new Map([...eqs].sort(ordenEq).map((e, i) => [e.id, i]));
      const llaveEq = (e) => {
        if (sedeVista && co[sedeVista]?.orden !== false && enLista(sedeVista, e.id)) return [-1, co[sedeVista].ids.indexOf(e.id)];
        const sd = sedeEq(e), o = co[sd]; return [sedes.indexOf(sd), o?.orden !== false && enLista(sd, e.id) ? o.ids.indexOf(e.id) : 1e5 + (ordBase.get(e.id) ?? 9e4)];
      };
      const filas = [...mapa.values()].sort((a, b) => { if (cap) return String(a.tema || '').localeCompare(String(b.tema || '')); const ka = llaveEq(eqd(a.equipo_id)), kb = llaveEq(eqd(b.equipo_id)); return ka[0] - kb[0] || ka[1] - kb[1]; });
      const mesF = (r, m) => mesDe(r.cr[yDe(m)], m);
      const mesAct = new Date().getMonth() + 1;
      const consDe = (r) => cons.find((x) => x.id === eqd(r.equipo_id).consultorio_id);
      const texto = (r) => { const e = eqd(r.equipo_id), c = consDe(r); return nrmQ([r.tema, e.codigo_inv, e.activo_fijo, e.nombre, e.marca, e.modelo, e.serie, e.ubicacion, e.registro_sanitario, c?.nombre, c?.sede].join(' ')); };
      const enServ = (r) => { if (!F.serv) return true; const c = consDe(r); if (F.serv.startsWith('sede:')) return !!c && sedeC(c) === F.serv.slice(5); return c?.id === F.serv; };
      const consSel0 = F.serv && !F.serv.startsWith('sede:') ? cons.find((c) => c.id === F.serv) : F.serv ? { sede: F.serv.slice(5), nombre: '' } : null;
      // Cronogramas separados (ej. GENERAL, EXTRAMURAL, CENTRÍFUGA ALMACÉN): cada uno con los servicios elegidos
      const grupos = (ent.config?.crono_grupos || []).filter((g) => !sedeCtx || g.sede === sedeCtx || (!g.sede && (g.cons || []).some((id) => sedeC(cons.find((c) => c.id === id)) === sedeCtx)));
      if (F.grupo && !grupos.some((g) => g.id === F.grupo)) F.grupo = '';
      const grupo = grupos.find((g) => g.id === F.grupo) || null;
      // un equipo puede estar en un cronograma distinto al de su servicio (config.crono_eq = { equipoId: grupoId })
      const enG = (e, g) => { const o = (ent.config?.crono_eq || {})[e?.id]; if (o === '__ninguno') return false; if (o && grupos.some((x) => x.id === o)) return o === g.id; return (g.cons || []).includes(e?.consultorio_id); };
      const enGrupo = (r) => !grupo || (r.equipo_id && enG(eqd(r.equipo_id), grupo)) || (cap && !r.equipo_id && (grupo.cap || []).includes(r.tema));
      const delServ = filas.filter((r) => enServ(r) && enGrupo(r));
      const consSel = grupo ? { sede: grupo.sede || (consSel0?.sede || ''), nombre: grupo.nombre + (consSel0?.nombre ? ' · ' + consSel0.nombre : '') } : consSel0;
      const visibles = delServ.filter((r) => (!F.q || texto(r).includes(F.q)) && (!F.mes || mesF(r, F.mes).some((x) => !F.estado || x.v === F.estado)));
      const enMes = F.mes ? delServ.flatMap((r) => mesF(r, F.mes)) : [];
      const movibles = F.mes ? visibles.filter((r) => mesF(r, F.mes).some((x) => x.v !== 'E')).length : 0;
      const nFil = F.mes ? delServ.filter((r) => mesF(r, F.mes).length).length : 0;
      const mesTxt = F.mes ? `${CAT.MESES[F.mes - 1]} ${yDe(F.mes)}` : '';
      const resumen = F.mes ? `<div class="mes-res"><b>${mesTxt}:</b> <button class="btn sm" data-act="anio12">${F.anio12 ? 'Ver solo ' + CAT.MESES[F.mes - 1] : 'Ver todo el periodo'}</button> <span class="pill">${nFil} ${cap ? (nFil === 1 ? 'capacitación' : 'capacitaciones') : (nFil === 1 ? 'equipo' : 'equipos')}</span><span class="pill warn">${enMes.filter((x) => x.v === 'P').length} programados</span><span class="pill ok">${enMes.filter((x) => x.v === 'E').length} ejecutados</span><span class="pill bad">${enMes.filter((x) => x.v === 'N').length} no ejecutados</span>
        ${esProp() && !cap ? `<span class="sp"></span><span class="muted">Mover lo programado de ${CAT.MESES[F.mes - 1]} a</span><select data-mover-mes aria-label="Mes destino">${CAT.MESES.map((m, i) => `<option value="${i + 1}" ${i + 1 === (F.mes % 12) + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select><select data-mover-sem aria-label="Semana destino">${[1, 2, 3, 4].map((s) => `<option ${s === 2 ? 'selected' : ''}>${s}</option>`).join('')}</select><button class="btn sm" data-act="moverMes" ${movibles ? '' : 'disabled title="No hay semanas programadas sin ejecutar en este mes"'}>Mover (${movibles})</button>` : ''}</div>` : '';
      const colsInfo = cap ? [] : A.COLS_EQ;
      const posMes = F.mes ? ventana.find((v) => v.m === F.mes).p : -1;
      const vis = F.mes && !F.anio12 ? [ventana[posMes]] : ventana;
      const editar = F.editar && esProp() && !cap;
      // dentro de una sede: solo los servicios de esa sede (no los de toda la entidad)
      const optServ = `${sedeCtx ? '' : '<option value="">Todos los servicios</option>'}${(sedeCtx ? sedes.filter((sd) => sd === sedeCtx) : sedes).map((sd) => {
        const lista = cons.filter((c) => sedeC(c) === sd).map((c) => `<option value="${c.id}" ${F.serv === c.id ? 'selected' : ''}>${h(c.nombre)}</option>`).join('');
        return sedes.length > 1 ? `<optgroup label="${h(sd)}"><option value="sede:${h(sd)}" ${F.serv === 'sede:' + sd ? 'selected' : ''}>Toda la sede ${h(sd)}</option>${lista}</optgroup>` : lista;
      }).join('')}`;
      el.innerHTML = `<section class="panel"><header><h2>${titulo}</h2><div class="actions">
          <button class="btn sm" data-act="anio" data-d="-1" aria-label="Periodo anterior">‹</button><b class="num" style="align-self:center">${periodoTxt}</b><button class="btn sm" data-act="anio" data-d="1" aria-label="Periodo siguiente">›</button>
          <button class="btn" data-act="cronoPDF">${I.pdf} PDF${grupo ? ' ' + h(grupo.nombre) : F.mes || F.q || F.serv ? ' (filtrado)' : ''}</button>${esProp() ? `<button class="btn" data-act="cronoGuardar" title="Guarda el PDF de lo que se está viendo en la carpeta 2. Cronogramas, en la subcarpeta que usted elija">${I.subir} Guardar PDF en la carpeta</button>` : ''}
          ${esProp() ? `${tipo === 'metrologia' ? `<button class="btn" data-act="metroDatos" title="Proveedor y tipo (calibración / validación) de cada equipo para el formato FMB-003">Proveedor / CAL-VAL</button>` : ''}${tipo === 'metrologia' ? `<button class="btn" data-act="verifMetro" title="Formato de verificación metrológica FT-VMEB-029 (lista de chequeo del certificado de calibración), en blanco o con los equipos de este cronograma">${I.pdf} Verificación FT-VMEB-029</button>` : ''}${tipo === 'metrologia' ? `<button class="btn" data-act="copiarMto" title="Programar la metrología en los mismos meses del cronograma de mantenimiento">⇆ Igual al de mantenimiento</button>` : ''}${cap ? '' : `<button class="btn" data-act="generar">${I.cal} Generar desde periodicidad</button>`}<button class="btn pri" data-act="agregar">${I.mas} ${cap ? 'Capacitación' : 'Equipo'}</button>` : ''}</div></header>
        <div class="crono-tabs" role="tablist" aria-label="Periodo">
          <button role="tab" class="ctab ${!dosAnios ? 'on' : ''}" data-act="periodo" data-v="1">Año ${anio} (ene – dic)</button>
          <button role="tab" class="ctab ${dosAnios ? 'on' : ''}" data-act="periodo" data-v="${dosAnios ? F.mesIni : (new Date().getMonth() + 1 > 1 ? new Date().getMonth() + 1 : 7)}">Entre dos años${dosAnios ? `: ${periodoTxt}` : ''}</button>
          ${dosAnios ? `<label class="ctab-sel">Desde <select data-ini aria-label="Mes de inicio del periodo">${CAT.MESES.map((m, i) => (i ? `<option value="${i + 1}" ${F.mesIni === i + 1 ? 'selected' : ''}>${m} ${anio}</option>` : '')).join('')}</select></label>` : ''}
        </div>
        ${grupos.length || esProp() ? `<div class="crono-grupos" role="tablist" aria-label="Cronogramas"><span class="muted">Cronograma:</span><button class="chip ${!grupo ? 'on' : ''}" data-act="grupoSel" data-g="">Todos los equipos</button>${grupos.map((g) => `<button class="chip ${grupo?.id === g.id ? 'on' : ''}" data-act="grupoSel" data-g="${g.id}">${I.carpeta} ${h(g.nombre)} <small>${filas.filter((r) => r.equipo_id && enG(eqd(r.equipo_id), g)).length}</small></button>`).join('')}${esProp() ? `${grupo ? `<button class="btn sm" data-act="grupoEdit">${I.edit} Servicios de “${h(grupo.nombre)}”</button>${!cap ? `<button class="btn sm" data-act="grupoEqAgregar">${I.mas} Agregar equipos a “${h(grupo.nombre)}”</button><button class="btn sm" data-act="grupoEqPasar">${I.flecha || '⇄'} Pasar equipos a otro cronograma</button>` : ''}` : ''}<button class="btn sm" data-act="grupoNuevo">${I.mas} Cronograma por servicios</button>` : ''}</div>` : ''}
        <div class="tbl-tools">
          <div class="field" style="min-width:190px"><select data-serv aria-label="Consultar por servicio">${optServ}</select></div>
          <div class="field"><select data-mes aria-label="Buscar por mes"><option value="0">Buscar por mes: todos</option>${ventana.map((v) => `<option value="${v.m}" ${F.mes === v.m ? 'selected' : ''}>${CAT.MESES[v.m - 1]}${dosAnios ? ' ' + v.y : ''}</option>`).join('')}</select></div>
          ${F.mes ? `<div class="field"><select data-estado aria-label="Estado en el mes"><option value="">Cualquier estado</option><option value="P" ${F.estado === 'P' ? 'selected' : ''}>Programado</option><option value="E" ${F.estado === 'E' ? 'selected' : ''}>Ejecutado</option><option value="N" ${F.estado === 'N' ? 'selected' : ''}>No ejecutado</option></select></div>` : ''}
          <input type="search" data-q value="${h(F.qRaw || '')}" placeholder="Buscar código, equipo, serie…" aria-label="Buscar en el cronograma">
          <span class="muted">${visibles.length} de ${filas.length}</span>
          ${esProp() && !cap && sedeVista && co[sedeVista]?.ids?.length ? `<button class="btn" data-act="cronoOrdInv" title="Deja los equipos de este cronograma de la sede en el mismo orden del inventario (servicio por servicio). Solo cambia el orden de las filas: la programación no cambia">⇅ Ordenar como el inventario</button>` : ''}
          ${esProp() && !cap ? `<button class="btn" data-act="cronoSync" title="Marca como ejecutado (E) en el cronograma cada equipo que ya tiene su reporte guardado en el periodo que se ve, y quita la P (o la G de garantía) que le corresponde">✓ Marcar ejecutados según reportes</button>` : ''}
          ${esProp() && !cap ? `<button class="btn" data-act="cargarCrono" title="Cargar un cronograma en Excel o PDF (mantenimiento o metrología, con semanas o CP / CE): programa cada equipo en el mismo orden del archivo">${I.subir} Cargar Excel / PDF</button>` : ''}${esProp() && !cap ? `<span class="sp"></span><button class="btn" data-act="marcarCrono" title="Marcar de una vez una semana en uno o varios meses para todos los equipos que se están viendo">✓ Marcar todo</button><button class="btn danger" data-act="eliminarCrono" title="Eliminar el cronograma de una sede o de toda la entidad (las demás sedes no se tocan)">🗑 Eliminar cronograma</button><button class="btn" data-act="limpiarCrono" title="Quitar de una vez las marcas (P, E, N, G, C) de los equipos que se están viendo">✕ Desmarcar todo</button><button class="btn ${editar ? 'pri' : ''}" data-act="editTabla">${I.edit} Modificar datos</button><button class="btn" data-act="llenarArch">${I.subir} Llenar con archivos cargados</button><button class="btn" data-act="llenarNR">Completar vacíos con NO REGISTRA</button>` : ''}</div>
        ${resumen}
        ${ocultosCO || ocultosFuera || F.todosEq ? `<p class="muted" style="margin:4px 0">${F.todosEq ? 'Mostrando todos los equipos (los quitados de este cronograma tienen el botón ↺ para volver a incluirlos).' : !ocultosCO ? '' : Object.values(co).some((o) => o.solo && !o.vacio) ? `Cronograma cargado del archivo «${h(Object.values(co).find((o) => o.solo && !o.vacio)?.archivo || '')}»: ${ocultosCO} equipo${ocultosCO === 1 ? '' : 's'} de la sede que no ${ocultosCO === 1 ? 'está' : 'están'} en el archivo no se muestra${ocultosCO === 1 ? '' : 'n'}.` : `Cronograma eliminado: ${ocultosCO} equipo${ocultosCO === 1 ? '' : 's'} de la sede no se muestra${ocultosCO === 1 ? '' : 'n'} hasta que cargue el cronograma con «Cargar Excel / PDF».`}${!F.todosEq && ocultosFuera ? ` ${ocultosCO ? '·' : ''} ${ocultosFuera} equipo${ocultosFuera === 1 ? '' : 's'} quitado${ocultosFuera === 1 ? '' : 's'} de este cronograma.` : ''} <button class="btn sm" data-act="todosEq">${F.todosEq ? 'Ver solo los del archivo' : 'Mostrar todos'}</button></p>` : ''}
        <div class="legend"><span><i style="background:#f6cf5e"></i>Programado</span><span><i style="background:#5dbb7a"></i>Ejecutado</span><span><i style="background:#e5705f"></i>No ejecutado / reprogramado</span><span><i style="background:#b9a3e3"></i>G · En garantía</span><span><i style="background:#7cc4e8"></i>C · Comodato</span>${esProp() ? `<span>Toque una semana para cambiar su estado (P → E → N → G → C)${cap ? '' : ' · botón ✎ de cada fila para cambiar los meses · botón de anotaciones de cada fila para escribir, por mes, notas como “Equipo en garantía, mantenimiento a cargo del proveedor”'}.</span>` : ''}</div>
        ${editar ? '<p class="muted edit-hint">Modo edición: los cambios de Ítem, código, A.F., equipo, marca, modelo, serie, ubicación, riesgo y registro sanitario se guardan en el equipo (también cambian en el inventario y la hoja de vida). Escriba o elija <b>NO REGISTRA</b> cuando el dato no exista o <b>NO APLICA</b> cuando no corresponda (ej. equipos sin registro sanitario).</p>' : ''}
        ${A.datalistNR}
        ${visibles.length ? `<div class="crono-wrap"><table class="crono ${esProp() ? 'edit' : ''} ${editar ? 'editando' : ''}"><thead>
          ${dosAnios && vis.length > 1 ? `<tr>${cap ? '<th colspan="3"></th>' : `<th colspan="${colsInfo.length}"></th>`}${anios.map((y) => { const n = vis.filter((v) => v.y === y).length; return n ? `<th colspan="${n * 4}" class="crono-anio">AÑO ${y}</th>` : ''; }).join('')}${esProp() ? '<th></th>' : ''}</tr>` : ''}
          <tr>${cap ? '<th rowspan="2">Ítem</th><th rowspan="2">Tema</th><th rowspan="2">Equipo</th>' : colsInfo.map((c) => `<th rowspan="2" style="min-width:${editar ? c.w : 0}px">${c.t}</th>`).join('')}${vis.map((v) => { const m = CAT.MESES[v.m - 1]; return `<th colspan="4" class="${F.mes === v.m ? 'mes-sel' : ''}" data-act="verMes" data-m="${v.m}" style="cursor:pointer" title="${F.mes === v.m ? 'Quitar filtro' : 'Filtrar ' + m + ' ' + v.y}">${vis.length === 1 ? `${m.toUpperCase()} ${v.y}` : m.slice(0, 3)}</th>`; }).join('')}${esProp() ? '<th rowspan="2"></th>' : ''}</tr>
          <tr>${vis.map((v) => [1, 2, 3, 4].map((s) => `<th class="${F.mes === v.m ? 'mes-sel' : ''}" style="font-size:.66rem;padding:2px">${s}</th>`).join('')).join('')}</tr></thead><tbody>
          ${visibles.map((r) => { const e = eqd(r.equipo_id); const i = filas.indexOf(r); const nn = visibles.indexOf(r); return `<tr>${cap ? `<td class="num">${nn + 1}</td><td>${h(r.tema || '')}</td><td>${h(e.nombre || '—')}</td>` : colsInfo.map((col) => `<td class="${col.mono && !editar ? 'mono' : ''}">${e.id ? (editar ? A.celdaEdit(e, col.k, nn, cons) : A.celdaVer(e, col.k, nn, cons)) : ''}</td>`).join('')}
            ${vis.map((v) => { const pl = r.cr[v.y]?.plan || {}; const nt = pl.notas?.[v.m] || ''; const sNt = nt ? ([1, 2, 3, 4].find((s) => pl[`${v.m}-${s}`]) || 1) : 0; return [1, 2, 3, 4].map((s) => { const val = pl[`${v.m}-${s}`] || ''; return `<td class="w ${val} ${s === sNt ? 'nt' : ''} ${v.y === anioAct && v.m === mesAct ? 'now' : ''} ${F.mes === v.m ? 'mes-sel' : ''} ${dosAnios && v.p === 12 - F.mesIni + 1 && s === 1 ? 'y-ini' : ''}" ${esProp() ? `data-act="celda" data-r="${i}" data-y="${v.y}" data-k="${v.m}-${s}"` : ''} title="${CAT.MESES[v.m - 1]} ${v.y} · semana ${s}${nt ? ' · Nota: ' + h(nt) : ''}">${val}</td>`; }).join(''); }).join('')}
            ${esProp() ? `<td style="white-space:nowrap">${cap ? '' : `<button class="icon-btn ${anios.some((y) => Object.values(r.cr[y]?.plan?.notas || {}).some(Boolean)) ? 'con-nota' : ''}" data-act="notas" data-r="${i}" aria-label="Anotaciones" title="Anotaciones de la fila (pasan al reporte)">${I.nota}</button>`}${cap || !grupos.length ? '' : `<button class="icon-btn" data-act="moverCrono" data-r="${i}" aria-label="Pasar a otro cronograma" title="Pasar a otro cronograma (${h(grupos.map((g) => g.nombre).join(', '))})">${I.carpeta}</button>`}${cap ? '' : `<button class="icon-btn" data-act="meses" data-r="${i}" aria-label="Cambiar meses" title="Cambiar meses">${I.edit}</button>`}${!cap && fuera.has(r.equipo_id) ? `<button class="icon-btn" data-act="incluir" data-r="${i}" aria-label="Volver a incluir" title="Volver a incluir en este cronograma">↺</button>` : `<button class="icon-btn bad" data-act="quitar" data-r="${i}" aria-label="Quitar del cronograma" title="${cap ? 'Quitar fila' : 'Quitar solo de este cronograma (no del inventario ni de los demás programas)'}">${I.del}</button>`}</td>` : ''}</tr>`; }).join('')}
          </tbody></table></div>` : `<div class="empty">${filas.length ? 'Ningún registro coincide con la búsqueda o el servicio elegido.' : `No hay cronograma para ${periodoTxt}.${esProp() && !cap ? ' Use “Generar desde periodicidad” para crearlo automáticamente con la frecuencia de cada equipo.' : ''}`}</div>`}</section>`;
      el.querySelector('[data-mes]').onchange = (ev) => { F.mes = +ev.target.value; if (!F.mes) F.estado = ''; pintar(); };
      el.querySelector('[data-serv]').onchange = (ev) => { F.serv = ev.target.value; pintar(); };
      const ini = el.querySelector('[data-ini]'); if (ini) ini.onchange = (ev) => { F.mesIni = +ev.target.value; F.mes = 0; pintar(); };
      const es = el.querySelector('[data-estado]'); if (es) es.onchange = (ev) => { F.estado = ev.target.value; pintar(); };
      let tq; const qi = el.querySelector('[data-q]'); qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { F.qRaw = qi.value; F.q = nrmQ(qi.value); pintar().then(() => { const n = el.querySelector('[data-q]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 250); };
      if (editar) A.bindCeldas(el.querySelector('tbody'), eqs);
      if (F.mes && F.anio12) { const th = el.querySelector('th.mes-sel'); const w = el.querySelector('.crono-wrap'); if (th && w) w.scrollLeft = Math.max(0, th.offsetLeft - w.clientWidth / 2); }
      // crono de una fila para un año (lo crea si aún no existe)
      const cronoDe = async (r, y) => {
        if (r.cr[y]) return r.cr[y];
        const nv = await S.insert('cronogramas', { entidad_id: ent.id, equipo_id: r.equipo_id || null, tipo, anio: y, tema: r.tema || null, plan: {} });
        r.cr[y] = nv; return nv;
      };
      const equiposGrupo = (modo) => {
        if (!grupo) return;
        const vistos = new Set(); const lista = filas.filter((r) => r.equipo_id && enServ(r) && !vistos.has(r.equipo_id) && vistos.add(r.equipo_id)).map((r) => eqd(r.equipo_id)).filter((e) => e.id);
        const deG = (e) => grupos.find((g) => enG(e, g));
        const items = (modo === 'pasar' ? lista.filter((e) => enG(e, grupo)) : lista).sort((a, b) => String(a.codigo_inv || '').localeCompare(String(b.codigo_inv || ''), 'es', { numeric: true }));
        if (!items.length) return toast(modo === 'pasar' ? `“${grupo.nombre}” no tiene equipos` : 'No hay equipos en este cronograma de la sede', true);
        const otros = grupos.filter((g) => g.id !== grupo.id);
        if (modo === 'pasar' && !otros.length) return toast('Primero cree otro cronograma por servicios', true);
        modal({ titulo: modo === 'pasar' ? `Pasar equipos de “${grupo.nombre}” a otro cronograma` : `Equipos del cronograma “${grupo.nombre}”`, size: 'wide',
          cuerpo: `<form class="form" onsubmit="return false"><p class="muted">${modo === 'pasar' ? 'Marque los equipos y elija el cronograma de destino.' : 'Marque los equipos que deben quedar en este cronograma (desmarque los que deben salir).'} El equipo queda solo en un cronograma, en mantenimiento y en metrología; no cambia de servicio en el inventario.</p>
            ${modo === 'pasar' ? `<div class="fields">${f.sel('destino', 'Cronograma de destino *', otros.map((g) => [g.id, g.nombre]), otros[0].id, { full: true })}</div>` : ''}
            <div class="field full"><input type="search" data-eqbus placeholder="Buscar código, equipo, serie, servicio…" aria-label="Buscar equipo"></div>
            <div style="display:flex;gap:8px;margin:6px 0"><button type="button" class="btn sm" data-eqtodos="1">Marcar todos los visibles</button><button type="button" class="btn sm" data-eqtodos="0">Desmarcar visibles</button><span class="muted" data-eqn></span></div>
            <div style="max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:8px">${items.map((e) => { const g = deG(e); const c = cons.find((x) => x.id === e.consultorio_id); return `<label class="eq-li" data-txt="${h(nrmQ([e.codigo_inv, e.activo_fijo, e.nombre, e.marca, e.modelo, e.serie, c?.nombre].join(' ')))}" style="display:flex;gap:10px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--line)"><input type="checkbox" data-eq="${e.id}" ${modo === 'agregar' && g?.id === grupo.id ? 'checked' : ''}><span class="mono" style="min-width:150px">${h(e.codigo_inv || '')}</span><b>${h(e.nombre || '')}</b><span class="muted">${h([e.marca, e.serie].filter(Boolean).join(' · '))}</span><span class="sp"></span><span class="muted">${h(c?.nombre || '')}</span><span class="pill ${g?.id === grupo.id ? 'acc' : ''}">${g ? h(g.nombre) : 'Sin cronograma'}</span></label>`; }).join('')}</div></form>`,
          alAbrir: (m) => {
            const cuenta = () => { m.body.querySelector('[data-eqn]').textContent = `${m.body.querySelectorAll('[data-eq]:checked').length} marcados`; };
            m.body.querySelector('[data-eqbus]').oninput = (ev) => { const q = nrmQ(ev.target.value); m.body.querySelectorAll('.eq-li').forEach((l) => { l.style.display = !q || l.dataset.txt.includes(q) ? '' : 'none'; }); };
            m.body.querySelectorAll('[data-eqtodos]').forEach((b) => (b.onclick = () => { m.body.querySelectorAll('.eq-li').forEach((l) => { if (l.style.display !== 'none') l.querySelector('[data-eq]').checked = b.dataset.eqtodos === '1'; }); cuenta(); }));
            m.body.querySelectorAll('[data-eq]').forEach((c) => (c.onchange = cuenta)); cuenta();
          },
          acciones: [{ t: 'Cancelar' }, { t: modo === 'pasar' ? 'Pasar equipos' : 'Guardar', cls: 'pri', fn: async (m) => {
            const marc = new Set([...m.body.querySelectorAll('[data-eq]:checked')].map((c) => c.dataset.eq));
            const nm = { ...(ent.config?.crono_eq || {}) }; let n = 0;
            // poner un equipo en el cronograma g (si su servicio ya lo pone ahí, no hace falta guardar nada)
            const poner = (e, gid) => { const porServ = grupos.filter((x) => (x.cons || []).includes(e.consultorio_id)); if (porServ.length === 1 && porServ[0].id === gid) delete nm[e.id]; else nm[e.id] = gid; };
            if (modo === 'pasar') {
              const dest = leer(m.body).destino; if (!marc.size) { toast('Marque al menos un equipo', true); return false; }
              items.filter((e) => marc.has(e.id)).forEach((e) => { poner(e, dest); n++; });
            } else {
              items.forEach((e) => {
                const ya = enG(e, grupo);
                if (marc.has(e.id) && !ya) { poner(e, grupo.id); n++; }
                if (!marc.has(e.id) && ya) { if ((grupo.cons || []).includes(e.consultorio_id)) nm[e.id] = '__ninguno'; else delete nm[e.id]; n++; }
              });
            }
            if (!n) { toast('Sin cambios'); return; }
            if (await A.guardarConfig(ent, { ...(ent.config || {}), crono_eq: nm })) {
              const dg = modo === 'pasar' ? grupos.find((g) => g.id === leer(m.body).destino) : grupo;
              S.log('EDITAR', 'cronogramas', ent.id, `${n} equipos ${modo === 'pasar' ? 'pasados a' : 'actualizados en'} el cronograma ${dg?.nombre || ''}`);
              toast(modo === 'pasar' ? `${n} equipo${n === 1 ? '' : 's'} pasado${n === 1 ? '' : 's'} a ${dg?.nombre}` : `Cronograma ${grupo.nombre} actualizado (${n} cambio${n === 1 ? '' : 's'})`); pintar();
            }
          } }] });
      };
      A.acts({
        anio: (d) => { anio += +d.d; pintar(); },
        periodo: (d) => { F.mesIni = +d.v; F.mes = 0; F.estado = ''; pintar(); },
        verMes: (d) => { F.mes = F.mes === +d.m ? 0 : +d.m; if (!F.mes) F.estado = ''; pintar(); },
        editTabla: () => { F.editar = !F.editar; pintar(); },
        anio12: () => { F.anio12 = !F.anio12; pintar(); },
        llenarNR: () => A.completarNR([...new Set(visibles.map((r) => eqd(r.equipo_id)).filter((e) => e.id))], pintar),
        llenarArch: () => A.llenarDesdeArchivos(ent, { sede: sedeCtx || null, tipo: cap ? null : tipo, anio, alTerminar: () => { st.cronoAnio = anio; A.recargar(); } }),
        cronoOrdInv: async () => {
          const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) }; const o = cfg.crono_orden?.[tipo]?.[sedeVista];
          if (!o?.ids?.length) { toast('Este cronograma no tiene una lista cargada'); return; }
          const nuevo = A.ordenarIdsInv(o.ids, eqs, cons); const cambian = nuevo.filter((x, i) => x !== o.ids[i]).length;
          if (!cambian) { toast('El cronograma ya está en el orden del inventario'); return; }
          if (!(await confirmar(`¿Ordenar el cronograma de ${tipo === 'metrologia' ? 'metrología' : 'mantenimiento'} de ${sedeVista} como el inventario? ${cambian} equipo${cambian === 1 ? '' : 's'} cambian de fila. La programación, las fechas y los reportes no cambian.`, 'Ordenar'))) return;
          const co2 = { ...cfg.crono_orden }; co2[tipo] = { ...co2[tipo], [sedeVista]: { ...o, ids: nuevo } }; cfg.crono_orden = co2;
          await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg;
          S.log('EDITAR', 'entidades', ent.id, `Cronograma de ${tipo} de ${sedeVista} ordenado como el inventario (${cambian} filas)`);
          toast('Cronograma ordenado como el inventario'); await A.recargar();
        },
        cronoSync: async () => {
          const v0 = ventana[0], v1 = ventana[ventana.length - 1];
          const desde = `${v0.y}-${String(v0.m).padStart(2, '0')}-01`, hasta = `${v1.y}-${String(v1.m).padStart(2, '0')}-31`;
          if (!(await confirmar(`¿Marcar como ejecutado (E) en el cronograma de ${tipo === 'metrologia' ? 'metrología' : 'mantenimiento'} a los ${visibles.length} equipos que se ven, según los reportes ${tipo === 'metrologia' ? 'de metrología' : 'preventivos'} ya guardados entre ${CAT.MESES[v0.m - 1]} ${v0.y} y ${CAT.MESES[v1.m - 1]} ${v1.y}? A cada reporte se le quita la P (o la G de garantía) de ese mes, o la más cercana hasta 2 meses antes o después. Las semanas C (comodato) y las que ya tienen E no cambian.`, 'Marcar ejecutados'))) return;
          toast('Revisando los reportes…');
          const r = await A.sincronizarCronoReportes(ent, tipo, visibles.map((x) => x.equipo_id), desde, hasta);
          toast(r.n ? `${r.n} equipo(s) marcados como ejecutados (${r.reportes} reportes revisados)` : `Nada que marcar: los ${r.reportes} reportes del periodo ya estaban en el cronograma`);
          A.recargar();
        },
        cargarCrono: () => A.cargarCronograma(ent, { tipo, sede: sedeCtx || (F.serv.startsWith('sede:') ? F.serv.slice(5) : null), alTerminar: (r) => { if (r.tipo === tipo) { anio = r.anio; F.mesIni = r.mesIni; F.mes = 0; if (!sedeCtx && r.sede) F.serv = 'sede:' + r.sede; } A.recargar(); } }),
        todosEq: () => { F.todosEq = !F.todosEq; pintar(); },
        celda: async (d, b) => {
          const r = filas[+d.r]; const y = +d.y; const orden = ['', 'P', 'E', 'N', 'G', 'C'];
          const actual = r.cr[y]?.plan?.[d.k] || '';
          const nv = orden[(orden.indexOf(actual) + 1) % orden.length];
          const c = await cronoDe(r, y);
          const plan = { ...(c.plan || {}) }; if (nv) plan[d.k] = nv; else delete plan[d.k];
          c.plan = plan; b.classList.remove('P', 'E', 'N', 'G', 'C'); if (nv) b.classList.add(nv); b.textContent = nv;
          await S.update('cronogramas', c.id, { plan });
        },
        notas: async (d) => {
          const r = filas[+d.r]; const e = eqd(r.equipo_id);
          const tipoRep = tipo === 'metrologia' ? 'metrologia' : 'preventivo';
          const est = (v) => { const pl = r.cr[v.y]?.plan || {}; const x = [1, 2, 3, 4].map((s) => [s, pl[`${v.m}-${s}`]]).find(([, z]) => z); return x ? `<span class="chip-est ${x[1]}">${{ P: 'Programado', E: 'Ejecutado', N: 'No ejecutado' }[x[1]]} · sem ${x[0]}</span>` : ''; };
          const nota = (v) => r.cr[v.y]?.plan?.notas?.[v.m] || '';
          const orden = [...ventana].sort((a, b) => (est(b) || nota(b) ? 1 : 0) - (est(a) || nota(a) ? 1 : 0) || a.p - b.p);
          modal({ titulo: `Anotaciones · ${e.codigo_inv ? e.codigo_inv + ' · ' : ''}${e.nombre || ''}`, size: 'wide',
            cuerpo: `<form class="form notas-crono" onsubmit="return false"><p class="muted">Escriba lo que debe quedar en el reporte de ${tipoRep === 'metrologia' ? 'metrología' : 'mantenimiento preventivo'} de ese mes (hallazgos, repuestos pendientes, ubicación, quién recibe…). Al crear el reporte del equipo en ese mes, la nota se pasa a <b>Observaciones</b>.</p>
              ${orden.map((v) => `<div class="nota-mes ${est(v) ? 'prog' : ''}"><div class="nota-cab"><b>${CAT.MESES[v.m - 1]} ${v.y}</b> ${est(v)}<span class="sp"></span><button type="button" class="btn sm" data-pasar="${v.y}-${v.m}">${I.pdf} Pasar al reporte</button></div>
                <textarea name="n_${v.y}_${v.m}" rows="${est(v) || nota(v) ? 2 : 1}" placeholder="Sin anotación" aria-label="Nota de ${CAT.MESES[v.m - 1]} ${v.y}">${h(nota(v))}</textarea></div>`).join('')}</form>`,
            alAbrir: (m) => {
              m.body.querySelectorAll('[data-pasar]').forEach((b) => { b.onclick = async () => {
                const [y, mm] = b.dataset.pasar.split('-').map(Number);
                await guardarNotas(m); m.cerrar();
                const hoyD = new Date(); const pl = r.cr[y]?.plan || {}; const semP = [1, 2, 3, 4].find((z) => pl[`${mm}-${z}`]) || 1;
                const fecha = hoyD.getFullYear() === y && hoyD.getMonth() + 1 === mm ? UI.hoy() : `${y}-${String(mm).padStart(2, '0')}-${String(7 * semP - 3).padStart(2, '0')}`;
                A.formMto({ eq: e, ent, cons, tipo: tipoRep, nota: { anio: y, mes: mm, texto: r.cr[y]?.plan?.notas?.[mm] || '' }, fecha });
              }; });
            },
            acciones: [{ t: 'Cancelar' }, { t: 'Guardar anotaciones', cls: 'pri', fn: async (m) => { await guardarNotas(m); toast('Anotaciones guardadas'); pintar(); } }] });
          async function guardarNotas(m) {
            const v = leer(m.body); const porAnio = {};
            Object.entries(v).forEach(([k, t]) => { const [, y, mm] = k.split('_'); (porAnio[y] = porAnio[y] || {})[mm] = t; });
            for (const [yS, ns] of Object.entries(porAnio)) {
              const y = +yS; const prev = r.cr[y]?.plan?.notas || {};
              const nuevas = { ...prev }; let cambio = false;
              Object.entries(ns).forEach(([mm, t]) => { if ((prev[mm] || '') !== t) { cambio = true; if (t) nuevas[mm] = t; else delete nuevas[mm]; } });
              if (!cambio) continue;
              const c = await cronoDe(r, y); const plan = { ...(c.plan || {}), notas: nuevas };
              if (!Object.keys(nuevas).length) delete plan.notas;
              await S.update('cronogramas', c.id, { plan }); c.plan = plan;
            }
          }
        },
        moverCrono: (d) => {
          const r = filas[+d.r]; const e = eqd(r.equipo_id); if (!e.id) return;
          const mapa = { ...(ent.config?.crono_eq || {}) }; const actual = grupos.find((g) => enG(e, g));
          const porServ = grupos.filter((g) => (g.cons || []).includes(e.consultorio_id));
          modal({ titulo: `Pasar a otro cronograma · ${e.codigo_inv || ''} ${e.nombre || ''}`, size: 'sm',
            cuerpo: `<form class="form" onsubmit="return false"><p class="muted">Hoy está en: <b>${actual ? h(actual.nombre) : 'ningún cronograma separado (solo en “Todos los equipos”)'}</b>. El equipo sale de ese cronograma y queda solo en el que elija, tanto en mantenimiento como en metrología; no cambia de servicio en el inventario.</p>
              <div class="fields">${f.sel('destino', 'Cronograma de destino', [...grupos.map((g) => [g.id, g.nombre + (g.sede && !sedeCtx ? ' · ' + g.sede : '')]), ['__ninguno', 'Ninguno (sacarlo de los cronogramas separados)'], ['', `Según su servicio${porServ.length ? ' (' + porServ.map((g) => g.nombre).join(', ') + ')' : ''}`]], mapa[e.id] || (actual?.id || ''), { full: true })}</div></form>`,
            acciones: [{ t: 'Cancelar' }, { t: 'Guardar', cls: 'pri', fn: async (m) => {
              const v = leer(m.body); const nm = { ...(ent.config?.crono_eq || {}) };
              if (!v.destino || (v.destino !== '__ninguno' && porServ.length === 1 && porServ[0].id === v.destino)) delete nm[e.id]; else nm[e.id] = v.destino;
              if (await A.guardarConfig(ent, { ...(ent.config || {}), crono_eq: nm })) { const g = grupos.find((x) => x.id === v.destino); S.log('EDITAR', 'cronogramas', e.id, `${e.codigo_inv} → ${g ? g.nombre : v.destino === '__ninguno' ? 'sin cronograma separado' : 'según su servicio'}`); toast(g ? `${e.nombre} quedó en el cronograma ${g.nombre}` : 'Listo'); pintar(); }
            } }] });
        },
        meses: async (d) => {
          const r = filas[+d.r]; const e = eqd(r.equipo_id);
          const abrir = async (y) => A.cambiarMeses(await cronoDe(r, y), e, tipo, pintar, y);
          if (!dosAnios) return abrir(anio);
          modal({ titulo: '¿Qué año desea modificar?', size: 'sm', cuerpo: `<p>${h(e.codigo_inv || '')} ${h(e.nombre || '')}: el periodo ${h(periodoTxt)} tiene meses de dos años.</p>`,
            acciones: [{ t: 'Cancelar' }, ...anios.map((y) => ({ t: `Año ${y}`, cls: y === anio ? 'pri' : '', fn: () => { abrir(y); } }))] });
        },
        moverMes: async () => {
          const destino = +el.querySelector('[data-mover-mes]').value, sem = +el.querySelector('[data-mover-sem]').value;
          if (destino === F.mes) { toast('Elija un mes distinto', true); return; }
          const y = yDe(F.mes);
          const afect = visibles.filter((r) => mesF(r, F.mes).some((x) => x.v !== 'E'));
          if (!afect.length) { toast('No hay semanas programadas o no ejecutadas para mover en ese mes', true); return; }
          if (!(await confirmar(`Se moverá lo programado (no ejecutado) de ${CAT.MESES[F.mes - 1]} ${y} a ${CAT.MESES[destino - 1]} ${y} semana ${sem} en ${afect.length} ${afect.length === 1 ? 'fila' : 'filas'}. Lo ejecutado no se toca.`, 'Mover'))) return;
          for (const r of afect) {
            const c = r.cr[y]; const plan = { ...(c.plan || {}) };
            mesDe(c, F.mes).filter((x) => x.v !== 'E').forEach((x) => delete plan[x.k]);
            if (!mesDe({ plan }, destino).length) plan[`${destino}-${sem}`] = 'P';
            if (plan.notas?.[F.mes]) { plan.notas = { ...plan.notas }; plan.notas[destino] = [plan.notas[destino], plan.notas[F.mes]].filter(Boolean).join('\n'); delete plan.notas[F.mes]; }
            await S.update('cronogramas', c.id, { plan });
          }
          toast(`Programación movida a ${CAT.MESES[destino - 1]}`); F.mes = destino; pintar();
        },
        quitar: async (d) => {
          const r = filas[+d.r];
          if (!cap && r.equipo_id) {
            const e = eqd(r.equipo_id); const nom = tipo === 'metrologia' ? 'metrología' : 'mantenimiento';
            if (!(await confirmar(`¿Quitar ${e.codigo_inv || ''} ${e.nombre || ''} del cronograma de ${nom}? Se borra su programación de ${nom} (todos los años) y deja de aparecer en este cronograma. NO se quita del inventario, de la hoja de vida, del cronograma de ${tipo === 'metrologia' ? 'mantenimiento' : 'metrología'} ni de los demás programas. Se puede volver a incluir con «Mostrar todos» → ↺.`, 'Quitar'))) return;
            for (const c of await S.list('cronogramas', { entidad_id: ent.id, tipo, equipo_id: e.id })) await S.remove('cronogramas', c.id);
            const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) };
            const cf = { ...(cfg.crono_fuera || {}) }; cf[tipo] = [...new Set([...(cf[tipo] || []), e.id])]; cfg.crono_fuera = cf;
            if (cfg.crono_orden?.[tipo]) { const co2 = { ...cfg.crono_orden }; const pt = { ...co2[tipo] }; Object.keys(pt).forEach((sd) => { pt[sd] = { ...pt[sd], ids: (pt[sd].ids || []).filter((x) => x !== e.id) }; }); co2[tipo] = pt; cfg.crono_orden = co2; }
            await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg;
            S.log('EDITAR', 'cronogramas', ent.id, `Quitar ${e.codigo_inv || e.nombre} del cronograma de ${tipo}`);
            toast(`${e.codigo_inv || e.nombre} quitado del cronograma de ${nom}`); return A.recargar();
          }
          const lista = Object.values(r.cr);
          if (!lista.length) return toast('Esta fila no tiene programación. El equipo aparece porque está en el inventario; si ya no existe, márquelo «Dado de baja» en su hoja de vida.', true);
          if (!(await confirmar(`¿Borrar la programación de esta fila${lista.length > 1 ? ` (años ${Object.keys(r.cr).join(' y ')})` : ''}?${r.equipo_id && !cap ? ' El equipo sigue apareciendo vacío porque el cronograma está enlazado con el inventario.' : ''}`, 'Borrar programación'))) return;
          for (const c of lista) await S.remove('cronogramas', c.id); pintar();
        },
        incluir: async (d) => {
          const e = eqd(filas[+d.r].equipo_id);
          const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) };
          const cf = { ...(cfg.crono_fuera || {}) }; cf[tipo] = (cf[tipo] || []).filter((x) => x !== e.id); cfg.crono_fuera = cf;
          const sd = sedeVista || sedeEq(e); if (cfg.crono_orden?.[tipo]?.[sd]?.solo) { const co2 = { ...cfg.crono_orden }; const pt = { ...co2[tipo] }; pt[sd] = { ...pt[sd], ids: A.insertarOrdenInv(pt[sd].ids, e.id, eqs, cons) }; co2[tipo] = pt; cfg.crono_orden = co2; }
          await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg;
          S.log('EDITAR', 'cronogramas', ent.id, `Volver a incluir ${e.codigo_inv || e.nombre} en el cronograma de ${tipo}`);
          toast(`${e.codigo_inv || e.nombre} incluido de nuevo`); A.recargar();
        },
        grupoSel: (d) => { F.grupo = d.g; pintar(); },
        grupoNuevo: () => A.formGrupoCrono(ent, null, { cons, sedeCtx, tipo, alGuardar: (g) => { F.grupo = g?.id || ''; pintar(); } }),
        // agregar equipos a este cronograma por servicios, o pasar varios a otro (config.crono_eq = { equipoId: grupoId })
        grupoEqAgregar: () => equiposGrupo('agregar'),
        grupoEqPasar: () => equiposGrupo('pasar'),
        grupoEdit: () => A.formGrupoCrono(ent, grupo, { cons, sedeCtx, tipo, alGuardar: (g) => { F.grupo = g?.id || ''; pintar(); } }),
        // v272 · guardar el PDF de cada actualización del cronograma en la carpeta que se elija (con fecha, sin borrar los anteriores)
        cronoGuardar: async () => {
          const subTipo = CAT.SUBS_CRONO[{ mantenimiento: 0, metrologia: 1, capacitacion: 2 }[tipo]];
          const docsC = (await S.list('documentos', { entidad_id: ent.id, carpeta: 'cronogramas' })).filter((d) => !d.equipo_id);
          const pref = sedeCtx ? sedeCtx + '/' : '';
          const subsExist = [...new Set(docsC.map((d) => d.subcarpeta || '').filter((x) => x && (!sedeCtx || x === sedeCtx || x.startsWith(pref))).map((x) => (sedeCtx ? x.slice(pref.length) : x)).filter(Boolean))];
          const sugerida = [subTipo, grupo?.nombre].filter(Boolean).join('/');
          const opciones = [...new Set([sugerida, subTipo, ...CAT.SUBS_CRONO, ...subsExist])].sort((a, b) => (a === sugerida ? -1 : b === sugerida ? 1 : a.localeCompare(b, 'es', { numeric: true })));
          const hoy = UI.hoy(), fTxt = hoy.split('-').reverse().join('-');
          const nom0 = `${titulo}${grupo ? ' ' + grupo.nombre : ''}${consSel?.nombre || consSel?.sede ? ' ' + (consSel.nombre || consSel.sede) : ''} ${periodoTxt}${F.mes ? ' ' + mesTxt : ''} - actualizado ${fTxt}`.replace(/\s+/g, ' ').trim();
          modal({ titulo: 'Guardar el cronograma en la carpeta', size: 'sm',
            cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="font-size:.86rem">Se guarda el PDF de lo que se está viendo ahora (${h(periodoTxt)}${consSel ? ' · ' + h(consSel.nombre || consSel.sede) : ''}) en <b>2. Cronogramas${sedeCtx ? ' › ' + h(sedeCtx) : ''}</b>. Cada actualización queda como un archivo aparte con su fecha, así se conserva el historial.</p><div class="fields">
              <div class="field full"><label for="f_cgsub">Subcarpeta</label><select id="f_cgsub" name="sub">${opciones.map((o) => `<option value="${h(o)}">${h(o.replace(/\//g, ' › '))}</option>`).join('')}<option value="__nueva">+ Subcarpeta nueva…</option></select></div>
              <div class="field full" data-cgnueva hidden><label for="f_cgnv">Nombre de la subcarpeta nueva (puede usar / para crearla dentro de otra, ej. MANTENIMIENTOS PREVENTIVOS/2027)</label><input id="f_cgnv" name="nueva" placeholder="ej. MANTENIMIENTOS PREVENTIVOS/ACTUALIZACIONES"></div>
              <div class="field full"><label for="f_cgnom">Nombre del archivo</label><input id="f_cgnom" name="nombre" value="${h(nom0)}" maxlength="180"></div>
              <label class="checks full radio-line"><input type="checkbox" name="reemplazar" data-single> Si ya hay un archivo con el mismo nombre en esa subcarpeta, reemplazarlo (la versión anterior queda en su historial)</label></div></form>`,
            alAbrir: (m) => { const sl = m.body.querySelector('[name=sub]'), nv = m.body.querySelector('[data-cgnueva]'); sl.onchange = () => { nv.hidden = sl.value !== '__nueva'; }; },
            acciones: [{ t: 'Cancelar' }, { t: 'Guardar PDF', cls: 'pri', fn: async (m) => {
              const v = leer(m.body); let subR = v.sub === '__nueva' ? (v.nueva || '').trim().toUpperCase().replace(/\s*\/\s*/g, '/').replace(/^\/|\/$/g, '') : v.sub;
              if (!subR) { toast('Escriba el nombre de la subcarpeta', true); return false; }
              const sub = [sedeCtx, subR].filter(Boolean).join('/');
              const nombre = `${(v.nombre || nom0).trim().replace(/\.pdf$/i, '')}.pdf`.replace(/[\\/:*?"<>|]+/g, '-');
              toast('Generando el PDF…');
              const blob = tipo === 'metrologia' ? await A.pdfCronoMetro({ ent, filas: visibles, ventana, equipos: eqs, consultorios: cons, cons: consSel, fmt: st.fmt.cronograma_metro || {} }) : await FMT.cronograma({ ent, tipo, anio, filas: visibles, ventana, equipos: eqs, fmt: st.fmt.cronograma, titulo, consultorios: cons, cons: consSel });
              const ruta = `${ent.id}/general/cronogramas/${Date.now()}-${nombre.normalize('NFD').replace(/[^\w.-]+/g, '_')}`;
              await S.upload(ruta, blob);
              const datos = { archivo: ruta, mime: 'application/pdf', tamano: blob.size, fecha_documento: hoy };
              const prev = v.reemplazar ? docsC.find((d) => d.subcarpeta === sub && d.nombre === nombre) : null;
              if (prev) await S.update('documentos', prev.id, { ...datos, versiones: [...(prev.versiones || []), { archivo: prev.archivo, fecha: prev.updated_at || prev.created_at }] });
              else await S.insert('documentos', { entidad_id: ent.id, equipo_id: null, carpeta: 'cronogramas', subcarpeta: sub, nombre, visible_cliente: true, ...datos });
              S.log('CREAR', 'documentos', ent.id, `PDF ${nombre} guardado en 2. Cronogramas › ${sub}`);
              toast(`PDF guardado en 2. Cronogramas › ${sub.replace(/\//g, ' › ')}`);
            } }] });
        },
        cronoPDF: async () => {
          const etiqueta = `${titulo} ${periodoTxt}${F.mes ? ' · ' + mesTxt : ''}${consSel ? ' · ' + (consSel.nombre || consSel.sede) : ''}`;
          const blob = tipo === 'metrologia' ? await A.pdfCronoMetro({ ent, filas: visibles, ventana, equipos: eqs, consultorios: cons, cons: consSel, fmt: st.fmt.cronograma_metro || {} }) : await FMT.cronograma({ ent, tipo, anio, filas: visibles, ventana, equipos: eqs, fmt: st.fmt.cronograma, titulo, consultorios: cons, cons: consSel });
          S.log('CONSULTA', 'cronogramas', ent.id, etiqueta);
          UI.verPDF({ titulo: etiqueta, blob, nombre: `Cronograma_${tipo}_${periodoTxt.replace(/\s+/g, '')}${F.mes ? '_' + CAT.MESES[F.mes - 1] : ''}${consSel ? '_' + (consSel.nombre || consSel.sede).replace(/\s+/g, '_') : ''}.pdf` });
        },
        // metrología paralela al mantenimiento: los meses programados del cronograma de mantenimiento pasan como "P" a metrología
        metroDatos: () => A.formMetroDatos(visibles, eqs, pintar),
        verifMetro: () => { const lst = (typeof visibles === 'function' ? visibles() : visibles); const ids = [...new Set((lst || []).map((r) => r.equipo_id).filter(Boolean))]; const eqL = ids.map((id) => eqs.find((e) => e.id === id)).filter(Boolean); A.formVerifMetro({ ent, eqs: eqL, consDe: (e) => cons.find((c) => c.id === e.consultorio_id), sede: (typeof consSel !== 'undefined' && consSel?.sede) || (typeof sedeCtx !== 'undefined' && sedeCtx) || '' }); },
        // quitar de una vez las marcas de las semanas (de los equipos visibles, en el periodo o en el mes elegido)
        marcarCrono: () => {
          if (!visibles.length) return toast('No hay equipos en la vista', true);
          const ESTS = [['P', 'Programado'], ['E', 'Ejecutado'], ['N', 'No ejecutado'], ['G', 'Garantía'], ['C', 'Comodato']];
          const mesesSel = new Set(F.mes ? [`${yDe(F.mes)}-${F.mes}`] : []);
          modal({ titulo: 'Marcar el cronograma', size: 'sm',
            cuerpo: `<form class="form" onsubmit="return false"><p class="muted">Marca la misma semana en los meses elegidos para los <b>${visibles.length} equipos que se están viendo</b> (${h(periodoTxt)}${grupo ? ' · ' + h(grupo.nombre) : ''}${F.q ? ' · búsqueda «' + h(F.q) + '»' : ''}). Use el filtro de servicio, cronograma o búsqueda para marcar solo una parte.</p>
              <fieldset class="field full" style="border:1px solid var(--line);border-radius:8px;padding:8px 10px"><legend style="font-size:.85rem;font-weight:600;padding:0 4px">Meses</legend>
                <div class="actions" style="margin-bottom:6px"><button type="button" class="btn sm" data-todos>Todo el periodo</button><button type="button" class="btn sm" data-ninguno>Ninguno</button></div>
                <div class="crono-meses">${ventana.map((v) => `<label class="crono-opt"><input type="checkbox" data-mm="${v.y}-${v.m}" ${mesesSel.has(`${v.y}-${v.m}`) ? 'checked' : ''}><span>${CAT.MESES[v.m - 1].slice(0, 3)} ${v.y}</span></label>`).join('')}</div></fieldset>
              <div class="fields">${f.sel('semana', 'Semana', [['1', 'Semana 1'], ['2', 'Semana 2'], ['3', 'Semana 3'], ['4', 'Semana 4']], '2')}${f.sel('estado', 'Marca', ESTS.map(([k, t]) => [k, `${k} · ${t}`]), 'P')}</div>
              <label class="crono-opt" style="margin-top:6px"><input type="checkbox" name="reemplazar" data-single><span>Reemplazar las marcas que ya tenga ese mes (si no, solo se marcan los meses vacíos de cada equipo)</span></label></form>`,
            alAbrir: (m) => { m.body.querySelector('[data-todos]').onclick = () => m.body.querySelectorAll('[data-mm]').forEach((c) => { c.checked = true; }); m.body.querySelector('[data-ninguno]').onclick = () => m.body.querySelectorAll('[data-mm]').forEach((c) => { c.checked = false; }); },
            acciones: [{ t: 'Cancelar' }, { t: 'Marcar', cls: 'pri', fn: async (m) => {
              const d = leer(m.body); const sel = [...m.body.querySelectorAll('[data-mm]:checked')].map((c) => c.dataset.mm);
              if (!sel.length) { toast('Elija al menos un mes', true); return false; }
              const porAnio = {}; sel.forEach((k) => { const [y, mm] = k.split('-').map(Number); (porAnio[y] = porAnio[y] || []).push(mm); });
              let n = 0, celdas = 0, saltadas = 0;
              for (const r of visibles) {
                if (!r.equipo_id) continue;
                for (const [yS, ms] of Object.entries(porAnio)) {
                  const y = +yS, actual = r.cr[y]?.plan || {}; const plan = { ...actual }; let cambio = false;
                  for (const mm of ms) {
                    const tiene = [1, 2, 3, 4].some((sm) => plan[`${mm}-${sm}`]);
                    if (tiene && !d.reemplazar) { saltadas++; continue; }
                    [1, 2, 3, 4].forEach((sm) => { delete plan[`${mm}-${sm}`]; });
                    plan[`${mm}-${d.semana}`] = d.estado; cambio = true; celdas++;
                  }
                  if (!cambio) continue;
                  const c = await cronoDe(r, y); await S.update('cronogramas', c.id, { plan }); c.plan = plan; n++;
                }
              }
              S.log('EDITAR', 'cronogramas', ent.id, `Marcar ${tipo} ${d.estado} semana ${d.semana} en ${sel.join(', ')}: ${celdas} meses en ${n} equipos`);
              toast(celdas ? `${celdas} mes${celdas === 1 ? '' : 'es'} marcado${celdas === 1 ? '' : 's'} (${d.estado}, semana ${d.semana})${saltadas ? ` · ${saltadas} ya tenían marca y se dejaron igual` : ''}` : saltadas ? 'Todos esos meses ya tenían marca: active «Reemplazar» para cambiarlas' : 'Nada para marcar'); pintar();
            } }] });
        },
        // eliminar el cronograma completo de UNA sede (o de toda la entidad) sin tocar las demás
        eliminarCrono: () => {
          const sedeAct = sedeCtx || (F.serv.startsWith('sede:') ? F.serv.slice(5) : '') || (F.serv ? sedeC(cons.find((c) => c.id === F.serv)) : '');
          const lista = sedeCtx ? [sedeCtx] : sedes;
          const nom = tipo === 'metrologia' ? 'metrología' : 'mantenimiento';
          modal({ titulo: `Eliminar cronograma de ${nom}`, size: 'sm',
            cuerpo: `<form class="form" onsubmit="return false"><p class="muted">Borra la programación (P, E, N, G, C) y las anotaciones del cronograma de ${nom} solo en la sede elegida. Las demás sedes, los equipos, los reportes y los certificados no se tocan. Después puede cargar de nuevo el cronograma con «Cargar Excel / PDF».</p>
              <div class="fields">${f.sel('sede', 'Sede', [...lista.map((sd) => [sd, sd]), ...(sedeCtx || lista.length < 2 ? [] : [['*', 'Toda la entidad (todas las sedes)']])], sedeAct || lista[0], { full: true })}
              ${f.sel('alcance', 'Periodo', [['periodo', `El periodo que se está viendo (${periodoTxt})`], ['todo', 'Todos los años']], 'periodo', { full: true })}</div>
              <label class="crono-opt"><input type="checkbox" name="vaciar" data-single checked><span><b>Quitar también los equipos de la tabla</b>: el cronograma de esa sede queda vacío hasta que cargue el Excel / PDF (los equipos siguen en el inventario; se pueden ver con «Mostrar todos»)</span></label></form>`,
            acciones: [{ t: 'Cancelar' }, { t: 'Eliminar', cls: 'danger', fn: async (m) => {
              const d = leer(m.body); const todas = d.sede === '*';
              const ids = new Set(eqs.filter((e) => todas || sedeC(cons.find((c) => c.id === e.consultorio_id)) === d.sede).map((e) => e.id));
              let filasCr;
              if (d.alcance === 'todo') filasCr = await S.list('cronogramas', { entidad_id: ent.id, tipo });
              else filasCr = (await Promise.all(anios.map((y) => S.list('cronogramas', { entidad_id: ent.id, tipo, anio: y })))).flat();
              filasCr = filasCr.filter((c) => c.equipo_id && ids.has(c.equipo_id));
              const enPer = (c, k) => d.alcance === 'todo' || ventana.some((v) => v.y === c.anio && v.m === +k);
              const afect = filasCr.filter((c) => Object.keys(c.plan || {}).some((k) => (k === 'notas' ? Object.keys(c.plan.notas || {}).some((mm) => enPer(c, mm)) : enPer(c, k.split('-')[0]))));
              const nEq = new Set(afect.map((c) => c.equipo_id)).size;
              const donde = todas ? 'toda la entidad' : `la sede ${d.sede}`;
              const cuando = d.alcance === 'todo' ? 'todos los años' : periodoTxt;
              if (!(await confirmar(`Se borrará el cronograma de ${nom} de ${nEq} equipo${nEq === 1 ? '' : 's'} de ${donde} (${cuando}). Esta acción no se puede deshacer. ¿Continuar?`, 'Eliminar'))) return false;
              let n = 0;
              for (const c of afect) {
                const pl = { ...(c.plan || {}) };
                Object.keys(pl).forEach((k) => { if (k !== 'notas' && enPer(c, k.split('-')[0])) delete pl[k]; });
                if (pl.notas) { const nt = { ...pl.notas }; Object.keys(nt).forEach((mm) => { if (enPer(c, mm)) delete nt[mm]; }); if (Object.keys(nt).length) pl.notas = nt; else delete pl.notas; }
                if (Object.keys(pl).length) await S.update('cronogramas', c.id, { plan: pl }); else await S.remove('cronogramas', c.id);
                n++;
              }
              {
                const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) }; const co = { ...(cfg.crono_orden || {}) }; const porT = { ...(co[tipo] || {}) };
                const sedesAf = todas ? sedes : [d.sede];
                sedesAf.forEach((sd) => { if (d.vaciar) porT[sd] = { ids: [], solo: true, orden: true, archivo: '', vacio: true, fecha: UI.hoy() }; else delete porT[sd]; });
                co[tipo] = porT; cfg.crono_orden = co; await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg; F.todosEq = false;
              }
              S.log('ELIMINAR', 'cronogramas', ent.id, `Eliminar cronograma de ${tipo} · ${donde} · ${cuando}: ${nEq} equipos`);
              toast(`Cronograma de ${nom} eliminado en ${donde}: ${nEq} equipos`); A.recargar();
            } }] });
        },
        limpiarCrono: () => {
          if (!visibles.length) return toast('No hay equipos en la vista', true);
          const ESTS = [['P', 'Programado'], ['E', 'Ejecutado'], ['N', 'No ejecutado'], ['G', 'Garantía'], ['C', 'Comodato']];
          modal({ titulo: 'Desmarcar el cronograma', size: 'sm',
            cuerpo: `<form class="form" onsubmit="return false"><p class="muted">Quita las marcas de las semanas de los <b>${visibles.length} equipos que se están viendo</b> (${h(periodoTxt)}${grupo ? ' · ' + h(grupo.nombre) : ''}${F.q ? ' · búsqueda «' + h(F.q) + '»' : ''}). Los equipos siguen en el cronograma; no se borran reportes ni documentos.</p>
              <div class="fields">${f.sel('mes', 'Meses', [['0', 'Todo el periodo'], ...ventana.map((v) => [`${v.y}-${v.m}`, `${CAT.MESES[v.m - 1]} ${v.y}`])], F.mes ? `${yDe(F.mes)}-${F.mes}` : '0', { full: true })}</div>
              <fieldset class="field full" style="border:1px solid var(--line);border-radius:8px;padding:8px 10px"><legend style="font-size:.85rem;font-weight:600;padding:0 4px">Quitar estas marcas</legend>
              <div class="crono-opts">${ESTS.map(([k, t]) => `<label class="crono-opt"><input type="checkbox" data-est="${k}" ${k === 'E' ? '' : 'checked'}><span><b>${k}</b> · ${t}</span></label>`).join('')}</div></fieldset>
              <label class="checks"><input type="checkbox" name="notas" data-single> Quitar también las anotaciones de esos meses</label></form>`,
            acciones: [{ t: 'Cancelar' }, { t: 'Desmarcar', cls: 'pri', fn: async (m) => {
              const d = leer(m.body); const ests = new Set([...m.body.querySelectorAll('[data-est]:checked')].map((c) => c.dataset.est));
              if (!ests.size) { toast('Marque al menos un tipo de marca', true); return false; }
              const objetivo = d.mes === '0' ? ventana : ventana.filter((v) => `${v.y}-${v.m}` === d.mes);
              const porAnio = {}; objetivo.forEach((v) => { (porAnio[v.y] = porAnio[v.y] || new Set()).add(v.m); });
              let n = 0, celdas = 0;
              for (const r of visibles) for (const [yS, ms] of Object.entries(porAnio)) {
                const c = r.cr[+yS]; if (!c) continue; const plan = { ...(c.plan || {}) }; let cambio = false;
                Object.entries(plan).forEach(([k, v]) => { if (k === 'notas') return; if (ms.has(+k.split('-')[0]) && ests.has(v)) { delete plan[k]; cambio = true; celdas++; } });
                if (d.notas && plan.notas) { const nt = { ...plan.notas }; ms.forEach((mm) => { if (nt[mm]) { delete nt[mm]; cambio = true; } }); if (Object.keys(nt).length) plan.notas = nt; else delete plan.notas; }
                if (!cambio) continue; await S.update('cronogramas', c.id, { plan }); c.plan = plan; n++;
              }
              S.log('EDITAR', 'cronogramas', ent.id, `Desmarcar ${tipo} ${periodoTxt}${d.mes !== '0' ? ' · ' + d.mes : ''}: ${celdas} semanas (${[...ests].join(',')}) en ${n} equipos`);
              toast(celdas ? `${celdas} semanas desmarcadas en ${n} equipos` : 'No había marcas de ese tipo en la vista'); pintar();
            } }] });
        },
        copiarMto: () => modal({
          titulo: 'Cronograma de metrología igual al de mantenimiento', size: 'sm',
          cuerpo: `<div class="form"><p class="muted">Programa la metrología en los <b>mismos meses y semanas</b> del cronograma de mantenimiento preventivo (${h(periodoTxt)}${grupo ? ' · ' + h(grupo.nombre) : ''}${sedeCtx ? ' · ' + h(sedeCtx) : ''}). No borra ni cambia lo que ya está en metrología: solo llena los meses vacíos.</p>
            <label class="checks"><input type="checkbox" name="soloMetro" data-single checked> Solo equipos que requieren metrología (periodicidad de metrología distinta de «No aplica»)</label>
            <label class="checks"><input type="checkbox" name="unaVez" data-single> Solo una vez al año (el primer mantenimiento de cada año)</label></div>`,
          acciones: [{ t: 'Cancelar' }, { t: 'Copiar', cls: 'pri', fn: async (m) => {
            const d = leer(m.body); let nNuevo = 0, nAct = 0, nSin = 0;
            for (const y of anios) {
              const [mto, met] = await Promise.all([S.list('cronogramas', { entidad_id: ent.id, tipo: 'mantenimiento', anio: y }), S.list('cronogramas', { entidad_id: ent.id, tipo: 'metrologia', anio: y })]);
              const mesesV = new Set(ventana.filter((v) => v.y === y).map((v) => v.m));
              for (const cm of mto.filter((x) => x.equipo_id)) {
                const e = eqd(cm.equipo_id); if (!e.id || e.estado === 'Dado de baja') continue;
                if (grupo && !enG(e, grupo)) continue;
                if (sedeCtx && sedeC(cons.find((c) => c.id === e.consultorio_id)) !== sedeCtx) continue;
                if (d.soloMetro && (!e.periodicidad_metro || /no aplica/i.test(e.periodicidad_metro))) { nSin++; continue; }
                let llaves = Object.entries(cm.plan || {}).filter(([k, v]) => k !== 'notas' && v && ['P', 'E', 'N'].includes(v) && mesesV.has(+k.split('-')[0])).map(([k]) => k).sort((a, b) => +a.split('-')[0] - +b.split('-')[0]);
                if (d.unaVez) llaves = llaves.slice(0, 1);
                if (!llaves.length) continue;
                const c = met.find((x) => x.equipo_id === e.id); const plan = { ...(c?.plan || {}) }; let cambio = false;
                llaves.forEach((k) => { const mm = +k.split('-')[0]; if (Object.entries(plan).some(([kk, v]) => kk !== 'notas' && v && +kk.split('-')[0] === mm)) return; plan[k] = 'P'; cambio = true; });
                if (!cambio) continue;
                if (c) { await S.update('cronogramas', c.id, { plan }); nAct++; } else { const nv = await S.insert('cronogramas', { entidad_id: ent.id, equipo_id: e.id, tipo: 'metrologia', anio: y, plan }); met.push(nv); nNuevo++; }
              }
            }
            S.log('EDITAR', 'cronogramas', ent.id, `Metrología igual al mantenimiento ${periodoTxt}: ${nNuevo} nuevos, ${nAct} actualizados`);
            toast(nNuevo || nAct ? `Metrología programada: ${nNuevo} equipos nuevos, ${nAct} actualizados${nSin ? ` · ${nSin} sin metrología (No aplica) no se incluyeron` : ''}` : `No había meses nuevos para copiar${nSin ? ` (${nSin} equipos tienen metrología «No aplica»)` : ''}`);
            pintar();
          } }],
        }),
        generar: () => modal({
          titulo: 'Generar cronograma automáticamente', size: 'sm',
          cuerpo: `<div class="form"><p class="muted">Programa cada equipo activo según su periodicidad de ${tipo === 'metrologia' ? 'metrología' : 'mantenimiento'}. El ciclo puede pasar al año siguiente: por ejemplo, un equipo <b>semestral</b> que empieza en <b>octubre de ${anio}</b> queda programado también en <b>abril de ${anio + 1}</b>.</p>
            <div class="fields">${f.sel('mes', 'Mes de inicio', CAT.MESES.map((m, i) => [i + 1, m]), F.mes || new Date().getMonth() + 1)}${f.sel('anioIni', 'Año de inicio', [anio - 1, anio, anio + 1].map((y) => [y, y]), anio)}${f.sel('sem', 'Semana', [1, 2, 3, 4], 2)}
            ${f.sel('alcance', 'Programar', [['12', '12 meses desde el mes de inicio (puede pasar al año siguiente)'], ['24', '24 meses desde el mes de inicio'], ['anio', 'Solo hasta diciembre del año de inicio']], '12', { full: true })}</div>
            <label class="checks" style="margin-top:8px"><input type="checkbox" name="incluir" data-single checked> Incluir los equipos que ya están en el cronograma (se agregan las fechas que falten; no se borra nada de lo programado o ejecutado)</label>
            <p class="muted" data-gprev style="font-size:.85rem;margin-top:8px"></p></div>`,
          alAbrir: (m) => {
            const prev = () => {
              const d = leer(m.body); const ej = A.fechasCiclo(6, +d.mes, +d.anioIni, d.alcance);
              m.body.querySelector('[data-gprev]').innerHTML = `Ejemplo semestral: ${ej.map((x) => `<b>${CAT.MESES[x.mes - 1]} ${x.anio}</b>`).join(', ')}.`;
            };
            m.body.addEventListener('change', prev); prev();
          },
          acciones: [{ t: 'Cancelar' }, { t: 'Generar', cls: 'pri', fn: async (m) => {
            const d = leer(m.body); const anioIni = +d.anioIni, sem = +d.sem;
            let nNuevo = 0, nAct = 0; const anios = new Set();
            const cache = {};
            const delAnio = async (y) => (cache[y] = cache[y] || await S.list('cronogramas', { entidad_id: ent.id, tipo, anio: y }));
            for (const e of eqs.filter((x) => x.estado !== 'Dado de baja' && (!grupo || enG(x, grupo)) && (!sedeCtx || sedeC(cons.find((c) => c.id === x.consultorio_id)) === sedeCtx))) {
              const paso = CAT.PERIODICIDAD[tipo === 'metrologia' ? e.periodicidad_metro : e.periodicidad_mto]; if (!paso) continue;
              const porAnio = {};
              A.fechasCiclo(paso, +d.mes, anioIni, d.alcance).forEach((x) => { (porAnio[x.anio] = porAnio[x.anio] || []).push(x.mes); });
              for (const [yS, meses] of Object.entries(porAnio)) {
                const y = +yS, lista = await delAnio(y), c = lista.find((k) => k.equipo_id === e.id);
                if (c && !d.incluir) continue;
                const plan = { ...(c?.plan || {}) }; let cambio = false;
                meses.forEach((mm) => {
                  // si ese mes ya tiene algo (en cualquier semana) no se toca
                  if (Object.entries(plan).some(([k, v]) => v && +k.split('-')[0] === mm)) return;
                  plan[`${mm}-${sem}`] = 'P'; cambio = true;
                });
                if (!cambio) continue;
                if (c) { const u = await S.update('cronogramas', c.id, { plan }); Object.assign(c, u || { plan }); nAct++; }
                else { const nv = await S.insert('cronogramas', { entidad_id: ent.id, equipo_id: e.id, tipo, anio: y, plan }); lista.push(nv); nNuevo++; }
                anios.add(y);
              }
            }
            const ys = [...anios].sort();
            if (ys.length > 1 || +d.mes > 1) { F.mesIni = +d.mes; anio = anioIni; } else if (ys.length) anio = ys[0];
            toast(nNuevo || nAct ? `Cronograma generado${ys.length ? ' en ' + ys.join(' y ') : ''}: ${nNuevo} filas nuevas, ${nAct} equipos actualizados` : 'Todos los equipos ya tenían esas fechas programadas');
            pintar();
          } }],
        }),
        agregar: () => {
          if (cap) return modal({
            titulo: 'Agregar capacitación', size: 'sm',
            cuerpo: `<div class="form">${f.input('tema', 'Tema de la capacitación *', '')}${f.sel('equipo_id', 'Equipo relacionado (opcional)', [['', '— Ninguno —'], ...eqs.filter((e) => e.estado !== 'Dado de baja').map((e) => [e.id, `${e.codigo_inv} · ${e.nombre}`])], '')}</div>`,
            acciones: [{ t: 'Cancelar' }, { t: 'Agregar', cls: 'pri', fn: async (m) => { const d = leer(m.body); if (!d.tema) { toast('Escriba el tema', true); return false; } await S.insert('cronogramas', { entidad_id: ent.id, equipo_id: d.equipo_id || null, tipo, anio, tema: d.tema || null, plan: {} }); pintar(); } }],
          });
          // v215: equipos de la sede que aún no están en este cronograma (incluye los quitados y los que no venían en el Excel cargado);
          // se programa según la periodicidad desde el mes elegido dentro del periodo que se ve (ej. abr 2026 – mar 2027)
          const visibles = new Set(filas.map((r) => r.equipo_id));
          const cand = eqs.filter((e) => e.estado !== 'Dado de baja' && (!sedeVista || sedeEq(e) === sedeVista) && !visibles.has(e.id)).sort(ordenEq);
          const perDef = (e) => (tipo === 'metrologia' ? e?.periodicidad_metro : e?.periodicidad_mto) || 'Anual';
          const servDe = (e) => cons.find((c) => c.id === e.consultorio_id)?.nombre || '';
          modal({ titulo: `Agregar equipo al cronograma de ${tipo === 'metrologia' ? 'metrología' : 'mantenimiento'}${sedeVista ? ' · ' + sedeVista : ''}`, cuerpo: `<form class="form" onsubmit="return false">
            <p class="muted" style="font-size:.84rem;margin:0 0 6px">Elija un equipo del inventario${sedeVista ? ' de la sede' : ''} que no está en este cronograma (${cand.length}). Si el equipo no existe en el inventario, créelo primero con «Crear equipo nuevo».</p>
            ${cand.length ? `<input type="search" data-bq placeholder="Buscar código, equipo, marca, serie…" aria-label="Buscar equipo" style="width:100%;margin-bottom:6px">
            <select name="equipo_id" size="8" style="width:100%" aria-label="Equipo">${cand.map((e, i) => `<option value="${e.id}" ${i ? '' : 'selected'} data-t="${h(nrmQ([e.codigo_inv, e.activo_fijo, e.nombre, e.marca, e.modelo, e.serie, servDe(e)].join(' ')))}">${h([e.codigo_inv, e.nombre, e.marca, e.modelo, e.serie && 'S/N ' + e.serie, servDe(e)].filter(Boolean).join(' · '))}</option>`).join('')}</select>
            <div class="fields" style="margin-top:8px">${f.sel('per', 'Periodicidad', Object.keys(CAT.PERIODICIDAD).map((k) => [k, k]), perDef(cand[0]))}${f.sel('desde', 'Primera programación', ventana.map((v) => [v.p, `${CAT.MESES[v.m - 1]} ${v.y}`]), 0)}${f.sel('sem', 'Semana', [[1, 'Semana 1'], [2, 'Semana 2'], [3, 'Semana 3'], [4, 'Semana 4']], 2)}</div>
            <p class="muted" data-prev-per style="font-size:.82rem;margin:4px 0 0"></p>` : '<div class="empty">Todos los equipos activos de la sede ya están en este cronograma.</div>'}
            </form>`,
            alAbrir: (mm) => {
              const sel = mm.body.querySelector('[name=equipo_id]'); if (!sel) return;
              const prev = () => { const paso = CAT.PERIODICIDAD[mm.body.querySelector('[name=per]').value] || 0, p0 = +mm.body.querySelector('[name=desde]').value; const ms = []; if (paso) for (let i = p0; i < 12; i += paso) ms.push(`${M3(ventana[i].m)} ${ventana[i].y}`); mm.body.querySelector('[data-prev-per]').textContent = ms.length ? `Quedará programado (P) en: ${ms.join(', ')}.` : 'Sin programación (podrá marcar las semanas a mano en la tabla).'; };
              sel.onchange = () => { const e = cand.find((x) => x.id === sel.value); mm.body.querySelector('[name=per]').value = perDef(e); prev(); };
              mm.body.querySelector('[data-bq]').oninput = (ev) => { const q = nrmQ(ev.target.value); let pr = null; [...sel.options].forEach((o) => { o.hidden = !!q && !o.dataset.t.includes(q); if (!o.hidden && !pr) pr = o; }); if (pr && sel.selectedOptions[0]?.hidden) { sel.value = pr.value; sel.onchange(); } };
              mm.body.querySelectorAll('[name=per],[name=desde]').forEach((x) => { x.onchange = prev; }); prev();
            },
            acciones: [{ t: 'Crear equipo nuevo', fn: () => { const c0 = cons.find((c) => !sedeVista || sedeC(c) === sedeVista); A.formEquipo({ entidad_id: ent.id, consultorio_id: c0?.id }, cons); } }, { t: 'Cancelar' }, ...(cand.length ? [{ t: 'Agregar al cronograma', cls: 'pri', fn: async (mm) => {
              const d = leer(mm.body), e = cand.find((x) => x.id === d.equipo_id); if (!e) { toast('Elija un equipo', true); return false; }
              const paso = CAT.PERIODICIDAD[d.per] || 0, p0 = +d.desde || 0, sem = +d.sem || 2, porAnio = {};
              if (paso) for (let i = p0; i < 12; i += paso) { const v = ventana[i]; (porAnio[v.y] = porAnio[v.y] || {})[`${v.m}-${sem}`] = 'P'; }
              if (!Object.keys(porAnio).length) porAnio[anio] = {};
              const exist = (await S.list('cronogramas', { entidad_id: ent.id })).filter((c) => c.equipo_id === e.id && c.tipo === tipo);
              for (const [y, pl] of Object.entries(porAnio)) { const c = exist.find((x) => +x.anio === +y); if (c) await S.update('cronogramas', c.id, { plan: { ...(c.plan || {}), ...pl } }); else await S.insert('cronogramas', { entidad_id: ent.id, equipo_id: e.id, tipo, anio: +y, plan: pl }); }
              // que se vea en este cronograma: sale de «quitados» y entra a la lista del cronograma cargado de la sede
              const fresh = (await S.get('entidades', ent.id)) || ent; const cfg = { ...(fresh.config || {}) };
              const cf = { ...(cfg.crono_fuera || {}) }; cf[tipo] = (cf[tipo] || []).filter((x) => x !== e.id); cfg.crono_fuera = cf;
              const sd = sedeVista || sedeEq(e); if (cfg.crono_orden?.[tipo]?.[sd]) { const co2 = { ...cfg.crono_orden }; const pt = { ...co2[tipo] }; pt[sd] = { ...pt[sd], ids: A.insertarOrdenInv(pt[sd].ids, e.id, eqs, cons), vacio: false }; co2[tipo] = pt; cfg.crono_orden = co2; }
              await S.update('entidades', ent.id, { config: cfg }); ent.config = cfg;
              S.log('EDITAR', 'cronogramas', ent.id, `Agregar ${e.codigo_inv || e.nombre} al cronograma de ${tipo}`);
              toast(`${e.codigo_inv || e.nombre} agregado al cronograma`); pintar();
            } }] : [])] });
        },
      });
    };
    await pintar();
  };

  // Cronograma por servicios: nombre (ej. GENERAL, EXTRAMURAL) + servicios de cada sede que incluye
  A.formGrupoCrono = async (ent, g, { cons, sedeCtx = null, tipo, alGuardar }) => {
    const sedeC = (c) => c?.sede || 'Sede principal';
    const lista = A.ordenar(cons).filter((c) => !sedeCtx || sedeC(c) === sedeCtx);
    const sedes = [...new Set(lista.map(sedeC))];
    const subTipo = CAT.SUBS_CRONO[{ mantenimiento: 0, metrologia: 1, capacitacion: 2 }[tipo]];
    // nombres sugeridos: subcarpetas que ya existen dentro de la subcarpeta del cronograma
    let sugeridos = [];
    try {
      const docs = await S.list('documentos', { entidad_id: ent.id, carpeta: 'cronogramas' });
      const pre = [sedeCtx, subTipo].filter(Boolean).join('/') + '/';
      sugeridos = [...new Set(docs.filter((d) => (d.subcarpeta || '').startsWith(pre)).map((d) => d.subcarpeta.slice(pre.length).split('/')[0]).filter(Boolean))];
    } catch {}
    const marcado = new Set(g?.cons || []);
    const mapaC = ent.config?.carpetas_serv || {};
    const carps = [...new Set(lista.map((c) => mapaC[c.id]).filter(Boolean))];
    const eqsN = {}; try { (await S.list('equipos', { entidad_id: ent.id })).forEach((e) => { if (e.estado !== 'Dado de baja') eqsN[e.consultorio_id] = (eqsN[e.consultorio_id] || 0) + 1; }); } catch {}
    const guardar = async (grupos) => {
      const cfg = { ...(ent.config || {}), crono_grupos: grupos };
      try { const u = await S.update('entidades', ent.id, { config: cfg }); ent.config = u?.config || cfg; return true; }
      catch (e) { toast(/config/i.test(e.message) ? 'Falta activar la configuración de la entidad en la base de datos.' : e.message, true); return false; }
    };
    modal({
      titulo: g ? `Cronograma “${g.nombre}”` : 'Nuevo cronograma por servicios', size: 'wide',
      cuerpo: `<form class="form" onsubmit="return false"><div class="fields">
          ${f.input('nombre', 'Nombre del cronograma', g?.nombre || '', { full: true, attrs: `list="dl-gcrono" placeholder="ej: GENERAL, EXTRAMURAL, CENTRÍFUGA ALMACÉN"` })}
          <datalist id="dl-gcrono">${sugeridos.map((x) => `<option value="${h(x)}">`).join('')}</datalist></div>
        ${sugeridos.length && !g ? `<p class="muted" style="font-size:.85rem">Subcarpetas existentes en ${h(subTipo)}: ${sugeridos.map((x) => `<b>${h(x)}</b>`).join(', ')}. Use el mismo nombre para que el PDF se guarde allí.</p>` : ''}
        <p class="muted" style="font-size:.85rem;margin-top:10px">Marque los servicios${sedes.length > 1 ? ' de cada sede' : ''} que entran en este cronograma:</p>
        ${carps.length ? `<div class="actions" style="gap:6px;margin:4px 0 6px">${carps.map((cp) => `<button type="button" class="btn sm" data-carp="${h(cp)}">${I.carpeta} Marcar carpeta ${h(cp)}</button>`).join('')}</div>` : ''}
        <div class="cfg-cols">${sedes.map((sd) => `<fieldset><legend>${h(sd)} <button type="button" class="btn sm" data-todos="${h(sd)}">Todos</button></legend>${lista.filter((c) => sedeC(c) === sd).map((c) => `<label class="checks cfg-carp"><input type="checkbox" name="cons" value="${c.id}" data-sede="${h(sd)}" ${marcado.has(c.id) ? 'checked' : ''}> ${h(c.nombre)} <small class="muted">(${eqsN[c.id] || 0} equipos)</small></label>`).join('') || '<span class="muted">Sin servicios</span>'}</fieldset>`).join('') || '<div class="empty">Esta entidad aún no tiene servicios.</div>'}</div></form>`,
      alAbrir: (m) => (m.body.querySelectorAll('[data-carp]').forEach((b) => { b.onclick = () => { m.body.querySelectorAll('[name=cons]').forEach((x) => { if (mapaC[x.value] === b.dataset.carp) x.checked = true; }); const n = m.body.querySelector('[name=nombre]'); if (n && !n.value) n.value = b.dataset.carp; }; }), m.body.querySelectorAll('[data-todos]').forEach((b) => { b.onclick = () => { const cs = m.body.querySelectorAll(`[name=cons][data-sede="${CSS.escape(b.dataset.todos)}"]`); const todos = [...cs].every((x) => x.checked); cs.forEach((x) => { x.checked = !todos; }); }; })),
      acciones: [
        ...(g ? [{ t: `${I.del} Eliminar este cronograma`, cls: 'danger', fn: async () => {
          if (!(await confirmar(`¿Eliminar el cronograma “${g.nombre}”? Solo se quita la agrupación: la programación de los equipos y los PDF guardados no se borran.`, 'Eliminar'))) return false;
          if (await guardar((ent.config?.crono_grupos || []).filter((x) => x.id !== g.id))) { toast('Cronograma eliminado'); alGuardar?.(null); }
        } }] : []),
        { t: 'Cancelar' },
        { t: 'Guardar', cls: 'pri', fn: async (m) => {
          const d = leer(m.body); const nombre = (d.nombre || '').replace(/\//g, '-').replace(/\s+/g, ' ').trim().toUpperCase();
          if (!nombre) { toast('Escriba el nombre del cronograma', true); return false; }
          const sel = Array.isArray(d.cons) ? d.cons : [];
          if (!sel.length) { toast('Marque al menos un servicio', true); return false; }
          const todos = [...(ent.config?.crono_grupos || [])];
          if (todos.some((x) => x.id !== g?.id && x.nombre === nombre && (x.sede || null) === (sedeCtx || null))) { toast('Ya existe un cronograma con ese nombre', true); return false; }
          const nuevo = { id: g?.id || 'g' + Date.now().toString(36), nombre, cons: sel, sede: g ? g.sede || null : sedeCtx || null };
          const i = todos.findIndex((x) => x.id === nuevo.id); if (i >= 0) todos[i] = nuevo; else todos.push(nuevo);
          if (!(await guardar(todos))) return false;
          S.log('EDITAR', 'entidades', ent.id, `Cronograma ${nombre}: ${sel.length} servicios`);
          toast(`Cronograma “${nombre}” guardado`); alGuardar?.(nuevo);
        } },
      ],
    });
  };

  // Cambiar los meses programados de una fila del cronograma
  A.cambiarMeses = (c, e, tipo, alGuardar, y = c?.anio) => {
    const meses = (p) => new Set(Object.entries(p || {}).filter(([k, v]) => v && k !== 'notas').map(([k]) => +k.split('-')[0]));
    const act = meses(c.plan);
    const perAct = tipo === 'metrologia' ? e.periodicidad_metro : e.periodicidad_mto;
    const estadoMes = (m) => { const x = Object.entries(c.plan || {}).find(([k, v]) => v && +k.split('-')[0] === m); return x ? { P: 'Programado', E: 'Ejecutado', N: 'No ejecutado', G: 'En garantía', C: 'Comodato' }[x[1]] + ` · sem ${x[0].split('-')[1]}` : ''; };
    modal({
      titulo: `Cambiar meses${y ? ' ' + y : ''} · ${e.codigo_inv || ''} ${e.nombre || ''}`, size: 'sm',
      cuerpo: `<div class="form"><p class="muted">Marque los meses en que se hará ${tipo === 'metrologia' ? 'la calibración' : 'el mantenimiento'}. Los meses ya ejecutados conservan su estado.</p>
        <div class="mes-grid">${CAT.MESES.map((m, i) => `<label class="mes-chk ${act.has(i + 1) ? 'on' : ''}"><input type="checkbox" name="mes" value="${i + 1}" ${act.has(i + 1) ? 'checked' : ''}><b>${m}</b><small>${h(estadoMes(i + 1))}</small></label>`).join('')}</div>
        <div class="fields">${f.sel('sem', 'Semana para los meses nuevos', [1, 2, 3, 4], 2)}</div>
        <fieldset><legend>O calcular con una periodicidad</legend><div class="fields">${f.sel('per', 'Periodicidad', Object.keys(CAT.PERIODICIDAD).filter((p) => CAT.PERIODICIDAD[p]), CAT.PERIODICIDAD[perAct] ? perAct : 'Semestral')}${f.sel('ini', 'Mes de inicio', CAT.MESES.map((m, i) => [i + 1, m]), Math.min(...[...act, 13]) <= 12 ? Math.min(...act) : 1)}</div>
        <button type="button" class="btn sm" data-calc>Marcar meses con esta periodicidad</button><label class="checks" style="margin-top:6px"><input type="checkbox" name="guardar_per" data-single> Guardar también esta periodicidad en el equipo</label></fieldset></div>`,
      alAbrir: (m) => {
        const sync = () => m.body.querySelectorAll('.mes-chk').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked));
        m.body.addEventListener('change', sync);
        m.body.querySelector('[data-calc]').onclick = () => {
          const per = m.body.querySelector('[name=per]').value, ini = +m.body.querySelector('[name=ini]').value, paso = CAT.PERIODICIDAD[per];
          m.body.querySelectorAll('[name=mes]').forEach((x) => { const n = +x.value; x.checked = n >= ini && (n - ini) % paso === 0; });
          sync();
        };
      },
      acciones: [{ t: 'Cancelar' }, { t: 'Guardar meses', cls: 'pri', fn: async (m) => {
        const d = leer(m.body); const sel = new Set(d.mes.map(Number)); const plan = {};
        Object.entries(c.plan || {}).forEach(([k, v]) => { if (v && sel.has(+k.split('-')[0])) plan[k] = v; });
        if (c.plan?.notas) plan.notas = c.plan.notas;
        sel.forEach((n) => { if (!Object.keys(plan).some((k) => +k.split('-')[0] === n)) plan[`${n}-${d.sem}`] = 'P'; });
        await S.update('cronogramas', c.id, { plan }); c.plan = plan;
        if (d.guardar_per && e.id) await S.update('equipos', e.id, { [tipo === 'metrologia' ? 'periodicidad_metro' : 'periodicidad_mto']: d.per });
        toast('Meses actualizados'); alGuardar?.();
      } }],
    });
  };

  // Marca como ejecutada la semana del cronograma correspondiente a una fecha
  // v281 · al guardar un reporte preventivo (o de metrología) el cronograma marca E en la semana del reporte y se quita
  //        la P programada que corresponde: la del mismo mes; si ese mes no tenía, la más cercana pendiente de los 2 meses
  //        anteriores (atrasada) o de los 2 siguientes (adelantada), también entre dos años. C y E no se tocan.
  //        v282: una semana G (garantía) también pasa a E cuando se hace el reporte (mantenimiento por cumplimiento de la garantía).
  A.marcarCrono = async (eq, tipo, fecha, { cronos } = {}) => {
    if (!fecha) return null;
    const d = new Date(fecha + 'T12:00:00'), anio = d.getFullYear(), mes = d.getMonth() + 1, sem = Math.min(4, Math.ceil(d.getDate() / 7));
    const lista = cronos ? cronos.filter((c) => c.equipo_id === eq.id && c.tipo === tipo) : await S.list('cronogramas', { entidad_id: eq.entidad_id, equipo_id: eq.id, tipo });
    const fila = (y) => lista.find((c) => c.anio === y);
    // ya tiene E en el mes del reporte: no se cambia nada
    const c0 = fila(anio); if (c0 && Object.entries(c0.plan || {}).some(([k, v]) => +k.split('-')[0] === mes && v === 'E')) return null;
    const abs = (y, m) => y * 12 + (m - 1), a0 = abs(anio, mes);
    const cand = [];
    lista.forEach((c) => Object.entries(c.plan || {}).forEach(([k, v]) => { if (!['P', 'N', 'G'].includes(v)) return; const m = +k.split('-')[0], dist = abs(c.anio, m) - a0; if (dist >= -2 && dist <= 2) cand.push({ c, k, dist, g: v === 'G' ? 1 : 0 }); }));
    cand.sort((x, y) => (Math.abs(x.dist) - Math.abs(y.dist)) || (x.dist - y.dist) || (x.g - y.g)); // mismo mes, luego el atrasado, luego el adelantado; P antes que G
    const q = cand[0];
    let c = c0;
    if (!c) c = await S.insert('cronogramas', { entidad_id: eq.entidad_id, equipo_id: eq.id, tipo, anio, plan: {} });
    if (q && q.c.id !== c.id) { const pq = { ...(q.c.plan || {}) }; delete pq[q.k]; await S.update('cronogramas', q.c.id, { plan: pq }); q.c.plan = pq; }
    const plan = { ...(c.plan || {}) };
    if (q && q.c.id === c.id) delete plan[q.k];
    plan[`${mes}-${sem}`] = 'E';
    await S.update('cronogramas', c.id, { plan }); c.plan = plan;
    if (cronos && !cronos.includes(c)) cronos.push(c);
    return { quitada: q ? `${q.c.anio}/${q.k}` : null, marcada: `${anio}/${mes}-${sem}` };
  };
  // marca en el cronograma los reportes ya guardados que todavía no tienen su E (para los equipos y el periodo que se ven)
  A.sincronizarCronoReportes = async (ent, tipo, eqIds, desde, hasta) => {
    const tipoMto = tipo === 'metrologia' ? 'metrologia' : 'preventivo';
    const [mtos, cronos, eqs] = await Promise.all([S.list('mantenimientos', { entidad_id: ent.id }), S.list('cronogramas', { entidad_id: ent.id }), S.list('equipos', { entidad_id: ent.id })]);
    const ids = new Set(eqIds), cr = cronos.filter((c) => c.tipo === tipo);
    const rep = mtos.filter((m) => m.tipo === tipoMto && ids.has(m.equipo_id) && m.fecha && m.fecha >= desde && m.fecha <= hasta).sort((a, b) => a.fecha.localeCompare(b.fecha));
    let n = 0;
    for (const m of rep) { const eq = eqs.find((e) => e.id === m.equipo_id); if (!eq) continue; const r = await A.marcarCrono(eq, tipo, m.fecha, { cronos: cr }); if (r) n++; }
    if (n) S.log('EDITAR', 'cronogramas', ent.id, `Cronograma de ${tipo}: ${n} semana(s) marcadas como ejecutadas según los reportes guardados (${desde} a ${hasta})`);
    return { n, reportes: rep.length };
  };

  // ------------------------------------------------------------ Hoja de vida (carpeta)
  A.G.hoja_vida = async (el, { ent, eq }) => {
    const [cons, mtos] = await Promise.all([S.list('consultorios', { entidad_id: ent.id }), S.list('mantenimientos', { equipo_id: eq.id }, '-fecha')]);
    const c = cons.find((x) => x.id === eq.consultorio_id);
    el.innerHTML = `<section class="panel"><header><h2>Hoja de vida ${h(st.fmt.hoja_vida.codigo)}</h2><div class="actions"><button class="btn" data-act="pdfHV">${I.pdf} Ver hoja de vida</button>${esProp() ? `<button class="btn pri" data-act="editHV">${I.edit} Editar hoja de vida</button>` : ''}</div></header>
      <p class="muted">Documento de identidad del equipo: identificación, registro histórico de adquisición, datos técnicos de instalación y funcionamiento, apoyo técnico, accesorios, anexos y programación de mantenimiento y metrología. Se actualiza automáticamente con cada intervención registrada (${mtos.length} en el historial).</p></section>
      <section class="panel" data-hvdocs><div class="loading">Cargando documentos…</div></section>`;
    A.acts({ pdfHV: () => A.verHojaVida(eq, ent, c, mtos), editHV: () => A.formHojaVida(eq, cons) });
    await A.panelDocsHV(el.querySelector('[data-hvdocs]'), { ent, eq, cons: c });
  };

  // ------------------------------------------------------------ Mantenimientos (carpeta)
  A.G.mto = async (el, { ent, eq }, tipo) => {
    const [cons, mtos] = await Promise.all([S.list('consultorios', { entidad_id: ent.id }), S.list('mantenimientos', { equipo_id: eq.id, tipo }, '-fecha', 100000, { completo: true })]);
    const c = cons.find((x) => x.id === eq.consultorio_id);
    const nom = { preventivo: 'Reportes de mantenimiento preventivo', correctivo: 'Reportes de mantenimiento correctivo', metrologia: 'Registros de metrología y calibración' }[tipo];
    const firmable = tipo !== 'metrologia';
    const valida = firmable ? await Promise.all(mtos.map((m) => A.verificarFirma(m))) : [];
    const pillFirma = (m, i) => (!firmable ? '' : valida[i] === true ? `<span class="pill ok" title="Código ${h(m.datos.firma_digital.hash)}">Firmado digitalmente</span>` : valida[i] === false ? '<span class="pill warn" title="El reporte cambió después de firmarse">Firma desactualizada</span>' : '<span class="pill">Sin firma digital</span>');
    el.innerHTML = `<section class="panel"><header><h2>${nom}</h2>${esProp() ? `<button class="btn pri" data-act="nuevo_${tipo}">${I.mas} Nuevo reporte</button>` : ''}</header>
      ${mtos.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Reporte N°</th><th>Fecha</th><th>${tipo === 'metrologia' ? 'Certificado / resultado' : 'Resumen'}</th><th>Estado final</th>${firmable ? '<th>Firma</th>' : ''}<th></th></tr></thead><tbody>
        ${mtos.map((m, i) => `<tr class="clic" data-act="ver_${tipo}" data-id="${m.id}"><td class="mono">${h(m.numero || '')}</td><td class="num">${UI.fecha(m.fecha)}</td><td>${h(tipo === 'metrologia' ? `${m.datos?.certificado || ''} · ${m.datos?.resultado || ''}` : (m.datos?.falla || m.datos?.observaciones || '').slice(0, 90))}</td>
          <td>${(m.datos?.valoracion || []).includes('No usar, retirar del servicio') ? '<span class="pill bad">Retirar del servicio</span>' : m.datos?.resultado === 'No conforme' ? '<span class="pill bad">No conforme</span>' : '<span class="pill ok">En funcionamiento</span>'}</td>${firmable ? `<td>${pillFirma(m, i)}</td>` : ''}
          <td><div class="row-actions"><button class="icon-btn" data-act="ver_${tipo}" data-id="${m.id}" aria-label="Ver PDF">${I.pdf}</button>${esProp() && firmable ? `<button class="icon-btn" data-act="firmar_${tipo}" data-id="${m.id}" aria-label="Firmar digitalmente" title="Firmar digitalmente">${I.firma}</button>` : ''}${esProp() && firmable ? `<button class="icon-btn" data-act="cel_${tipo}" data-id="${m.id}" aria-label="Enviar para firmar en el celular" title="Enviar a quien recibe para firmar en el celular (Recibido a satisfacción)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M9 15c1.2-1.6 2.2-1.6 3 0s1.8 1.6 3 0"/><path d="M11 18.5h2"/></svg></button>` : ''}${esProp() ? `<button class="icon-btn" data-act="edit_${tipo}" data-id="${m.id}" aria-label="Editar">${I.edit}</button><button class="icon-btn bad" data-act="del_${tipo}" data-id="${m.id}" aria-label="Eliminar">${I.del}</button>` : ''}</div></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Aún no hay reportes registrados.</div>'}</section>`;
    A.acts({
      [`nuevo_${tipo}`]: async () => {
        // v239: al hacer el siguiente reporte, el vigente (el más reciente) se guarda en PDF en «Archivos» (subcarpeta del año) y el preventivo nuevo trae su información
        const ult = tipo === 'metrologia' ? null : mtos[0];
        if (ult) { try { await A.archivarMto(ult, eq, ent, c); } catch (e) { console.warn('archivar reporte', e); toast('No se pudo guardar el reporte anterior en Archivos: ' + (e.message || e), true); } }
        A.formMto({ eq, ent, cons: c, tipo, pre: tipo === 'preventivo' && ult ? A.preDeMto(ult) : null });
      },
      [`ver_${tipo}`]: (d) => A.verMto(mtos.find((m) => m.id === d.id), eq, ent, c),
      [`edit_${tipo}`]: (d) => A.formMto({ eq, ent, cons: c, tipo, m: mtos.find((m) => m.id === d.id) }),
      [`firmar_${tipo}`]: (d) => A.firmarReporte(mtos.find((m) => m.id === d.id), eq, ent, c),
      [`cel_${tipo}`]: (d) => A.firmaCelMto(mtos.find((m) => m.id === d.id), eq, ent, c),
      [`del_${tipo}`]: async (d) => { if (await confirmar('¿Eliminar este reporte?')) { await S.remove('mantenimientos', d.id); toast('Reporte eliminado'); A.recargar(); } },
    });
  };
  // 1. MANTENIMIENTOS: preventivos y correctivos en la misma carpeta
  A.G.mtos = async (el, ctx) => {
    el.innerHTML = '<div data-p="preventivo"></div><div data-p="correctivo"></div>';
    await A.G.mto(el.querySelector('[data-p=preventivo]'), ctx, 'preventivo');
    await A.G.mto(el.querySelector('[data-p=correctivo]'), ctx, 'correctivo');
  };
  // 2. CRONOGRAMAS: mantenimiento, metrología y capacitación
  A.G.cronogramas = async (el, ctx) => {
    // v279: el cronograma de capacitación se maneja en Protocolos y programas › Programa y plan de capacitación;
    //       la pestaña se quita de Cronogramas (los datos y los PDF ya guardados no se borran)
    const tipos = [['mantenimiento', 'Mantenimiento preventivo'], ['metrologia', 'Metrología']];
    const act = tipos.some(([k]) => k === st.cronoTab) ? st.cronoTab : 'mantenimiento';
    el.innerHTML = `<div class="tabs">${tipos.map(([k, t]) => `<button data-act="tabCrono" data-k="${k}" class="${k === act ? 'on' : ''}">${t}</button>`).join('')}</div><div data-crono></div>`;
    await A.G.crono(el.querySelector('[data-crono]'), ctx, act);
    const subDe = { mantenimiento: CAT.SUBS_CRONO[0], metrologia: CAT.SUBS_CRONO[1], capacitacion: CAT.SUBS_CRONO[2] };
    st.subSel = st.subSel || {}; st.subSel[`${ctx.ent.id}||cronogramas`] = subDe[act];
    A.acts({ tabCrono: (d) => { st.cronoTab = d.k; A.recargar(); } });
  };
  A.verMto = async (m, eq, ent, cons) => {
    const fmt = st.fmt[m.tipo === 'metrologia' ? 'metrologia' : 'mto_' + m.tipo];
    const blob = await (m.tipo === 'preventivo' ? FMT.mtoPreventivo : m.tipo === 'correctivo' ? FMT.mtoCorrectivo : FMT.metrologia)({ m, eq, ent, cons, fmt });
    S.log('CONSULTA', 'mantenimientos', m.id, `Reporte ${m.numero}`);
    UI.verPDF({ titulo: `Reporte ${m.numero} · ${eq.nombre}`, blob, nombre: `Reporte_${m.tipo}_${m.numero}_${eq.codigo_inv}.pdf`, alDescargar: () => S.log('DESCARGA', 'mantenimientos', m.id, `Reporte ${m.numero}`) });
  };

  // ------------------------------------------------------------ Actas (carpeta)
  A.G.acta = async (el, { ent, eq }, tipo) => {
    el.innerHTML = `<section class="panel"><header><h2>${tipo === 'baja' ? 'Acta de baja' : 'Acta de entrega'} <span class="muted mono" style="font-size:.85rem">${h(st.fmt['acta_' + tipo].codigo)}</span></h2>${esProp() ? `<button class="btn pri" data-act="acta">${I.mas} Generar acta</button>` : ''}</header>
      <p class="muted">${tipo === 'baja' ? 'Genera el acta en el formato IBCOL. Los equipos incluidos quedan en estado “Dado de baja” y el acta se guarda en la carpeta “9. Acta baja” de cada uno.' : 'Genera el acta de entrega en el formato IBCOL y la guarda en la carpeta “10. Acta entrega” de cada equipo incluido.'}</p><div data-actas-gen></div></section>`;
    const gen = eq ? (await S.list('documentos', { entidad_id: ent.id, carpeta: 'acta_' + tipo, equipo_id: eq.id })).filter((d) => d.firma_info?.acta || /^Acta de (baja|entrega) No\./i.test(d.nombre)) : [];
    if (gen.length) el.querySelector('[data-actas-gen]').innerHTML = `<h3 style="font-size:.95rem;margin:10px 0 6px">Actas generadas en el gestor</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Acta</th><th>Quien recibe</th><th>Firma de quien recibe</th><th></th></tr></thead><tbody>${gen.map((d) => { const a = d.firma_info?.acta || {};
      return `<tr><td>${h(d.nombre.replace(/\.pdf$/i, ''))}</td><td>${h([a.recibe_nombre, a.recibe_cargo].filter(Boolean).join(' · ') || '—')}</td><td>${a.firma_recibe ? '<span class="pill ok">Firmada</span>' : '<span class="pill warn">Sin firma</span>'}</td>
        <td>${esProp() ? `<button class="btn sm" data-act="actaEdit" data-id="${d.id}">${I.edit} Modificar / firmar</button> <button class="btn sm" data-act="actaCel" data-id="${d.id}" title="Enviar a quien recibe para firmar en el celular">📱 Firmar en celular</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
    A.acts({ acta: () => A.formActaEq({ ent, eq, tipo }), actaEdit: (d) => A.formActaEq({ ent, eq, tipo, doc: gen.find((x) => x.id === d.id) }), actaCel: (d) => A.firmaCelActa(gen.find((x) => x.id === d.id), ent, tipo) });
  };

  // ------------------------------------------------------------ Tecnovigilancia
  A.G.eventos = async (el, { ent }) => {
    const [evs, eqs] = await Promise.all([S.list('eventos', { entidad_id: ent.id }, '-fecha_evento'), S.list('equipos', { entidad_id: ent.id })]);
    const eqd = (id) => eqs.find((e) => e.id === id);
    const plazo = (ev) => { const lim = new Date(new Date(ev.fecha_evento).getTime() + 72 * 36e5); const hrs = Math.round((lim - new Date()) / 36e5); return hrs > 0 ? `<span class="pill warn">Notificar en ${hrs} h</span>` : '<span class="pill bad">Plazo de 72 h vencido</span>'; };
    el.innerHTML = `<section class="panel"><header><h2>Reportes de eventos e incidentes adversos</h2>${esProp() ? `<button class="btn pri" data-act="nuevoEv">${I.alerta} Reportar evento</button>` : ''}</header>
      <p class="muted">Los eventos con consecuencia de muerte o deterioro grave bloquean automáticamente el equipo (“Fuera de servicio”) y deben reportarse al Programa Nacional de Tecnovigilancia del INVIMA dentro de las 72 horas. Los demás se reportan en el consolidado periódico.</p>
      ${evs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Equipo</th><th>Servicio</th><th>Consecuencia</th><th>Estado</th><th></th></tr></thead><tbody>
        ${evs.map((ev) => { const e = eqd(ev.equipo_id); const grave = ['Muerte', 'Deterioro grave'].includes(ev.consecuencia); return `<tr class="clic" data-act="verEv" data-id="${ev.id}"><td class="num">${UI.fechaHora(ev.fecha_evento)}</td><td>${e ? `<span class="mono">${h(e.codigo_inv)}</span> ${h(e.nombre)}` : '—'}</td><td>${h(ev.servicio || '')}</td>
          <td><span class="pill ${grave ? 'bad' : ev.consecuencia === 'Lesión temporal' ? 'warn' : ''}">${h(ev.consecuencia || '')}</span></td><td>${h(ev.estado)} ${grave && ev.estado === 'Abierto' ? plazo(ev) : ''}</td>
          <td><div class="row-actions"><button class="icon-btn" data-act="verEv" data-id="${ev.id}" aria-label="Ver PDF">${I.pdf}</button>${esProp() ? `<button class="icon-btn" data-act="editEv" data-id="${ev.id}" aria-label="Editar">${I.edit}</button><button class="icon-btn bad" data-act="delEv" data-id="${ev.id}" aria-label="Eliminar">${I.del}</button>` : ''}</div></td></tr>`; }).join('')}
      </tbody></table></div>` : '<div class="empty">Sin eventos reportados.</div>'}</section>`;
    A.acts({
      nuevoEv: () => A.formEvento(ent, eqs),
      editEv: (d) => A.formEvento(ent, eqs, evs.find((x) => x.id === d.id)),
      delEv: async (d) => { if (await confirmar('¿Eliminar este reporte de tecnovigilancia?')) { await S.remove('eventos', d.id); A.recargar(); } },
      verEv: (d) => { const ev = evs.find((x) => x.id === d.id); const doc = PDF.evento({ ev, eq: eqd(ev.equipo_id), ent, emp: st.emp, fmt: st.fmt.evento }); UI.verPDF({ titulo: 'Reporte de tecnovigilancia', blob: doc.output('blob'), nombre: `Tecnovigilancia_${UI.fecha(ev.fecha_evento)}.pdf` }); },
    });
  };

  A.formEvento = (ent, eqs, ev = null) => modal({
    titulo: ev ? 'Reporte de tecnovigilancia' : 'Reportar evento o incidente adverso',
    cuerpo: `<form class="form" onsubmit="return false">
      <fieldset><legend>A. Datos del reporte</legend><div class="fields">${f.input('fecha_evento', 'Fecha y hora del suceso *', ev ? ev.fecha_evento.slice(0, 16) : new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16), { type: 'datetime-local' })}
        ${f.input('servicio', 'Servicio clínico', ev?.servicio)}${f.input('reportante', 'Nombre del reportante', ev?.reportante)}${f.input('cargo', 'Cargo', ev?.cargo)}</div></fieldset>
      <fieldset><legend>B. Dispositivo médico</legend><div class="fields">${f.sel('equipo_id', 'Equipo involucrado', [['', '— Seleccione —'], ...eqs.map((e) => [e.id, `${e.codigo_inv} · ${e.nombre} · ${e.marca || ''} ${e.modelo || ''}`])], ev?.equipo_id, { full: true })}</div></fieldset>
      <fieldset><legend>C. Descripción y gravedad</legend><div class="fields">${f.area('descripcion', 'Descripción detallada del incidente *', ev?.descripcion, { rows: 4 })}
        ${f.sel('afecto_paciente', '¿Hubo afectación al paciente?', [['false', 'No'], ['true', 'Sí']], String(!!ev?.afecto_paciente))}${f.sel('consecuencia', 'Consecuencia clínica aparente', CAT.CONSECUENCIAS, ev?.consecuencia || 'Sin consecuencias')}</div></fieldset>
      <fieldset><legend>D. Acciones inmediatas</legend><div class="fields">${f.sel('retiro_equipo', 'Retiro del equipo del entorno clínico', [['true', 'Sí, fue retirado'], ['false', 'No']], String(ev ? !!ev.retiro_equipo : true))}${f.sel('estado', 'Estado del reporte', ['Abierto', 'Reportado INVIMA', 'Cerrado'], ev?.estado || 'Abierto')}
        ${f.area('contingencia', 'Medidas de contingencia', ev?.contingencia, { rows: 2 })}</div></fieldset></form>`,
    acciones: [{ t: 'Cancelar' }, { t: ev ? 'Guardar' : 'Enviar reporte', cls: 'pri', fn: async (m) => {
      const d = leer(m.body); if (!d.descripcion || !d.fecha_evento) { toast('Complete la fecha y la descripción', true); return false; }
      const o = { ...d, entidad_id: ent.id, equipo_id: d.equipo_id || null, afecto_paciente: d.afecto_paciente === 'true', retiro_equipo: d.retiro_equipo === 'true', fecha_evento: new Date(d.fecha_evento).toISOString() };
      if (ev) await S.update('eventos', ev.id, o); else {
        await S.insert('eventos', o);
        if (['Muerte', 'Deterioro grave'].includes(o.consecuencia) && o.equipo_id) toast('Evento grave: el equipo quedó Fuera de servicio. Notifique al INVIMA en las próximas 72 horas.', true);
        else if (o.retiro_equipo && o.equipo_id) await S.update('equipos', o.equipo_id, { estado: 'Fuera de servicio' });
      }
      toast('Reporte guardado'); A.recargar();
    } }],
  });

  // ------------------------------------------------------------ Alertas sanitarias (bitácora FT-PGTV-015)
  const nrmA = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // periodo {anio, mes} de una consulta: "Marzo 2026", "03/2026", fecha de publicación o de registro
  A.periodoAlerta = (a) => {
    const t = nrmA(a.mes_consulta); const mi = CAT.MESES.findIndex((m) => t.includes(nrmA(m))); const y = (t.match(/(20\d\d)/) || [])[1];
    if (mi >= 0 && y) return { anio: +y, mes: mi + 1 };
    const m2 = t.match(/(\d{1,2})\s*[/-]\s*(20\d\d)/); if (m2) return { anio: +m2[2], mes: +m2[1] };
    const f0 = a.fecha_publicacion || a.created_at; return f0 ? { anio: +String(f0).slice(0, 4), mes: +String(f0).slice(5, 7) } : { anio: 0, mes: 0 };
  };
  A.ordenarAlertas = (als) => [...als].sort((x, y) => { const a = A.periodoAlerta(x), b = A.periodoAlerta(y); return a.anio - b.anio || a.mes - b.mes || String(x.created_at || '').localeCompare(String(y.created_at || '')); });
  const subAlerta = (anio, mes) => `${anio}/${String(mes).padStart(2, '0')}. ${CAT.MESES[mes - 1].toUpperCase()}`;
  // soporte (PDF) de una consulta: el nombrado en el análisis o el de la carpeta de ese mes
  const soporteDe = (a, docs) => {
    const nom = (String(a.analisis || '').match(/Soporte:\s*([^·\n]+?\.(?:pdf|jpe?g|png))/i) || [])[1];
    if (nom) { const d = docs.find((x) => nrmA(x.nombre) === nrmA(nom.trim())); if (d) return d; }
    const p = A.periodoAlerta(a); if (!p.mes) return null;
    return docs.find((x) => x.subcarpeta === subAlerta(p.anio, p.mes)) || null;
  };
  st.alAnioAbierto = st.alAnioAbierto || {};
  A.G.alertas = async (el, { ent }) => {
    const [als0, docs0] = await Promise.all([S.list('alertas', { entidad_id: ent.id }, 'created_at'), S.list('documentos', { entidad_id: ent.id }).catch(() => [])]);
    const als = A.ordenarAlertas(als0), docs = docs0.filter((d) => d.carpeta === 'alertas');
    const porAnio = {}; als.forEach((a) => { const p = A.periodoAlerta(a); (porAnio[p.anio] = porAnio[p.anio] || []).push(a); });
    const anios = Object.keys(porAnio).map(Number).sort((a, b) => b - a), hoy = new Date();
    const abierto = (y) => st.alAnioAbierto[ent.id]?.[y] === true;
    const fila = (a, i) => { const sp = soporteDe(a, docs), ap = a.aplicabilidad || 'No aplica';
      return `<tr><td class="num">${i + 1}</td><td><b>${h(a.mes_consulta || '')}</b></td><td>${h(a.tipo_notificacion || '')}${a.dispositivo ? `<div class="muted" style="font-size:.8rem">${h(a.dispositivo)}${a.registro_sanitario ? ` · <span class="mono">${h(a.registro_sanitario)}</span>` : ''}</div>` : ''}</td><td>${h(a.agencia || '')}</td><td class="num">${UI.fecha(a.fecha_publicacion) || '—'}</td><td>${h(a.responsable || '')}</td>
        <td style="min-width:200px;font-size:.85rem">${h(String(a.analisis || '').replace(/\s*·?\s*Soporte:\s*[^·\n]+/i, '').trim() || '—')}</td><td><span class="pill ${/^aplica/i.test(ap) ? 'warn' : ''}">${h(ap)}</span></td>
        <td>${sp ? `<button class="btn sm" data-act="verSop" data-id="${sp.id}" title="${h(sp.nombre)}">${I.pdf} Ver</button>` : `<span class="muted" style="font-size:.8rem">Sin soporte</span>`}</td>
        <td>${esProp() ? `<div class="row-actions"><button class="icon-btn" data-act="editAl" data-id="${a.id}" aria-label="Editar">${I.edit}</button><button class="icon-btn bad" data-act="delAl" data-id="${a.id}" aria-label="Eliminar">${I.del}</button></div>` : ''}</td></tr>`; };
    const bloque = (y) => { const l = porAnio[y], meses = new Set(l.map((a) => A.periodoAlerta(a).mes)), hasta = y < hoy.getFullYear() ? 12 : y === hoy.getFullYear() ? hoy.getMonth() + 1 : 0;
      const faltan = Array.from({ length: hasta }, (_, i) => i + 1).filter((m) => !meses.has(m)), conAp = l.filter((a) => /^aplica/i.test(a.aplicabilidad || '')).length;
      return `<details class="plegable al-anio" data-anio="${y}"${abierto(y) ? ' open' : ''}><summary><span>${y || 'Sin fecha'}</span><span class="muted">${l.length} consulta${l.length === 1 ? '' : 's'}${hasta ? ` · ${hasta - faltan.length} de ${hasta} meses` : ''}${conAp ? ` · <b style="color:var(--warn,#b7791f)">${conAp} aplican</b>` : ''}</span></summary>
        ${faltan.length ? `<p class="muted" style="font-size:.85rem;margin:6px 0">Meses sin consulta registrada: <b>${faltan.map((m) => CAT.MESES[m - 1]).join(', ')}</b>.</p>` : hasta ? '<p class="muted" style="font-size:.85rem;margin:6px 0">✓ Todos los meses consultados.</p>' : ''}
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>No.</th><th>Mes de consulta</th><th>Tipo / dispositivo</th><th>Agencia</th><th>Publicación</th><th>Responsable</th><th>Análisis</th><th>Aplicabilidad</th><th>Soporte</th><th></th></tr></thead><tbody>${l.map(fila).join('')}</tbody></table></div></details>`; };
    el.innerHTML = `<section class="panel"><header><div><h2>Bitácora de consulta de alertas sanitarias</h2><span class="muted" style="font-size:.85rem">Ordenada por año y mes. Cada consulta tiene su soporte en PDF.</span></div><div class="actions">${esProp() && A.TV?.cargarAlertas ? `<button class="btn" data-act="alCarga">${I.subir} Cargar consultas realizadas (PDF)</button><button class="btn" data-act="alLeer" title="Lee los PDF de alertas que estén en las carpetas de la entidad y los organiza por año y mes">Organizar los PDF</button>${A.TV.compartirAlertas ? '<button class="btn" data-act="alComp" title="Genera las bitácoras de estos meses para las demás entidades con su logo y su nombre">Usar en otras entidades</button>' : ''}${A.TV.formInvima ? '<button class="btn" data-act="alInv" title="Lee las alertas e informes de seguridad de dispositivos médicos publicados por el INVIMA en un mes y genera la bitácora de todas las entidades con su logo y su nombre">Consulta mensual INVIMA (todas)</button>' : ''}` : ''}<button class="btn" data-act="alPDF">${I.pdf} PDF (${h(st.fmt.alertas.codigo)})</button>${esProp() ? `<button class="btn pri" data-act="nuevaAl">${I.mas} Registrar consulta</button>` : ''}</div></header>
      <p class="muted">Registre cada mes la consulta de alertas, retiros de producto (recall) e informes de seguridad publicados por el INVIMA y agencias internacionales, y analice si aplican a los dispositivos del inventario.</p>
      ${als.length ? anios.map(bloque).join('') : '<div class="empty">Sin consultas registradas.</div>'}</section>`;
    el.querySelectorAll('details.al-anio').forEach((d) => d.addEventListener('toggle', () => { st.alAnioAbierto[ent.id] = { ...(st.alAnioAbierto[ent.id] || {}), [d.dataset.anio]: d.open }; }));
    const form = (a = null) => { let archivo = null; const p0 = a ? A.periodoAlerta(a) : { anio: anioAct, mes: new Date().getMonth() + 1 };
      modal({
        titulo: a ? 'Editar consulta de alerta' : 'Registrar consulta de alertas sanitarias',
        cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.sel('mes', 'Mes de consulta', CAT.MESES.map((m, i) => [i + 1, m]), p0.mes || new Date().getMonth() + 1)}${f.input('anio', 'Año', p0.anio || anioAct, { type: 'number', attrs: 'min="2015" max="2100"' })}
          ${f.input('registro_sanitario', 'Registro sanitario / permiso', a?.registro_sanitario)}${f.input('dispositivo', 'Nombre del dispositivo', a?.dispositivo)}${f.sel('tipo_notificacion', 'Tipo de notificación', ['Consulta periódica', 'Alerta sanitaria', 'Retiro de producto (recall)', 'Informe de seguridad', 'Actualización de software'], a?.tipo_notificacion)}
          ${f.input('agencia', 'Agencia sanitaria', a?.agencia || 'INVIMA')}${f.input('fecha_publicacion', 'Fecha de publicación', a?.fecha_publicacion, { type: 'date' })}${f.input('responsable', 'Responsable de la consulta', a?.responsable || st.emp?.responsable || '')}
          ${f.area('analisis', 'Análisis', a?.analisis, { rows: 2 })}${f.sel('aplicabilidad', 'Aplicabilidad a dispositivos médicos', ['No aplica', 'Aplica - verificado', 'Aplica - en gestión'], a?.aplicabilidad)}
          <div class="field full"><span class="lbl">Soporte de la consulta (PDF o imagen) — se guarda en la carpeta del mes</span><input type="file" accept="application/pdf,image/*" data-sop></div></div></form>`,
        alAbrir: (m) => { m.body.querySelector('[data-sop]').onchange = (e) => { archivo = e.target.files[0] || null; }; },
        acciones: [{ t: 'Cancelar' }, { t: 'Guardar', cls: 'pri', fn: async (m) => {
          const d = leer(m.body), mes = +d.mes, anio = +d.anio; if (!anio) { toast('Indique el año', true); return false; }
          const reg = { mes_consulta: `${CAT.MESES[mes - 1]} ${anio}`, registro_sanitario: d.registro_sanitario, dispositivo: d.dispositivo, tipo_notificacion: d.tipo_notificacion, agencia: d.agencia, fecha_publicacion: d.fecha_publicacion || null, responsable: d.responsable, analisis: d.analisis, aplicabilidad: d.aplicabilidad };
          if (archivo) { const path = `${ent.id}/general/alertas/${Date.now()}-${archivo.name.replace(/[^\w.-]+/g, '_')}`; await S.upload(path, archivo); await S.insert('documentos', { entidad_id: ent.id, equipo_id: null, carpeta: 'alertas', subcarpeta: subAlerta(anio, mes), nombre: archivo.name, archivo: path, mime: archivo.type, tamano: archivo.size, fecha_documento: UI.hoy(), visible_cliente: true, firmado: false }); if (!String(reg.analisis || '').includes(archivo.name)) reg.analisis = [reg.analisis || 'Consulta realizada.', `Soporte: ${archivo.name}`].join(' · '); }
          a ? await S.update('alertas', a.id, reg) : await S.insert('alertas', { ...reg, entidad_id: ent.id }); toast('Consulta guardada'); A.recargar();
        } }],
      }); };
    A.acts({
      alCarga: () => A.TV.cargarAlertas(ent), alComp: () => A.TV.compartirAlertas(ent), alInv: () => A.TV.formInvima(), alLeer: () => A.TV.cargarAlertas(ent, { existentes: true }),
      nuevaAl: () => form(), editAl: (d) => form(als.find((x) => x.id === d.id)),
      verSop: (d) => A.abrirDoc(docs.find((x) => x.id === d.id)).catch((er) => toast(er.message, true)),
      delAl: async (d) => { if (await confirmar('¿Eliminar este registro de la bitácora? El PDF de soporte no se borra.', 'Eliminar')) { await S.remove('alertas', d.id); A.recargar(); } },
      alPDF: async () => { const blob = await FMT.alertas({ ent, alertas: als, fmt: st.fmt.alertas }); UI.verPDF({ titulo: 'Bitácora de alertas sanitarias', blob, nombre: `Bitacora_alertas_${ent.razon_social}.pdf` }); },
    });
  };

  // ------------------------------------------------------------ Indicadores
  A.G.indicadores = async (el, { ent }) => {
    const [eqs, cronos, mtos, evs, als] = await Promise.all([S.list('equipos', { entidad_id: ent.id }), S.list('cronogramas', { entidad_id: ent.id }), S.list('mantenimientos', { entidad_id: ent.id }), S.list('eventos', { entidad_id: ent.id }), S.list('alertas', { entidad_id: ent.id })]);
    const docsAl = await S.list('documentos', { entidad_id: ent.id }).catch(() => []);
    const k = A.kpis({ equipos: eqs, cronos, mtos, eventos: evs, alertas: als, docs: docsAl, anio: anioAct });
    el.innerHTML = `<section class="panel"><header><h2>Gestión de indicadores ${anioAct}</h2><button class="btn" data-act="kPDF">${I.pdf} Informe PDF</button></header>${A.kpiTiles(k)}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Indicador</th><th>Fórmula</th><th class="r">Resultado</th><th>Meta</th></tr></thead><tbody>${k.map((x) => `<tr><td><b>${h(x.nombre)}</b></td><td class="muted">${h(x.formula)}</td><td class="r num">${h(x.valor)}</td><td>${h(x.meta)}</td></tr>`).join('')}</tbody></table></div></section>`;
    A.acts({ kPDF: () => { const doc = PDF.indicadores({ ent, k, emp: st.emp, anio: anioAct }); UI.verPDF({ titulo: 'Informe de indicadores', blob: doc.output('blob'), nombre: `Indicadores_${anioAct}_${ent.razon_social}.pdf` }); } });
  };

  // ------------------------------------------------------------ Comercial en carpeta de entidad
  A.G.cotizaciones = (el, { ent }) => A.listaComercial(el, 'cotizaciones', ent.id);
  A.G.facturas = (el, { ent }) => A.listaComercial(el, 'factura', ent.id);
  A.G.cuentas_cobro = (el, { ent }) => A.listaComercial(el, 'cuenta_cobro', ent.id);

  // =================================================================== FORMULARIOS
  // ------------------------------------------------------------ Equipo nuevo
  // periodicidad escrita de otra forma (NO APLICA, NA, anual…) → la opción exacta de la lista
  const perNorm = (v) => { const t = String(v || '').trim(); if (!t) return ''; if (/^(n\/?a|no aplica|no registra|nr)$/i.test(t)) return 'No aplica'; return Object.keys(CAT.PERIODICIDAD).find((p) => p.toLowerCase() === t.toLowerCase()) || t; };
  const camposEquipo = (e, cons) => `
    ${f.input('orden', 'N° (orden en el área)', e.orden ?? '', { type: 'number', attrs: 'min="0"' })}${f.input('nombre', 'Nombre del equipo *', e.nombre)}${f.input('codigo_inv', 'Código de inventario *', e.codigo_inv)}${f.input('activo_fijo', 'N° activo fijo', e.activo_fijo)}
    ${f.sel('consultorio_id', 'Área / consultorio', [['', '— Sin asignar —'], ...A.ordenar(cons).map((c, i) => [c.id, `${i + 1}. ${c.nombre}${e._multiSede && c.sede ? ' · ' + c.sede : ''}`]), ...(e._sede !== undefined ? [['__nuevo', '+ Crear servicio nuevo…']] : [])], e.consultorio_id)}${f.input('ubicacion', 'Ubicación física', e.ubicacion)}
    ${e._sede !== undefined ? `<div class="field full" data-servnuevo style="display:none"><label for="f_servicio_nuevo">Nombre del servicio nuevo${e._sede ? ' (se crea en ' + h(e._sede) + ')' : ''}</label><input id="f_servicio_nuevo" name="servicio_nuevo" placeholder="Ej. ALMACÉN, EXTRAMURAL"></div>` : ''}
    ${f.input('marca', 'Marca', e.marca)}${f.input('modelo', 'Modelo', e.modelo)}${f.input('serie', 'Serie', e.serie)}${f.input('fabricante', 'Fabricante', e.fabricante)}
    ${f.sel('clase_riesgo', 'Clasificación de riesgo', [['', '— Seleccione —'], ...Object.entries(CAT.RIESGO)], e.clase_riesgo)}${f.input('registro_sanitario', 'Registro sanitario / permiso', e.registro_sanitario)}${f.input('fecha_venc_rs', 'Vencimiento registro sanitario', e.fecha_venc_rs, { type: 'date' })}
    ${f.sel('periodicidad_mto', 'Periodicidad mantenimiento', Object.keys(CAT.PERIODICIDAD), perNorm(e.periodicidad_mto) || 'Semestral')}${f.sel('periodicidad_metro', 'Periodicidad metrología', Object.keys(CAT.PERIODICIDAD), perNorm(e.periodicidad_metro) || 'No aplica')}
    ${f.input('fecha_prox_mto', 'Próximo mantenimiento', e.fecha_prox_mto, { type: 'date' })}${f.input('fecha_prox_metro', 'Próxima calibración', e.fecha_prox_metro, { type: 'date' })}${f.input('fecha_fin_garantia', 'Garantía hasta', e.fecha_fin_garantia, { type: 'date' })}
    ${f.sel('estado', 'Estado', CAT.ESTADOS, e.estado || 'Activo')}`;
  const limpiarEquipo = (d) => { if ('orden' in d) d.orden = d.orden === '' ? null : Number(d.orden); ['fecha_venc_rs', 'fecha_prox_mto', 'fecha_prox_metro', 'fecha_fin_garantia', 'fecha_ult_mto', 'fecha_ult_metro', 'consultorio_id', 'clase_riesgo'].forEach((k) => { if (k in d && !d[k]) d[k] = null; }); return d; };

  // listas con «No aplica» propio: se guardan tal cual (no como marca NR/NA), para que la lista muestre la opción elegida
  const SIN_NR = ['periodicidad_mto', 'periodicidad_metro', 'estado'];
  // v236: base._sede = sede que se está viendo (los servicios de la lista son de esa sede y se puede crear uno nuevo ahí)
  A.formEquipo = (base, cons) => { const sedeB = base._sede, consL = sedeB ? cons.filter((c) => (c.sede || 'Sede principal') === sedeB || (!c.sede && sedeB === 'Sede principal')) : cons;
    const b0 = { ...base, _sede: sedeB ?? null, _multiSede: !sedeB && new Set(cons.map((c) => c.sede || '')).size > 1, consultorio_id: base.consultorio_id && consL.some((c) => c.id === base.consultorio_id) ? base.consultorio_id : (consL[0]?.id || (sedeB ? '__nuevo' : '')) };
    return modal({
    titulo: `Nuevo equipo biomédico${sedeB ? ' · ' + sedeB : ''}`,
    cuerpo: `<form class="form" onsubmit="return false">${sedeB && !consL.length ? `<p class="pill warn" style="display:block;margin:0 0 8px">La sede ${h(sedeB)} aún no tiene servicios: escriba el nombre del servicio nuevo para que el equipo aparezca en su inventario.</p>` : ''}<div class="fields">${camposEquipo(b0, consL)}</div><p class="muted">Después podrá completar toda la hoja de vida (datos técnicos, adquisición, accesorios y anexos).</p></form>`,
    alAbrir: (m) => { const sl = m.body.querySelector('[name=consultorio_id]'), bx = m.body.querySelector('[data-servnuevo]'); if (sl && bx) { const t = () => { bx.style.display = sl.value === '__nuevo' ? '' : 'none'; }; sl.onchange = t; t(); } },
    acciones: [{ t: 'Cancelar' }, { t: 'Crear equipo', cls: 'pri', fn: async (m) => {
      const d = limpiarEquipo(leer(m.body)); if (!d.nombre || !d.codigo_inv) { toast('Nombre y código de inventario son obligatorios', true); return false; }
      const nuevoServ = String(d.servicio_nuevo || '').trim(); delete d.servicio_nuevo;
      // código repetido: decir dónde está el equipo que ya lo tiene
      const igual = (await S.list('equipos', { entidad_id: base.entidad_id })).find((x) => String(x.codigo_inv || '').trim().toUpperCase() === String(d.codigo_inv).trim().toUpperCase());
      if (igual) { const ce = cons.find((c) => c.id === igual.consultorio_id);
        modal({ titulo: 'Ese código ya existe', size: 'sm', cuerpo: `<p>El código <b>${h(d.codigo_inv)}</b> ya lo tiene el equipo <b>${h(igual.nombre || '')}</b>${igual.serie ? ' (serie ' + h(igual.serie) + ')' : ''}, ${ce ? `en <b>${h(ce.nombre)}</b> · sede <b>${h(ce.sede || 'Sede principal')}</b>` : '<b>sin servicio asignado</b>: por eso no aparece en ningún inventario'}.</p><p class="muted">Ábralo para asignarle el servicio o corregirlo, o use otro código.</p>`,
          acciones: [{ t: 'Cerrar' }, { t: 'Abrir ese equipo', cls: 'pri', fn: () => { m.cerrar(); A.go('equipo', { id: igual.id }); } }] });
        return false; }
      if (d.consultorio_id === '__nuevo') { if (!nuevoServ) { toast('Escriba el nombre del servicio nuevo', true); return false; }
        const deSede = cons.filter((c) => (c.sede || null) === (sedeB || null)); const c = await S.insert('consultorios', { entidad_id: base.entidad_id, nombre: nuevoServ.toUpperCase(), sede: sedeB || null, orden: deSede.reduce((mx, x) => Math.max(mx, x.orden || 0), 0) + 1 }); d.consultorio_id = c.id; S.log('CREAR', 'consultorios', c.id, `Servicio ${c.nombre}${sedeB ? ' · ' + sedeB : ''}`); }
      const n = await S.insert('equipos', { ...d, entidad_id: base.entidad_id, hv: {} });
      for (const [tipo, per] of [['mantenimiento', d.periodicidad_mto], ['metrologia', d.periodicidad_metro]]) if (CAT.PERIODICIDAD[per]) await S.insert('cronogramas', { entidad_id: base.entidad_id, equipo_id: n.id, tipo, anio: anioAct, plan: A.planDesde(per, new Date().getMonth() + 1, 2) });
      toast(`Equipo ${n.codigo_inv || d.codigo_inv} creado y agregado a los cronogramas`); const y0 = window.scrollY; st.ultEq = n.id; await A.recargar(); if (!document.querySelector('.eq-ultimo')) window.scrollTo(0, y0);
    } }],
  }); };

  // ------------------------------------------------------------ Hoja de vida completa
  A.formHojaVida = (eq, cons) => {
    const hv = eq.hv || {}, x = (k) => `hv_${k}`; let foto = eq.foto || hv.foto || null;
    const chk = (k, l, opts) => f.checks(x(k), l, opts, Array.isArray(hv[k]) ? hv[k] : hv[k] ? [hv[k]] : []);
    const anexos = [['reg_sanitario', '8.1 Registro sanitario o permiso'], ['importacion', '8.2 Registro de importación'], ['factura', '8.3 Factura o contrato'], ['acta_recibido', '8.4 Ingreso almacén / acta de recibido'], ['crono_garantia', '8.5 Cronograma en garantía'], ['protocolo', '8.6 Protocolo del fabricante'], ['guia', '8.7 Guía rápida de operación']];
    const T = ['Identificación', 'Código ECRI', 'Adquisición', 'Proveedor y fabricante', 'Datos técnicos', 'Apoyo técnico', 'Accesorios', 'Anexos', '9.5 Mediciones y recomendaciones'];
    const MED_COLS = [{ k: 'p', ph: 'Parámetro / magnitud', w: '1.6fr' }, { k: 'c', ph: 'Cantidad (valor o rango)' }, { k: 'u', ph: 'Unidad (mmHg, °C, kg…)', w: '.8fr' }];
    // 9.5 solo para equipos con calibración: primero el formato “Recomendaciones para mediciones”
    const calib = A.aplicaCalibracion(eq);
    const sugMed = calib ? A.sugerirMediciones(eq.nombre) : [];
    const medFilas = (hv.mediciones_tabla || []).length ? hv.mediciones_tabla : sugMed;
    const medAplica = hv.mediciones_aplica || ((hv.mediciones_tabla || []).length || sugMed.length || hv.mediciones ? 'Aplica' : 'No aplica');
    modal({
      titulo: `Hoja de vida · ${eq.codigo_inv}`, size: 'wide',
      cuerpo: `<form class="form" onsubmit="return false">${tabs(T)}
        <div data-panel="0"><div class="fields">${camposEquipo({ ...eq, ...Object.fromEntries(Object.keys(hv.nr || {}).filter((k) => hv.nr[k] && !['item', 'clase_riesgo', ...SIN_NR].includes(k)).map((k) => [k, FMT.marca(eq, k)])) }, cons)}<div class="field full"><span class="lbl">1.1 Registro sanitario o permiso de comercialización: marque una opción</span><div class="actions" style="gap:6px;flex-wrap:wrap">${[['RS', 'Registro sanitario'], ['PC', 'Permiso de comercialización'], ['NA', 'No aplica'], ['NR', 'No registra']].map(([v, t]) => `<label class="btn sm" style="gap:6px;cursor:pointer"><input type="radio" name="${x('tipo_registro')}" value="${v}" ${(hv.tipo_registro || (eq.registro_sanitario ? 'RS' : 'NR')) === v ? 'checked' : ''}> <b>${v}</b> <span class="muted">${t}</span></label>`).join('')}</div></div>
          <div class="field full"><label for="f_hv_ecri">1.2 Código ECRI (UMDNS)</label><div class="actions" style="gap:6px;flex-wrap:nowrap"><input id="f_hv_ecri" name="${x('ecri')}" value="${h(hv.ecri || '')}" placeholder="ej: 12-853 Oxímetros" style="flex:1"><button type="button" class="btn sm" data-ecri>Buscar en listado ECRI</button></div><div class="actions" data-ecri-sug style="gap:6px;margin-top:6px"></div></div>
          ${f.input(x('distintivo'), '1.4 Distintivo de habilitación', hv.distintivo)}${f.input(x('funcion'), '2.1 Función del equipo', hv.funcion)}${f.sel(x('movil'), '2.9 / 2.10 Tipo', ['Móvil', 'Fijo'], hv.movil || 'Móvil')}
          <div class="field"><span class="lbl">Foto del equipo (sale en la hoja de vida)</span><div class="actions" style="align-items:center"><img data-fprev src="${hv.foto || ''}" alt="" style="max-height:60px;${hv.foto ? '' : 'display:none'}"><label class="btn sm">${I.subir} Cargar foto<input type="file" accept="image/*" hidden data-foto></label></div></div></div></div>
        <div data-panel="1" hidden>
          <div class="fields"><div class="field full"><span class="lbl">Código ECRI asignado a este equipo (sale en la casilla 1.2 de la hoja de vida)</span>
            <div class="actions" style="gap:8px;align-items:center"><b class="mono" data-ecri-actual style="font-size:1.05rem">${h(hv.ecri || 'Sin asignar')}</b><button type="button" class="btn sm" data-ecri-quitar style="${hv.ecri ? '' : 'display:none'}">Quitar</button></div></div>
          <div class="field full"><label for="ecri_buscar">Buscar en el listado ECRI (UMDNS) por nombre en español, inglés o por código</label><input id="ecri_buscar" data-ecri-q placeholder="ej: oxímetro, tensiómetro, autoclave, 12-853" autocomplete="off"></div></div>
          <p class="muted" data-ecri-info style="margin:6px 0">Cargando listado ECRI…</p>
          <div class="tbl-wrap" style="max-height:330px"><table class="tbl"><thead><tr><th>Código</th><th>Nombre (español)</th><th>Nombre (inglés)</th><th></th></tr></thead><tbody data-ecri-res></tbody></table></div></div>
        <div data-panel="2" hidden><div class="fields">${f.sel(x('adquisicion'), '3.1 Forma de adquisición', ['Compra', 'Donación', 'Asignación', 'Comodato', 'Alquiler'], hv.adquisicion || 'Compra')}${f.input(x('costo'), 'Costo (COP)', hv.costo, { type: 'number' })}${f.input(x('factura'), 'Factura N°', hv.factura)}${f.input(x('contrato'), 'Contrato', hv.contrato)}
          ${f.input(x('garantia'), 'Garantía (descripción)', hv.garantia)}${f.input(x('f_fabricacion'), 'Fecha fabricación', hv.f_fabricacion, { type: 'date' })}${f.input(x('f_compra'), 'Fecha compra', hv.f_compra, { type: 'date' })}${f.input(x('f_recibido'), 'Fecha recibido', hv.f_recibido, { type: 'date' })}
          ${f.input(x('f_instalacion'), 'Fecha instalación', hv.f_instalacion, { type: 'date' })}${f.input(x('f_uso'), 'Fecha puesta en uso', hv.f_uso, { type: 'date' })}${f.input(x('vida_util'), 'Vida útil', hv.vida_util)}</div></div>
        <div data-panel="3" hidden><div class="grid2"><fieldset><legend>3.2 Proveedor</legend><div class="fields">${['nombre:Nombre', 'ciudad:Ciudad / país', 'dir:Dirección', 'tel:Tel / cel', 'correo:Correo', 'web:Página web'].map((p) => { const [k, l] = p.split(':'); return f.input(x('prov_' + k), l, hv['prov_' + k], { full: true }); }).join('')}</div></fieldset>
          <fieldset><legend>3.3 Fabricante</legend><div class="fields">${['ciudad:Ciudad / país', 'dir:Dirección', 'tel:Tel / cel', 'correo:Correo', 'web:Página web'].map((p) => { const [k, l] = p.split(':'); return f.input(x('fab_' + k), l, hv['fab_' + k], { full: true }); }).join('')}</div></fieldset></div></div>
        <div data-panel="4" hidden><div class="fields">${[['voltaje', 'Voltaje (V)'], ['corriente', 'Corriente (A)'], ['potencia', 'Potencia (W)'], ['frecuencia', 'Frecuencia (Hz)'], ['presion', 'Presión (psi, mmHg)'], ['rpm', 'Velocidad (RPM)'], ['capacidad', 'Capacidad'], ['presion_atm', 'Presión atm (Pa)'], ['temperatura', 'Temperatura (°C)'], ['humedad', 'Humedad (%HR)'], ['peso', 'Peso (g, kg)'], ['dimensiones', 'Dimensiones (cm)']].map(([k, l]) => f.input(x(k), l, hv[k])).join('')}${[['rangos', 'Rangos de operación'], ['otros_tec', 'Otros']].map(([k, l]) => f.area(x(k), l, hv[k] || '', { rows: 3, full: true, cls: 'auto-alto' })).join('')}</div></div>
        <div data-panel="5" hidden><div class="fields">${chk('fuente', '6.1 Fuentes de alimentación', ['Electricidad', 'Batería', 'Aceite', 'Agua', 'Aire', 'Gas', 'Vapor', 'Oxígeno', 'Otro'])}<div class="field full" data-fu-cual ${(Array.isArray(hv.fuente) ? hv.fuente : [hv.fuente]).includes('Otro') ? '' : 'hidden'}><label for="f_hv_fuente_cual">¿Cuál? (otra fuente de alimentación)</label><input id="f_hv_fuente_cual" name="hv_fuente_cual" value="${h(hv.fuente_cual && hv.fuente_cual !== 'NA' ? hv.fuente_cual : '')}" placeholder="ej. Energía solar, pilas AAA, manual (mecánica)…"></div>${chk('tecnologia', '6.2 Tecnología predominante', ['Eléctrico', 'Electrónico', 'Electromecánico', 'Mecánico', 'Hidráulico', 'Neumático', 'Acústico', 'Vapor', 'Solar'])}
          ${chk('clasif_biomedica', '6.3 Clasificación biomédica', ['Diagnóstico', 'Prevención', 'Rehabilitación', 'Tratamiento y mantenimiento de la vida', 'Análisis de laboratorio y apoyo'])}${chk('manuales', '6.5 Manuales (se consultan desde la hoja de vida)', ['Operación', 'Mantenimiento', 'Guía rápida', 'Ficha técnica'])}${chk('planos', '6.6 Planos', ['Electrónico', 'Eléctrico', 'Mecánico', 'Neumático'])}</div></div>
        <div data-panel="6" hidden><span class="lbl">7. Componentes y/o accesorios</span>${rep('acc', [{ k: 'nombre', ph: 'Nombre', w: '1.4fr' }, { k: 'marca', ph: 'Marca' }, { k: 'modelo', ph: 'Modelo' }, { k: 'serie', ph: 'Serie' }, { k: 'desc', ph: 'Descripción', w: '1.4fr' }], hv.accesorios || [])}</div>
        <div data-panel="7" hidden><div class="fields">${anexos.map(([k, l]) => f.sel(x('anexo_' + k), l, ['Anexo', 'No anexo', 'No aplica'], (hv.anexos || {})[k] || 'No aplica')).join('')}</div><p class="muted">Cargue los soportes (registro sanitario, factura, manual, certificado de importación…) en las carpetas del equipo.</p></div>
        <div data-panel="8" hidden><fieldset><legend>9.5 Recomendaciones para mediciones (cantidad / unidad)</legend>
          <div class="fields">${f.sel(x('mediciones_aplica'), '¿El equipo requiere mediciones?', ['Aplica', 'No aplica'], medAplica)}</div>
          <div data-med-box ${medAplica === 'No aplica' ? 'hidden' : ''}><div class="actions" style="justify-content:space-between;align-items:center"><span class="lbl">Parámetro o magnitud · cantidad (valor o rango) · unidad de medida</span><button type="button" class="btn sm" data-med-sug>${I.ia} Sugerir según el equipo</button></div>
            <div data-med-rep>${rep('med', MED_COLS, medFilas)}</div>
            ${f.area(x('mediciones'), 'Notas adicionales (opcional)', hv.mediciones, { rows: 2 })}</div>
          <div class="med-prev"><span class="lbl">Así sale en la casilla 9.5 de la hoja de vida</span><div data-med-prev></div></div></fieldset>
          <div class="fields">${f.area(x('recomendaciones'), '10. Recomendaciones del fabricante', hv.recomendaciones, { rows: 5 })}</div></div>
      </form>`,
      alAbrir: (m) => { tabBind(m.body); repBind(m.body);
        // 6.1 “Otro”: casilla para escribir cuál
        const fuOtro = [...m.body.querySelectorAll('[name=hv_fuente]')].find((i) => i.value === 'Otro'), fuCual = m.body.querySelector('[data-fu-cual]');
        if (fuOtro && fuCual) fuOtro.addEventListener('change', () => { fuCual.hidden = !fuOtro.checked; if (fuOtro.checked) fuCual.querySelector('input').focus(); });
        // 9.5 mediciones: vista previa, mostrar / ocultar y sugerencias
        const medPrev = () => { const ap = m.body.querySelector('[name=hv_mediciones_aplica]').value; m.body.querySelector('[data-med-box]').hidden = ap === 'No aplica';
          m.body.querySelector('[data-med-prev]').textContent = FMT.textoMediciones({ mediciones_aplica: ap, mediciones_tabla: repLeer(m.body, 'med'), mediciones: m.body.querySelector('[name=hv_mediciones]').value }) || 'NR'; };
        m.body.querySelector('[data-panel="8"]').addEventListener('input', medPrev); m.body.querySelector('[data-panel="8"]').addEventListener('change', medPrev); m.body.querySelector('[data-panel="8"]').addEventListener('click', () => setTimeout(medPrev, 0));
        m.body.querySelector('[data-med-sug]').onclick = () => { const l = A.sugerirMediciones(m.body.querySelector('[name=nombre]')?.value || eq.nombre); if (!l.length) { toast('No hay sugerencias para este tipo de equipo; escriba los parámetros a mano.', true); return; } m.body.querySelector('[data-med-rep]').innerHTML = rep('med', MED_COLS, l); medPrev(); toast('Parámetros sugeridos: revise cantidades y unidades según el manual del equipo.'); };
        medPrev();
        const ec = m.body.querySelector('[name=hv_ecri]'), sg = m.body.querySelector('[data-ecri-sug]');
        // pestaña Código ECRI: buscador dentro de la hoja de vida
        const actual = m.body.querySelector('[data-ecri-actual]'), quitar = m.body.querySelector('[data-ecri-quitar]'), q = m.body.querySelector('[data-ecri-q]'), res = m.body.querySelector('[data-ecri-res]'), info = m.body.querySelector('[data-ecri-info]');
        const asignar = (v) => { ec.value = v; actual.textContent = v || 'Sin asignar'; quitar.style.display = v ? '' : 'none'; };
        ec.addEventListener('input', () => asignar(ec.value));
        quitar.onclick = () => asignar('');
        const pintarECRI = (l, t) => { info.textContent = t; res.innerHTML = l.map((z) => `<tr><td class="mono" style="white-space:nowrap"><b>${h(z.c)}</b></td><td>${h(z.es)}</td><td class="muted">${h(z.en)}</td><td><button type="button" class="btn sm" data-ec-pick="${h(A.ECRI.texto(z))}">Asignar</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">Sin resultados. Pruebe con otra palabra.</td></tr>'; };
        res.onclick = (e) => { const b = e.target.closest('[data-ec-pick]'); if (b) { asignar(b.dataset.ecPick); toast(`Código ECRI asignado: ${b.dataset.ecPick}. Guarde la hoja de vida para conservarlo.`); } };
        A.ECRI.sugerir(eq.nombre).then((l) => pintarECRI(l, l.length ? `Sugerencias para “${eq.nombre}”. Escriba arriba para buscar en todo el listado.` : 'Escriba arriba para buscar en todo el listado.')).catch(() => { info.textContent = 'No se pudo cargar el listado ECRI.'; });
        let tq = null; q.oninput = () => { clearTimeout(tq); tq = setTimeout(async () => { await A.ECRI.cargar(); const r = q.value.trim() ? A.ECRI.buscar(q.value) : await A.ECRI.sugerir(eq.nombre); pintarECRI(r, q.value.trim() ? `${r.length} resultado(s)${r.length === 60 ? ' (se muestran los primeros 60)' : ''}` : `Sugerencias para “${eq.nombre}”.`); }, 150); };
        m.body.querySelector('[data-ecri]').onclick = () => A.ECRI.elegir(m.body.querySelector('[name=nombre]')?.value || eq.nombre, (v) => asignar(v));
        if (!hv.ecri) A.ECRI.sugerir(eq.nombre).then((l) => { sg.innerHTML = l.length ? '<span class="muted" style="font-size:.8rem">Sugeridos:</span>' + l.slice(0, 4).map((z) => `<button type="button" class="btn sm" data-ec="${h(A.ECRI.texto(z))}">${h(A.ECRI.texto(z))}</button>`).join('') : ''; sg.querySelectorAll('[data-ec]').forEach((b) => { b.onclick = () => asignar(b.dataset.ec); }); }).catch(() => {}); m.body.querySelector('[data-foto]').onchange = async (e) => { const fl = e.target.files[0]; if (!fl) return; foto = await UI.reducirImagen(fl, 700, 'image/jpeg'); const im = m.body.querySelector('[data-fprev]'); im.src = foto; im.style.display = ''; }; },
      acciones: [{ t: 'Cancelar' }, { t: 'Guardar hoja de vida', cls: 'pri', fn: async (m) => {
        const d = leer(m.body); const cols = {}, nhv = { ...hv, anexos: {} };
        Object.entries(d).forEach(([k, v]) => { if (k.startsWith('hv_anexo_')) nhv.anexos[k.slice(9)] = v; else if (k.startsWith('hv_')) nhv[k.slice(3)] = v; else cols[k] = v; });
        if (!(Array.isArray(nhv.fuente) ? nhv.fuente : [nhv.fuente]).includes('Otro')) nhv.fuente_cual = '';
        nhv.accesorios = repLeer(m.body, 'acc'); if ('foto' in eq) { delete nhv.foto; cols.foto = foto; } else nhv.foto = foto; nhv.mediciones_tabla = nhv.mediciones_aplica === 'No aplica' ? [] : repLeer(m.body, 'med');
        if (!cols.nombre || !cols.codigo_inv) { toast('Nombre y código de inventario son obligatorios', true); return false; }
        nhv.nr = { ...(hv.nr || {}) }; SIN_NR.forEach((k) => delete nhv.nr[k]); Object.keys(nhv.nr).forEach((k) => { if (k in cols && cols[k] && !/^(no registra|nr|no aplica)$/i.test(cols[k]) && cols[k] !== eq[k]) delete nhv.nr[k]; });
        Object.keys(cols).forEach((k) => { if (/^(no registra|no aplica)$/i.test(cols[k] || '') && !['codigo_inv', 'nombre', ...SIN_NR].includes(k)) { nhv.nr[k] = /aplica/i.test(cols[k]) ? 'NA' : true; cols[k] = ''; } });
        await S.update('equipos', eq.id, { ...limpiarEquipo(cols), hv: nhv }); toast('Hoja de vida actualizada'); A.recargar();
      } }],
    });
  };

  // ------------------------------------------------------------ Mantenimiento / metrología
  // texto dictado → campos del reporte de mantenimiento
  A.dictadoMto = (body, k, frase) => {
    const t = UI.textoDictado(frase); if (!t) return;
    const brillo = (el) => { el.classList.remove('mic-ok'); void el.offsetWidth; el.classList.add('mic-ok'); };
    const agregar = (name, txt, lineas) => { const ta = body.querySelector(`[name="${name}"]`); if (!ta) return; const v = ta.value.replace(/\s+$/, ''); ta.value = !v ? txt : lineas || /\n$/.test(ta.value) ? `${v}\n${txt}` : `${v}${/[.:;,]$/.test(v) ? ' ' : '. '}${txt}`; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.scrollTop = ta.scrollHeight; brillo(ta); };
    if (k === 'actividades') {
      t.split('\n').forEach((x) => { const cks = [...body.querySelectorAll('[data-acts-box] input[name=actividades]')], i = UI.coincidencia(x, cks.map((c) => c.value));
        if (i >= 0) { cks[i].checked = true; brillo(cks[i].closest('label') || cks[i]); toast(`Marcada: ${cks[i].value}`); } else agregar('otras_act', x.replace(/[.]$/, ''), true); });
      return;
    }
    if (k === 'actividades_txt') { t.split('\n').forEach((x) => agregar('actividades_txt', x.replace(/[.]$/, ''), true)); return; }
    if (k === 'repuestos') {
      const box = body.querySelector('[data-rep="repuestos"]'); if (!box) return;
      t.split(/\n|;|,\s*(?=(?:\d+|un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s)/i).map((x) => x.trim()).filter(Boolean).forEach((x) => {
        const p = UI.parteDictada(x); if (!p.d) return;
        let ri = [...box.querySelectorAll('.ri')].find((r) => !r.querySelector('[data-k=d]').value.trim());
        if (!ri) { box.querySelector('[data-addrep]').click(); ri = [...box.querySelectorAll('.ri')].pop(); }
        ri.querySelector('[data-k=d]').value = p.d; if (p.c) ri.querySelector('[data-k=c]').value = p.c; brillo(ri);
      });
      return;
    }
    agregar(k, /[.!?:]$/.test(t) ? t : `${t}.`, false);
  };
  // v242 · «Limpieza y desinfección … con Eucida Advanced» con la frecuencia del equipo (Protocolos › Limpieza de la entidad, o la tabla de IBCOL por tipo de equipo)
  A.fraseLimpieza = (eq, ent) => {
    const P = A.PROT || {}, n = String(eq.nombre || '').replace(/\s+/g, ' ').trim().toUpperCase();
    const o = (ent?.config?.prot?.limpieza || {})[n] || {}, k = (P.KB_LIMPIEZA || []).find(([re]) => re.test(n));
    const fr = String(o.frec || (k ? k[2] : 'Diario') || 'Diario').trim().replace(/\.$/, '');
    const simple = /^(despu[eé]s de cada (paciente|uso|procedimiento|transporte)|diari[oa]|semanal)( y (despu[eé]s de cada paciente|ante derrames))?$/i.test(fr);
    if (!simple) return `Limpieza y desinfección con Eucida Advanced: ${fr.charAt(0).toLowerCase() + fr.slice(1)}.`;
    const t = fr.replace(/^diari[oa]/i, 'diaria').replace(/^semanal/i, 'semanal').replace(/^Despu/, 'despu');
    return `Limpieza y desinfección ${t} con Eucida Advanced.`;
  };
  // v239 · datos del último reporte que pasan al siguiente (sin firmas, fotos, partes ni notas de ese mes)
  A.preDeMto = (m) => { const d = { ...(m.datos || {}) };
    ['firma_digital', 'firma_recibe_fecha', 'firma_recibe_via', 'recibe_cedula', 'archivado', 'fotos', 'partes', 'repuestos', 'nota', 'notas', 'reporte_dano_id', 'dano_id'].forEach((k) => delete d[k]); return d; };
  // v239 · guarda el PDF del reporte en Archivos del equipo (subcarpeta del año del reporte: la existente que tenga el año, o «MANTENIMIENTOS AAAA»); una sola vez por reporte
  A.archivarMto = async (m, eq, ent, cons) => {
    await S.completar('mantenimientos', m);
    const carpeta = m.tipo === 'correctivo' ? 'mto_correctivo' : 'mto_preventivo';
    const docs = await S.list('documentos', { entidad_id: ent.id, equipo_id: eq.id, carpeta });
    if (m.datos?.archivado && docs.some((d) => d.id === m.datos.archivado)) return null;
    const y = String(m.fecha || UI.hoy()).slice(0, 4);
    const subs = [...new Set(docs.map((d) => String(d.subcarpeta || '').split('/')[0]).filter(Boolean))];
    const sub = subs.find((x) => x.includes(y) && /mant|mto|mtto|prevent|correct/i.test(x)) || subs.find((x) => x.includes(y)) || `${m.tipo === 'correctivo' ? 'CORRECTIVOS' : 'MANTENIMIENTOS'} ${y}`;
    const fmt = st.fmt[m.tipo === 'correctivo' ? 'mto_correctivo' : 'mto_preventivo'];
    const blob = await (m.tipo === 'correctivo' ? FMT.mtoCorrectivo : FMT.mtoPreventivo)({ m, eq, ent, cons, fmt });
    const f = String(m.fecha || UI.hoy()).split('-').reverse().join('_');
    const nombre = `${m.numero || ''} REPORTE MANTENIMIENTO ${m.tipo === 'correctivo' ? 'CORRECTIVO' : 'PREVENTIVO'} ${eq.codigo_inv || eq.nombre} ${f}.pdf`.trim();
    const nd = await A.guardarPDF({ blob, nombre, entidad_id: ent.id, equipo_id: eq.id, carpeta, subcarpeta: sub });
    if (nd?.id) { await S.update('documentos', nd.id, { fecha_documento: m.fecha || UI.hoy(), firmado: !!m.datos?.firma_digital }); await S.update('mantenimientos', m.id, { datos: { ...(m.datos || {}), archivado: nd.id } }); }
    S.log('CREAR', 'documentos', nd?.id, `Reporte ${m.numero || ''} guardado en Archivos › ${sub}`);
    toast(`Reporte ${m.numero || ''} guardado en Archivos › ${sub}`); return nd;
  };
  A.formMto = async ({ eq, ent, cons, tipo, m = null, nota = null, fecha: fechaIni = null, pre = null, alGuardar = null }) => {
    if (m) await S.completar('mantenimientos', m); // las firmas no vienen en las listas
    const todos = await S.list('mantenimientos', { entidad_id: ent.id });
    // anotaciones hechas en el cronograma (mantenimiento o metrología) para este equipo
    let notasCr = [];
    if (!m && tipo !== 'correctivo') {
      const tc = tipo === 'metrologia' ? 'metrologia' : 'mantenimiento'; const y0 = +(fechaIni || UI.hoy()).slice(0, 4);
      const crs = (await S.list('cronogramas', { entidad_id: ent.id, equipo_id: eq.id, tipo: tc })).filter((c) => Math.abs(c.anio - y0) <= 1);
      crs.forEach((c) => Object.entries(c.plan?.notas || {}).forEach(([mm, t]) => { if (t) notasCr.push({ anio: c.anio, mes: +mm, texto: t }); }));
      notasCr.sort((a, b) => a.anio - b.anio || a.mes - b.mes);
    }
    const fRef = fechaIni || UI.hoy();
    const notaAuto = nota?.texto ? nota : notasCr.find((n) => n.anio === +fRef.slice(0, 4) && n.mes === +fRef.slice(5, 7)) || null;
    const serieN = { preventivo: 'mto_preventivo', correctivo: 'mto_correctivo' }[tipo];
    const sugerido = m ? null : serieN ? await A.CONS.siguiente(serieN, UI.hoy()) : null;
    const numero = m?.numero || sugerido || A.consecutivo(todos.filter((x) => x.tipo === tipo), 'numero', '').padStart(5, '0');
    const d = m?.datos || pre || {};
    const fp = st.fmt.mto_preventivo;
    let fRecibe = m?.firma_recibe || null, fRealizo = m?.firma_realizo || st.firma || null, recibeNueva = false;
    // protocolo del equipo (Google + IA o manuales): pre-llena los reportes nuevos
    // v264: protocolo por tipo de equipo y marca (ej. TENSIÓMETRO · GMD), común a todos esos equipos; si no hay, el del equipo
    const gKey = A.grupoProtKey(eq), pg = gKey ? (st.fmt.protocolos_grupo || {})[gKey] : null;
    const pm = !m && tipo === 'preventivo' ? (pg?.pruebas?.length || pg?.actividades?.length ? { ...pg, observaciones: '', origen: `protocolo de ${pg.nombre} · ${pg.marca}` } : eq.hv?.protocolo_mto) : null;
    const pruebasIni = d.pruebas || (pm?.pruebas?.length ? pm.pruebas : fp.pruebas || []).map((p) => ({ item: p, r: 'Pasa' }));
    // v241: producto de limpieza y desinfección de IBCOL, siempre presente (y marcado en los reportes preventivos nuevos)
    const EUC_ACT = 'Limpieza y desinfección con Eucida Advanced', EUC_H = 'Eucida Advanced', EUC_REP = 'Eucida Advanced (limpieza y desinfección)';
    const conEuc = (l, x) => (l.some((y) => /eucida/i.test(y)) ? l : [x, ...l]);
    let actsSel = d.actividades || (pm?.actividades?.length ? pm.actividades : fp.actividades);
    if (!m && tipo === 'preventivo') actsSel = conEuc(actsSel || [], EUC_ACT).slice(0, 12);
    // v267: más actividades establecidas para elegir según el tipo de equipo (protocolo de la marca o base de IBCOL)
    const actsOpc = tipo === 'preventivo' ? (pg?.act_opciones?.length ? pg.act_opciones : (A.protKBOpc?.(eq.nombre) || [])) : [];
    const actsTodas = tipo === 'preventivo' ? conEuc([...new Set([...(d.actividades || []), ...(pm?.actividades || []), ...actsOpc, ...(fp.actividades || [])])], EUC_ACT) : [...new Set([...(d.actividades || []), ...(pm?.actividades || []), ...(fp.actividades || [])])];
    let herrSel = d.herramientas || (pm?.herramientas?.length ? (fp.herramientas || []).filter((x) => pm.herramientas.some((y) => y.toLowerCase().includes(x.toLowerCase()) || x.toLowerCase().includes(y.toLowerCase()))) : []);
    // v269: más herramientas e insumos de IBCOL para elegir en todos los reportes preventivos
    const HERR_IB = ['Limpiador electrónico', 'Esponja de brillo', 'Lija delgada', 'Limpiador de lentes'];
    const herrTodas = [...new Set([...(fp.herramientas || []), EUC_H, ...HERR_IB.filter((x) => !(fp.herramientas || []).some((y) => y.toLowerCase() === x.toLowerCase())), ...(d.herramientas || [])])];
    if (!m && tipo === 'preventivo' && !herrSel.includes(EUC_H)) herrSel = [...herrSel, EUC_H];
    const repIni = d.repuestos || (!m && tipo === 'preventivo' ? [{ d: EUC_REP, c: 1 }] : []);
    const obsBase = d.observaciones ?? (pm?.observaciones || '');
    let obsIni = notaAuto?.texto && !obsBase.includes(notaAuto.texto) ? [notaAuto.texto, obsBase].filter(Boolean).join('\n') : obsBase;
    // v242: frecuencia de limpieza y desinfección según el tipo de equipo (protocolo de limpieza de la entidad o la tabla de IBCOL)
    if (!m && tipo === 'preventivo' && !/eucida/i.test(obsIni)) obsIni = [obsIni.trim(), A.fraseLimpieza(eq, ent)].filter(Boolean).join(obsIni.trim() && !/[.:]$/.test(obsIni.trim()) ? '. ' : ' ');
    const val = d.valoracion || (m ? [] : ['Equipo queda en funcionamiento', 'Equipo encontrado en servicio', 'Servicio concluido']);
    const titulo = { preventivo: 'Mantenimiento preventivo', correctivo: 'Mantenimiento correctivo', metrologia: 'Metrología / calibración' }[tipo];
    const fotosV = (d.fotos || []).map((x) => ({ ...x })), fotosN = [];
    const obsEst = (pg?.observaciones?.length ? pg.observaciones : (A.protKB ? A.protKB(eq.nombre).observaciones : [])) || [];
    let cert = null;
    const cuerpo = `<form class="form" onsubmit="return false">
      <div class="fields">${f.input('numero', 'Reporte N°', numero)}${f.input('fecha', tipo === 'correctivo' ? 'Fecha de cierre' : 'Fecha', m?.fecha || fechaIni || UI.hoy(), { type: 'date' })}
        ${tipo === 'preventivo' ? `${f.sel('frecuencia', 'Frecuencia', Object.keys(CAT.PERIODICIDAD), d.frecuencia || eq.periodicidad_mto)}${f.input('tiempo', 'Tiempo empleado (hh:mm)', d.tiempo || pg?.tiempo || '01:00')}` : ''}
        ${tipo === 'correctivo' ? `${f.input('fecha_reporte', 'Fecha de reporte de la falla', d.fecha_reporte || UI.hoy(), { type: 'date' })}${f.input('horas', 'Horas de trabajo', d.horas, { type: 'number', attrs: 'step="0.5" min="0"' })}` : ''}
      </div>
      ${tipo === 'preventivo' ? `<fieldset><legend>2. Puntos de inspección</legend>
        ${esProp() ? `<div class="ia-mto"><button type="button" class="btn" data-iamto>${I.ia} Completar con IA (manuales + Google)</button><span class="muted" data-iamto-est>${pm ? `Pre-llenado con el protocolo del equipo (${h(pm.origen || 'IA')}, ${UI.fecha(pm.fecha)}).` : 'Lee los manuales, fichas técnicas y guías del equipo y busca en Google para proponer pruebas, actividades y observaciones.'}</span></div>` : ''}
        ${esProp() && gKey ? `<div class="ia-mto" data-pgrupo style="margin-top:6px"><button type="button" class="btn" data-pgedit title="Pruebas cualitativas y actividades comunes a todos los ${h(eq.nombre)} de marca ${h(eq.marca)}, en todas las entidades">${I.edit} Protocolo ${h(String(eq.nombre).toUpperCase())} · ${h(String(eq.marca).toUpperCase())}</button>${pg ? `<button type="button" class="btn" data-pgapl title="Volver a poner en este reporte las pruebas y actividades del protocolo de la marca">Aplicar al reporte</button>` : ''}<span class="muted" data-pgest>${pg ? `Este reporte trae el protocolo de la marca (${(pg.pruebas || []).length} pruebas, ${(pg.actividades || []).length} actividades · ${UI.fecha(pg.fecha)}).` : 'Aún no hay protocolo para esta marca: créelo con las pruebas y actividades de este reporte y se usará en todos esos equipos.'}</span></div>` : ''}
        <span class="lbl">Pruebas cualitativas (máximo 12 en el formato)</span><div data-pruebas-box>${rep('pruebas', [{ k: 'item', ph: 'Prueba', w: '3fr' }, { k: 'r', ph: 'Resultado', opts: ['Pasa', 'No pasa', 'N/A'] }], pruebasIni)}</div>
        <div data-acts-box>${f.checks('actividades', 'Actividades de mantenimiento (máximo 12 en el formato)', actsTodas, actsSel)}</div>${f.area('otras_act', 'Otras actividades (una por línea)', '', { rows: 2 })}${UI.dictarBtn('actividades', 'Dictar actividades')}<p class="muted mic-ayuda">Al dictar, las actividades que coinciden con la lista se marcan solas; las demás se escriben en «Otras actividades». Diga «siguiente» para pasar a otra actividad.</p></fieldset>` : ''}
      ${tipo === 'correctivo' ? `<fieldset><legend>Falla y reparación</legend><div class="fields">${f.area('falla', 'Falla reportada *', d.falla, { rows: 2 })}${f.area('diagnostico', 'Diagnóstico', d.diagnostico, { rows: 2 })}${f.sel('causa', 'Causa', ['Desgaste', 'Mal uso', 'Falla eléctrica', 'Falla de fábrica', 'Accidente', 'Falta de mantenimiento', 'Otra'], d.causa)}
        ${f.area('actividades_txt', 'Actividades realizadas (una por línea)', (d.actividades || []).join('\n'), { rows: 3 })}<div class="field full" style="display:flex;gap:8px;flex-wrap:wrap">${UI.dictarBtn('falla', 'Dictar falla')}${UI.dictarBtn('diagnostico', 'Dictar diagnóstico')}${UI.dictarBtn('actividades_txt', 'Dictar actividades')}</div></div></fieldset>` : ''}
      ${tipo === 'correctivo' ? `<fieldset><legend>Evidencia fotográfica</legend><p class="muted" style="font-size:.84rem;margin:0 0 6px">Fotos de la falla, de las piezas cambiadas y del equipo reparado. Salen en el PDF del reporte (después del formato) y quedan en la carpeta «3. Mantenimientos correctivos» del equipo.</p>
        <div class="mto-fotos" data-mfotos></div><div class="actions"><label class="btn sm">${I.subir} Cargar fotos<input type="file" accept="image/*" multiple hidden data-mfin></label><label class="btn sm">📷 Tomar foto<input type="file" accept="image/*" capture="environment" hidden data-mfin></label></div></fieldset>` : ''}
      ${tipo === 'metrologia' ? `<fieldset><legend>Calibración</legend><div class="fields">${f.input('laboratorio', 'Laboratorio', d.laboratorio, { full: true })}${f.input('certificado', 'Certificado N°', d.certificado)}${f.input('magnitud', 'Magnitud', d.magnitud)}
        ${f.sel('resultado', 'Resultado', ['Conforme', 'No conforme'], d.resultado)}${f.area('mediciones', 'Resultados de la verificación / mediciones', d.mediciones, { rows: 3 })}${f.input('proxima', 'Próxima calibración', d.proxima || UI.sumarMeses(UI.hoy(), CAT.PERIODICIDAD[eq.periodicidad_metro] || 12), { type: 'date' })}
        <div class="field full"><span class="lbl">Adjuntar certificado (PDF) — se guarda en la carpeta Metrología con alerta de vencimiento</span><input type="file" accept="application/pdf,image/*" data-cert></div></div></fieldset>` : ''}
      ${tipo !== 'metrologia' ? `<fieldset><legend>3. Estado de valoración</legend>${f.checks('valoracion', '', CAT.VALORACION, val)}</fieldset>
        <fieldset><legend>4. Herramienta, insumos y repuestos</legend>${tipo === 'preventivo' ? `<div data-herr-box>${f.checks('herramientas', 'Herramientas e insumos', herrTodas, herrSel)}</div>` : ''}<span class="lbl">Partes utilizadas (insumos o repuestos)</span>${rep('repuestos', [{ k: 'd', ph: 'Descripción', w: '3fr' }, { k: 'c', ph: 'Cant.', type: 'number' }], repIni)}${UI.dictarBtn('repuestos', 'Dictar partes')}<p class="muted mic-ayuda">Ejemplo: «dos fusibles de 2 amperios, un filtro de aire». Cada parte queda en una fila con su cantidad.</p></fieldset>` : ''}
      ${notasCr.length ? `<div class="notas-rep"><span class="lbl">Anotaciones del cronograma${notaAuto ? ` — la de ${CAT.MESES[notaAuto.mes - 1]} ${notaAuto.anio} ya se pasó a Observaciones` : ''}</span>${notasCr.map((n, i) => `<div class="nota-rep"><b>${CAT.MESES[n.mes - 1]} ${n.anio}:</b> <span>${h(n.texto)}</span> <button type="button" class="btn sm" data-addnota="${i}">Agregar a observaciones</button></div>`).join('')}</div>` : ''}
      <div class="fields">${f.area('observaciones', '5. Observaciones generales', tipo !== 'correctivo' && !m ? obsIni : d.observaciones, { rows: 3 })}</div>
      ${tipo !== 'metrologia' && obsEst.length ? `<div class="obs-est" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 6px"><span class="muted" style="font-size:.82rem">Observaciones establecidas${pg ? ` (${h(pg.nombre)} · ${h(pg.marca)})` : ''}:</span>${obsEst.map((o, i) => `<button type="button" class="btn sm" data-obsest="${i}" title="Agregar a las observaciones">+ ${h(o.length > 70 ? o.slice(0, 68) + '…' : o)}</button>`).join('')}</div>` : ''}${UI.dictarBtn('observaciones', 'Dictar observaciones')}${UI.dictadoSoportado ? '<p class="muted mic-ayuda">Dictado por voz: pulse el micrófono, hable y púlselo de nuevo para terminar. Diga «punto», «coma» o «siguiente» (nueva línea). Necesita internet y permiso del micrófono.</p>' : '<p class="muted mic-ayuda">Para dictar por voz abra el gestor en Chrome o Edge (o Safari en iPhone).</p>'}
      ${tipo !== 'metrologia' ? `<fieldset><legend>Firmas</legend><div class="fields">${f.input('recibe_nombre', 'Recibido a satisfacción: nombre', d.recibe_nombre)}${f.input('recibe_cargo', 'Cargo', d.recibe_cargo)}</div>
        <div class="grid2">${firmaBtn('Firma de quien recibe', fRecibe)}${firmaBtn(`Firma de quien realizó (${h(st.emp.responsable)})`, fRealizo)}</div>
        <label class="checks" style="margin-top:8px"><input type="checkbox" name="firmar_digital" data-single ${m && !d.firma_digital ? '' : 'checked'}> <b>Firmar digitalmente</b> <span class="muted">— estampa la firma en “REALIZÓ” y genera un código de verificación del reporte</span></label></fieldset>` : ''}
    </form>`;
    modal({
      titulo: `${titulo} · ${eq.nombre}`, size: 'wide', cuerpo,
      alAbrir: (mm) => {
        repBind(mm.body);
        const fbox = mm.body.querySelector('[data-mfotos]');
        if (fbox) {
          const leerDesc = () => fbox.querySelectorAll('[data-mdesc]').forEach((i) => { const k = i.dataset.mdesc; (k[0] === 'v' ? fotosV : fotosN)[+k.slice(1)].desc = i.value.trim(); });
          const pintarF = async () => {
            const urls = await Promise.all(fotosV.map(async (p) => { try { return URL.createObjectURL(await S.fileBlob(p.archivo)); } catch { return ''; } }));
            const fig = (src, x, k) => `<figure><img src="${src}" alt="${h(x.desc || 'Foto de evidencia')}"><button type="button" class="icon-btn bad" data-mq="${k}" aria-label="Quitar foto">${I.x}</button><input data-mdesc="${k}" value="${h(x.desc || '')}" placeholder="Descripción (ej. antes / después)" aria-label="Descripción de la foto"></figure>`;
            fbox.innerHTML = [...fotosV.map((x, i) => fig(urls[i], x, 'v' + i)), ...fotosN.map((x, i) => fig(x.dataURL, x, 'n' + i))].join('') || '<span class="muted">Sin fotos.</span>';
            fbox.querySelectorAll('[data-mq]').forEach((b) => { b.onclick = () => { leerDesc(); const k = b.dataset.mq; (k[0] === 'v' ? fotosV : fotosN).splice(+k.slice(1), 1); pintarF(); }; });
          };
          mm.leerDescFotos = leerDesc;
          mm.body.querySelectorAll('[data-mfin]').forEach((inp) => { inp.onchange = async () => { leerDesc(); for (const fl of inp.files) { if (!/^image\//.test(fl.type)) continue; fotosN.push({ nombre: fl.name, dataURL: await UI.reducirImagen(fl, 1400, 'image/jpeg'), desc: '' }); } inp.value = ''; pintarF(); }; });
          pintarF();
        }
        mm.body.querySelectorAll('[data-mic]').forEach((b) => { b.onclick = () => UI.dictar(b, (t) => A.dictadoMto(mm.body, b.dataset.mic, t), mm.body.querySelector(`[data-mic-prev="${b.dataset.mic}"]`)); });
        mm.body.querySelectorAll('[data-obsest]').forEach((b) => { b.onclick = () => { const t = obsEst[+b.dataset.obsest]; const ob = mm.body.querySelector('[name=observaciones]'); if (ob.value.includes(t)) return toast('Esa observación ya está'); ob.value = [ob.value.trim(), t].filter(Boolean).join('\n'); }; });
        mm.body.querySelectorAll('[data-addnota]').forEach((b) => { b.onclick = () => { const t = notasCr[+b.dataset.addnota].texto; const ob = mm.body.querySelector('[name=observaciones]'); if (ob.value.includes(t)) return toast('Esa anotación ya está en Observaciones'); ob.value = [ob.value.trim(), t].filter(Boolean).join('\n'); toast('Anotación agregada a Observaciones'); }; });
        firmaBind(mm.body, null, (i, dd) => { if (i === 0) { fRecibe = dd; recibeNueva = true; } else fRealizo = dd; }, { titulos: ['Firma de quien recibe', 'Firma de quien realizó'], actual: [null, st.firma] });
        const c = mm.body.querySelector('[data-cert]'); if (c) c.onchange = (e) => { cert = e.target.files[0] || null; };
        // v264: protocolo por tipo y marca
        const ACT_LBL0 = 'Actividades de mantenimiento (máximo 12 en el formato)';
        const aplicarProt = (g) => {
          if ((g.pruebas || []).length) mm.body.querySelector('[data-pruebas-box]').innerHTML = rep('pruebas', [{ k: 'item', ph: 'Prueba', w: '3fr' }, { k: 'r', ph: 'Resultado', opts: ['Pasa', 'No pasa', 'N/A'] }], g.pruebas.map((p) => ({ item: p, r: 'Pasa' })));
          if ((g.actividades || []).length) mm.body.querySelector('[data-acts-box]').innerHTML = f.checks('actividades', ACT_LBL0, conEuc([...new Set([...g.actividades, ...(g.act_opciones || A.protKBOpc?.(eq.nombre) || []), ...(fp.actividades || [])])], EUC_ACT), conEuc(g.actividades, EUC_ACT).slice(0, 12));
        };
        const bpa = mm.body.querySelector('[data-pgapl]'); if (bpa) bpa.onclick = () => { const g = (st.fmt.protocolos_grupo || {})[gKey]; if (g) { aplicarProt(g); toast('Protocolo de la marca aplicado al reporte'); } };
        const bpe = mm.body.querySelector('[data-pgedit]');
        if (bpe) bpe.onclick = () => {
          const actual = { pruebas: repLeer(mm.body, 'pruebas').map((p) => p.item).filter(Boolean), actividades: [...[...mm.body.querySelectorAll('input[name=actividades]:checked')].map((i) => i.value), ...String(mm.body.querySelector('[name=otras_act]')?.value || '').split('\n').map((x) => x.trim()).filter(Boolean)] };
          A.editarProtGrupo(eq, actual, (g) => { aplicarProt(g); const es = mm.body.querySelector('[data-pgest]'); if (es) es.textContent = `Protocolo de la marca guardado y aplicado (${g.pruebas.length} pruebas, ${g.actividades.length} actividades).`; });
        };
        // Completar con IA: manuales / fichas / guías del equipo + Google
        const bia = mm.body.querySelector('[data-iamto]');
        if (bia) bia.onclick = async () => {
          const est = mm.body.querySelector('[data-iamto-est]'); bia.disabled = true;
          try {
            const x = await A.iaMantenimiento(eq, { onEstado: (t) => { est.textContent = t; }, instruccion: A.instrIA?.('Reporte de mantenimiento preventivo (FMB-004)') || '' });
            if (!x.pruebas.length && !x.actividades.length) throw new Error('La IA no encontró pruebas ni actividades para este equipo');
            const ACT_LBL = 'Actividades de mantenimiento (máximo 12 en el formato)';
            if (x.pruebas.length) mm.body.querySelector('[data-pruebas-box]').innerHTML = rep('pruebas', [{ k: 'item', ph: 'Prueba', w: '3fr' }, { k: 'r', ph: 'Resultado', opts: ['Pasa', 'No pasa', 'N/A'] }], x.pruebas.map((p) => ({ item: p, r: 'Pasa' })));
            if (x.actividades.length) {
              const todas = conEuc([...new Set([...x.actividades, ...actsOpc, ...(fp.actividades || [])])], EUC_ACT), selIA = conEuc(x.actividades, EUC_ACT).slice(0, 12);
              mm.body.querySelector('[data-acts-box]').innerHTML = f.checks('actividades', ACT_LBL, todas, selIA);
            }
            const hb = mm.body.querySelector('[data-herr-box]');
            if (hb && x.herramientas.length) hb.querySelectorAll('input[name=herramientas]').forEach((i) => { if (x.herramientas.some((y) => y.toLowerCase().includes(i.value.toLowerCase()) || i.value.toLowerCase().includes(y.toLowerCase()))) i.checked = true; });
            const ob = mm.body.querySelector('[name=observaciones]');
            if (x.observaciones) ob.value = ob.value.trim() && ob.value.trim() !== (pm?.observaciones || '').trim() && !ob.value.includes(x.observaciones) ? `${ob.value.trim()}\n${x.observaciones}` : x.observaciones;
            est.innerHTML = `Completado con ${x.docs.length ? `${x.docs.length} documento(s) del equipo` : 'Google'}${x.fuentes.length ? ` y ${x.fuentes.length} fuentes de Google` : ''}. Revise antes de guardar; quedó como protocolo del equipo para los próximos reportes.`;
            toast('Pruebas, actividades y observaciones completadas con IA');
          } catch (er) { est.textContent = ''; toast(er.message, true); } finally { bia.disabled = false; }
        };
      },
      acciones: [{ t: 'Cancelar' }, { t: 'Guardar y ver PDF', cls: 'pri', fn: async (mm) => {
        const v = leer(mm.body);
        if (tipo === 'correctivo' && !v.falla) { toast('Describa la falla reportada', true); return false; }
        const datos = { observaciones: v.observaciones };
        if (tipo === 'preventivo') Object.assign(datos, { frecuencia: v.frecuencia, tiempo: v.tiempo, pruebas: repLeer(mm.body, 'pruebas').map((p) => ({ item: p.item, r: p.r })), actividades: [...v.actividades, ...v.otras_act.split('\n').map((s) => s.trim()).filter(Boolean)], herramientas: v.herramientas });
        if (tipo === 'correctivo') {
          mm.body.querySelectorAll('[data-mdesc]').forEach((i) => { const k = i.dataset.mdesc; const o = (k[0] === 'v' ? fotosV : fotosN)[+k.slice(1)]; if (o) o.desc = i.value.trim(); });
          const nuevas = [];
          for (const [i, x] of fotosN.entries()) {
            const blob = await (await fetch(x.dataURL)).blob(); const path = `${ent.id}/${eq.id}/mto_correctivo/${Date.now()}-foto${i + 1}.jpg`;
            await S.upload(path, new Blob([blob], { type: 'image/jpeg' }));
            const nom = `Evidencia correctivo ${v.numero} - ${x.desc || 'foto ' + (fotosV.length + i + 1)}.jpg`.replace(/[\\/:*?"<>|]/g, '-');
            try { await S.insert('documentos', { entidad_id: ent.id, equipo_id: eq.id, carpeta: 'mto_correctivo', subcarpeta: 'EVIDENCIA FOTOGRÁFICA', nombre: nom, archivo: path, mime: 'image/jpeg', tamano: blob.size, fecha_documento: v.fecha, visible_cliente: true, firmado: false }); } catch (er) { console.warn(er); }
            nuevas.push({ archivo: path, nombre: nom, desc: x.desc || '' });
          }
          fotosN.length = 0; fotosV.push(...nuevas); datos.fotos = fotosV.map((x) => ({ archivo: x.archivo, nombre: x.nombre, desc: x.desc || '' }));
        }
        if (tipo === 'correctivo') Object.assign(datos, { fecha_reporte: v.fecha_reporte, fecha_cierre: v.fecha, horas: v.horas, falla: v.falla, diagnostico: v.diagnostico, causa: v.causa, actividades: v.actividades_txt.split('\n').map((s) => s.trim()).filter(Boolean) });
        if (tipo === 'metrologia') Object.assign(datos, { mediciones: v.mediciones, laboratorio: v.laboratorio, certificado: v.certificado, magnitud: v.magnitud, resultado: v.resultado, proxima: v.proxima });
        if (tipo !== 'metrologia') Object.assign(datos, { valoracion: v.valoracion, repuestos: repLeer(mm.body, 'repuestos'), recibe_nombre: v.recibe_nombre, recibe_cargo: v.recibe_cargo });
        if (tipo !== 'metrologia' && fRecibe) datos.firma_recibe_fecha = recibeNueva || !d.firma_recibe_fecha ? new Date().toISOString() : d.firma_recibe_fecha;
        if (tipo !== 'metrologia' && v.firmar_digital && !fRealizo) { toast('Para firmar digitalmente capture la firma de quien realizó (o regístrela en “Mi empresa y firma”).', true); return false; }
        let numReg = null;
        if (!m && serieN) {
          numReg = await A.CONS.registrar({ serie: serieN, numero: v.numero, sugerido, entidad_id: ent.id, equipo_id: eq.id, fecha: v.fecha,
            observacion: `${titulo} · ${eq.nombre}${v.observaciones ? ' · ' + v.observaciones.slice(0, 160) : ''}` });
          v.numero = numReg.numero;
        }
        const firmar = tipo !== 'metrologia' && v.firmar_digital;
        const reg = { entidad_id: ent.id, equipo_id: eq.id, tipo, numero: v.numero, fecha: v.fecha, datos, firma_recibe: fRecibe, firma_realizo: firmar ? fRealizo : null };
        if (firmar) datos.firma_digital = await A.firmarDigital(reg);
        let guardado;
        try { guardado = m ? await S.update('mantenimientos', m.id, reg) : await S.insert('mantenimientos', reg); }
        catch (e) { if (numReg) await A.CONS.liberar(numReg); throw e; }
        if (numReg) await A.CONS.vincular(numReg, 'mantenimientos', guardado.id);
        // actualizar el equipo y el cronograma
        const cambios = {};
        if (tipo === 'preventivo') { cambios.fecha_ult_mto = v.fecha; cambios.fecha_prox_mto = CAT.PERIODICIDAD[v.frecuencia] ? UI.sumarMeses(v.fecha, CAT.PERIODICIDAD[v.frecuencia]) : null; }
        if (tipo === 'metrologia') { cambios.fecha_ult_metro = v.fecha; cambios.fecha_prox_metro = v.proxima || null; if (v.resultado === 'No conforme') cambios.estado = 'Fuera de servicio'; }
        if (tipo !== 'metrologia' && eq.estado !== 'Dado de baja') cambios.estado = v.valoracion.includes('No usar, retirar del servicio') ? 'Fuera de servicio' : v.valoracion.includes('Equipo queda en funcionamiento') ? 'Activo' : eq.estado;
        await S.update('equipos', eq.id, cambios);
        if (!m && tipo !== 'correctivo') await A.marcarCrono(eq, tipo === 'metrologia' ? 'metrologia' : 'mantenimiento', v.fecha);
        if (cert) {
          const path = `${ent.id}/${eq.id}/metrologia/${Date.now()}-${cert.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_')}`;
          await S.upload(path, cert);
          await S.insert('documentos', { entidad_id: ent.id, equipo_id: eq.id, carpeta: 'metrologia', nombre: `Certificado ${v.certificado || ''} - ${cert.name}`, archivo: path, mime: cert.type, tamano: cert.size, fecha_documento: v.fecha, fecha_vencimiento: v.proxima || null, visible_cliente: true });
        }
        if (alGuardar) { try { await alGuardar(guardado); } catch (e) { console.warn(e); } }
        toast('Reporte guardado. Hoja de vida y cronograma actualizados.');
        A.recargar();
        A.verMto(guardado, { ...eq, ...cambios }, ent, cons);
      } }],
    });
  };

  // ------------------------------------------------------------ Actas
  // (A.formActa es el acta de comité FAR-013 en comites.js)
  // v238 · firma recibida desde el celular (firmas_remotas con pos.acta): se vuelve a generar el acta con la firma de quien recibe en la carpeta de cada equipo
  // v277 · fotos de soporte de las actas de baja y entrega: van al final del PDF del acta (las actas sin fotos no cambian)
  A.actaConFotos = async (blob, tipo, a, ent, eqs) => (a?.fotos || []).length ? FMT.anexarFotos(blob, a.fotos, `EVIDENCIA FOTOGRÁFICA · ACTA DE ${tipo === 'baja' ? 'BAJA' : 'ENTREGA'} No. ${a.numero || ''}`, [ent?.razon_social || '', (eqs || []).map((e) => `${e.nombre || ''} ${e.codigo_inv || ''}`.trim()).join(' · ').slice(0, 120)]) : blob;
  A.aplicarFirmaActa = async (x) => {
    const tipo = x.pos.acta, doc = await S.get('documentos', x.documento_id); if (!doc) return true;
    const ent = await S.get('entidades', doc.entidad_id); const docs = await S.list('documentos', { entidad_id: doc.entidad_id, carpeta: 'acta_' + tipo });
    const hermanos = docs.filter((d) => d.nombre === doc.nombre); const a0 = doc.firma_info?.acta || {};
    const ids = a0.equipos?.length ? a0.equipos : hermanos.map((d) => d.equipo_id); const eqs = (await S.list('equipos', { entidad_id: doc.entidad_id })).filter((e) => ids.includes(e.id));
    const fm = x.firmante || {}, fecha = String(x.firmado_at || new Date().toISOString()).slice(0, 10);
    const a = { ...a0, tipo, numero: a0.numero || (doc.nombre.match(/No\.\s*([\w-]+)/i) || [])[1] || '', fecha: a0.fecha || doc.fecha_documento || fecha, recibe_nombre: fm.nombre || a0.recibe_nombre || '', recibe_cargo: fm.cargo || a0.recibe_cargo || '', recibe_cedula: fm.cedula || '', recibe_fecha: fecha, firma_recibe: x.firma, firma_recibe_via: 'celular' };
    const blob = await A.actaConFotos(await FMT.acta({ tipo, a: { ...a, equipos: eqs.map((e) => ({ ...e, ...(a0.datos_eq?.[e.id] || {}) })) }, ent, firma: typeof st.firma === 'string' && st.firma.startsWith('data:') ? st.firma : undefined }), tipo, a, ent, eqs);
    const fi = { ...(doc.firma_info || {}), acta: { ...a, equipos: ids }, modificado: { por: st.perfil?.usuario, fecha: new Date().toISOString(), via: 'firma en celular' } };
    for (const d of hermanos) {
      const path = `${doc.entidad_id}/${d.equipo_id}/acta_${tipo}/${Date.now()}-${String(doc.nombre).replace(/[^\w.-]+/g, '_')}`; await S.upload(path, blob);
      await S.update('documentos', d.id, { archivo: path, tamano: blob.size, firmado: true, firma_info: fi, versiones: [...(d.versiones || []), { archivo: d.archivo, fecha: d.updated_at || d.created_at }] });
    }
    S.log('FIRMA', 'documentos', doc.id, `Recibe (celular): ${fm.nombre || ''} · ${doc.nombre}`); return true;
  };
  A.formActaEq = async ({ ent, eq, tipo, doc = null }) => {
    const [eqs, docs] = await Promise.all([S.list('equipos', { entidad_id: ent.id }, 'codigo_inv'), S.list('documentos', { entidad_id: ent.id, carpeta: 'acta_' + tipo })]);
    // v226 · modificar un acta ya generada: mismos documentos (uno por equipo del acta), se vuelve a generar el PDF y se guarda la versión anterior
    const hermanos = doc ? docs.filter((d) => d.nombre === doc.nombre) : [];
    const a0 = doc ? (doc.firma_info?.acta || {}) : {};
    const MOTIVO = 'Este equipo biomédico no está apto para seguir funcionando, por tanto, se debe sacar del servicio y reemplazarlo por otro de mejores o iguales condiciones.';
    const numero = doc ? (a0.numero || (doc.nombre.match(/No\.\s*([\w-]+)/i) || [])[1] || '') : (await A.CONS.siguiente('actas')) || String(new Set(docs.map((d) => d.nombre)).size + 1).padStart(4, '0');
    const idsSel = doc ? (a0.equipos?.length ? a0.equipos : hermanos.map((d) => d.equipo_id)) : eq ? [eq.id] : [];
    let fRecibe = a0.firma_recibe || null;
    const fotosV = (a0.fotos || []).map((x) => ({ ...x })), fotosN = [];
    // datos de los equipos tal como salen en el acta (se pueden corregir solo para el acta; el inventario no cambia)
    const datosEq = { ...(a0.datos_eq || {}) };
    const CAMPOS = [['codigo_inv', 'Código'], ['nombre', 'Equipo'], ['marca', 'Marca'], ['modelo', 'Modelo'], ['serie', 'Serie']];
    const filaEq = (e) => ({ ...e, ...(datosEq[e.id] || {}) });
    const etq = (e) => `${e.codigo_inv} · ${e.nombre}`;
    modal({
      titulo: doc ? `Modificar ${tipo === 'baja' ? 'acta de baja' : 'acta de entrega'} No. ${numero}` : tipo === 'baja' ? 'Generar acta de baja' : 'Generar acta de entrega', size: 'wide',
      cuerpo: `<form class="form" onsubmit="return false">${doc ? `<p class="muted" style="font-size:.85rem;margin:0 0 8px">Se vuelve a generar el PDF del acta con los cambios y la firma, en la carpeta de ${hermanos.length} equipo(s). La versión anterior queda guardada en el historial del documento.</p>` : ''}<div class="fields">${f.input('numero', 'Acta No.', numero, doc ? { attrs: 'readonly' } : {})}${f.input('fecha', 'Fecha', a0.fecha || doc?.fecha_documento || UI.hoy(), { type: 'date' })}
        ${tipo === 'entrega' ? f.input('servicio', 'Servicio que recibe', a0.servicio || '') : ''}${f.input('recibe_nombre', 'Recibe: nombre', doc ? a0.recibe_nombre ?? ent.representante ?? '' : ent.representante || '')}${f.input('recibe_cargo', 'Recibe: cargo', a0.recibe_cargo || '')}</div>
        ${f.checks('equipos', 'Equipos incluidos en el acta', eqs.filter((e) => e.estado !== 'Dado de baja' || idsSel.includes(e.id)).map(etq), eqs.filter((e) => idsSel.includes(e.id)).map(etq))}
        <div class="field full"><span class="lbl">Datos de los equipos en el acta <span class="muted" style="font-weight:400">(corríjalos aquí si es necesario; solo cambian en el acta, no en el inventario)</span></span><div class="tbl-wrap" data-eqtab></div></div>
        ${tipo === 'baja' ? f.area('motivo', 'Motivo de la baja (por qué se da de baja)', a0.motivo || MOTIVO, { rows: 4 }) : ''}
        ${f.area('observaciones', 'Observaciones (opcional · se imprimen en el acta)', a0.observaciones || '', { rows: 3, ph: 'Ej.: el equipo se entrega con su cargador y manual; se retira para disposición final…' })}
        <fieldset><legend>Fotos de soporte (opcional)</legend><p class="muted" style="font-size:.84rem;margin:0 0 6px">Fotos del equipo${tipo === 'baja' ? ' que se da de baja (estado, placa, daño)' : ' que se entrega (estado, placa, accesorios)'}. Salen al final del PDF del acta, con su descripción.</p>
          <div class="mto-fotos" data-afotos></div><div class="actions"><label class="btn sm">${I.subir} Cargar fotos<input type="file" accept="image/*" multiple hidden data-afin></label><label class="btn sm">📷 Tomar foto<input type="file" accept="image/*" capture="environment" hidden data-afin></label></div></fieldset>
        <div class="grid2">${firmaBtn('Firma de quien recibe (dibujar en pantalla o subir la imagen)', fRecibe)}</div></form>`,
      alAbrir: (mm) => {
        firmaBind(mm.body, null, (i, dd) => { fRecibe = dd; }, { titulos: ['Firma de quien recibe'], actual: [fRecibe] });
        const tab = mm.body.querySelector('[data-eqtab]');
        const pintar = () => { const marcados = [...mm.body.querySelectorAll('[name=equipos]:checked')].map((c) => c.value); const sel = eqs.filter((e) => marcados.includes(etq(e)));
          tab.innerHTML = sel.length ? `<table class="tbl"><thead><tr>${CAMPOS.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${sel.map((e) => { const r = filaEq(e); return `<tr>${CAMPOS.map(([k]) => `<td><input data-ef="${e.id}|${k}" value="${h(r[k] ?? '')}" style="width:100%;min-width:90px"></td>`).join('')}</tr>`; }).join('')}</tbody></table>` : '<span class="muted">Marque los equipos del acta.</span>'; };
        tab.addEventListener('input', (ev) => { const [id, k] = (ev.target.dataset.ef || '').split('|'); if (!id) return; datosEq[id] = { ...(datosEq[id] || {}), [k]: ev.target.value }; });
        mm.body.querySelectorAll('[name=equipos]').forEach((c) => c.addEventListener('change', pintar)); pintar();
        const fbox = mm.body.querySelector('[data-afotos]');
        const leerDesc = () => fbox.querySelectorAll('[data-adesc]').forEach((i) => { const k = i.dataset.adesc; const o = (k[0] === 'v' ? fotosV : fotosN)[+k.slice(1)]; if (o) o.desc = i.value.trim(); });
        const pintarF = async () => {
          const urls = await Promise.all(fotosV.map(async (p) => { try { return URL.createObjectURL(await S.fileBlob(p.archivo)); } catch { return ''; } }));
          const fig = (src, x, k) => `<figure><img src="${src}" alt="${h(x.desc || 'Foto de soporte')}"><button type="button" class="icon-btn bad" data-aq="${k}" aria-label="Quitar foto">${I.x}</button><input data-adesc="${k}" value="${h(x.desc || '')}" placeholder="Descripción (ej. placa, estado, daño)" aria-label="Descripción de la foto"></figure>`;
          fbox.innerHTML = [...fotosV.map((x, i) => fig(urls[i], x, 'v' + i)), ...fotosN.map((x, i) => fig(x.dataURL, x, 'n' + i))].join('') || '<span class="muted">Sin fotos.</span>';
          fbox.querySelectorAll('[data-aq]').forEach((b) => { b.onclick = () => { leerDesc(); const k = b.dataset.aq; (k[0] === 'v' ? fotosV : fotosN).splice(+k.slice(1), 1); pintarF(); }; });
        };
        mm.leerDescActa = leerDesc;
        mm.body.querySelectorAll('[data-afin]').forEach((inp) => { inp.onchange = async () => { leerDesc(); for (const fl of inp.files) { if (!/^image\//.test(fl.type)) continue; fotosN.push({ nombre: fl.name, dataURL: await UI.reducirImagen(fl, 1400, 'image/jpeg'), desc: '' }); } inp.value = ''; pintarF(); }; });
        pintarF();
      },
      acciones: [{ t: 'Cancelar' }, { t: doc ? 'Guardar cambios' : 'Generar y guardar', cls: 'pri', fn: async (mm) => {
        const v = leer(mm.body); const sel = eqs.filter((e) => v.equipos.includes(etq(e)));
        if (!sel.length) { toast('Seleccione al menos un equipo', true); return false; }
        const selPDF = sel.map(filaEq);
        // fotos nuevas: se suben una vez y quedan en el acta (firma_info.acta.fotos)
        mm.leerDescActa?.();
        for (const [i, x] of fotosN.entries()) {
          const fb = await (await fetch(x.dataURL)).blob(); const path = `${ent.id}/general/actas_${tipo}_fotos/${Date.now()}-foto${i + 1}.jpg`;
          await S.upload(path, new Blob([fb], { type: 'image/jpeg' })); fotosV.push({ archivo: path, nombre: x.nombre, desc: x.desc || '' });
        }
        fotosN.length = 0;
        const fotos = fotosV.map((x) => ({ archivo: x.archivo, nombre: x.nombre || '', desc: x.desc || '' }));
        const datosActa = () => ({ tipo, numero: v.numero, fecha: v.fecha, servicio: v.servicio || '', recibe_nombre: v.recibe_nombre || '', recibe_cargo: v.recibe_cargo || '', motivo: v.motivo || '', observaciones: v.observaciones || '', equipos: sel.map((e) => e.id), datos_eq: Object.fromEntries(sel.filter((e) => datosEq[e.id]).map((e) => [e.id, datosEq[e.id]])), firma_recibe: fRecibe || null, ...(fotos.length ? { fotos } : {}) });
        if (doc) {
          v.numero = numero;
          const blob = await A.actaConFotos(await FMT.acta({ tipo, a: { ...v, equipos: selPDF, firma_recibe: fRecibe }, ent, firma: typeof st.firma === 'string' && st.firma.startsWith('data:') ? st.firma : undefined }), tipo, { numero, fotos }, ent, selPDF);
          const fi = { ...(doc.firma_info || {}), acta: datosActa(), modificado: { por: st.perfil?.usuario, fecha: new Date().toISOString() } };
          for (const e of sel) {
            const d = hermanos.find((x) => x.equipo_id === e.id);
            if (d) {
              const path = `${ent.id}/${e.id}/acta_${tipo}/${Date.now()}-${String(doc.nombre).replace(/[^\w.-]+/g, '_')}`; await S.upload(path, blob);
              await S.update('documentos', d.id, { archivo: path, tamano: blob.size, fecha_documento: v.fecha, firmado: true, firma_info: fi, versiones: [...(d.versiones || []), { archivo: d.archivo, fecha: d.updated_at || d.created_at }] });
            } else {
              const nd = await A.guardarPDF({ blob, nombre: doc.nombre, entidad_id: ent.id, equipo_id: e.id, carpeta: 'acta_' + tipo });
              if (nd?.id) await S.update('documentos', nd.id, { firma_info: fi });
            }
            if (tipo === 'baja' && e.estado !== 'Dado de baja') await S.update('equipos', e.id, { estado: 'Dado de baja' });
          }
          S.log('MODIFICA', 'documentos', doc.id, `Acta de ${tipo} No. ${numero}${fRecibe ? ' · con firma de quien recibe' : ''}`);
          toast('Acta actualizada'); A.recargar(); UI.verPDF({ titulo: doc.nombre, blob, nombre: doc.nombre });
          return;
        }
        const numReg = await A.CONS.registrar({ serie: 'actas', numero: v.numero, sugerido: numero, entidad_id: ent.id, equipo_id: sel.length === 1 ? sel[0].id : null, fecha: v.fecha,
          observacion: `Acta de ${tipo} · ${sel.map((e) => `${e.nombre} ${e.codigo_inv}`).join(', ').slice(0, 200)}` });
        v.numero = numReg.numero;
        const blob = await A.actaConFotos(await FMT.acta({ tipo, a: { ...v, equipos: selPDF, firma_recibe: fRecibe }, ent, firma: typeof st.firma === 'string' && st.firma.startsWith('data:') ? st.firma : undefined }), tipo, { numero: v.numero, fotos }, ent, selPDF);
        const nombre = `Acta de ${tipo} No. ${v.numero} - ${UI.fecha(v.fecha)}.pdf`;
        const fiNuevo = { acta: { ...datosActa(), numero: v.numero } };
        for (const e of sel) {
          const nd = await A.guardarPDF({ blob, nombre, entidad_id: ent.id, equipo_id: e.id, carpeta: 'acta_' + tipo });
          if (nd?.id) await S.update('documentos', nd.id, { firma_info: fiNuevo }).catch(() => {});
          if (tipo === 'baja') await S.update('equipos', e.id, { estado: 'Dado de baja' });
        }
        toast(`Acta guardada en la carpeta de ${sel.length} equipo(s)`); A.recargar();
        UI.verPDF({ titulo: nombre, blob, nombre });
      } }],
    });
  };

  // =================================================================== COMERCIAL
  A.consecutivoCC = (lista) => { const n = lista.filter((x) => String(x.numero || '').endsWith('-' + anioAct)).map((x) => parseInt(String(x.numero).split('-')[0], 10)).filter((x) => !isNaN(x)); return `${String((n.length ? Math.max(...n) : 0) + 1).padStart(5, '0')}-${anioAct}`; };
  const totalItems = (items) => (items || []).reduce((s, i) => s + (Number(i.cantidad) || 0) * (Number(i.valor) || 0), 0);
  A.listaComercial = async (el, tipo, entidadId = null) => {
    const tabla = tipo === 'cotizaciones' ? 'cotizaciones' : 'cobros';
    const filtros = entidadId ? { entidad_id: entidadId } : {}; if (tabla === 'cobros') filtros.tipo = tipo;
    const [lista, ents] = await Promise.all([S.list(tabla, filtros, '-fecha'), entidadId ? Promise.resolve([]) : S.list('entidades', {}, 'razon_social')]);
    const en = (id) => ents.find((e) => e.id === id)?.razon_social || '—';
    const nom = { cotizaciones: 'Cotizaciones', cuenta_cobro: 'Cuentas de cobro', factura: 'Facturas' }[tipo];
    const tot = (x) => (tipo === 'factura' ? Number(x.total) || 0 : tipo === 'cotizaciones' ? A.totalCot(x) : totalItems(x.items));
    const est = (e) => `<span class="pill ${['Aprobada', 'Pagada'].includes(e) ? 'ok' : ['Rechazada', 'Anulada'].includes(e) ? 'bad' : e === 'Enviada' ? 'acc' : 'warn'}">${h(e)}</span>`;
    el.innerHTML = `<section class="panel"><header><h2>${nom}</h2>${esProp() ? `<button class="btn pri" data-act="nuevoCom">${I.mas} ${tipo === 'cotizaciones' ? 'Nueva cotización' : tipo === 'factura' ? 'Registrar factura' : 'Nueva cuenta de cobro'}</button>` : ''}</header>
      ${lista.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Número</th><th>Fecha</th>${entidadId ? '' : '<th>Entidad</th>'}<th>${tipo === 'cotizaciones' ? 'Validez' : 'Concepto'}</th><th class="r">Total</th><th>Estado</th><th></th></tr></thead><tbody>
        ${lista.map((x) => `<tr class="clic" data-act="verCom" data-id="${x.id}"><td class="mono">${h(x.numero)}${tipo === 'factura' ? `<br><span class="pill" style="font-family:inherit;font-size:.72rem">${h(A.docFact(x))}</span>` : ''}</td><td class="num">${UI.fecha(x.fecha)}</td>${entidadId ? '' : `<td>${h(en(x.entidad_id))}</td>`}<td class="muted">${tipo === 'cotizaciones' ? `${x.validez_dias || 30} días` : h((x.concepto || '').slice(0, 70))}</td><td class="r num"><b>${PDF.pesos(tot(x))}</b></td><td>${est(x.estado)}</td>
          <td><div class="row-actions"><button class="icon-btn" data-act="verCom" data-id="${x.id}" aria-label="Ver PDF" title="${tipo === 'cotizaciones' ? 'Cotización para el cliente: equipos y servicios, valor total y forma de pago' : 'Ver PDF'}">${I.pdf}</button>${tipo === 'cotizaciones' && esProp() ? `<button class="icon-btn" data-act="verCom" data-id="${x.id}" data-detalle="1" aria-label="Detalle con valores (solo usted)" title="Detalle con valores unitarios (solo usted)">${I.ojo}</button>` : ''}${esProp() ? `${tipo === 'cotizaciones' && x.estado === 'Aprobada' ? `<button class="btn sm" data-act="convertir" data-id="${x.id}">Cuenta de cobro</button>` : ''}<button class="icon-btn" data-act="editCom" data-id="${x.id}" aria-label="Editar">${I.edit}</button><button class="icon-btn bad" data-act="delCom" data-id="${x.id}" aria-label="Eliminar">${I.del}</button>` : ''}</div></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">Sin registros.</div>'}</section>`;
    const reg = (id) => lista.find((x) => x.id === id);
    A.acts({
      nuevoCom: () => A.formComercial(tipo, null, entidadId),
      editCom: (d) => A.formComercial(tipo, reg(d.id), entidadId),
      delCom: async (d) => { const x = reg(d.id); if (await confirmar(`¿Eliminar ${x.numero}?`)) { await S.remove(tabla, x.id); if (x.archivo) { try { await S.removeFile(x.archivo); } catch {} } A.recargar(); } },
      convertir: async (d) => { const c = reg(d.id); const todos = await S.list('cobros', { tipo: 'cuenta_cobro' }); A.formComercial('cuenta_cobro', { entidad_id: c.entidad_id, numero: A.consecutivoCC(todos), fecha: UI.hoy(), concepto: `Servicios según cotización ${c.numero}.`, items: await A.itemsCot(c), estado: 'Pendiente', _nuevo: true }, entidadId); },
      verCom: async (d) => {
        const x = reg(d.id); const ent = await S.get('entidades', x.entidad_id);
        if (tipo === 'factura') {
          if (!x.archivo) return toast('Esta factura no tiene PDF adjunto', true);
          const b = await S.fileBlob(x.archivo); if (!b) return toast('El archivo no está disponible', true);
          const dl = A.docFact(x); return UI.verPDF({ titulo: `${dl} ${x.numero}`, blob: b, nombre: `${dl.replace(/\s+/g, '_')}_${x.numero}.pdf` });
        }
        const detalle = tipo === 'cotizaciones' && esProp() && !!d.detalle;
        const its = tipo === 'cotizaciones' ? (esProp() ? await A.itemsCot(x) : x.items || []) : [];
        const listado = its.filter((i) => String(i.descripcion || '').trim()).map((i) => ({ descripcion: i.descripcion, cantidad: i.cantidad }));
        const blob = tipo === 'cotizaciones' ? PDF.cotizacion({ c: detalle ? { ...x, items: its } : { ...x, items: [], listado, total: A.totalCot(x), subtotal: x.subtotal ?? totalItems(its) }, ent, emp: st.emp, fmt: st.fmt.cotizacion, firma: st.firma, detalle }).output('blob') : await FMT.cuentaCobro({ cc: x, ent });
        S.log('CONSULTA', tabla, x.id, x.numero);
        UI.verPDF({ titulo: tipo === 'cotizaciones' ? `${x.numero}${detalle ? ' · detalle (solo propietario)' : ' · versión cliente'}` : x.numero, blob, nombre: `${x.numero}${tipo === 'cotizaciones' && !detalle && esProp() ? '_cliente' : ''}.pdf` });
      },
    });
  };

  // v221 · consecutivo automático de los documentos elaborados en Facturas: COT / FV / CS / OS - AAAA - NNN
  A.docFact = (x) => { const d = x?.items?.doc; if (d) return d; const n = String(x?.numero || '').toUpperCase(); return n.startsWith('COT-') ? 'Cotización' : n.startsWith('CS-') ? 'Cuenta de servicios' : n.startsWith('OS-') ? 'Orden de servicio' : 'Factura'; };
  A.PREF_DOC = { 'Cotización': 'COT', 'Factura de venta': 'FV', 'Cuenta de servicios': 'CS', 'Orden de servicio': 'OS' };
  A.numerosFactura = async () => { const [a, b] = await Promise.all([S.list('cobros', { tipo: 'factura' }).catch(() => []), S.list('cotizaciones').catch(() => [])]); return [...a.map((r) => ({ id: r.id, n: r.numero, t: 'cobros' })), ...b.map((r) => ({ id: r.id, n: r.numero, t: 'cotizaciones' }))]; };
  A.consecFactura = (doc, fecha, nums) => {
    const pre = `${A.PREF_DOC[doc] || 'DOC'}-${String(fecha || UI.hoy()).slice(0, 4)}-`;
    const usados = nums.map((r) => String(r.n || '').trim().toUpperCase()).filter((n) => n.startsWith(pre)).map((n) => parseInt(n.slice(pre.length), 10)).filter((n) => !isNaN(n));
    return pre + String((usados.length ? Math.max(...usados) : 0) + 1).padStart(3, '0');
  };
  A.formComercial = async (tipo, x = null, entidadId = null) => {
    const ents = await S.list('entidades', {}, 'razon_social');
    const tabla = tipo === 'cotizaciones' ? 'cotizaciones' : 'cobros';
    const nuevo = !x || x._nuevo;
    let numero = x?.numero;
    const sugeridoCC = tipo === 'cuenta_cobro' && nuevo ? (await A.CONS.siguiente('cuenta_cobro')) : null;
    if (sugeridoCC && (!numero || x?._nuevo)) numero = sugeridoCC;
    if (!numero) { const todos = await S.list(tabla, tabla === 'cobros' ? { tipo } : {}); numero = tipo === 'factura' ? '' : tipo === 'cuenta_cobro' ? (await A.CONS.siguiente('cuenta_cobro')) || A.consecutivoCC(todos) : A.consecFactura('Cotización', UI.hoy(), await A.numerosFactura()); }
    let archivo = null;
    let numsFact = [], autoNum = null;
    if (tipo === 'factura' && nuevo && !numero) { numsFact = await A.numerosFactura(); numero = autoNum = A.consecFactura('Cotización', UI.hoy(), numsFact); }
    if (tipo === 'cotizaciones' && x && !x._nuevo) x = { ...x, items: await A.itemsCot(x) };
    // formas de pago de la cotización: se escriben como primera línea de las condiciones comerciales
    const FORMAS_PAGO = [
      { k: '50y50', n: '50% anticipo y 50% contra entrega' },
      { k: 'mensual', n: 'Cuotas mensuales', c: 12 },
      { k: 'bimestral', n: 'Cuotas cada dos meses (bimestral)', c: 6 },
      { k: 'unico', n: 'Pago único contra entrega' },
      { k: 'libre', n: 'Otra (escribirla en el texto)' },
    ];
    const formaDe = (txt) => {
      const l = (String(txt || '').split('\n').find((r) => /^forma de pago/i.test(r.trim())) || '').toLowerCase();
      if (!l) return { k: 'libre' };
      const n = Number((l.match(/(\d+)\s*cuotas/) || [])[1]) || null;
      const ini = Number(((l.match(/cuota inicial de \$?\s*([\d.]+)/) || [])[1] || '').replace(/\./g, '')) || 0;
      if (/cada dos meses|bimestral/.test(l)) return { k: 'bimestral', n: n || 6, ini };
      if (/mensual/.test(l)) return { k: 'mensual', n: n || 12, ini };
      if (/50\s*%/.test(l)) return { k: '50y50' };
      if (/único|unico/.test(l)) return { k: 'unico' };
      return { k: 'libre' };
    };
    const lineaPago = (k, n, total, ini = 0) => {
      const p = (v) => PDF.pesos(Math.round(v));
      ini = Math.min(Math.max(0, Math.round(Number(ini) || 0)), total || Infinity);
      if (ini && (k === 'mensual' || k === 'bimestral')) return `Forma de pago: cuota inicial de ${p(ini)} y ${n} cuotas ${k === 'mensual' ? 'mensuales' : 'cada dos meses (bimestrales)'}${total ? ` de ${p((total - ini) / n)} cada una` : ''}.`;
      if (k === '50y50') return `Forma de pago: 50% de anticipo${total ? ` (${p(total / 2)})` : ''} y 50% contra entrega del informe${total ? ` (${p(total - Math.round(total / 2))})` : ''}.`;
      if (k === 'mensual') return `Forma de pago: ${n} cuotas mensuales${total ? ` de ${p(total / n)} cada una` : ''}.`;
      if (k === 'bimestral') return `Forma de pago: ${n} cuotas cada dos meses (bimestrales)${total ? ` de ${p(total / n)} cada una` : ''}.`;
      if (k === 'unico') return `Forma de pago: pago único${total ? ` de ${p(total)}` : ''} contra entrega del informe.`;
      return null;
    };
    const objetoDe = (entId) => String(st.fmt.cotizacion?.objeto ?? CAT.FORMATOS.cotizacion.objeto ?? '').replaceAll('{ENTIDAD}', ents.find((e) => e.id === entId)?.razon_social?.toUpperCase() || 'SU INSTITUCIÓN');
    const itemsCols = [{ k: 'descripcion', ph: 'Descripción del servicio o producto', w: '3fr' }, { k: 'cantidad', ph: 'Cant.', type: 'number', w: '.6fr' }, { k: 'valor', ph: 'Valor unitario', type: 'number', w: '1fr' }];
    // v217 · en Facturas: elaborar en el gestor una cotización / factura con formato comercial (ítems, IVA, condiciones) y datos de IBCOL
    if (tipo === 'factura' && x?.id && !x._nuevo) x = (await S.get('cobros', x.id).catch(() => null)) || x;
    const docIB = (() => {
      const E = st.emp || {}, d0 = x?.items && !Array.isArray(x.items) && x.items.lineas ? x.items : null;
      const noIva = /no responsable|no.?iva|simplificado/i.test(E.regimen || '');
      const condDef = [{ k: 'Garantía', v: '3 meses sobre el servicio prestado' }, { k: 'Forma de pago', v: '50% anticipo, 50% contra entrega' }, { k: 'Flete', v: 'No aplica' },
        { k: `${E.banco || 'Banco'} Cta. ${E.tipo_cuenta || ''} No`, v: [E.numero_cuenta, E.cobro_titular || E.nombre].filter(Boolean).join(' · ') }, { k: 'Validez de la oferta', v: '30 días hábiles' }, { k: 'Tiempo de entrega', v: 'Según cronograma acordado con la entidad' }];
      const o = { modo: d0 ? 'elaborar' : (nuevo ? 'elaborar' : 'adjuntar'), doc: d0?.doc || 'Cotización', lineas: d0?.lineas?.length ? d0.lineas.map((l) => ({ ...l })) : [{ codigo: '', descripcion: '', cantidad: 1, unitario: '', desc: 0, iva: noIva ? 0 : 19 }],
        cond: d0?.cond ? d0.cond.map((c) => ({ ...c })) : condDef, nota: d0?.nota ?? '', atencion: d0?.atencion || '', firmar: d0?.firmar ?? true, firmaImg: d0?.firma_img || (() => { if (d0) return ''; try { return localStorage.getItem('ibcol_firma_fact') || ''; } catch { return ''; } })(),
        elaboro: d0?.elaboro || { nombre: E.responsable || '', cargo: E.cargo || 'Ingeniera Biomédica', email: E.email || '', telefono: [E.telefono, E.telefono2].filter(Boolean).join(' - ') }, ivaDef: noIva ? 0 : 19 };
      const calc = (l) => { const br = (Number(l.cantidad) || 0) * (Number(l.unitario) || 0), ds = Number(l.desc) || 0, b = br - ds; return { br, ds, b, iv: Math.round(b * (Number(l.iva) || 0)) / 100 }; };
      o.total = () => o.lineas.reduce((t, l) => { const c = calc(l); return t + c.b + c.iv; }, 0);
      const filaL = (l, i) => `<tr data-ln="${i}">${[['codigo', 'Código', 'text', 70], ['descripcion', 'Descripción *', 'text', 230], ['cantidad', 'Cant.', 'number', 55], ['unitario', 'Vr. unitario', 'number', 95], ['desc', 'Valor desc.', 'number', 80], ['iva', 'IVA %', 'number', 50]].map(([k, ph, t, wd]) => `<td style="padding:2px"><input data-lk="${k}" type="${t}" value="${h(l[k] ?? '')}" placeholder="${ph}" aria-label="${ph}" style="width:100%;min-width:${wd}px" ${t === 'number' ? 'step="any"' : ''}></td>`).join('')}<td class="num" data-lt style="white-space:nowrap">${PDF.pesos(calc(l).b + calc(l).iv)}</td><td><button type="button" class="btn sm" data-lq="${i}" aria-label="Quitar línea">✕</button></td></tr>`;
      o.tabla = () => `<div class="tbl-wrap"><table class="tbl" style="font-size:.82rem"><thead><tr><th>Código</th><th>Descripción</th><th>Cantidad</th><th>Vr. unitario</th><th>Valor desc.</th><th>IVA %</th><th>Vr. total</th><th></th></tr></thead><tbody>${o.lineas.map(filaL).join('')}</tbody></table></div>`;
      o.condHTML = () => o.cond.map((c, i) => `<div class="fields" data-cn="${i}" style="grid-template-columns:1fr 2fr auto;margin-bottom:4px"><input data-ck="k" value="${h(c.k)}" aria-label="Condición" placeholder="Condición (ej. Garantía)"><input data-ck="v" value="${h(c.v)}" aria-label="Valor de la condición" placeholder="Valor"><button type="button" class="btn sm" data-cq="${i}" aria-label="Quitar condición">✕</button></div>`).join('');
      o.html = () => `<fieldset class="field full"><legend>Documento de la factura</legend>
        <div class="actions"> <label style="display:inline-flex;align-items:center;gap:6px;margin-right:18px;font-weight:600"><input type="radio" name="fmodo" value="elaborar" ${o.modo === 'elaborar' ? 'checked' : ''}> Elaborar en el gestor (formato con logo y datos de IBCOL)</label> <label style="display:inline-flex;align-items:center;gap:6px;font-weight:600"><input type="radio" name="fmodo" value="adjuntar" ${o.modo === 'adjuntar' ? 'checked' : ''}> Adjuntar el PDF de la factura electrónica</label></div>
        <div data-felab ${o.modo === 'elaborar' ? '' : 'hidden'}>
          <div class="fields" style="margin-top:6px">${f.sel('doc_tipo', 'Tipo de documento', ['Cotización', 'Factura de venta', 'Cuenta de servicios', 'Orden de servicio'], o.doc)}${f.input('atencion', 'Atención (opcional)', o.atencion)}</div>
          <div class="lbl" style="margin-top:8px">Ítems</div><div data-ftab>${o.tabla()}</div><div class="actions" style="margin-top:4px"><button type="button" class="btn sm" data-la>${I.mas} Línea</button><button type="button" class="btn sm" data-lcat>${I.mas} Del inventario de precios</button><span class="muted" data-ftot style="margin-left:auto;font-weight:600"></span></div>
          <div class="lbl" style="margin-top:10px">Condiciones comerciales</div><div data-fcond>${o.condHTML()}</div><button type="button" class="btn sm" data-ca>${I.mas} Condición</button>
          <div class="fields" style="margin-top:8px">${f.area('nota', 'Nota (opcional)', o.nota, { rows: 2, full: true })}</div>
          <div class="fields">${f.input('el_nombre', 'Elaboró', o.elaboro.nombre)}${f.input('el_cargo', 'Cargo', o.elaboro.cargo)}${f.input('el_email', 'Correo', o.elaboro.email)}${f.input('el_tel', 'Teléfono', o.elaboro.telefono)}</div>
           <div class="field" style="margin-top:6px"><span class="lbl">Firma del documento</span>
            <div class="actions" style="align-items:center"><label style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><input type="checkbox" name="firmar" ${o.firmar ? 'checked' : ''}> Incluir firma</label>
            <span data-ffprev style="display:inline-flex;align-items:center;gap:8px"></span>
            <button type="button" class="btn sm" data-ffcam>${I.firma} Cambiar firma</button><button type="button" class="btn sm" data-ffmi>Usar la de Mi empresa</button></div>
            <span class="muted" style="font-size:.8rem">Por defecto se usa la firma de Mi empresa; «Cambiar firma» permite dibujarla o cargar la imagen de quien elabora (se recuerda para las siguientes).</span></div>
          <div class="actions" style="margin-top:6px"><button type="button" class="btn sm" data-fprev>${I.pdf} Vista previa</button></div>
        </div></fieldset>`;
      o.leer = (b) => {
        o.lineas = [...b.querySelectorAll('[data-ln]')].map((tr) => Object.fromEntries([...tr.querySelectorAll('[data-lk]')].map((i) => [i.dataset.lk, i.type === 'number' ? (i.value === '' ? '' : Number(i.value)) : i.value.trim()])));
        o.cond = [...b.querySelectorAll('[data-cn]')].map((r) => ({ k: r.querySelector('[data-ck=k]').value.trim(), v: r.querySelector('[data-ck=v]').value.trim() }));
        const g = (n) => b.querySelector(`[name=${n}]`)?.value?.trim() || '';
        o.doc = g('doc_tipo') || 'Cotización'; o.atencion = g('atencion'); o.nota = g('nota'); o.firmar = !!b.querySelector('[name=firmar]')?.checked;
        o.elaboro = { nombre: g('el_nombre'), cargo: g('el_cargo'), email: g('el_email'), telefono: g('el_tel') };
        o.modo = b.querySelector('[name=fmodo]:checked')?.value || 'adjuntar'; return o;
      };
      o.datos = () => ({ doc: o.doc, atencion: o.atencion, lineas: o.lineas.filter((l) => String(l.descripcion || '').trim()), cond: o.cond.filter((c) => c.k || c.v), nota: o.nota, elaboro: o.elaboro, firmar: o.firmar, firma_img: o.firmaImg || '' });
      o.bind = (b) => {
        const tab = b.querySelector('[data-ftab]'), cn = b.querySelector('[data-fcond]'), tt = b.querySelector('[data-ftot]'), tf = b.querySelector('[name=total]');
        const recalc = () => { o.leer(b); b.querySelectorAll('[data-ln]').forEach((tr) => { const l = o.lineas[+tr.dataset.ln]; const c = calc(l); tr.querySelector('[data-lt]').textContent = PDF.pesos(c.b + c.iv); }); tt.textContent = `Total a pagar ${PDF.pesos(o.total())}`; if (o.modo === 'elaborar' && tf) tf.value = Math.round(o.total()); };
        const modo = () => { o.leer(b); b.querySelector('[data-felab]').hidden = o.modo !== 'elaborar'; b.querySelector('[data-fadj]').hidden = o.modo === 'elaborar'; if (tf) tf.readOnly = o.modo === 'elaborar'; recalc(); };
        const pintaF = () => { const fi = o.firmaImg || st.firma; b.querySelector('[data-ffprev]').innerHTML = fi ? `<img src="${fi}" alt="Firma" style="height:38px;max-width:150px;object-fit:contain;background:#fff;border:1px solid var(--line,#ddd);border-radius:6px;padding:2px"><span class="muted" style="font-size:.8rem">${o.firmaImg ? 'Firma cambiada' : 'Firma de Mi empresa'}</span>` : '<span class="muted">Sin firma registrada</span>'; b.querySelector('[data-ffmi]').style.display = o.firmaImg ? '' : 'none'; };
        pintaF();
        b.querySelectorAll('[name=fmodo]').forEach((r) => { r.onchange = modo; });
        const tituloDoc = () => { o.leer(b); const hd = b.closest('.modal')?.querySelector('h2, .modal-title, header h3'); const lb = b.querySelector('label[for=f_numero]');
          const dl = o.modo === 'elaborar' ? o.doc : 'Factura electrónica'; if (hd) hd.textContent = nuevo ? `${dl} nueva` : `${dl} ${x?.numero || ''}`; if (lb) lb.textContent = `Número ${o.modo === 'elaborar' ? (o.doc === 'Cotización' ? 'de la cotización' : o.doc === 'Factura de venta' ? 'de la factura' : 'del documento') : 'de la factura'} *`; };
        b.querySelector('[name=doc_tipo]')?.addEventListener('change', tituloDoc); b.querySelectorAll('[name=fmodo]').forEach((r) => r.addEventListener('change', tituloDoc)); tituloDoc();
        if (autoNum !== null) {
          const nIn = b.querySelector('[name=numero]'), fIn = b.querySelector('[name=fecha]'), dSel = b.querySelector('[name=doc_tipo]');
          const ayuda = document.createElement('span'); ayuda.className = 'muted'; ayuda.style.cssText = 'font-size:.78rem;display:block;margin-top:2px'; nIn.after(ayuda);
          const auto = () => { o.leer(b); if (o.modo !== 'elaborar') { if (nIn.value === autoNum) nIn.value = ''; autoNum = ''; ayuda.textContent = 'Escriba el número de la factura electrónica.'; return; } if (nIn.value && nIn.value !== autoNum) { ayuda.textContent = 'Número escrito a mano.'; return; } autoNum = A.consecFactura(o.doc, fIn.value, numsFact); nIn.value = autoNum; ayuda.textContent = 'Consecutivo automático (se guarda con el documento).'; };
          nIn.addEventListener('input', () => { ayuda.textContent = nIn.value ? (nIn.value === autoNum ? 'Consecutivo automático (se guarda con el documento).' : 'Número escrito a mano.') : ''; if (!nIn.value) { autoNum = ''; auto(); } });
          dSel?.addEventListener('change', auto); fIn?.addEventListener('change', auto); b.querySelectorAll('[name=fmodo]').forEach((r) => r.addEventListener('change', auto));
          o.autoNumero = async () => { if (!autoNum || nIn.value !== autoNum) return nIn.value; numsFact = await A.numerosFactura(); autoNum = A.consecFactura(o.doc, fIn.value, numsFact); nIn.value = autoNum; return autoNum; };
          auto();
        }
        b.querySelector('[data-felab]').addEventListener('input', recalc);
        b.querySelector('[data-felab]').addEventListener('click', async (e) => {
          const t = e.target.closest('button'); if (!t) return;
          if (t.matches('[data-la]')) { o.leer(b); o.lineas.push({ codigo: '', descripcion: '', cantidad: 1, unitario: '', desc: 0, iva: o.ivaDef }); tab.innerHTML = o.tabla(); recalc(); }
          if (t.matches('[data-lq]')) { o.leer(b); o.lineas.splice(+t.dataset.lq, 1); if (!o.lineas.length) o.lineas.push({ codigo: '', descripcion: '', cantidad: 1, unitario: '', desc: 0, iva: o.ivaDef }); tab.innerHTML = o.tabla(); recalc(); }
          if (t.matches('[data-ca]')) { o.leer(b); o.cond.push({ k: '', v: '' }); cn.innerHTML = o.condHTML(); }
          if (t.matches('[data-cq]')) { o.leer(b); o.cond.splice(+t.dataset.cq, 1); cn.innerHTML = o.condHTML(); }
          if (t.matches('[data-lcat]')) {
            const cat = await S.list('catalogo_cotizacion').catch(() => []); if (!cat.length) return toast('El inventario de precios está vacío', true);
            const opts = []; cat.filter((c) => c.activo !== false).forEach((c) => { const nom = [c.descripcion, c.marca, c.modelo].filter(Boolean).join(' '); const met = c.valor_metrologia != null && Number(c.valor_metrologia) > 0;
              if (Number(c.valor) > 0) opts.push({ d: met || /equipo/i.test(c.tipo || '') ? `Mantenimiento preventivo ${nom}` : nom, v: Number(c.valor), cod: c.codigo || '' });
              if (met) opts.push({ d: `Calibración / metrología ${nom}`, v: Number(c.valor_metrologia), cod: c.codigo || '' }); });
            modal({ titulo: 'Agregar del inventario de precios', cuerpo: `<input type="search" data-cb placeholder="Buscar…" aria-label="Buscar" style="width:100%;margin-bottom:6px"><div data-cl style="max-height:50vh;overflow:auto">${opts.map((p2, i) => `<label class="chk" data-ct="${h(p2.d.toLowerCase())}" style="display:flex;gap:8px"><input type="checkbox" data-ci="${i}"> <span style="flex:1">${h(p2.d)}</span><b>${PDF.pesos(p2.v)}</b></label>`).join('')}</div>`,
              alAbrir: (mm) => { mm.body.querySelector('[data-cb]').oninput = (ev) => { const q = ev.target.value.toLowerCase(); mm.body.querySelectorAll('[data-ct]').forEach((l) => { l.hidden = q && !l.dataset.ct.includes(q); }); }; },
              acciones: [{ t: 'Cancelar' }, { t: 'Agregar', cls: 'pri', fn: (mm) => { o.leer(b); o.lineas = o.lineas.filter((l) => String(l.descripcion || '').trim()); mm.body.querySelectorAll('[data-ci]:checked').forEach((c) => { const p2 = opts[+c.dataset.ci]; o.lineas.push({ codigo: p2.cod, descripcion: p2.d, cantidad: 1, unitario: p2.v, desc: 0, iva: o.ivaDef }); }); if (!o.lineas.length) o.lineas.push({ codigo: '', descripcion: '', cantidad: 1, unitario: '', desc: 0, iva: o.ivaDef }); tab.innerHTML = o.tabla(); recalc(); } }] });
          }
          if (t.matches('[data-ffcam]')) { const r = await UI.pedirFirma({ titulo: 'Firma del documento', actual: o.firmaImg || null, nota: 'Firma de quien elabora o autoriza el documento.' }); if (r) { o.firmaImg = r; try { localStorage.setItem('ibcol_firma_fact', r); } catch {} const c = b.querySelector('[name=firmar]'); if (c) c.checked = true; pintaF(); } }
          if (t.matches('[data-ffmi]')) { o.firmaImg = ''; try { localStorage.removeItem('ibcol_firma_fact'); } catch {} pintaF(); }
          if (t.matches('[data-fprev]')) { o.leer(b); const v = leer(b); const ent = ents.find((e2) => e2.id === v.entidad_id); if (!ent) return toast('Seleccione la entidad', true); const docP = PDF.docComercialIB({ x: { numero: v.numero, fecha: v.fecha, items: o.datos() }, ent, emp: st.emp, firma: st.firma }); UI.verPDF({ titulo: `${o.doc} ${v.numero}`, blob: docP.output('blob'), nombre: `${o.doc}_${v.numero}.pdf` }); }
        });
        modo();
      };
      return o;
    })();
    modal({
      titulo: (tipo === 'factura' ? (nuevo ? 'Cotización / factura' : A.docFact(x)) : { cotizaciones: 'Cotización', cuenta_cobro: 'Cuenta de cobro' }[tipo]) + (nuevo ? ' nueva' : ` ${x.numero}`), size: 'wide',
      cuerpo: `<form class="form" onsubmit="return false"><div class="fields">
        ${f.sel('entidad_id', 'Entidad *', [['', '— Seleccione —'], ...ents.map((e) => [e.id, e.razon_social])], x?.entidad_id || entidadId || '')}${f.input('numero', tipo === 'factura' ? 'Número de factura *' : 'Número', numero)}${f.input('fecha', 'Fecha', x?.fecha || UI.hoy(), { type: 'date' })}
        ${tipo === 'cotizaciones' ? `${f.input('validez_dias', 'Validez (días)', x?.validez_dias || 30, { type: 'number' })}${f.input('iva', 'IVA %', x?.iva ?? 0, { type: 'number' })}${f.sel('descuento_tipo', 'Descuento en', [['%', 'Porcentaje (%)'], ['$', 'Valor ($)']], x?.descuento_tipo || '%')}${f.input('descuento', 'Descuento (sobre el subtotal, antes de IVA)', x?.descuento || '', { type: 'number', attrs: 'min="0" step="any"' })}${f.sel('estado', 'Estado', ['Borrador', 'Enviada', 'Aprobada', 'Rechazada'], x?.estado || 'Borrador')}`
          : `${f.sel('estado', 'Estado', ['Pendiente', 'Pagada', 'Anulada'], x?.estado || 'Pendiente')}${tipo === 'factura' ? f.input('total', 'Valor total (COP) *', x?.total, { type: 'number' }) : ''}`}
        ${tipo === 'factura' ? f.area('concepto', 'Por concepto de', x?.concepto, { rows: 2 }) : tipo === 'cuenta_cobro' ? f.area('concepto', 'Texto introductorio del concepto (opcional)', x?.concepto, { rows: 2 }) + '<p class="muted field full">Cada ítem sale numerado en “Por concepto de”, por ejemplo: “Cuota correspondiente al mes de marzo del contrato No. 05-2026, con el objeto de…”.</p>' : ''}</div>
        ${tipo === 'cotizaciones' ? `<div class="fields">${f.area('descripcion', 'Objeto de la cotización (lo ve el cliente, junto con el listado, el valor total y la forma de pago) — puede modificarlo', nuevo && !x?.descripcion ? objetoDe(x?.entidad_id || entidadId) : x?.descripcion || '', { rows: 8, full: true })}<div class="field full" style="margin-top:-6px"><button type="button" class="btn sm" data-objdef>Usar el objeto por defecto</button> <span class="muted" style="font-size:.8rem">Se edita en Formatos › Cotización.</span></div></div>` : ''}
        ${tipo !== 'factura' ? `<div class="field"><span class="lbl">Ítems${tipo === 'cotizaciones' ? ' <span class="muted" style="font-weight:400">— los valores unitarios solo los ve usted; en la cotización salen el listado, el valor total y la forma de pago</span>' : ''}</span>${tipo === 'cotizaciones' ? `<div data-invdrag></div><div style="margin-bottom:6px"><button type="button" class="btn sm" data-inv>${I.mas} Elegir varios del inventario</button></div>` : ''}${rep('items', itemsCols, x?.items || [])}<div class="muted" data-tot></div></div>` : `${docIB.html()}<div class="field" data-fadj ${docIB.modo === 'elaborar' ? 'hidden' : ''}><span class="lbl">PDF de la factura electrónica</span><input type="file" accept="application/pdf" data-fact>${x?.archivo ? '<span class="muted">Ya tiene un PDF adjunto; cargue otro para reemplazarlo.</span>' : ''}</div>`}
        ${tipo === 'cotizaciones' ? `<fieldset><legend>Condiciones comerciales</legend><div class="fields">
          ${f.sel('forma_pago', 'Forma de pago', FORMAS_PAGO.map((o) => [o.k, o.n]), formaDe(x?.condiciones ?? st.fmt.cotizacion.condiciones).k)}
          ${f.input('cuotas', 'Número de cuotas', formaDe(x?.condiciones ?? st.fmt.cotizacion.condiciones).n || '', { type: 'number', attrs: 'min="1" max="60" step="1"' })}
          ${f.input('cuota_inicial', 'Cuota inicial $ (opcional)', formaDe(x?.condiciones ?? st.fmt.cotizacion.condiciones).ini || '', { type: 'number', attrs: 'min="0" step="1000" placeholder="0 = sin cuota inicial"' })}
          <div class="field" data-cuota-info style="align-self:end"><span class="muted" data-cuota></span></div>
          <div class="field full"><span class="lbl">Cuadro de forma de pago (así sale en la cotización)</span><div data-plan class="tbl-wrap"></div></div>
          ${f.area('condiciones', 'Texto de condiciones comerciales (la línea «Forma de pago» se actualiza sola; puede editar el resto)', x?.condiciones ?? st.fmt.cotizacion.condiciones, { rows: 4 })}</div></fieldset>` : ''}</form>`,
      alAbrir: (m) => {
        repBind(m.body);
        const t = m.body.querySelector('[data-tot]');
        const totales = () => {
          const s = totalItems(repLeer(m.body, 'items')); const iva = Number(m.body.querySelector('[name=iva]')?.value || 0);
          const desc = tipo === 'cotizaciones' ? PDF.descuentoCot({ descuento: m.body.querySelector('[name=descuento]')?.value, descuento_tipo: m.body.querySelector('[name=descuento_tipo]')?.value }, s) : 0;
          const base = s - desc, vIva = Math.round(base * iva / 100); return { s, desc, base, iva, vIva, total: base + vIva };
        };
        const calc = () => { if (!t) return; const r = totales(); t.innerHTML = `Subtotal ${PDF.pesos(r.s)}${r.desc ? ` · <span style="color:#b02e26">Descuento − ${PDF.pesos(r.desc)}</span>` : ''}${r.iva ? ` · IVA ${PDF.pesos(r.vIva)}` : ''} · <b>Total ${PDF.pesos(r.total)}</b>`; };
        // forma de pago → primera línea de las condiciones, con el valor de cada cuota
        const fpSel = m.body.querySelector('[name=forma_pago]'), fpN = m.body.querySelector('[name=cuotas]'), cond = m.body.querySelector('[name=condiciones]');
        const pago = () => {
          if (!fpSel) return;
          const k = fpSel.value, conCuotas = k === 'mensual' || k === 'bimestral';
          fpN.closest('.field').style.display = conCuotas ? '' : 'none';
          const fpI = m.body.querySelector('[name=cuota_inicial]'); fpI.closest('.field').style.display = conCuotas ? '' : 'none';
          if (conCuotas && !(Number(fpN.value) >= 1)) fpN.value = FORMAS_PAGO.find((o) => o.k === k).c;
          const n = Math.max(1, Math.round(Number(fpN.value) || 1));
          const total = totales().total;
          const ini = conCuotas ? Math.min(Math.max(0, Math.round(Number(fpI.value) || 0)), total) : 0;
          m.body.querySelector('[data-cuota]').textContent = conCuotas && total ? `${ini ? `Cuota inicial ${PDF.pesos(ini)} + ` : ''}${n} cuotas de ${PDF.pesos(Math.round((total - ini) / n))}` : '';
          const l = lineaPago(k, n, total, ini);
          const pl = m.body.querySelector('[data-plan]');
          if (pl) { const filas = l ? PDF.planPagoCot(l, total) : []; pl.innerHTML = filas.length ? `<table class="tbl"><thead><tr><th>No.</th><th>Pago</th><th>Momento del pago</th><th class="r">Valor</th></tr></thead><tbody>${filas.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="r num">${PDF.pesos(r[3])}</td></tr>`).join('')}<tr><td></td><td><b>TOTAL</b></td><td></td><td class="r num"><b>${PDF.pesos(total)}</b></td></tr></tbody></table>` : `<p class="muted" style="margin:0">${k === 'libre' ? 'Forma de pago libre: se toma del texto de condiciones (sin cuadro).' : 'Agregue ítems para calcular los pagos.'}</p>`; }
          if (!l) return;
          const filas = cond.value.split('\n'); const i = filas.findIndex((r) => /^forma de pago/i.test(r.trim()));
          if (i >= 0) filas[i] = l; else filas.unshift(l);
          cond.value = filas.join('\n');
        };
        if (fpSel) { fpSel.addEventListener('change', () => { if (fpSel.value === 'mensual') fpN.value = 12; if (fpSel.value === 'bimestral') fpN.value = 6; pago(); }); }
        const calc2 = () => { calc(); if (document.activeElement !== cond) pago(); };
        m.body.addEventListener('input', calc2); m.body.addEventListener('click', () => setTimeout(calc2)); calc(); pago();
        const fa = m.body.querySelector('[data-fact]'); if (fa) fa.onchange = (e) => { archivo = e.target.files[0] || null; };
        if (tipo === 'factura') docIB.bind(m.body);
        // agrega ítems a la tabla (si el mismo servicio ya está, suma la cantidad)
        const agregarItems = (nuevos, aviso = true) => {
          const box = m.body.querySelector('[data-rep="items"]'); const add = box.querySelector('[data-addrep]');
          nuevos.forEach((it) => {
            const igual = [...box.querySelectorAll('.ri')].find((r) => r.querySelector('[data-k="descripcion"]').value.trim() === it.descripcion && Number(r.querySelector('[data-k="valor"]').value) === Number(it.valor));
            if (igual) { const c = igual.querySelector('[data-k="cantidad"]'); c.value = (Number(c.value) || 0) + (Number(it.cantidad) || 1); igual.classList.remove('ri-nueva'); void igual.offsetWidth; igual.classList.add('ri-nueva'); return; }
            let ri = [...box.querySelectorAll('.ri')].find((r) => [...r.querySelectorAll('input')].every((i) => !i.value.trim()));
            if (!ri) { add.insertAdjacentHTML('beforebegin', repFila(itemsCols)); ri = [...box.querySelectorAll('.ri')].pop(); }
            itemsCols.forEach((c) => { ri.querySelector(`[data-k="${c.k}"]`).value = it[c.k] ?? ''; });
            ri.classList.add('ri-nueva');
          });
          calc2(); if (aviso) toast(nuevos.length === 1 ? `Agregado: ${nuevos[0].descripcion}` : `${nuevos.length} ítem(s) agregados del inventario`);
        };
        // objeto de la cotización: se actualiza con la entidad mientras no se haya editado a mano
        const ta = m.body.querySelector('[name=descripcion]'), se = m.body.querySelector('[name=entidad_id]');
        if (ta && se) {
          let ultimo = ta.value;
          se.addEventListener('change', () => { if (!ta.value.trim() || ta.value === ultimo) { ta.value = objetoDe(se.value); ultimo = ta.value; } });
          m.body.querySelector('[data-objdef]').onclick = async () => { if (ta.value.trim() && ta.value !== ultimo && !(await confirmar('¿Reemplazar el objeto escrito por el objeto por defecto?'))) return; ta.value = objetoDe(se.value); ultimo = ta.value; };
        }
        const bi = m.body.querySelector('[data-inv]');
        if (bi) bi.onclick = () => A.elegirDelInventario((nuevos) => agregarItems(nuevos));
        // panel del inventario: arrastrar precios y servicios a la tabla (o tocar para agregar)
        const pd = m.body.querySelector('[data-invdrag]');
        if (pd) {
          A.panelArrastre(pd, (it) => agregarItems([it], false));
          const zona = m.body.querySelector('[data-rep="items"]');
          zona.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('application/x-ibcol-item')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; zona.classList.add('drop-on'); } });
          zona.addEventListener('dragleave', (e) => { if (!zona.contains(e.relatedTarget)) zona.classList.remove('drop-on'); });
          zona.addEventListener('drop', (e) => { const d = e.dataTransfer.getData('application/x-ibcol-item'); zona.classList.remove('drop-on'); if (!d) return; e.preventDefault(); try { agregarItems([JSON.parse(d)], false); } catch {} });
        }
      },
      acciones: [{ t: 'Cancelar' }, { t: 'Guardar', cls: 'pri', fn: async (m) => {
        const v = leer(m.body); if (!v.entidad_id) { toast('Seleccione la entidad', true); return false; }
        if (tipo === 'factura' && nuevo && docIB.autoNumero) v.numero = await docIB.autoNumero();
        if (!v.numero) { toast('Escriba el número', true); return false; }
        if (tipo === 'factura') { const dup = (await S.list('cobros', { tipo: 'factura' })).find((r) => String(r.numero || '').trim().toUpperCase() === v.numero.trim().toUpperCase() && r.id !== x?.id); if (dup) { toast(`El número ${v.numero} ya está registrado en Facturas`, true); return false; } }
        const o = { entidad_id: v.entidad_id, numero: v.numero, fecha: v.fecha, estado: v.estado };
        let itemsCot = null;
        if (tipo === 'cotizaciones') {
          itemsCot = repLeer(m.body, 'items'); const sub = totalItems(itemsCot); const iva = Number(v.iva) || 0;
          const dsc = { descuento: Number(v.descuento) || 0, descuento_tipo: v.descuento_tipo === '$' ? '$' : '%' };
          const base = sub - PDF.descuentoCot(dsc, sub);
          Object.assign(o, { validez_dias: Number(v.validez_dias) || 30, iva, condiciones: v.condiciones, descripcion: v.descripcion || null, subtotal: sub, total: base + Math.round(base * iva / 100), items: itemsCot.filter((i) => String(i.descripcion || '').trim()).map((i) => ({ descripcion: i.descripcion, cantidad: Number(i.cantidad) || 1 })), ...dsc });
        }
        else {
          Object.assign(o, { tipo, concepto: v.concepto });
          if (tipo === 'cuenta_cobro') { o.items = repLeer(m.body, 'items'); o.total = totalItems(o.items); }
          else if (tipo === 'factura' && docIB.leer(m.body).modo === 'elaborar') {
            const dd = docIB.datos(); if (!dd.lineas.length) { toast('Agregue al menos un ítem con descripción', true); return false; }
            o.items = dd; o.total = Math.round(docIB.total()); if (!o.concepto) o.concepto = dd.lineas.map((l) => l.descripcion).join('; ').slice(0, 300);
            const ent = ents.find((e2) => e2.id === v.entidad_id); const blobD = PDF.docComercialIB({ x: { numero: v.numero, fecha: v.fecha, items: dd }, ent, emp: st.emp, firma: st.firma }).output('blob');
            const path = `${v.entidad_id}/general/facturas/${Date.now()}-${dd.doc.normalize("NFD").replace(/[^\w]+/g, "_")}-${v.numero.replace(/[^\w-]+/g, '_')}.pdf`; await S.upload(path, blobD); o.archivo = path;
          }
          else { o.total = Number(v.total) || 0; if (archivo) { const path = `${v.entidad_id}/general/facturas/${Date.now()}-factura-${v.numero.replace(/[^\w-]+/g, '_')}.pdf`; await S.upload(path, archivo); o.archivo = path; } }
        }
        let numReg = null;
        if (nuevo && tipo === 'cuenta_cobro') {
          numReg = await A.CONS.registrar({ serie: 'cuenta_cobro', numero: v.numero, sugerido: sugeridoCC, entidad_id: v.entidad_id, fecha: v.fecha,
            observacion: (o.items || []).map((i) => i.descripcion).filter(Boolean).join('; ').slice(0, 200) || v.concepto || 'Cuenta de cobro' });
          o.numero = numReg.numero;
        }
        let g;
        const guardarReg = (obj) => (nuevo ? S.insert(tabla, obj) : S.update(tabla, x.id, obj));
        try { g = await guardarReg(o); }
        catch (e) {
          // base de datos sin las columnas de descuento: guardar sin ellas y avisar
          if (tipo === 'cotizaciones' && /descuento/i.test(e.message || '')) { const { descuento, descuento_tipo, ...sinD } = o; g = await guardarReg(sinD); toast('Aviso: ejecute supabase/cotizaciones_descuento.sql para guardar el descuento.', true); }
          else { if (numReg) await A.CONS.liberar(numReg); throw e; }
        }
        if (numReg) await A.CONS.vincular(numReg, 'cobros', g.id);
        // el detalle de la cotización se guarda aparte, solo para el propietario
        if (itemsCot && !(await A.guardarItemsCot(g.id, itemsCot))) { await S.update(tabla, g.id, { items: itemsCot }); toast('Aviso: ejecute supabase/cotizaciones_inventario.sql para ocultar la tabla de ítems al cliente.', true); }
        toast(nuevo && numReg ? `Cuenta de cobro ${o.numero} guardada` : 'Guardado'); A.recargar();
      } }],
    });
  };

  A.V.comercial = async () => {
    const pest = st.comTab || 'cotizaciones';
    A.content().innerHTML = `<div class="page-head"><div><span class="eyebrow">Comercial</span><h1>Cotizaciones y cobros</h1></div></div>
      <div class="tabs">${[['cotizaciones', 'Cotizaciones'], ['inventario', 'Inventario de precios'], ['cuenta_cobro', 'Cuentas de cobro'], ['factura', 'Facturas']].map(([k, t]) => `<button data-act="tab" data-k="${k}" class="${k === pest ? 'on' : ''}">${t}</button>`).join('')}</div><div id="com"></div>`;
    A.acts({ tab: (d) => { st.comTab = d.k; A.recargar(); } });
    if (pest === 'inventario') await A.listaCatalogo(document.getElementById('com'));
    else await A.listaComercial(document.getElementById('com'), pest, null);
  };

  // =================================================================== USUARIOS
  A.V.usuarios = async ({ ent: filtroEnt } = {}) => {
    const [perfT, ents] = await Promise.all([S.list('perfiles'), S.list('entidades', {}, 'razon_social')]); const perf = perfT.filter((p) => !String(p.usuario || '').includes('.eliminado.'));
    const en = (id) => ents.find((e) => e.id === id)?.razon_social || '—';
    const lista = perf.filter((p) => !filtroEnt || p.entidad_id === filtroEnt).sort((a, b) => (a.rol === 'propietario' ? -1 : b.rol === 'propietario' ? 1 : en(a.entidad_id).localeCompare(en(b.entidad_id))));
    A.content().innerHTML = `${filtroEnt ? A.migasNav([['Entidades', 'entidades'], [en(filtroEnt), 'entidad', { id: filtroEnt }], 'Accesos']) : ''}
      <div class="page-head"><div><span class="eyebrow">Perfiles de acceso</span><h1>Usuarios y accesos</h1><span class="muted">Cada entidad tiene su propio usuario y contraseña y solo ve su carpeta, en modo consulta. Solo el propietario crea, modifica o elimina información.</span></div>
        <div class="actions"><button class="btn pri" data-act="nuevoU">${I.mas} Nuevo usuario de cliente</button></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Entidad</th><th>Estado</th><th></th></tr></thead><tbody>
        ${lista.map((p) => `<tr><td class="mono"><b>${h(p.usuario || p.email)}</b></td><td>${h(p.nombre || '')}</td><td><span class="pill ${p.rol === 'propietario' ? 'acc' : p.rol === 'calidad' ? 'warn' : ''}">${p.rol === 'propietario' ? 'Propietario' : p.rol === 'calidad' ? 'Calidad / auxiliar · ' + h(A.docsCalidadTxt(ents.find((e) => e.id === p.entidad_id), p)) + (p.sede ? ' · ' + h(p.sede) : '') : 'Cliente · consulta'}</span></td><td>${p.rol === 'propietario' ? 'Todas' : h(en(p.entidad_id))}</td>
          <td>${p.activo ? '<span class="pill ok">Activo</span>' : '<span class="pill bad">Desactivado</span>'}</td>
          <td><div class="row-actions">${p.rol !== 'propietario' ? `<button class="btn sm" data-act="clave" data-id="${p.id}">${I.llave} Contraseña</button><button class="btn sm" data-act="activo" data-id="${p.id}">${p.activo ? 'Desactivar' : 'Activar'}</button><button class="icon-btn" data-act="editU" data-id="${p.id}" aria-label="Editar">${I.edit}</button><button class="icon-btn danger" data-act="borrarU" data-id="${p.id}" aria-label="Eliminar usuario" title="Eliminar usuario">${I.del}</button>` : ''}</div></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Sin usuarios.</td></tr>'}
      </tbody></table></div>
      ${S.modo === 'nube' ? '<p class="muted">El cliente ingresa con su usuario (sin @) y su contraseña. Internamente el sistema lo convierte en un correo del dominio configurado.</p>' : ''}`;
    const p = (id) => perf.find((x) => x.id === id);
    A.acts({
      nuevoU: () => modal({
        titulo: 'Nuevo usuario de cliente',
        cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.sel('entidad_id', 'Entidad *', [['', '— Seleccione —'], ...ents.map((e) => [e.id, e.razon_social])], filtroEnt || '')}${f.input('nombre', 'Nombre de la persona o cargo', '')}
          ${f.sel('rol', 'Tipo de acceso *', [['cliente', 'Cliente · consulta de toda la carpeta'], ['calidad', 'Calidad / auxiliar · solo diligencia los documentos que se marquen']], 'cliente')}
          <div data-docscal hidden style="grid-column:1/-1">${A.checksDocsCalidad(null)}</div>
          ${f.input('usuario', 'Usuario *', '', { attrs: 'autocapitalize="none" placeholder="ej: clinica.sanjose"' })}${f.input('clave', 'Contraseña * (mínimo 8, con letras y números)', '', { attrs: 'autocomplete="new-password"' })}</div>
          <p class="muted">Entregue estos datos al cliente. El acceso <b>Cliente</b> ve y descarga en PDF toda la documentación de su entidad; el acceso <b>Calidad / auxiliar</b> entra por el enlace del portal de calidad y solo diligencia los documentos marcados (limpieza y desinfección, reporte de daño, control de glucometría).</p></form>`,
        alAbrir: (m) => { const r = m.body.querySelector('[name=rol]'), dv = m.body.querySelector('[data-docscal]'); const ver = () => { dv.hidden = r.value !== 'calidad'; }; r.onchange = ver; ver(); },
        acciones: [{ t: 'Cancelar' }, { t: 'Crear usuario', cls: 'pri', fn: async (m) => {
          const d = leer(m.body); d.usuario = d.usuario.toLowerCase().replace(/\s+/g, '.');
          if (!d.entidad_id || !d.usuario) { toast('Complete la entidad y el usuario', true); return false; }
          const debil = S.claveDebil?.(d.clave); if (debil) { toast(debil, true); return false; }
          if (!/^[a-z0-9._-]+$/.test(d.usuario)) { toast('El usuario solo puede tener letras, números, punto, guion', true); return false; }
          const docsC = A.leerDocsCalidad(m.body); delete d.doc_cal;
          if (d.rol === 'calidad' && !docsC.length) { toast('Marque al menos un documento que diligenciará', true); return false; }
          await S.crearUsuarioCliente(d); toast(`Usuario ${d.usuario} creado`);
          if (d.rol === 'calidad') await A.guardarDocsCalidad(ents.find((x) => x.id === d.entidad_id), d.usuario, docsC);
          if (d.rol === 'calidad') { const e = ents.find((x) => x.id === d.entidad_id); if (e) toast(`Enlace del portal de calidad: ${A.linkCalidad?.(e) || ''}`); }
          A.recargar();
        } }],
      }),
      clave: (d) => modal({ titulo: `Nueva contraseña · ${p(d.id).usuario}`, size: 'sm', cuerpo: `<div class="form">${f.input('clave', 'Nueva contraseña (mínimo 8, con letras y números)', '', { attrs: 'autocomplete="new-password"' })}</div>`,
        acciones: [{ t: 'Cancelar' }, { t: 'Cambiar', cls: 'pri', fn: async (m) => { await S.cambiarClave(d.id, leer(m.body).clave); toast('Contraseña actualizada'); } }] }),
      activo: async (d) => { await S.update('perfiles', d.id, { activo: !p(d.id).activo }); A.recargar(); },
      borrarU: async (d) => {
        const u = p(d.id); if (!u || u.rol === 'propietario') return;
        if (!(await confirmar(`¿Eliminar definitivamente el usuario «${u.usuario}»${u.nombre ? ` (${u.nombre})` : ''}? Ya no podrá ingresar y no se puede deshacer. Los documentos y registros de la entidad no se borran.`, 'Eliminar'))) return;
        await S.eliminarUsuario(d.id); toast(`Usuario ${u.usuario} eliminado`); A.recargar();
      },
      editU: async (d) => {
        const u = p(d.id); const esCal = u.rol === 'calidad';
        const sedesDe = async (entId) => (entId ? A.sedesDe(await S.list('consultorios', { entidad_id: entId }), ents.find((e) => e.id === entId)) : []);
        const sedes = esCal ? await sedesDe(u.entidad_id) : [];
        modal({ titulo: `Editar usuario · ${u.usuario}`, size: 'sm', cuerpo: `<div class="form">${f.input('nombre', 'Nombre', u.nombre)}${f.sel('entidad_id', 'Entidad', ents.map((e) => [e.id, e.razon_social]), u.entidad_id)}
            ${esCal ? A.checksDocsCalidad(A.docsCalidad(ents.find((e) => e.id === u.entidad_id), u)) : ''}
            ${esCal ? `<div class="field"><label for="f_usede">Sede (solo verá y diligenciará los servicios de esta sede) *</label><select id="f_usede" name="sede">${sedes.map((x) => `<option ${x === u.sede ? 'selected' : ''}>${h(x)}</option>`).join('')}</select></div>` : ''}</div>`,
          alAbrir: (m) => { if (!esCal) return; const se = m.body.querySelector('[name=entidad_id]'); se.onchange = async () => { const l = await sedesDe(se.value); m.body.querySelector('[name=sede]').innerHTML = l.map((x) => `<option>${h(x)}</option>`).join(''); }; },
          acciones: [{ t: 'Cancelar' }, { t: 'Guardar', cls: 'pri', fn: async (m) => { const v = leer(m.body); const docsC = A.leerDocsCalidad(m.body); delete v.doc_cal; if (esCal && !v.sede && sedes.length > 1) { toast('Seleccione la sede', true); return false; } if (esCal && !docsC.length) { toast('Marque al menos un documento que diligenciará', true); return false; } await S.update('perfiles', d.id, esCal ? { nombre: v.nombre, entidad_id: v.entidad_id, ...(v.sede ? { sede: v.sede } : {}) } : { nombre: v.nombre, entidad_id: v.entidad_id }); if (esCal) await A.guardarDocsCalidad(ents.find((e) => e.id === v.entidad_id), u.usuario, docsC); toast('Usuario actualizado'); A.recargar(); } }] });
      },
    });
  };

  // =================================================================== FORMATOS
  // v265 · protocolos de mantenimiento preventivo por tipo de equipo y marca
  const pintarProtGr = async () => {
    const el = document.getElementById('protgr'); if (!el) return;
    const [eqs, fm] = await Promise.all([S.list('equipos'), S.list('formatos')]);
    const g = fm.find((x) => x.clave === 'protocolos_grupo')?.datos || {}; st.fmt.protocolos_grupo = g;
    const grupos = {}; eqs.forEach((e) => { const k = A.grupoProtKey(e); if (k) (grupos[k] = grupos[k] || []).push(e); });
    const faltan = Object.keys(grupos).filter((k) => !g[k]).length, sinMarca = eqs.filter((e) => !A.grupoProtKey(e)).length;
    const filas = Object.entries(grupos).sort((a, b) => a[0].localeCompare(b[0]));
    el.innerHTML = `<header><div><h2>Protocolos de mantenimiento preventivo por tipo de equipo y marca</h2><span class="muted" style="font-size:.85rem">Pruebas cualitativas, actividades, observaciones y tiempo empleado establecidos que salen en los reportes FMB-004 nuevos de todos los equipos con ese nombre y marca. ${filas.length} tipos y marcas en el inventario · ${faltan} sin protocolo${sinMarca ? ` · ${sinMarca} equipos sin marca usan la base de IBCOL por tipo` : ''}.</span></div>
      <div class="actions">${faltan ? `<button class="btn pri" data-act="pgCrear">Crear los que faltan (${faltan})</button>` : ''}<button class="btn" data-act="pgRehacer" title="Reemplaza todos los protocolos por los de la base de IBCOL">Rehacer todos con la base de IBCOL</button></div></header>
      <div class="tbl-wrap" style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th>Equipo</th><th>Marca</th><th>Equipos</th><th>Pruebas</th><th>Actividades</th><th>Observ.</th><th>Tiempo</th><th>Origen</th><th></th></tr></thead><tbody>
      ${filas.map(([k, l]) => { const x = g[k]; return `<tr><td>${h(l[0].nombre)}</td><td>${h(l[0].marca)}</td><td class="num">${l.length}</td>${x ? `<td class="num">${(x.pruebas || []).length}</td><td class="num">${(x.actividades || []).length}</td><td class="num">${(x.observaciones || []).length}</td><td class="mono">${h(x.tiempo || '—')}</td><td style="font-size:.8rem">${h(x.origen || 'Manual')} · ${UI.fecha(x.fecha)}</td>` : '<td colspan="5"><span class="pill warn">Sin protocolo</span></td>'}<td><button class="icon-btn" data-act="pgEd" data-k="${h(k)}" aria-label="Editar protocolo" title="Editar">${I.edit}</button></td></tr>`; }).join('')}</tbody></table></div>`;
    el._grupos = grupos;
  };
  A.V.formatos = async () => {
    const nombres = { mediciones: 'Recomendaciones para mediciones (9.5)', hoja_vida: 'Hoja de vida', inventario: 'Inventario', cronograma: 'Cronogramas', mto_preventivo: 'Mantenimiento preventivo', mto_correctivo: 'Mantenimiento correctivo', metrologia: 'Metrología', alertas: 'Bitácora alertas sanitarias', evento: 'Reporte tecnovigilancia', acta_baja: 'Acta de baja', acta_entrega: 'Acta de entrega', cotizacion: 'Cotización', cuenta_cobro: 'Cuenta de cobro', glucometro: 'Control calidad glucómetro', cronograma_metro: 'Cronograma de metrología (FMB-003)', programa_tv: 'Programa de tecnovigilancia (documento)', acto_tv: 'Acto administrativo de tecnovigilancia (AA-PGTV-035)', temp_ambiente: 'Temperatura ambiente y humedad relativa', temp_refrigeracion: 'Temperatura de refrigeración (neveras)', temp_congelacion: 'Temperatura de congelación', prot_limpieza: 'Protocolo limpieza y desinfección', prot_mantenimiento: 'Programa de mantenimiento biomédico', prot_glucometro: 'Procedimiento control de calidad glucómetro', prot_capacitacion: 'Programa de capacitación – educación continua', prot_plan_cap: 'Plan de capacitación – educación continua', prot_adquisicion: 'Procedimiento adquisición de nuevas tecnologías', prot_metrologia: 'Programa de aseguramiento metrológico', prot_suficiencia: 'Suficiencia de equipos biomédicos', prot_seguridad: 'Protocolo seguridad y manejo de tecnología', test_tv: 'Pre y post test (tecnovigilancia)', asistencia_tv: 'Lista de asistencia (capacitación)', plan_cap_tv: 'Plan de capacitación semestral', indicadores_tv: 'Gestión de indicadores de tecnovigilancia' };
    A.content().innerHTML = `<div class="page-head"><div><span class="eyebrow">Control documental</span><h1>Formatos</h1><span class="muted">Los cambios aplican a todos los PDF que se generen desde ahora. Solo el propietario puede modificarlos.</span></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Formato</th><th>Título impreso</th><th>Código</th><th>Versión</th><th>Fecha aprobación</th><th></th></tr></thead><tbody>
      ${Object.keys(CAT.FORMATOS).map((k) => { const x = st.fmt[k] || (st.fmt[k] = JSON.parse(JSON.stringify(CAT.FORMATOS[k] || {}))); return `<tr><td><b>${nombres[k] || k}</b></td><td>${h(x.titulo)}</td><td class="mono">${h(x.codigo)}</td><td class="mono">${h(x.version)}</td><td class="num">${UI.fecha(x.fecha)}</td><td class="r"><button class="btn sm" data-act="editF" data-k="${k}">${I.edit} Modificar</button></td></tr>`; }).join('')}
      </tbody></table></div>
      <section class="panel" id="protgr"></section>
      <section class="panel" id="biblio"></section>`;
    pintarProtGr();
    A.acts({
      pgCrear: async () => { toast('Creando protocolos…'); const r = await A.generarProtocolos(); toast(`${r.nuevos} protocolos creados${r.obsAgregadas ? ` · observaciones agregadas a ${r.obsAgregadas}` : ''}`); pintarProtGr(); },
      pgRehacer: async () => { if (!(await confirmar('¿Reemplazar TODOS los protocolos por marca por los de la base de IBCOL? Se pierden los cambios hechos a mano en las pruebas, actividades y observaciones.', 'Reemplazar todos'))) return; const r = await A.generarProtocolos({ reemplazar: true }); toast(`${r.nuevos + r.cambiados} protocolos con la base de IBCOL`); pintarProtGr(); },
      pgEd: (d) => { const l = document.getElementById('protgr')?._grupos?.[d.k]; if (l) A.editarProtGrupo(l[0], {}, () => pintarProtGr()); },
      editF: (d) => {
        if (d.k === 'mediciones') return editMediciones();
        const x = st.fmt[d.k] || CAT.FORMATOS[d.k] || {}, lista = (a) => (a || []).join('\n');
        modal({
          titulo: `Formato · ${nombres[d.k]}`,
          cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.input('titulo', 'Título impreso', x.titulo, { full: true })}${f.input('codigo', 'Código', x.codigo)}${f.input('version', 'Versión', x.version)}${f.input('fecha', 'Fecha de aprobación', x.fecha, { type: 'date' })}
            ${d.k === 'mto_preventivo' ? `${f.area('pruebas', 'Pruebas cualitativas por defecto (una por línea)', lista(x.pruebas), { rows: 6 })}${f.area('actividades', 'Actividades de mantenimiento (una por línea)', lista(x.actividades), { rows: 6 })}${f.area('herramientas', 'Herramientas e insumos (una por línea)', lista(x.herramientas), { rows: 5 })}` : ''}
            ${d.k === 'cronograma_metro' ? `${f.input('proveedor', 'Proveedor de metrología por defecto (columna PROVEEDOR)', x.proveedor || '', { full: true })}` : ''}
            ${d.k === 'glucometro' ? `${f.input('proceso', 'Proceso', x.proceso, { full: true })}${f.input('subproceso', 'Subproceso', x.subproceso, { full: true })}${f.input('franja', 'Título de la tabla', x.franja, { full: true })}<p class="muted" style="grid-column:1/-1">La fecha sale en el formato como mes y año (ej. MARZO DE 2025). Cada entidad o sede puede tener su propio encabezado desde la carpeta 9. Control calidad glucómetro › Encabezado.</p>` : ''}
            ${d.k === 'cotizacion' ? `${f.area('objeto', 'Objeto de la cotización por defecto ({ENTIDAD} se reemplaza por el nombre de la entidad)', x.objeto ?? CAT.FORMATOS.cotizacion.objeto, { rows: 10 })}${f.area('condiciones', 'Condiciones comerciales por defecto', x.condiciones, { rows: 5 })}` : ''}</div></form>`,
          acciones: [{ t: 'Restablecer original', fn: async () => { await S.upsert('formatos', { clave: d.k, datos: CAT.FORMATOS[d.k] }); await A.cargarConfig(); A.recargar(); } }, { t: 'Cancelar' }, { t: 'Guardar formato', cls: 'pri', fn: async (m) => {
            const v = leer(m.body); ['pruebas', 'actividades', 'herramientas'].forEach((k) => { if (k in v) v[k] = v[k].split('\n').map((s) => s.trim()).filter(Boolean); });
            await S.upsert('formatos', { clave: d.k, datos: { ...x, ...v } }); await A.cargarConfig(); toast('Formato actualizado'); A.recargar();
          } }],
        });
      },
    });
    await A.archivos(document.getElementById('biblio'), { entidad_id: null, equipo_id: null, carpeta: 'formatos_base', titulo: 'Biblioteca de formatos (plantillas Excel y Word)' });
    // ---------------------------------------------- Recomendaciones para mediciones (cantidad / unidad)
    function editMediciones() {
      const x = st.fmt.mediciones || CAT.FORMATOS.mediciones;
      const COLS = [{ k: 'e', ph: 'Equipo', w: '1.4fr' }, { k: 'm', ph: 'Magnitud' }, { k: 'u', ph: 'Unidad', w: '.6fr' }, { k: 'p', ph: 'Puntos (separados por coma)', w: '1.6fr' }, { k: 'o', ph: 'Observaciones' }];
      const aFilas = (l) => (l || []).map((r) => ({ ...r, p: Array.isArray(r.p) ? r.p.join(', ') : r.p || '' }));
      const leerFilas = (root) => repLeer(root, 'medf').filter((r) => r.e && r.m).map((r) => ({ e: r.e, m: r.m, u: r.u || '', p: String(r.p || '').split(/\s*[,;]\s*/).filter(Boolean), o: r.o || '' }));
      modal({ titulo: 'Formato · Recomendaciones para mediciones (cantidad / unidad)', size: 'wide',
        cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.input('titulo', 'Título', x.titulo, { full: true })}${f.input('codigo', 'Código', x.codigo)}${f.input('version', 'Versión', x.version)}${f.input('fecha', 'Fecha', x.fecha, { type: 'date' })}</div>
          <p class="muted">Cada fila es una magnitud a calibrar de un tipo de equipo, con sus puntos de calibración. Se usa en la casilla <b>9.5 Recomendaciones para mediciones</b> de la hoja de vida, solo en los equipos que llevan calibración. El nombre del equipo se compara con el del inventario (ej. “Báscula” sirve para “BÁSCULA ADULTO”).</p>
          <div class="actions"><label class="btn sm">${I.subir} Cargar desde Excel<input type="file" accept=".xlsx,.xls" data-medx hidden></label><button type="button" class="btn sm" data-medxls>${I.excel} Descargar Excel</button><span class="sp"></span><button type="button" class="btn sm pri" data-medapl>Aplicar a las hojas de vida…</button></div>
          <div data-medbox style="max-height:420px;overflow:auto">${rep('medf', COLS, aFilas(x.filas))}</div></form>`,
        alAbrir: (m) => {
          repBind(m.body);
          m.body.querySelector('[data-medx]').onchange = async (ev) => {
            const fl = ev.target.files[0]; if (!fl) return;
            const wb = XLSX.read(new Uint8Array(await fl.arrayBuffer()), { type: 'array' }); const ws = wb.Sheets[wb.SheetNames[0]];
            const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }); const hi = aoa.findIndex((r) => r.some((c) => /^EQUIPO$/i.test(String(c).trim())));
            if (hi < 0) return toast('No encontré la fila de encabezados (Equipo, Magnitud, Unidad, Punto 1…)', true);
            const H = aoa[hi].map((c) => String(c).trim().toUpperCase()); const ix = (re) => H.findIndex((c) => re.test(c));
            const iE = ix(/^EQUIPO/), iM = ix(/MAGNITUD/), iU = ix(/UNIDAD/), iO = ix(/OBSERV/), iP = H.map((c, i) => (/^PUNTO/.test(c) ? i : -1)).filter((i) => i >= 0);
            const nf = aoa.slice(hi + 1).filter((r) => String(r[iE] || '').trim()).map((r) => ({ e: String(r[iE]).trim(), m: String(r[iM] || '').trim(), u: String(r[iU] || '').trim(), p: iP.map((i) => String(r[i] ?? '').trim()).filter(Boolean).join(', '), o: iO >= 0 ? String(r[iO] || '').trim() : '' }));
            m.body.querySelector('[data-medbox]').innerHTML = rep('medf', COLS, nf); toast(`${nf.length} filas cargadas del Excel. Revise y guarde.`);
          };
          m.body.querySelector('[data-medxls]').onclick = () => {
            const fl = leerFilas(m.body); const mx = Math.max(6, ...fl.map((r) => r.p.length));
            const aoa = [[x.titulo], ['N°', 'Equipo', 'Magnitud', 'Unidad', ...Array.from({ length: mx }, (_, i) => `Punto ${i + 1}`), 'Observaciones'], ...fl.map((r, i) => [i + 1, r.e, r.m, r.u, ...Array.from({ length: mx }, (_, j) => r.p[j] || ''), r.o])];
            const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), 'Metrología-Calibración');
            UI.descargar(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Recomendaciones para mediciones (cantidad unidad).xlsx');
          };
          m.body.querySelector('[data-medapl]').onclick = () => aplicarMediciones();
        },
        acciones: [{ t: 'Restablecer original', fn: async () => { await S.upsert('formatos', { clave: 'mediciones', datos: CAT.FORMATOS.mediciones }); await A.cargarConfig(); A.recargar(); } }, { t: 'Cancelar' }, { t: 'Guardar formato', cls: 'pri', fn: async (m) => {
          const v = leer(m.body); const filas = leerFilas(m.body); if (!filas.length) { toast('El formato debe tener al menos una fila', true); return false; }
          await S.upsert('formatos', { clave: 'mediciones', datos: { titulo: v.titulo, codigo: v.codigo, version: v.version, fecha: v.fecha, filas } }); await A.cargarConfig(); toast('Formato de mediciones guardado'); A.recargar();
        } }] });
    }
    // llenar la 9.5 de las hojas de vida de los equipos con calibración
    async function aplicarMediciones() {
      const ents = await S.list('entidades', {}, 'razon_social');
      modal({ titulo: 'Aplicar a las hojas de vida (9.5)', size: 'sm',
        cuerpo: `<form class="form" onsubmit="return false"><div class="fields">${f.sel('ent', 'Entidad', [['', 'Todas las entidades'], ...ents.map((e) => [e.id, e.razon_social])], '', { full: true })}</div>
          <label class="checks full radio-line"><input type="checkbox" name="reemplazar" data-single> Reemplazar también las 9.5 que ya están diligenciadas</label>
          <label class="checks full radio-line"><input type="checkbox" name="na" data-single checked> Marcar <b>NO APLICA</b> en los equipos sin calibración que no tengan nada en la 9.5</label>
          <p class="muted" style="font-size:.85rem">Se llenan con el formato los equipos cuyo nombre coincide con una fila (ej. báscula, tensiómetro, pulsoxímetro, centrífuga, nevera, termohigrómetro…).</p></form>`,
        acciones: [{ t: 'Cancelar' }, { t: 'Aplicar', cls: 'pri', fn: async (m) => {
          const v = leer(m.body); const eqs = (await S.list('equipos', v.ent ? { entidad_id: v.ent } : {})).filter((e) => e.estado !== 'Dado de baja');
          let nA = 0, nN = 0;
          for (const e of eqs) {
            const hv = e.hv || {}; const tiene = (hv.mediciones_tabla || []).length || hv.mediciones || hv.mediciones_aplica;
            const fl = A.medicionesFormato(e.nombre);
            if (fl.length && (!tiene || v.reemplazar)) { await S.update('equipos', e.id, { hv: { ...hv, mediciones_aplica: 'Aplica', mediciones_tabla: fl } }); nA++; }
            else if (!fl.length && v.na && !tiene && !A.aplicaCalibracion(e)) { await S.update('equipos', e.id, { hv: { ...hv, mediciones_aplica: 'No aplica', mediciones_tabla: [] } }); nN++; }
          }
          S.log('EDITAR', 'equipos', v.ent || null, `9.5 mediciones aplicadas desde el formato: ${nA} equipos, ${nN} NO APLICA`);
          toast(`9.5 llenada en ${nA} equipo${nA === 1 ? '' : 's'}${nN ? ` · ${nN} marcados NO APLICA` : ''}`);
        } }] });
    }
  };

  // =================================================================== AUDITORÍA
  A.V.auditoria = async () => {
    const [aud, ents] = await Promise.all([S.list('auditoria', {}, '-fecha', 3000), S.list('entidades')]);
    let fa = '', ft = '';
    A.content().innerHTML = `<div class="page-head"><div><span class="eyebrow">Trazabilidad</span><h1>Pista de auditoría</h1><span class="muted">Registro inalterable de quién ingresó, consultó, descargó, creó, modificó, firmó o eliminó información y cuándo.</span></div></div>
      <div class="actions"><div class="field"><select data-fa aria-label="Acción"><option value="">Todas las acciones</option>${['INSERT', 'UPDATE', 'DELETE', 'CONSULTA', 'DESCARGA', 'FIRMA', 'LOGIN'].map((a) => `<option>${a}</option>`).join('')}</select></div>
        <div class="field"><input data-ft placeholder="Buscar usuario, entidad o registro" aria-label="Buscar"></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th><th>Detalle</th><th>Entidad</th></tr></thead><tbody></tbody></table></div>`;
    const en = (id) => ents.find((e) => e.id === id)?.razon_social || '';
    const cambios = (a) => {
      if (a.accion !== 'UPDATE' || !a.antes || !a.despues) return '';
      const k = Object.keys(a.despues).filter((x) => !['updated_at', 'created_at'].includes(x) && JSON.stringify(a.antes[x]) !== JSON.stringify(a.despues[x]));
      return k.length ? `<div class="muted" style="font-size:.8rem">${k.slice(0, 4).map((x) => `${h(x)}: <s>${h(String(typeof a.antes[x] === 'object' ? '…' : a.antes[x] ?? '—').slice(0, 30))}</s> → ${h(String(typeof a.despues[x] === 'object' ? '(actualizado)' : a.despues[x] ?? '—').slice(0, 30))}`).join(' · ')}</div>` : '';
    };
    // la lista llega sin «antes/después» (son copias completas de los registros, con imágenes): se traen solo
    // para las primeras filas que se ven en pantalla
    let completando = false;
    const pintar = () => {
      const t = ft.toLowerCase();
      const l = aud.filter((a) => (!fa || a.accion === fa) && (!t || `${a.usuario} ${en(a.entidad_id)} ${a.detalle} ${JSON.stringify(a.despues || a.antes || {})}`.toLowerCase().includes(t))).slice(0, 400);
      const sinDet = l.slice(0, 40).filter((a) => !('antes' in a));
      if (sinDet.length && !completando) { completando = true; S.completar('auditoria', sinDet).then(() => { completando = false; pintar(); }).catch(() => { completando = false; }); }
      A.content().querySelector('tbody').innerHTML = l.map((a) => `<tr><td class="num" style="white-space:nowrap">${UI.fechaHora(a.fecha)}</td><td class="mono">${h(a.usuario || '')}</td><td><span class="pill ${a.accion === 'DELETE' ? 'bad' : a.accion === 'UPDATE' ? 'warn' : a.accion === 'INSERT' ? 'ok' : 'acc'}">${a.accion}</span></td><td>${A.accionTxt(a)}${cambios(a)}</td><td>${h(en(a.entidad_id))}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Sin registros.</td></tr>';
    };
    A.content().querySelector('[data-fa]').onchange = (e) => { fa = e.target.value; pintar(); };
    A.content().querySelector('[data-ft]').oninput = (e) => { ft = e.target.value; pintar(); };
    pintar();
  };

  // =================================================================== EMPRESA Y FIRMA
  A.V.empresa = async () => {
    const e = st.emp;
    const campos = [['nombre', 'Razón social'], ['sigla', 'Sigla'], ['nit', 'NIT'], ['responsable', 'Profesional responsable'], ['cedula', 'Cédula'], ['cargo', 'Cargo'], ['matricula', 'Matrícula profesional'], ['invima', 'Inscripción INVIMA'], ['direccion', 'Dirección'], ['ciudad', 'Ciudad'], ['telefono', 'Teléfono principal'], ['telefono2', 'Teléfono alterno'], ['email', 'Correo'], ['cobro_titular', 'Cuenta de cobro y cotizaciones: titular que firma'], ['cotiza_cargo', 'Cotizaciones: cargo de quien firma'], ['cobro_documento', 'Cuenta de cobro: NIT / C.C. del titular'], ['cobro_expedicion', 'C.C. expedida en'], ['cobro_ciudad', 'Ciudad de expedición de la cuenta'], ['banco', 'Banco'], ['tipo_cuenta', 'Tipo de cuenta (Ahorros / Corriente)'], ['numero_cuenta', 'Número de cuenta'], ['regimen', 'Régimen tributario']];
    A.content().innerHTML = `<div class="page-head"><div><span class="eyebrow">Configuración</span><h1>Mi empresa y firma</h1><span class="muted">Estos datos aparecen en el pie de todos los formatos, cotizaciones y cuentas de cobro.</span></div></div>
      <div class="grid2"><section class="panel"><header><h2>Datos de la empresa</h2></header><form class="form" id="fEmp" onsubmit="return false"><div class="fields">${campos.map(([k, l]) => f.input(k, l, e[k])).join('')}</div><button class="btn pri" data-act="guardarEmp" style="justify-self:start">Guardar datos</button></form></section>
      <div style="display:grid;gap:18px;align-content:start">
        <section class="panel"><header><h2>Firma digital</h2></header><p class="muted">Se inserta en hojas de vida, reportes, actas, cotizaciones y cuentas de cobro, y sirve para firmar PDF cargados.</p>
          <div class="sig-prev" style="height:110px">${st.firma ? `<img src="${st.firma}" alt="Firma guardada">` : '<span class="muted">Sin firma registrada</span>'}</div>
          <div class="actions"><button class="btn pri" data-act="firma">${I.firma} ${st.firma ? 'Cambiar firma' : 'Registrar firma'}</button>${st.firma ? `<button class="btn danger" data-act="sinFirma">${I.del} Quitar</button>` : ''}</div></section>
        <section class="panel"><header><h2>Firma de cuentas de cobro y cotizaciones</h2></header><p class="muted">Firma de ${h(e.cobro_titular || 'el titular')} que aparece en cada cuenta de cobro y en cada cotización (propuesta económica).</p>
          <div class="sig-prev" style="height:90px">${e.firma_cobro ? `<img src="${e.firma_cobro}" alt="Firma de cuentas de cobro">` : '<span class="muted">Sin firma registrada</span>'}</div>
          <div class="actions"><button class="btn" data-act="firmaCobro">${I.firma} ${e.firma_cobro ? 'Cambiar' : 'Registrar'} firma</button></div></section>
        <section class="panel"><header><h2>Mi contraseña</h2></header><div class="form"><div class="fields">${f.input('nueva', 'Nueva contraseña', '', { type: 'password', attrs: 'autocomplete="new-password"' })}</div><button class="btn" data-act="miClave" style="justify-self:start">${I.llave} Cambiar contraseña</button></div></section>
        <section class="panel"><header><h2>Almacenamiento</h2></header><p>${S.modo === 'nube' ? '<span class="pill ok">Nube conectada</span> Los datos y archivos se guardan en Supabase y están disponibles en todos sus dispositivos.' : '<span class="pill warn">Modo demostración</span> Los datos se guardan solo en este navegador. Siga la guía de instalación para conectar la nube gratuita.'}</p><div data-almac></div></section>
      </div></div>`;
    A.panelAlmacenamiento?.(document.querySelector('[data-almac]'));
    A.acts({
      guardarEmp: async () => { const d = { ...st.emp, ...leer(document.getElementById('fEmp')) }; await S.upsert('empresa', { id: 1, datos: d, firma: st.firma }); await A.cargarConfig(); toast('Datos guardados'); },
      firmaCobro: async () => { const d = await UI.pedirFirma({ titulo: 'Firma para cuentas de cobro', actual: st.emp.firma_cobro }); if (!d) return; await S.upsert('empresa', { id: 1, datos: { ...st.emp, firma_cobro: d }, firma: st.firma }); await A.cargarConfig(); toast('Firma de cuentas de cobro guardada'); A.recargar(); },
      firma: async () => { const d = await UI.pedirFirma({ titulo: 'Firma del propietario' }); if (!d) return; await S.upsert('empresa', { id: 1, datos: st.emp, firma: d }); await A.cargarConfig(); toast('Firma guardada'); A.recargar(); },
      sinFirma: async () => { if (await confirmar('¿Quitar la firma guardada?', 'Quitar')) { await S.upsert('empresa', { id: 1, datos: st.emp, firma: null }); await A.cargarConfig(); A.recargar(); } },
      miClave: async () => { const v = A.content().querySelector('[name=nueva]').value; await S.cambiarMiClave(v); toast('Contraseña actualizada'); A.content().querySelector('[name=nueva]').value = ''; },
    });
  };

  // =================================================================== CUENTA DEL CLIENTE
  A.V.cuenta = async () => {
    const e = st.emp;
    A.content().innerHTML = `<div class="page-head"><div><span class="eyebrow">Mi cuenta</span><h1>${h(st.perfil.nombre || st.perfil.usuario)}</h1></div></div>
      <div class="grid2"><section class="panel"><header><h2>Cambiar contraseña</h2></header><div class="form"><div class="fields">${f.input('nueva', 'Nueva contraseña (mínimo 6)', '', { type: 'password', attrs: 'autocomplete="new-password"' })}</div><button class="btn pri" data-act="miClave" style="justify-self:start">Cambiar contraseña</button></div></section>
      <section class="panel"><header><h2>Soporte técnico</h2></header><p><b>${h(e.nombre)}</b><br>${h(e.direccion)}<br>${h(e.ciudad)}<br>Contacto: <span class="mono">${h(e.telefono)}</span><br>${h(e.email)}</p></section></div>`;
    A.acts({ miClave: async () => { const v = A.content().querySelector('[name=nueva]').value; await S.cambiarMiClave(v); toast('Contraseña actualizada'); } });
  };

  A.arrancar();
})();
