// =====================================================================
//  v260 · ACTAS DE REVISIÓN DE SEDES Y EQUIPOS · rondas de verificación
//  Formato acta de reunión (FAR-013) adaptado al acta de revisión y entrega
//  de sedes: datos del encuentro, ronda de verificación sobre el inventario
//  de la sede (marcar equipo por equipo, estado y hallazgo), informe
//  (objetivo, alcance, hallazgos, condiciones, recomendaciones,
//  conclusión), evidencia fotográfica y firmas (en pantalla o por enlace
//  al celular / WhatsApp). Se guarda en tv_registros (tipo revision_sede)
//  y el PDF en la carpeta 10. ACTAS REVISIÓN SEDES › <sede>.
// =====================================================================
(() => {
  const A = window.APP, S = A.S, st = A.st;
  const { h, I, toast, modal, confirmar, leer, f } = UI;
  const esProp = A.esProp;
  const TIPO = 'revision_sede', CARPETA = 'actas_revision';
  const ESTADOS = ['Bueno', 'Regular', 'Malo', 'Fuera de servicio', 'En mantenimiento', 'No encontrado', 'Dado de baja'];
  const GRUPOS = ['Responsable de almacén', 'Quien entrega', 'Quien recibe', 'Área Biomédica (IBCOL)', 'Otro'];
  const GRUPO_PDF = { 'Responsable de almacén': 'Responsable de almacén', 'Quien entrega': 'Responsable de la sede, quienes entregan', 'Quien recibe': 'Responsable de la sede, quienes reciben', 'Área Biomédica (IBCOL)': 'Área Biomédica (IBCOL)', Otro: 'Otros participantes' };
  const ALCANCE = ['Estado físico y funcional.', 'Existencia y ubicación.', 'Condiciones de mantenimiento.', 'Calibración.', 'Registro de inventario.', 'Necesidades de reposición o reparación.'];
  const RECOM = ['Informar al Área Biomédica o la persona encargada de almacén cualquier daño, mal funcionamiento o inexistencia de los equipos biomédicos.', 'Se recomienda realizar la limpieza correcta de los dispositivos biomédicos con el producto asignado en la institución, en especial los accesorios del electrocardiógrafo.'];
  const objetivoDe = (ent, sede) => `Realizar entrega y revisión de los equipos biomédicos pertenecientes a ${ent.razon_social}, ${/^sede\b/i.test(sede || '') ? sede : 'Sede ' + (sede || '_____________')}, con el fin de evaluar su estado físico, funcionamiento, ubicación y cumplimiento de las condiciones requeridas para la prestación segura del servicio de salud.`;
  const CONCL = 'Se realizó la revisión del inventario y equipos biomédicos de los consultorios médicos, evidenciando que los elementos inspeccionados se encuentran en condiciones normales de funcionamiento para la prestación del servicio, salvo las observaciones y recomendaciones descritas en el presente informe.';
  const fmtFAR = () => st.fmt.acta_comite || CAT.FORMATOS.acta_comite || {};
  const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(0, 80);
  const nrm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const horaTxt = (t) => { if (!t) return ''; const [hh, mm] = t.split(':').map(Number); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'a. m.' : 'p. m.'}`; };
  const fechaLarga = (s) => { if (!s) return ''; const d = new Date(String(s).slice(0, 10) + 'T12:00:00'); return `${d.getDate()} de ${CAT.MESES[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`; };
  const uid = () => [...crypto.getRandomValues(new Uint8Array(6))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const malo = (x) => x && x.est && x.est !== 'Bueno';
  const firmantesDef = () => [
    { k: uid(), grupo: 'Responsable de almacén' }, { k: uid(), grupo: 'Quien entrega' }, { k: uid(), grupo: 'Quien entrega' },
    { k: uid(), grupo: 'Quien recibe' }, { k: uid(), grupo: 'Quien recibe' },
    { k: uid(), grupo: 'Área Biomédica (IBCOL)', nombre: st.emp?.responsable || '', cargo: 'Ingeniera Biomédica', firma: st.firma || null },
  ];

  // equipos de una sede, en el orden del inventario
  const datosSede = async (ent, sede) => {
    const [cons, eqs] = await Promise.all([S.list('consultorios', { entidad_id: ent.id }), S.list('equipos', { entidad_id: ent.id })]);
    const cs = A.ordenar(cons).filter((c) => !sede || (c.sede || 'Sede principal') === sede);
    const porC = cs.map((c) => ({ c, eqs: eqs.filter((e) => e.consultorio_id === c.id).sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || String(a.codigo_inv || '').localeCompare(String(b.codigo_inv || ''))) })).filter((x) => x.eqs.length);
    return { cons, porC };
  };

  // ------------------------------------------------------------------ lista en la carpeta
  A.G.revisionSedes = async (el, { ent, sede = null }) => {
    let regs = [];
    try { regs = (await S.list('tv_registros', { entidad_id: ent.id, tipo: TIPO })).filter((r) => !sede || r.periodo === sede); }
    catch (e) { el.innerHTML = `<section class="panel"><div class="empty">${h(e.message)}</div></section>`; return; }
    regs.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || String(b.datos?.numero || '').localeCompare(String(a.datos?.numero || '')));
    el.innerHTML = `<section class="panel"><header><div><h2>Rondas de verificación · Actas de revisión de sedes y equipos</h2><span class="muted" style="font-size:.85rem">Formato acta de reunión ${h(fmtFAR().codigo || 'FAR-013')}. En cada ronda se marcan los equipos del inventario de la sede, su estado y los hallazgos; se agregan fotos y firman los responsables (en pantalla o por enlace al celular). El PDF queda en esta carpeta, en la subcarpeta de la sede.</span></div>
      ${esProp() ? `<div class="actions"><button class="btn pri" data-act="rvNueva">${I.mas} Nueva acta de revisión</button></div>` : ''}</header>
      ${regs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Acta No.</th><th>Fecha</th><th>Sede</th><th>Área o servicio</th><th>Equipos verificados</th><th>Hallazgos</th><th>Firmas</th><th></th></tr></thead><tbody>
        ${regs.map((r) => { const d = r.datos || {}; const it = d.items || []; const ver = it.filter((x) => x.v).length; const hal = it.filter((x) => x.hall || malo(x)).length + (d.extras || []).length; const fs = (d.firmantes || []).filter((x) => x.nombre || x.firma); const fir = fs.filter((x) => x.firma).length;
          return `<tr class="clic" data-act="rvVer" data-id="${r.id}"><td class="mono">${h(d.numero || '')}</td><td class="num">${UI.fecha(r.fecha)}</td><td>${h(r.periodo || '')}</td><td>${h(d.area || '')}</td>
          <td><span class="pill ${it.length && ver === it.length ? 'ok' : 'warn'}">${ver}/${it.length}</span></td><td>${hal ? `<span class="pill warn">${hal}</span>` : '<span class="pill ok">0</span>'}</td><td><span class="pill ${fs.length && fir === fs.length ? 'ok' : 'warn'}">${fir}/${fs.length}</span></td>
          <td><div class="row-actions"><button class="icon-btn" data-act="rvVer" data-id="${r.id}" aria-label="Ver PDF" title="Ver PDF">${I.pdf}</button>${esProp() ? `<button class="icon-btn" data-act="rvEdit" data-id="${r.id}" aria-label="Modificar" title="Modificar la ronda, el informe o las firmas">${I.edit}</button><button class="icon-btn" data-act="rvCel" data-id="${r.id}" aria-label="Firmar en el celular" title="Enviar enlace para firmar en el celular (WhatsApp)">📱</button><button class="icon-btn" data-act="rvCopia" data-id="${r.id}" aria-label="Copiar" title="Nueva ronda a partir de esta (mismos equipos, sin firmas ni fotos)">⧉</button><button class="icon-btn bad" data-act="rvDel" data-id="${r.id}" aria-label="Eliminar">${I.trash || I.x}</button>` : ''}</div></td></tr>`; }).join('')}
      </tbody></table></div>` : `<div class="empty">Aún no hay actas de revisión${sede ? ' de esta sede' : ''}.${esProp() ? ' Use «Nueva acta de revisión».' : ''}</div>`}</section>`;
    const reg = (id) => regs.find((x) => x.id === id);
    A.acts({
      rvNueva: () => A.formRevision(ent, null, { sede, regs }),
      rvEdit: (d) => A.formRevision(ent, reg(d.id), { sede, regs }),
      rvCopia: (d) => { const b = reg(d.id); A.formRevision(ent, { _copia: true, periodo: b.periodo, datos: { ...b.datos, numero: null, documento_id: null, fotos: [], firmantes: (b.datos.firmantes || []).map((x) => ({ ...x, k: uid(), firma: x.grupo === 'Área Biomédica (IBCOL)' ? x.firma : null })), items: (b.datos.items || []).map((x) => ({ ...x, v: false })) } }, { sede, regs }); },
      rvCel: (d) => A.firmaCelRevision(ent, reg(d.id)),
      rvVer: async (d) => {
        const r = reg(d.id);
        try {
          let blob = null; const doc = r.datos?.documento_id ? await S.get('documentos', r.datos.documento_id).catch(() => null) : null;
          if (doc) blob = await S.fileBlob(doc.archivo).catch(() => null);
          if (!blob) blob = await A.pdfRevision(ent, r);
          S.log('CONSULTA', 'tv_registros', r.id, `Acta de revisión ${r.datos?.numero || ''} · ${r.periodo || ''}`);
          UI.verPDF({ titulo: `Acta de revisión ${r.datos?.numero || ''} · ${r.periodo || ''}`, blob, nombre: nombreDoc(r) });
        } catch (er) { toast(er.message, true); }
      },
      rvDel: async (d) => {
        const r = reg(d.id);
        if (!(await confirmar(`¿Eliminar el acta de revisión ${r.datos?.numero || ''} de ${r.periodo || ''}? Su PDF pasa a la Papelera.`, 'Eliminar'))) return;
        if (r.datos?.documento_id) { const doc = await S.get('documentos', r.datos.documento_id).catch(() => null); if (doc) await S.remove('documentos', doc.id); }
        await S.remove('tv_registros', r.id); S.log('ELIMINAR', 'tv_registros', r.id, `Acta de revisión ${r.datos?.numero || ''} · ${r.periodo || ''}`); toast('Acta eliminada'); A.recargar();
      },
    });
  };
  const nombreDoc = (r) => `${fmtFAR().codigo || 'FAR-013'} Acta revisión ${r.datos?.numero || ''} - ${r.periodo || ''} - ${UI.fecha(r.fecha).replace(/\//g, '-')}.pdf`;

  // ------------------------------------------------------------------ formulario
  const tabs = (l) => `<div class="tabs" role="tablist">${l.map((t, i) => `<button type="button" role="tab" data-tab="${i}" class="${i ? '' : 'on'}">${h(t)}</button>`).join('')}</div>`;
  const firmaCelda = (src) => (src ? `<img src="${src}" alt="Firma" style="max-height:38px;max-width:120px">` : '<span class="muted" style="font-size:.8rem">Sin firma</span>');
  const filaFirm = (x = {}) => `<div class="rv-firm" data-k="${h(x.k || uid())}" style="display:grid;grid-template-columns:170px 1fr 1fr 110px 130px auto;gap:6px;align-items:center;margin-bottom:6px">
    <select data-f="grupo" aria-label="Grupo">${GRUPOS.map((g) => `<option ${g === x.grupo ? 'selected' : ''}>${h(g)}</option>`).join('')}</select>
    <input data-f="nombre" placeholder="Nombre" aria-label="Nombre" value="${h(x.nombre || '')}"><input data-f="cargo" placeholder="Cargo" aria-label="Cargo" value="${h(x.cargo || '')}"><input data-f="cedula" placeholder="C.C." aria-label="Cédula" value="${h(x.cedula || '')}">
    <div class="rv-fir" data-firma="${h(x.firma || '')}" data-fecha="${h(x.fecha || '')}" data-via="${h(x.via || '')}">${firmaCelda(x.firma)}</div>
    <div class="actions" style="gap:4px;flex-wrap:nowrap"><button type="button" class="btn sm" data-fdib title="Firmar en pantalla o cargar la imagen de la firma">✍</button><button type="button" class="btn sm" data-fcel title="Enviar enlace por WhatsApp para que firme en su celular">📱</button><button type="button" class="icon-btn bad" data-fdel aria-label="Quitar">${I.x}</button></div></div>`;

  A.formRevision = async (ent, r = null, { sede = null, regs = [] } = {}) => {
    const d = r?.datos || {}; let nuevo = !r || r._copia;
    const sedes = A.sedesDe(await S.list('consultorios', { entidad_id: ent.id }), ent);
    let sedeSel = r?.periodo || sede || sedes[0] || '';
    const nums = regs.map((x) => parseInt(String(x.datos?.numero || '').replace(/\D/g, ''), 10)).filter((n) => !isNaN(n));
    const numero = !nuevo && d.numero ? d.numero : String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
    const fecha = (!nuevo && r.fecha) || UI.hoy();
    const ronda = {}; (d.items || []).forEach((x) => { if (x.id) ronda[x.id] = { v: !!x.v, est: x.est || '', hall: x.hall || '' }; });
    let extras = (d.extras || []).map((x) => ({ ...x })), fotos = [...(d.fotos || [])]; const nuevasFotos = [];
    let servSel = d.servicios ? new Set(d.servicios) : null; // ids de servicios incluidos (null = todos)
    let objManual = !!d.objetivo_manual;
    const cuerpo = `<form class="form acta-form" onsubmit="return false">${tabs(['1. Encuentro', '2. Ronda de verificación', '3. Informe', '4. Evidencia fotográfica', '5. Firmas'])}
      <div data-panel="0"><div class="fields">
        ${f.input('numero', 'Acta No.', numero)}${f.input('fecha', 'Fecha de la revisión', fecha, { type: 'date' })}
        ${f.sel('tipo', 'Tipo de encuentro', ['Revisión', 'Capacitación', 'Comité'], d.tipo || 'Revisión')}${f.sel('metodologia', 'Metodología', ['Presencial', 'Virtual'], d.metodologia || 'Presencial')}
        ${f.input('hora_ini', 'Hora inicial', d.hora_ini || '08:00', { type: 'time' })}${f.input('hora_fin', 'Hora final', d.hora_fin || '10:00', { type: 'time' })}
        ${f.input('tema', 'Tema a tratar', d.tema || 'Revisión de equipos biomédicos y entrega sede.', { full: true })}
        ${f.input('empresa', 'Empresa', d.empresa || ent.razon_social || '')}${f.sel('sede', 'Sede', sedes.length ? sedes : ['Sede principal'], sedeSel)}
        ${f.input('area', 'Área o servicio (se llena con los servicios de la ronda; puede cambiarlo)', d.area || '', { full: true })}
      </div></div>
      <div data-panel="1" hidden>
        <div class="actions" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px"><span data-rvcont class="muted"></span>
          <span class="actions" style="gap:6px;flex-wrap:wrap"><input type="search" data-rvbus placeholder="Buscar código, equipo, serie…" style="min-width:200px"><button type="button" class="btn sm" data-rvtodos title="Marca como verificados (estado Bueno) los equipos que se ven y aún no tienen marca">✓ Marcar todos verificados</button><button type="button" class="btn sm" data-rvnada>✕ Desmarcar todos</button></span></div>
        <div data-rvserv style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px"></div>
        <div data-rvtabla style="max-height:52vh;overflow:auto;border:1px solid var(--line);border-radius:10px"></div>
        <fieldset style="margin-top:10px"><legend>Equipos encontrados que no están en el inventario</legend><div data-rvext></div><button type="button" class="btn sm" data-rvextadd>${I.mas} Agregar equipo no inventariado</button></fieldset>
      </div>
      <div data-panel="2" hidden><div class="fields">
        ${f.area('objetivo', '1. Objetivo', d.objetivo || objetivoDe(ent, sedeSel), { rows: 3 })}
        ${f.area('alcance', '2. Alcance (una línea por punto)', (d.alcance || ALCANCE).join('\n'), { rows: 6 })}
        <div class="field full"><div class="actions" style="justify-content:space-between;align-items:center"><label for="f_hallazgos">3. Hallazgos</label><button type="button" class="btn sm" data-rvhall title="Escribe los hallazgos de la ronda (equipos con estado distinto de Bueno, con hallazgo o no inventariados)">Traer hallazgos de la ronda</button></div>
          <textarea id="f_hallazgos" name="hallazgos" rows="7" placeholder="Use “- ” al inicio de cada línea para viñetas.">${h(d.hallazgos || '')}</textarea></div>
        ${f.area('condiciones', '4. Condiciones generales observadas', d.condiciones || '', { rows: 4 })}
        ${f.area('recomendaciones', '5. Recomendaciones (una línea por recomendación)', (d.recomendaciones || RECOM).join('\n'), { rows: 5 })}
        ${f.area('conclusion', '6. Conclusión', d.conclusion || CONCL, { rows: 4 })}
        <label class="checks full"><input type="checkbox" name="tabla_equipos" data-single ${d.tabla_equipos === false ? '' : 'checked'}> <span>Incluir en el PDF la tabla de equipos verificados de la ronda</span></label>
      </div></div>
      <div data-panel="3" hidden><p class="muted" style="margin:0 0 8px">Fotos de la ronda (también puede tomar la foto de un equipo desde su fila con 📷). Escriba una descripción corta: sale debajo de la foto en el PDF.</p>
        <div data-rvfotos style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px"></div>
        <div class="actions" style="margin-top:8px"><label class="btn sm">${I.subir} Cargar fotos<input type="file" accept="image/*" multiple hidden data-rvfin></label><label class="btn sm">📷 Tomar foto<input type="file" accept="image/*" capture="environment" hidden data-rvfin></label></div></div>
      <div data-panel="4" hidden><p class="muted" style="margin:0 0 8px">Quienes firman el acta. Cada uno firma en pantalla (✍) o recibe un enlace por WhatsApp para firmar en su celular (📱): su firma, nombre, cargo y cédula pasan solos al acta.</p>
        <div data-rvfirm>${(d.firmantes?.length ? d.firmantes : firmantesDef()).map(filaFirm).join('')}</div>
        <button type="button" class="btn sm" data-rvfadd>${I.mas} Agregar firmante</button></div>
    </form>`;
    const m = modal({ titulo: `${nuevo ? 'Nueva acta' : 'Acta ' + numero} de revisión de sede · ${ent.razon_social}`, size: 'wide', cuerpo,
      acciones: [{ t: 'Cancelar' }, { t: `${I.pdf} Guardar y ver PDF`, cls: 'pri', fn: async (mm) => guardar(mm) }] });
    const b = m.body, $ = (s) => b.querySelector(s);
    b.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; b.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === t)); b.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; }); });
    $('[name=objetivo]').addEventListener('input', () => { objManual = true; });

    // ---- ronda
    let porC = [];
    const leerRonda = () => b.querySelectorAll('[data-rveq]').forEach((tr) => { ronda[tr.dataset.rveq] = { v: tr.querySelector('[data-rv=v]').checked, est: tr.querySelector('[data-rv=est]').value, hall: tr.querySelector('[data-rv=hall]').value.trim() }; });
    const incluidos = () => porC.filter((x) => !servSel || servSel.has(x.c.id));
    const cargarSede = async () => { ({ porC } = await datosSede(ent, sedeSel)); if (servSel) servSel = new Set([...servSel].filter((id) => porC.some((x) => x.c.id === id))); if (servSel && !servSel.size) servSel = null; pintarServ(); pintarRonda(); };
    const pintarServ = () => {
      $('[data-rvserv]').innerHTML = porC.length ? `<span class="muted" style="font-size:.85rem;align-self:center">Servicios de la ronda:</span>${porC.map((x) => `<label class="mes-chk ${!servSel || servSel.has(x.c.id) ? 'on' : ''}" style="padding:4px 10px"><input type="checkbox" data-rvsv="${x.c.id}" ${!servSel || servSel.has(x.c.id) ? 'checked' : ''}><b>${h(x.c.nombre)}</b> <small>${x.eqs.length}</small></label>`).join('')}` : '';
      if (!objManual) $('[name=objetivo]').value = objetivoDe(ent, sedeSel);
      const ar = $('[name=area]'); if (!ar.dataset.manual) ar.value = incluidos().map((x) => x.c.nombre).join(', ');
    };
    const pintarRonda = () => {
      const q = nrm($('[data-rvbus]').value);
      const nf = (id) => [...fotos, ...nuevasFotos].filter((p) => p.eq_id === id).length;
      const lst = incluidos();
      $('[data-rvtabla]').innerHTML = lst.length ? `<table class="tbl" style="margin:0"><thead style="position:sticky;top:0;z-index:1"><tr><th style="width:34px">✓</th><th>Código</th><th>Equipo</th><th>Marca · modelo · serie</th><th style="width:150px">Estado</th><th>Hallazgo / observación</th><th style="width:44px">📷</th></tr></thead><tbody>
        ${lst.map((x) => { const fil = x.eqs.filter((e) => !q || nrm([e.codigo_inv, e.nombre, e.marca, e.modelo, e.serie, e.activo_fijo].join(' ')).includes(q)); if (!fil.length) return '';
          return `<tr><td colspan="7" style="background:var(--soft,#eef5f8);font-weight:700;font-size:.82rem">${h(x.c.nombre)} · ${x.eqs.length} equipo(s)</td></tr>${fil.map((e) => { const o = ronda[e.id] || {}; const baja = /baja/i.test(e.estado || ''); return `<tr data-rveq="${e.id}" class="${o.v ? 'rv-ok' : ''}" style="${o.v ? 'background:rgba(46,160,67,.07)' : ''}">
            <td><input type="checkbox" data-rv="v" ${o.v ? 'checked' : ''} aria-label="Verificado"></td><td class="mono" style="font-size:.8rem">${h(e.codigo_inv || '')}</td><td>${h(e.nombre)}${baja ? ' <span class="pill">baja</span>' : ''}</td>
            <td style="font-size:.8rem">${h([e.marca, e.modelo, e.serie].filter((z) => z && !/^no registra$/i.test(z)).join(' · '))}</td>
            <td><select data-rv="est" aria-label="Estado"><option value="">—</option>${ESTADOS.map((s) => `<option ${s === (o.est || (baja ? 'Dado de baja' : '')) ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
            <td><input data-rv="hall" value="${h(o.hall || '')}" placeholder="Sin novedad" aria-label="Hallazgo" style="width:100%"></td>
            <td><label class="icon-btn" title="Tomar o cargar foto de este equipo" style="cursor:pointer">📷${nf(e.id) ? `<small>${nf(e.id)}</small>` : ''}<input type="file" accept="image/*" capture="environment" hidden data-rvfeq="${e.id}"></label></td></tr>`; }).join('')}`; }).join('')}</tbody></table>`
        : `<div class="empty">${sedeSel ? `La sede ${h(sedeSel)} no tiene equipos en el inventario.` : 'Elija la sede.'}</div>`;
      contar();
    };
    const contar = () => { leerRonda(); const ids = incluidos().flatMap((x) => x.eqs.map((e) => e.id)); const v = ids.filter((id) => ronda[id]?.v).length; const hl = ids.filter((id) => ronda[id]?.hall || malo(ronda[id])).length;
      $('[data-rvcont]').innerHTML = `<b>${v}</b> de <b>${ids.length}</b> equipos verificados · <b>${hl + extras.length}</b> con hallazgos`; };
    const pintarExt = () => {
      $('[data-rvext]').innerHTML = extras.map((x, i) => `<div data-rvx="${i}" style="display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr 140px 1.6fr auto;gap:6px;margin-bottom:6px"><input data-x="nombre" placeholder="Equipo" value="${h(x.nombre || '')}"><input data-x="marca" placeholder="Marca" value="${h(x.marca || '')}"><input data-x="serie" placeholder="Serie" value="${h(x.serie || '')}"><input data-x="servicio" placeholder="Servicio / ubicación" value="${h(x.servicio || '')}">
        <select data-x="est">${ESTADOS.map((s) => `<option ${s === (x.est || 'Bueno') ? 'selected' : ''}>${s}</option>`).join('')}</select><input data-x="hall" placeholder="Hallazgo" value="${h(x.hall || '')}"><button type="button" class="icon-btn bad" data-rvxdel="${i}" aria-label="Quitar">${I.x}</button></div>`).join('') || '<span class="muted" style="font-size:.85rem">Ninguno.</span>';
    };
    const leerExt = () => { extras = [...b.querySelectorAll('[data-rvx]')].map((row) => Object.fromEntries([...row.querySelectorAll('[data-x]')].map((i) => [i.dataset.x, i.value.trim()]))).filter((x) => x.nombre || x.hall); };
    const pintarFotos = async () => {
      const urls = await Promise.all(fotos.map(async (p) => { try { return URL.createObjectURL(await S.fileBlob(p.archivo)); } catch { return ''; } }));
      $('[data-rvfotos]').innerHTML = [...fotos.map((p, i) => ['v', i, urls[i], p]), ...nuevasFotos.map((p, i) => ['n', i, p.dataURL, p])].map(([t, i, src, p]) => `<figure style="margin:0;border:1px solid var(--line);border-radius:10px;padding:6px;position:relative"><img src="${src}" alt="" style="width:100%;height:120px;object-fit:cover;border-radius:6px">
        <input data-fdesc="${t}${i}" value="${h(p.desc || '')}" placeholder="Descripción" style="width:100%;margin-top:4px;font-size:.8rem"><button type="button" class="icon-btn bad" data-fq="${t}${i}" aria-label="Quitar foto" style="position:absolute;top:8px;right:8px;background:#fff">${I.x}</button></figure>`).join('') || '<span class="muted">Sin fotos.</span>';
    };
    const leerDesc = () => b.querySelectorAll('[data-fdesc]').forEach((i) => { const k = i.dataset.fdesc; const o = k[0] === 'v' ? fotos[+k.slice(1)] : nuevasFotos[+k.slice(1)]; if (o) o.desc = i.value.trim(); });
    $('[name=sede]').addEventListener('change', async (e) => { leerRonda(); sedeSel = e.target.value; servSel = null; await cargarSede(); });
    $('[name=area]').addEventListener('input', (e) => { e.target.dataset.manual = '1'; });
    $('[data-rvbus]').addEventListener('input', () => { leerRonda(); pintarRonda(); });
    b.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.matches('[data-rvsv]')) { leerRonda(); const ids = [...b.querySelectorAll('[data-rvsv]')].filter((x) => x.checked).map((x) => x.dataset.rvsv); servSel = ids.length === porC.length ? null : new Set(ids); pintarServ(); pintarRonda(); return; }
      if (t.matches('[data-rv]')) { const tr = t.closest('[data-rveq]'); if (t.dataset.rv === 'est' && t.value && !tr.querySelector('[data-rv=v]').checked) tr.querySelector('[data-rv=v]').checked = true; if (t.dataset.rv === 'v' && t.checked && !tr.querySelector('[data-rv=est]').value) tr.querySelector('[data-rv=est]').value = 'Bueno'; const ok = tr.querySelector('[data-rv=v]').checked; tr.style.background = ok ? 'rgba(46,160,67,.07)' : ''; contar(); return; }
      if (t.matches('[data-rvfeq]')) { const fl = t.files[0]; if (!fl) return; const eq = porC.flatMap((x) => x.eqs).find((z) => z.id === t.dataset.rvfeq); nuevasFotos.push({ dataURL: await UI.reducirImagen(fl, 1400, 'image/jpeg'), desc: `${eq?.nombre || ''} ${eq?.codigo_inv || ''}`.trim(), eq_id: t.dataset.rvfeq }); leerRonda(); pintarRonda(); pintarFotos(); toast('Foto agregada a la evidencia'); return; }
      if (t.matches('[data-rvfin]')) { leerDesc(); for (const fl of t.files) nuevasFotos.push({ dataURL: await UI.reducirImagen(fl, 1400, 'image/jpeg'), desc: '' }); t.value = ''; pintarFotos(); }
    });
    b.addEventListener('input', (e) => { if (e.target.matches('[data-rv=hall]')) contar(); });
    b.addEventListener('click', async (e) => {
      if (e.target.closest('[data-rvtodos]')) { b.querySelectorAll('[data-rveq]').forEach((tr) => { const c = tr.querySelector('[data-rv=v]'); if (!c.checked) { c.checked = true; const s = tr.querySelector('[data-rv=est]'); if (!s.value) s.value = 'Bueno'; tr.style.background = 'rgba(46,160,67,.07)'; } }); contar(); return; }
      if (e.target.closest('[data-rvnada]')) { if (!(await confirmar('¿Quitar la marca de verificado a los equipos que se ven? Los estados y hallazgos escritos se conservan.', 'Desmarcar'))) return; b.querySelectorAll('[data-rveq] [data-rv=v]').forEach((c) => { c.checked = false; c.closest('tr').style.background = ''; }); contar(); return; }
      if (e.target.closest('[data-rvextadd]')) { leerExt(); extras.push({ est: 'Bueno' }); pintarExt(); contar(); return; }
      const xd = e.target.closest('[data-rvxdel]'); if (xd) { leerExt(); extras.splice(+xd.dataset.rvxdel, 1); pintarExt(); contar(); return; }
      const fq = e.target.closest('[data-fq]'); if (fq) { leerDesc(); const k = fq.dataset.fq; if (k[0] === 'v') fotos.splice(+k.slice(1), 1); else nuevasFotos.splice(+k.slice(1), 1); pintarFotos(); leerRonda(); pintarRonda(); return; }
      if (e.target.closest('[data-rvhall]')) {
        leerRonda(); leerExt(); const lns = [];
        incluidos().forEach((x) => x.eqs.forEach((eq) => { const o = ronda[eq.id]; if (o && (o.hall || malo(o))) lns.push(`- ${x.c.nombre} · ${eq.nombre}${eq.codigo_inv ? ' (' + eq.codigo_inv + ')' : ''}: ${[malo(o) ? o.est : '', o.hall].filter(Boolean).join('. ')}.`.replace(/\.\.$/, '.')); }));
        extras.forEach((x) => lns.push(`- Equipo no inventariado: ${[x.nombre, x.marca, x.serie ? 'serie ' + x.serie : ''].filter(Boolean).join(' ')}${x.servicio ? ' (' + x.servicio + ')' : ''}${x.hall ? ': ' + x.hall : ''}.`));
        const sinV = incluidos().flatMap((x) => x.eqs).filter((eq) => !ronda[eq.id]?.v).length;
        if (sinV) lns.push(`- ${sinV} equipo(s) del inventario quedaron sin verificar en la ronda.`);
        if (!lns.length) lns.push('- No se encontraron novedades: los equipos verificados se encuentran en buen estado.');
        const ta = $('[name=hallazgos]'); ta.value = lns.join('\n'); toast('Hallazgos de la ronda escritos'); return;
      }
      if (e.target.closest('[data-rvfadd]')) { $('[data-rvfirm]').insertAdjacentHTML('beforeend', filaFirm({ grupo: 'Otro' })); return; }
      const fdel = e.target.closest('[data-fdel]'); if (fdel) { fdel.closest('.rv-firm').remove(); return; }
      const dib = e.target.closest('[data-fdib]');
      if (dib) { const row = dib.closest('.rv-firm'); const nom = row.querySelector('[data-f=nombre]').value; const c = row.querySelector('.rv-fir'); const res = await UI.pedirFirma({ titulo: `Firma${nom ? ' · ' + nom : ''}`, actual: row.querySelector('[data-f=grupo]').value === 'Área Biomédica (IBCOL)' ? st.firma : null }); if (res) { c.dataset.firma = res; c.dataset.fecha = new Date().toISOString(); c.dataset.via = 'pantalla'; c.innerHTML = firmaCelda(res); } return; }
      const cel = e.target.closest('[data-fcel]');
      if (cel) { const row = cel.closest('.rv-firm'); const g = await guardar(null, { silencio: true }); if (!g) return; m.cerrar(); A.firmaCelRevision(ent, g, row.dataset.k); }
    });
    pintarExt(); pintarFotos(); await cargarSede();

    // v276 · un acta nueva se crea una sola vez: si se guarda dos veces (📱 y luego «Guardar y ver PDF», o dos toques seguidos)
    //        la segunda vez se actualiza la misma acta en lugar de crear otra
    let enCurso = null;
    const guardar = (mm, op = {}) => { if (enCurso) return enCurso; enCurso = guardar0(mm, op).finally(() => { enCurso = null; }); return enCurso; };
    const guardar0 = async (mm, { silencio = false } = {}) => {
      leerRonda(); leerExt(); leerDesc();
      const v = leer(b);
      if (!v.numero) { toast('Escriba el número del acta', true); return false; }
      if (!v.sede) { toast('Elija la sede', true); return false; }
      const firmantes = [...b.querySelectorAll('.rv-firm')].map((row) => { const c = row.querySelector('.rv-fir'); return { k: row.dataset.k, grupo: row.querySelector('[data-f=grupo]').value, nombre: row.querySelector('[data-f=nombre]').value.trim(), cargo: row.querySelector('[data-f=cargo]').value.trim(), cedula: row.querySelector('[data-f=cedula]').value.trim(), firma: c.dataset.firma || null, fecha: c.dataset.fecha || null, via: c.dataset.via || null }; });
      const items = incluidos().flatMap((x) => x.eqs.map((e) => { const o = ronda[e.id] || {}; return { id: e.id, codigo: e.codigo_inv || '', nombre: e.nombre, marca: e.marca || '', modelo: e.modelo || '', serie: e.serie || '', servicio: x.c.nombre, v: !!o.v, est: o.est || '', hall: o.hall || '' }; }));
      // lo que llegó mientras el acta estaba abierta (firmas por el celular) no se pierde
      const fresco = !nuevo && r?.id ? await S.get('tv_registros', r.id).catch(() => null) : null;
      (fresco?.datos?.firmantes || []).forEach((y) => { const x = firmantes.find((z) => z.k === y.k); if (x && y.via === 'celular' && y.firma && (!x.firma || x.via !== 'pantalla')) Object.assign(x, { firma: y.firma, nombre: x.nombre || y.nombre, cargo: x.cargo || y.cargo, cedula: x.cedula || y.cedula, fecha: y.fecha, via: 'celular' }); });
      toast('Guardando acta…');
      const base = `${ent.id}/general/${CARPETA}/fotos/${Date.now()}`;
      for (const [i, p] of nuevasFotos.entries()) { const blob = await (await fetch(p.dataURL)).blob(); const path = `${base}-${i}.jpg`; await S.upload(path, new Blob([blob], { type: 'image/jpeg' })); fotos.push({ archivo: path, desc: p.desc || '', ...(p.eq_id ? { eq_id: p.eq_id } : {}) }); }
      nuevasFotos.length = 0;
      const datos = { ...(fresco?.datos || {}), numero: v.numero, tipo: v.tipo, metodologia: v.metodologia, hora_ini: v.hora_ini, hora_fin: v.hora_fin, tema: v.tema, empresa: v.empresa, area: v.area,
        servicios: servSel ? [...servSel] : null, items, extras, objetivo: v.objetivo, objetivo_manual: objManual, alcance: v.alcance.split('\n').map((x) => x.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean),
        hallazgos: v.hallazgos, condiciones: v.condiciones, recomendaciones: v.recomendaciones.split('\n').map((x) => x.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean), conclusion: v.conclusion,
        tabla_equipos: !!v.tabla_equipos, fotos, firmantes, documento_id: nuevo ? null : (fresco?.datos?.documento_id || d.documento_id || null) };
      const fila = { entidad_id: ent.id, tipo: TIPO, anio: +String(v.fecha).slice(0, 4), periodo: v.sede, fecha: v.fecha, datos };
      let g = !nuevo && r?.id ? await S.update('tv_registros', r.id, fila) : await S.insert('tv_registros', fila);
      g = g || { ...r, ...fila };
      if (nuevo && g?.id) { nuevo = false; r = { ...g }; }
      const { blob } = await A.guardarPdfRevision(ent, g);
      if (g.datos?.documento_id) r = { ...r, datos: { ...(r.datos || {}), documento_id: g.datos.documento_id } };
      S.log(nuevo ? 'CREAR' : 'EDITAR', 'tv_registros', g.id, `Acta de revisión ${v.numero} · ${v.sede} · ${items.filter((x) => x.v).length}/${items.length} equipos verificados`);
      if (!silencio) { toast(`Acta de revisión ${v.numero} guardada en la carpeta (${v.sede})`); UI.verPDF({ titulo: `Acta de revisión ${v.numero} · ${v.sede}`, blob, nombre: nombreDoc(g) }); A.recargar(); }
      return g;
    };
  };

  // genera el PDF y lo deja en la carpeta (mismo documento, la versión anterior queda en el historial)
  A.guardarPdfRevision = async (ent, g) => {
    const blob = await A.pdfRevision(ent, g); const d = g.datos || {}; const nombre = nombreDoc(g);
    const old = d.documento_id ? await S.get('documentos', d.documento_id).catch(() => null) : null;
    if (old) {
      const path = `${ent.id}/general/${CARPETA}/${Date.now()}-${slug(nombre)}`; await S.upload(path, blob);
      await S.update('documentos', old.id, { nombre, archivo: path, tamano: blob.size, subcarpeta: g.periodo || null, fecha_documento: g.fecha, versiones: [...(old.versiones || []), { archivo: old.archivo, fecha: old.updated_at || old.created_at }] });
      return { blob, doc: { ...old, archivo: path, nombre } };
    }
    const doc = await A.guardarPDF({ blob, nombre, entidad_id: ent.id, equipo_id: null, carpeta: CARPETA, subcarpeta: g.periodo || null });
    if (doc?.id) { g.datos = { ...d, documento_id: doc.id }; await S.update('tv_registros', g.id, { datos: g.datos }); }
    return { blob, doc };
  };

  // ------------------------------------------------------------------ firma en el celular (WhatsApp)
  A.firmaCelRevision = async (ent, r, kSel = null) => {
    let previas = []; try { previas = (await S.list('firmas_remotas', { entidad_id: ent.id })).filter((x) => x.pos?.revision === r.id); } catch (e) { if (/firmas_remotas|schema cache|does not exist/i.test(e.message || '')) { toast('Falta ejecutar supabase/firma_remota.sql en Supabase', true); return; } }
    const fs = (r.datos?.firmantes || []);
    if (!fs.length) { toast('El acta no tiene firmantes', true); return; }
    const k0 = kSel || (fs.find((x) => !x.firma) || fs[0]).k;
    modal({ titulo: `Firma en el celular · Acta de revisión ${r.datos?.numero || ''}`, size: 'sm',
      cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="margin:0 0 8px">Se crea un enlace para que la persona vea el acta y firme con el dedo desde su celular. Su firma, nombre, cargo y cédula quedan en el acta y se vuelve a generar el PDF.</p>
        ${f.sel('k', 'Quién firma', fs.map((x) => [x.k, `${x.grupo}${x.nombre ? ' · ' + x.nombre : ''}${x.firma ? ' (ya firmó)' : ''}`]), k0)}
        ${f.input('para', 'Nombre de quien firma', fs.find((x) => x.k === k0)?.nombre || '')}${f.input('cel', 'Celular para enviar por WhatsApp (opcional)', '', { type: 'tel' })}${f.sel('dias', 'El enlace vence en', [['1', '1 día'], ['3', '3 días'], ['7', '7 días']], '7')}
        ${previas.length ? `<p class="muted" style="font-size:.82rem">Enlaces anteriores de esta acta: ${previas.length}.</p>` : ''}</form>`,
      alAbrir: (mm) => { const s = mm.body.querySelector('[name=k]'); s.onchange = () => { mm.body.querySelector('[name=para]').value = fs.find((x) => x.k === s.value)?.nombre || ''; }; },
      acciones: [...(previas.length ? [{ t: `Enlaces (${previas.length})`, fn: () => { A.listaFirmasCel({ nombre: `Acta de revisión ${r.datos?.numero || ''}` }, previas); return false; } }] : []), { t: 'Cancelar' }, { t: 'Crear enlace', cls: 'pri', fn: async (mm) => {
        const v = leer(mm.body); const dias = +v.dias || 7; const fm = fs.find((x) => x.k === v.k);
        let doc = r.datos?.documento_id ? await S.get('documentos', r.datos.documento_id).catch(() => null) : null;
        if (!doc) ({ doc } = await A.guardarPdfRevision(ent, r));
        const url_pdf = await S.enlace(doc.archivo, dias * 86400, doc.nombre).catch(() => null);
        const tk = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, '0')).join('');
        const nomDoc = `Acta de revisión ${r.datos?.numero || ''} · ${r.periodo || ''}`;
        await S.insert('firmas_remotas', { token: tk, documento_id: null, entidad_id: ent.id, nombre_doc: nomDoc, url_pdf, pos: { revision: r.id, k: v.k, grupo: fm?.grupo || '' }, para: v.para || null, creado_por: st.perfil?.usuario, expira: new Date(Date.now() + dias * 86400000).toISOString() });
        S.log('ENVIO', 'tv_registros', r.id, `Enlace de firma en el celular · ${nomDoc}${v.para ? ' para ' + v.para : ''}`);
        const link = new URL(`firma.html?t=${tk}`, location.href).href;
        const rol = { 'Quien entrega': 'quien entrega', 'Quien recibe': 'quien recibe', 'Responsable de almacén': 'responsable de almacén' }[fm?.grupo] || 'participante';
        const texto = `Hola${v.para ? ' ' + v.para.split(' ')[0] : ''}, IBCOL le envía el acta de revisión de equipos biomédicos No. ${r.datos?.numero || ''} de la sede ${r.periodo || ''} (${ent.razon_social}) para su revisión y firma como ${rol}. Ábrala aquí y firme desde su celular: ${link}`;
        const tel = String(v.cel || '').replace(/\D/g, ''); const wa = `https://wa.me/${tel ? (tel.length === 10 ? '57' + tel : tel) : ''}?text=${encodeURIComponent(texto)}`;
        modal({ titulo: 'Enlace de firma listo', size: 'sm', cuerpo: `<p>Envíe este enlace a quien debe firmar. Vence en ${dias} día(s).</p><input class="input" readonly value="${h(link)}" style="width:100%;font-size:.85rem" onclick="this.select()">
          <p class="muted" style="font-size:.85rem;margin-top:8px">Cuando firme, le llega un aviso a Telegram y la firma pasa sola al acta la próxima vez que usted abra el Panel de control (o con «Aplicar firmas recibidas»).</p>`,
          acciones: [{ t: 'Copiar enlace', fn: () => { navigator.clipboard?.writeText(link); toast('Enlace copiado'); return false; } }, { t: 'Enviar por WhatsApp', cls: 'pri', fn: () => { window.open(wa, '_blank', 'noopener'); return false; } }] });
      } }] });
  };
  // llamado desde A.aplicarFirmasCel (app.js)
  A.aplicarFirmaRevision = async (x) => {
    const r = await S.get('tv_registros', x.pos.revision).catch(() => null); if (!r) return true;
    const ent = await S.get('entidades', r.entidad_id); const d = r.datos || {};
    const fs = [...(d.firmantes || [])]; let i = fs.findIndex((z) => z.k === x.pos.k); if (i < 0) { fs.push({ k: x.pos.k, grupo: x.pos.grupo || 'Otro' }); i = fs.length - 1; }
    fs[i] = { ...fs[i], nombre: x.firmante?.nombre || fs[i].nombre || '', cargo: x.firmante?.cargo || fs[i].cargo || '', cedula: x.firmante?.cedula || fs[i].cedula || '', firma: x.firma, fecha: x.firmado_at || new Date().toISOString(), via: 'celular' };
    const g = { ...r, datos: { ...d, firmantes: fs } };
    await S.update('tv_registros', r.id, { datos: g.datos });
    await A.guardarPdfRevision(ent, g);
    S.log('FIRMA', 'tv_registros', r.id, `Acta de revisión ${d.numero || ''} firmada en el celular: ${fs[i].nombre} (${fs[i].grupo})`);
    return true;
  };

  // ------------------------------------------------------------------ PDF (diseño del formato FAR-013)
  A.pdfRevision = async (ent, r) => {
    const d = r.datos || {}; const fmt = fmtFAR(); const emp = st.emp || {};
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 18, TOP = 34, BOT = 34, ancho = W - 2 * M;
    const AZUL = [214, 234, 248], NEGRO = [0, 0, 0];
    const img = (src, x, y, mw, mh) => { if (!src) return; try { const p = doc.getImageProperties(src); const k = Math.min(mw / p.width, mh / p.height); doc.addImage(src, /^data:image\/png/i.test(src) ? 'PNG' : 'JPEG', x + (mw - p.width * k) / 2, y + (mh - p.height * k) / 2, p.width * k, p.height * k); } catch (e) { console.warn(e); } };
    const aData = async (path) => { try { return await UI.aDataURL(await S.fileBlob(path)); } catch { return null; } };
    let y = TOP;
    const salto = (n) => { if (y + n > H - BOT) { doc.addPage(); y = TOP; } };
    const titulo = (t, center = false) => { salto(12); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text(t, center ? W / 2 : M, y, { align: center ? 'center' : 'left' }); y += 6; };
    const J = window.PDFJ || ((dd, t, x, yy) => dd.text(t, x, yy));
    const parr = (t, fs = 9, sangria = 0) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(fs); for (const raw of String(t || '').split('\n')) { const vin = /^\s*[-•]\s+/.test(raw); const tx = raw.replace(/^\s*[-•]\s+/, ''); const an = ancho - sangria - (vin ? 6 : 0); const ls = doc.splitTextToSize(tx, an); ls.forEach((ln, i) => { salto(5); if (vin && i === 0) doc.text('•', M + sangria + 1.5, y); J(doc, ln, M + sangria + (vin ? 6 : 0), y, an, i === ls.length - 1); y += fs * 0.42; }); if (!raw.trim()) y += 1.5; } y += 2; };
    const tablaOpts = { theme: 'grid', margin: { left: M, right: M, top: TOP, bottom: BOT }, styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.2, lineColor: NEGRO, lineWidth: 0.2, textColor: NEGRO, valign: 'middle' }, headStyles: { fillColor: AZUL, textColor: NEGRO, fontStyle: 'bold', halign: 'center', lineColor: NEGRO, lineWidth: 0.2 } };
    const X = (b) => (b ? 'X' : '');
    doc.autoTable({ ...tablaOpts, startY: y, body: [
      ['FECHA DE LA REVISIÓN', fechaLarga(r.fecha)],
      ['TIPO DE ENCUENTRO', `REVISIÓN: ${X((d.tipo || 'Revisión') === 'Revisión')}              CAPACITACIÓN: ${X(d.tipo === 'Capacitación')}              COMITÉ: ${X(d.tipo === 'Comité')}`],
      ['HORA', `HORA INICIAL: ${horaTxt(d.hora_ini)}                          HORA FINAL: ${horaTxt(d.hora_fin)}`],
      ['METODOLOGÍA', `PRESENCIAL: ${X((d.metodologia || 'Presencial') === 'Presencial')}                                  VIRTUAL: ${X(d.metodologia === 'Virtual')}`],
      ['TEMA A TRATAR', d.tema || ''], ['EMPRESA', d.empresa || ent.razon_social || ''], ['SEDE', r.periodo || ''], ['ÁREA O SERVICIO', d.area || ''],
    ], styles: { ...tablaOpts.styles, fontSize: 7.5, cellPadding: 0.9 }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 44 } } });
    y = doc.lastAutoTable.finalY + 8;
    titulo('INFORME DE REVISIÓN DE INVENTARIO Y EQUIPOS BIOMÉDICOS', true);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('ACTA No.', M, y); doc.setFont('helvetica', 'normal'); doc.text(String(d.numero || ''), M + 17, y); y += 7;
    titulo('1. OBJETIVO'); parr(d.objetivo || objetivoDe(ent, r.periodo));
    titulo('2. ALCANCE'); parr('La inspección comprende todos los equipos biomédicos y accesorios existentes en la sede, incluyendo la validación de:'); parr((d.alcance || ALCANCE).map((x) => '- ' + x).join('\n'), 9, 4);
    titulo('3. HALLAZGOS'); parr('Durante la revisión del inventario y equipos biomédicos se evidenció lo siguiente:'); parr(d.hallazgos || 'Sin hallazgos.', 9, 4);
    const items = d.items || [];
    if (d.tabla_equipos !== false && (items.length || (d.extras || []).length)) {
      const ver = items.filter((x) => x.v).length, hal = items.filter((x) => x.hall || malo(x)).length;
      salto(12); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text(`Equipos de la ronda de verificación: ${ver} de ${items.length} verificados · ${hal} con hallazgos${(d.extras || []).length ? ` · ${(d.extras || []).length} no inventariado(s)` : ''}`, M, y); y += 3;
      const body = []; let serv = null, n = 0;
      items.forEach((x) => { if (x.servicio !== serv) { serv = x.servicio; body.push([{ content: serv || '', colSpan: 8, styles: { fillColor: [240, 244, 246], fontStyle: 'bold', halign: 'left' } }]); } n++; body.push([n, x.codigo, x.nombre, x.marca, x.modelo, x.serie, x.v ? (x.est || 'Bueno') : 'No verificado', x.hall || '']); });
      (d.extras || []).forEach((x, i) => { if (!i) body.push([{ content: 'EQUIPOS NO INVENTARIADOS ENCONTRADOS EN LA RONDA', colSpan: 8, styles: { fillColor: [255, 243, 224], fontStyle: 'bold', halign: 'left' } }]); n++; body.push([n, '—', x.nombre || '', x.marca || '', '', x.serie || '', x.est || '', [x.servicio, x.hall].filter(Boolean).join(' · ')]); });
      doc.autoTable({ ...tablaOpts, startY: y, head: [['N°', 'Código', 'Equipo', 'Marca', 'Modelo', 'Serie', 'Estado', 'Hallazgo / observación']], body,
        styles: { ...tablaOpts.styles, fontSize: 6.8, cellPadding: 0.8 }, columnStyles: { 0: { cellWidth: 7, halign: 'center' }, 1: { cellWidth: 21 }, 2: { cellWidth: 30 }, 3: { cellWidth: 18 }, 4: { cellWidth: 18 }, 5: { cellWidth: 21 }, 6: { cellWidth: 19 } },
        didParseCell: (c) => { if (c.section === 'body' && c.column.index === 6 && typeof c.cell.raw === 'string') { if (/No verificado|No encontrado|Malo|Fuera/i.test(c.cell.raw)) c.cell.styles.textColor = [176, 32, 32]; else if (/Regular|mantenimiento/i.test(c.cell.raw)) c.cell.styles.textColor = [160, 100, 0]; } } });
      y = doc.lastAutoTable.finalY + 7;
    }
    titulo('4. CONDICIONES GENERALES OBSERVADAS'); parr(d.condiciones || 'Sin observaciones.', 9, 4);
    titulo('5. RECOMENDACIONES'); parr((d.recomendaciones || RECOM).map((x) => '- ' + x).join('\n'), 9, 4);
    titulo('6. CONCLUSIÓN'); parr(d.conclusion || CONCL, 9, 4);
    // evidencia
    const fotos = (await Promise.all((d.fotos || []).map(async (p) => ({ src: await aData(p.archivo), desc: p.desc || '' })))).filter((p) => p.src);
    if (fotos.length) {
      titulo('EVIDENCIA FOTOGRÁFICA');
      const fw = (ancho - 6) / 2, fh = 62;
      for (let i = 0; i < fotos.length; i += 2) { salto(fh + 10); for (let j = 0; j < 2 && i + j < fotos.length; j++) { const x0 = M + j * (fw + 6); doc.setDrawColor(180); doc.rect(x0, y, fw, fh); img(fotos[i + j].src, x0 + 1, y + 1, fw - 2, fh - 2); if (fotos[i + j].desc) { doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.text(doc.splitTextToSize(fotos[i + j].desc, fw), x0 + fw / 2, y + fh + 3.5, { align: 'center' }); } } y += fh + 10; }
    }
    // firmas
    const fs = (d.firmantes || []).filter((x) => x.nombre || x.firma || x.cargo);
    titulo('FIRMAS');
    const lista = fs.length ? fs : firmantesDef();
    const orden = ['Responsable de almacén', 'Quien entrega', 'Quien recibe', 'Área Biomédica (IBCOL)', 'Otro'];
    const grupos = orden.map((g) => [g, lista.filter((x) => (orden.includes(x.grupo) ? x.grupo : 'Otro') === g)]).filter(([, l]) => l.length);
    for (const [g, l] of grupos) {
      salto(30); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.text(`${GRUPO_PDF[g] || g}:`, M, y); y += 2;
      doc.autoTable({ ...tablaOpts, startY: y, head: [['Nombre', 'Cargo', 'C.C.', 'Firma', 'Fecha']], body: l.map((x) => [x.nombre || '', x.cargo || '', x.cedula || '', '', x.fecha ? UI.fecha(String(x.fecha).slice(0, 10)) + (x.via === 'celular' ? ' (celular)' : '') : '']),
        styles: { ...tablaOpts.styles, minCellHeight: 13, halign: 'center' }, columnStyles: { 0: { cellWidth: 46 }, 1: { cellWidth: 34 }, 2: { cellWidth: 24 }, 3: { cellWidth: 44 } }, rowPageBreak: 'avoid',
        didDrawCell: (c) => { if (c.section === 'body' && c.column.index === 3) { const fr = l[c.row.index]?.firma; if (fr) img(fr, c.cell.x + 2, c.cell.y + 0.8, c.cell.width - 4, c.cell.height - 1.6); } } });
      y = doc.lastAutoTable.finalY + 5;
    }
    // encabezado y pie (igual al formato acta de reunión)
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(...NEGRO); doc.setLineWidth(0.3); const hy = 10, hh = 18, c1 = 32, c3 = 40;
      doc.rect(M, hy, ancho, hh); doc.line(M + c1, hy, M + c1, hy + hh); doc.line(W - M - c3, hy, W - M - c3, hy + hh);
      img(window.IBCOL_LOGO, M + 1.5, hy + 1.5, c1 - 3, hh - 3);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...NEGRO); doc.text((fmt.titulo || 'FORMATO ACTA DE REUNIÓN').toUpperCase(), M + c1 + (ancho - c1 - c3) / 2, hy + hh / 2 + 1.5, { align: 'center' });
      if (ent.logo) img(ent.logo, W - M - c3 + 1.5, hy + 1.5, c3 - 3, hh - 3); else { doc.setFontSize(8); doc.text('LOGO EMPRESA', W - M - c3 / 2, hy + hh / 2 + 1, { align: 'center' }); }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(40);
      const fy = H - 26;
      [emp.nombre || 'IBCOL Ingeniería Biomédica de Colombia', `CONTACTO: ${emp.telefono2 || emp.telefono || '3146872775'}`, `E-MAIL: ${emp.email || 'ibcolgerencia@gmail.com'}`, `DIRECCIÓN: ${emp.direccion || 'Carrera 39 # 6B – 22'}`, emp.ciudad || 'Popayán – Cauca',
        `${fmt.codigo || 'FAR-013'} – Versión ${fmt.version || '002'} – F. ACT: ${fmt.fecha ? UI.fecha(fmt.fecha) : '09/01/2024'}`].forEach((l, k) => doc.text(l, W / 2, fy + k * 3, { align: 'center' }));
      img(window.IBCOL_LOGO, W - M - 30, fy - 1, 30, 14);
      doc.setFontSize(6.5); doc.text(`Página ${i} de ${n}`, M, H - 8); doc.setTextColor(...NEGRO);
    }
    return doc.output('blob');
  };
})();
