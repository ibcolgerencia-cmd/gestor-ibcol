// =====================================================================
//  FT-VMEB-029 · FORMATO VERIFICACIÓN METROLÓGICA DE EQUIPO BIOMÉDICO
//  (lista de chequeo del certificado de calibración) · v249
//  Para todas las entidades: en blanco o con los equipos del cronograma de
//  metrología (datos del inventario, del formato «Recomendaciones para
//  mediciones» y del último reporte de metrología de cada equipo).
// =====================================================================
(() => {
  const A = window.APP, S = A.S, st = A.st;
  const { h, toast, modal, leer, f } = UI;
  const NG = [0, 0, 0], CL = [221, 243, 250];
  const fF = (s) => (s ? UI.fecha(String(s).slice(0, 10)) : '');
  const sn = (t) => String(t ?? '').replace(/μ/g, 'µ').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/[–—]/g, '-');
  Object.assign(CAT.FORMATOS, { verif_metro: CAT.FORMATOS.verif_metro || { titulo: 'FORMATO VERIFICACIÓN METROLÓGICA DE EQUIPO BIOMÉDICO', codigo: 'FT-VMEB-029', version: '01', fecha: '2024-09-01' } });
  const fmtDe = () => ({ ...CAT.FORMATOS.verif_metro, ...(st.fmt?.verif_metro || {}) });
  const COLS = ['EQUIPO', 'MARCA', 'MODELO', 'SERIE', 'UBICACIÓN', 'N° CERTIFICADO', 'FECHA DE CALIBRACIÓN', 'MAGNITUD DEL EQUIPO', 'UNIDAD DE MEDIDA', 'RANGO DE MEDICIÓN DEL EQUIPO', 'PUNTOS DE CALIBRACIÓN', 'ERROR MÁXIMO PERMITIDO', 'ERROR DECLARADO EN EL CERTIFICADO', 'DECLARACIÓN DE CONFORMIDAD', 'OBSERVACIONES'];
  const INSTRUCTIVO = [
    ['Nombre del equipo, marca, modelo y serial', 'Mencione los datos del equipo.'],
    ['Ubicación del equipo', 'Establezca el lugar donde se encuentra ubicado el equipo (ej. cuarto frío, consultorio, laboratorio).'],
    ['Número del certificado de calibración', 'Diligencie el número del certificado de calibración.'],
    ['Fecha de calibración', 'Diligencie la fecha de la calibración realizada.'],
    ['Magnitud de calibración', 'Establezca el tipo de medición que realiza el equipo (ej. temperatura, humedad, potencial, masa).'],
    ['Unidad de medida', 'Establezca la unidad de la medición que realiza el equipo (ej. °C, %, kg).'],
    ['Rango de medición del equipo', 'Del manual del equipo establezca el rango de operación que posea el equipo (ej. báscula adulto 0-200 kg).'],
    ['Intervalo de trabajo del equipo', 'Según el uso que tenga el equipo, establezca el rango de operación del mismo (ej. báscula adulto 25-150 kg).'],
    ['Punto de calibración', 'Establezca el o los puntos de calibración en los que necesite asegurar su método (ej. báscula adulto 0-25-50-100-150-200 kg).'],
    ['Error máximo permitido', 'Establezca el error definido para el equipo de acuerdo con el manual del fabricante o el método de ensayo aplicado.'],
    ['Error declarado en el certificado de calibración', 'Diligencie el error reportado en el certificado de calibración entregado.'],
    ['Declaración de conformidad', 'Según el error máximo permitido y el obtenido del certificado de calibración, determine si la conformidad es aceptada o rechazada.'],
    ['Observaciones', 'Mencione información relevante.'],
  ];

  // filas: [{equipo, marca, modelo, serie, ubicacion, certificado, fecha, magnitud, unidad, rango, puntos, emp, error, conformidad, obs}]
  A.pdfVerifMetro = (ent, { sede = '', fecha = '', filas = [], vacias = 12, verifica = {}, firma = null } = {}) => {
    const TV = A.TV, fmt = fmtDe(), doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'letter', orientation: 'l' }), W = doc.internal.pageSize.getWidth(), M = 12;
    const enc = () => TV.encabezado(doc, { fmt, ent, titulo: `${fmt.titulo}\nLISTA DE CHEQUEO DEL CERTIFICADO DE CALIBRACIÓN` });
    let y = enc();
    doc.autoTable({ startY: y, theme: 'grid', margin: { left: M, right: M }, styles: { fontSize: 7.6, cellPadding: 1.3, lineColor: NG, lineWidth: 0.2, textColor: NG }, columnStyles: { 0: { fontStyle: 'bold', fillColor: CL, cellWidth: 52 }, 2: { fontStyle: 'bold', fillColor: CL, cellWidth: 16 }, 4: { fontStyle: 'bold', fillColor: CL, cellWidth: 16 }, 5: { cellWidth: 30 } },
      body: [['NOMBRE DE LA ENTIDAD CONTRATANTE', sn(ent?.razon_social || ''), 'SEDE:', sn(sede || ''), 'FECHA', fecha ? fF(fecha) : '']] });
    y = doc.lastAutoTable.finalY + 3;
    const body = filas.length ? filas.map((r) => [r.equipo, r.marca, r.modelo, r.serie, r.ubicacion, r.certificado, r.fecha ? fF(r.fecha) : '', r.magnitud, r.unidad, r.rango, r.puntos, r.emp, r.error, r.conformidad, r.obs].map((x) => sn(x || '')))
      : Array.from({ length: vacias }, () => COLS.map(() => ''));
    const anchos = [22, 14, 13, 14, 15, 17, 16, 15, 11, 17, 16, 14, 15, 15, 0];
    const cs = {}; anchos.forEach((w, i) => { if (w) cs[i] = { cellWidth: w }; });
    doc.autoTable({ startY: y, theme: 'grid', margin: { left: M, right: M, bottom: 26, top: 38 }, head: [COLS], body, rowPageBreak: 'avoid',
      styles: { fontSize: 6.6, cellPadding: 1, lineColor: NG, lineWidth: 0.2, textColor: NG, valign: 'middle', halign: 'center', minCellHeight: filas.length ? 0 : 7 },
      headStyles: { fillColor: CL, textColor: NG, fontStyle: 'bold', fontSize: 5.8 }, columnStyles: cs,
      didDrawPage: (d) => { if (d.pageNumber > 1) enc(); } });
    y = doc.lastAutoTable.finalY + 4;
    if (y > doc.internal.pageSize.getHeight() - 52) { doc.addPage(); y = enc(); }
    // verificación realizada por
    const bx = W - M - 120;
    doc.autoTable({ startY: y, theme: 'grid', margin: { left: bx, right: M }, styles: { fontSize: 7.6, cellPadding: 1.3, lineColor: NG, lineWidth: 0.2, textColor: NG }, columnStyles: { 0: { fontStyle: 'bold', fillColor: CL, cellWidth: 34 } },
      head: [[{ content: 'VERIFICACIÓN REALIZADA POR', colSpan: 2, styles: { halign: 'center', fillColor: CL, textColor: NG } }]],
      body: [['NOMBRE', sn(verifica.nombre || '')], ['CARGO', sn(verifica.cargo || '')], [{ content: 'FIRMA Y SELLO', styles: { minCellHeight: 16, fontStyle: 'bold', fillColor: CL } }, '']],
      didDrawCell: (d) => { if (firma && d.section === 'body' && d.row.index === 2 && d.column.index === 1) { try { const p = doc.getImageProperties(firma), r = Math.min((d.cell.width - 4) / p.width, (d.cell.height - 2) / p.height); doc.addImage(firma, /^data:image\/png/i.test(firma) ? 'PNG' : 'JPEG', d.cell.x + 2, d.cell.y + 1, p.width * r, p.height * r); } catch { /* firma no válida */ } } } });
    // instructivo
    doc.addPage(); let yi = enc();
    doc.autoTable({ startY: yi, theme: 'grid', margin: { left: M, right: M, bottom: 26 }, styles: { fontSize: 8, cellPadding: 1.6, lineColor: NG, lineWidth: 0.2, textColor: NG }, columnStyles: { 0: { fontStyle: 'bold', fillColor: CL, cellWidth: 70 } },
      head: [[{ content: 'INSTRUCTIVO DE DILIGENCIAMIENTO', colSpan: 2, styles: { halign: 'center', fillColor: CL, textColor: NG } }]], body: INSTRUCTIVO });
    TV.pie(doc, fmt); return doc;
  };

  // datos de cada equipo del cronograma de metrología
  A.filasVerifMetro = async (ent, eqs, consDe) => {
    const mtos = (await S.list('mantenimientos', { entidad_id: ent.id })).filter((m) => m.tipo === 'metrologia').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    return eqs.map((e) => {
      const m = mtos.find((x) => x.equipo_id === e.id), d = m?.datos || {}, rm = (A.medicionesFormato ? A.medicionesFormato(e.nombre || '') : [])[0] || null, c = consDe ? consDe(e) : null;
      // A.medicionesFormato devuelve [{ p: magnitud, c: 'puntos separados por coma', u: unidad }]
      const puntos = rm ? String(rm.c || '').split(/\s*[,;]\s*/).filter(Boolean).join(' - ') : '';
      return { equipo: e.nombre, marca: e.marca, modelo: e.modelo, serie: e.serie, ubicacion: e.ubicacion || c?.nombre || '', certificado: d.certificado || '', fecha: m?.fecha || '', magnitud: d.magnitud || rm?.p || '', unidad: rm?.u || '', rango: e.hv?.i_rangos || e.hv?.rangos || '', puntos, emp: '', error: '', conformidad: /no conform|rechaz/i.test(d.resultado || '') ? 'Rechazada' : d.resultado ? 'Aceptada' : '', obs: '' };
    });
  };

  // ------------------------------------------------------------------ v251 · revisión de certificados con IA
  // Toma el último certificado PDF cargado en «Información del equipo › Metrología» de cada equipo, lee su texto
  // y la IA extrae N°, fecha, magnitud, unidad, rango, puntos, error declarado y el error máximo permitido, y declara
  // la conformidad (error + incertidumbre ≤ EMP). El resultado se guarda en entidades.config.verif_metro_ia[equipo]
  // para no volver a leer el mismo certificado.
  const fechaDoc = (d) => String(d.fecha_documento || d.created_at || '').slice(0, 10);
  // v253: fecha de calibración leída del contenido del certificado (texto del PDF, sin IA)
  const MESN = { ene: 1, enero: 1, feb: 2, febrero: 2, mar: 3, marzo: 3, abr: 4, abril: 4, may: 5, mayo: 5, jun: 6, junio: 6, jul: 7, julio: 7, ago: 8, agosto: 8, sep: 9, sept: 9, septiembre: 9, set: 9, setiembre: 9, oct: 10, octubre: 10, nov: 11, noviembre: 11, dic: 12, diciembre: 12 };
  const iso = (y, m, d) => { y = +y; m = +m; d = +d; if (y < 100) y += 2000; if (!(y > 1990 && y < 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return ''; return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
  const fechasEn = (t) => { const out = [], txt = String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); let m;
    const re1 = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g; while ((m = re1.exec(txt))) { const f = iso(m[3], m[2], m[1]); if (f) out.push({ f, i: m.index }); }
    const re2 = /\b(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/g; while ((m = re2.exec(txt))) { const f = iso(m[1], m[2], m[3]); if (f) out.push({ f, i: m.index }); }
    const re3 = /\b(\d{1,2})\s*(?:de\s+)?([a-z]{3,10})\.?\s*(?:de\s+|del\s+)?(\d{4})\b/g; while ((m = re3.exec(txt))) { const mm = MESN[m[2]]; const f = mm ? iso(m[3], mm, m[1]) : ''; if (f) out.push({ f, i: m.index }); }
    const re4 = /\b([a-z]{3,10})\.?\s+(\d{1,2}),?\s*(?:de\s+)?(\d{4})\b/g; while ((m = re4.exec(txt))) { const mm = MESN[m[1]]; const f = mm ? iso(m[3], mm, m[2]) : ''; if (f) out.push({ f, i: m.index }); }
    return { txt, out }; };
  A.fechaCalibracionTexto = (t) => { const { txt, out } = fechasEn(t); if (!out.length) return '';
    // la fecha más cercana después de «fecha de calibración / calibrado el / fecha de la calibración / date of calibration»
    const claves = [...txt.matchAll(/fecha\s+de\s+(la\s+)?calibraci|calibrad[oa]\s+el|fecha\s+calibraci|date\s+of\s+calibration|fecha\s+de\s+(la\s+)?(medici|verificaci|ensayo)/g)].map((m) => m.index);
    for (const k of claves) { const c = out.filter((x) => x.i >= k && x.i - k < 140).sort((a, b) => a.i - b.i)[0]; if (c) return c.f; }
    return ''; };
  const fcalCache = {};
  A.fechaCalibracionDoc = async (d) => { if (d.id in fcalCache) return fcalCache[d.id]; let f = ''; try { const b = await S.fileBlob(d.archivo); const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await b.arrayBuffer()) }).promise; let t = ''; for (let p = 1; p <= Math.min(pdf.numPages, 2); p++) t += ' ' + (await (await pdf.getPage(p)).getTextContent()).items.map((i) => i.str).join(' '); f = A.fechaCalibracionTexto(t); } catch { f = ''; } fcalCache[d.id] = f; return f; };
  A.ultimoCertificado = async (ent, eq) => {
    const l = (await S.list('documentos', { entidad_id: ent.id, equipo_id: eq.id, carpeta: 'metrologia' })).filter((d) => /\.pdf$/i.test(d.nombre || d.archivo || ''));
    if (!l.length) return null;
    // v252: fecha escrita en el nombre (29_05_2025) o la fecha del documento; luego el número inicial más alto y el cargado más reciente
    const fch = (d) => (A.fechaDeNombre ? A.fechaDeNombre(d.nombre) : '') || fechaDoc(d), num = (d) => parseFloat((String(d.nombre || '').match(/^\s*(\d+(?:\.\d+)?)/) || [])[1]) || 0;
    // v253: primero la FECHA DE CALIBRACIÓN que dice cada certificado (la más reciente gana); si no se puede leer, el orden anterior
    const cand = l.sort((a, b) => fch(b).localeCompare(fch(a)) || num(b) - num(a) || String(b.created_at).localeCompare(String(a.created_at))).slice(0, 8);
    for (const d of cand) d._fcal = await A.fechaCalibracionDoc(d);
    const conF = cand.filter((d) => d._fcal);
    return (conF.length ? conF.sort((a, b) => b._fcal.localeCompare(a._fcal) || num(b) - num(a))[0] : cand[0]) || null;
  };
  const textoPDF = async (d, max = 14000) => {
    const b = await S.fileBlob(d.archivo); const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await b.arrayBuffer()) }).promise; let t = '';
    for (let p = 1; p <= Math.min(pdf.numPages, 6) && t.length < max; p++) t += `\n[pág. ${p}] ` + (await (await pdf.getPage(p)).getTextContent()).items.map((i) => i.str).join(' ').replace(/\s+/g, ' ');
    return t.trim().slice(0, max);
  };
  A.revisarCertificado = async (ent, eq, { forzar = false } = {}) => {
    const d = await A.ultimoCertificado(ent, eq); if (!d) return { estado: 'sin_cert' };
    const cache = ent.config?.verif_metro_ia?.[eq.id]; if (!forzar && cache?.doc_id === d.id && cache.res) return { estado: 'ok', doc: d, res: cache.res, cache: true };
    let txt = ''; try { txt = await textoPDF(d); } catch { return { estado: 'error', doc: d, msg: 'No se pudo abrir el PDF' }; }
    if (txt.replace(/\[pág\. \d+\]/g, '').trim().length < 80) return { estado: 'escaneado', doc: d };
    const instruccion = `Eres ingeniero(a) biomédico(a) y revisas un CERTIFICADO DE CALIBRACIÓN para diligenciar el formato FT-VMEB-029 (lista de chequeo del certificado de calibración).
Equipo: ${eq.nombre || ''} · marca ${eq.marca || ''} · modelo ${eq.modelo || ''} · serie ${eq.serie || ''}.
Lee el texto del certificado y responde SOLO un JSON válido, sin texto adicional, con estas claves (texto corto; "" si no aparece):
{"certificado": "número del certificado", "fecha_calibracion": "AAAA-MM-DD", "laboratorio": "", "serie_certificado": "serie del equipo según el certificado", "magnitud": "ej. Temperatura, Masa, Presión", "unidad": "ej. °C, kg, mmHg", "rango": "rango de medición del equipo", "puntos": "puntos calibrados separados por guion", "error_declarado": "el mayor error (o corrección) en valor absoluto encontrado, con su unidad; si declara incertidumbre agrégala: ej. 0,4 °C (U = 0,2 °C)", "emp": "error máximo permitido: el que declare el certificado o, si no lo trae, el del fabricante o la norma aplicable al tipo de equipo (ej. tensiómetro ±3 mmHg OIML R16; termómetro clínico ±0,1 °C; báscula clase III según OIML R76), con su unidad", "fuente_emp": "certificado | fabricante | norma (cuál)", "conformidad": "Aceptada si el error + la incertidumbre no supera el EMP en ningún punto; Rechazada si lo supera; Revisar si no hay datos suficientes", "observaciones": "máx. 25 palabras: coincidencia de la serie, vigencia, recomendación"}`;
    let r = null; try { const out = await S.ia({ instruccion, contexto: `CERTIFICADO «${d.nombre}»:\n${txt}` }); r = JSON.parse(((typeof out === 'string' ? out : out?.texto) || '').match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch (e) { return { estado: 'error', doc: d, msg: e.message }; }
    if (!r) return { estado: 'error', doc: d, msg: 'La IA no devolvió datos' };
    try { const cfg = { ...(ent.config || {}) }; cfg.verif_metro_ia = { ...(cfg.verif_metro_ia || {}), [eq.id]: { doc_id: d.id, fecha: new Date().toISOString(), res: r } }; if (await A.guardarConfig(ent, cfg)) ent.config = cfg; } catch { /* sin guardar caché */ }
    return { estado: 'ok', doc: d, res: r };
  };
  const MESES_PER = (p) => { const t = String(p || '').toLowerCase(); return /mensual/.test(t) ? 1 : /bimestr/.test(t) ? 2 : /trimestr/.test(t) ? 3 : /cuatrim/.test(t) ? 4 : /semestr/.test(t) ? 6 : /bienal|2 a[nñ]os/.test(t) ? 24 : 12; };
  const vigencia = (fecha, eq) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return ''; const d = new Date(fecha + 'T12:00:00'); d.setMonth(d.getMonth() + MESES_PER(eq?.periodicidad_metro)); const v = d.toISOString().slice(0, 10); return v < UI.hoy() ? `Calibración VENCIDA (venció ${fF(v)})` : `Vigente hasta ${fF(v)}`; };
  const filaDeIA = (base, rv, eq) => { if (rv?.estado !== 'ok') return { ...base, obs: [base.obs, rv?.estado === 'sin_cert' ? 'Sin certificado PDF cargado en Metrología' : rv?.estado === 'escaneado' ? `Certificado escaneado (${rv.doc?.nombre}): revisar a mano` : rv?.estado === 'error' ? 'No se pudo revisar el certificado' : ''].filter(Boolean).join(' · ') };
    const x = rv.res, sv = (k) => String(x[k] || '').trim();
    const fIA = /^\d{4}-\d{2}-\d{2}$/.test(sv('fecha_calibracion')) ? sv('fecha_calibracion') : '', fTx = rv.doc?._fcal || '', fecha = fIA || fTx || base.fecha;
    const difF = fIA && fTx && fIA !== fTx ? `Fecha leída en el PDF: ${fF(fTx)}` : '', vig = vigencia(fecha, eq);
    return { ...base, certificado: sv('certificado') || base.certificado, fecha, magnitud: sv('magnitud') || base.magnitud, unidad: sv('unidad') || base.unidad, rango: sv('rango') || base.rango, puntos: sv('puntos') || base.puntos, emp: sv('emp'), error: sv('error_declarado'),
      conformidad: /vencida/i.test(vig) && /acept/i.test(sv('conformidad')) ? 'Revisar' : (sv('conformidad') || base.conformidad),
      obs: [vig, difF, sv('observaciones'), sv('fuente_emp') ? `EMP: ${sv('fuente_emp')}` : '', sv('laboratorio') ? `Lab.: ${sv('laboratorio')}` : ''].filter(Boolean).join(' · ') }; };

  // tabla editable con el resultado de la revisión antes de generar el PDF
  const revisarYVerificar = async (ent, eqs, consDe, v, firma) => {
    const base = await A.filasVerifMetro(ent, eqs, consDe), filas = base.map((b) => ({ ...b })), estados = [];
    const pm = modal({ titulo: 'Revisando certificados con IA…', size: 'sm', cuerpo: '<p data-prog class="muted">Preparando…</p><div class="progress"><div data-bar style="width:0%;height:6px;background:var(--pri,#0a7da0);border-radius:3px"></div></div>', acciones: [] });
    for (let i = 0; i < eqs.length; i++) {
      pm.body.querySelector('[data-prog]').textContent = `${i + 1} de ${eqs.length}: ${eqs[i].nombre || ''} ${eqs[i].serie || ''}`; pm.body.querySelector('[data-bar]').style.width = `${Math.round((i / eqs.length) * 100)}%`;
      let rv; try { rv = await A.revisarCertificado(ent, eqs[i]); } catch (e) { rv = { estado: 'error', msg: e.message }; }
      estados.push(rv); filas[i] = filaDeIA(base[i], rv, eqs[i]);
    }
    pm.cerrar();
    const n = (e) => estados.filter((x) => x.estado === e).length, pill = (c) => (/acept/i.test(c) ? 'ok' : /rechaz/i.test(c) ? 'bad' : 'warn');
    modal({ titulo: 'Verificación metrológica · resultado de la revisión', size: 'wide',
      cuerpo: `<p class="muted" style="font-size:.86rem;margin:0 0 8px">${n('ok')} certificado(s) revisado(s) con IA${n('sin_cert') ? ` · ${n('sin_cert')} equipo(s) sin certificado PDF en Metrología` : ''}${n('escaneado') ? ` · ${n('escaneado')} escaneado(s) sin texto (revisar a mano)` : ''}${n('error') ? ` · ${n('error')} con error` : ''}. Revise y corrija lo que haga falta: el resultado es una propuesta y la verificación la firma el responsable.</p>
        <div class="tbl-wrap"><table class="tbl" style="font-size:.8rem"><thead><tr><th>Equipo</th><th>Certificado</th><th>N° / fecha</th><th>Error declarado</th><th>EMP</th><th>Conformidad</th><th>Observaciones</th></tr></thead><tbody>${filas.map((r, i) => `<tr><td><b>${h(r.equipo || '')}</b><div class="muted">${h([r.marca, r.serie].filter(Boolean).join(' · '))}</div></td>
          <td>${estados[i].doc ? `<button type="button" class="btn sm" data-vcert="${i}" title="${h(estados[i].doc.nombre)}">Ver PDF</button>${estados[i].cache ? ' <span class="muted" title="Ya revisado antes">✓</span>' : ''}` : '<span class="muted">—</span>'}</td>
          <td><input data-k="certificado" data-i="${i}" value="${h(r.certificado || '')}" style="width:110px"><input data-k="fecha" data-i="${i}" type="date" value="${h(/^\d{4}-\d{2}-\d{2}$/.test(r.fecha || '') ? r.fecha : '')}" style="width:130px"></td>
          <td><input data-k="error" data-i="${i}" value="${h(r.error || '')}" style="width:130px"></td><td><input data-k="emp" data-i="${i}" value="${h(r.emp || '')}" style="width:130px"></td>
          <td><select data-k="conformidad" data-i="${i}">${['', 'Aceptada', 'Rechazada', 'Revisar'].map((o) => `<option ${o === (r.conformidad || '') ? 'selected' : ''}>${o}</option>`).join('')}</select>${r.conformidad ? ` <span class="pill ${pill(r.conformidad)}" style="font-size:.7rem">${h(r.conformidad)}</span>` : ''}</td>
          <td><textarea data-k="obs" data-i="${i}" rows="2" style="width:220px">${h(r.obs || '')}</textarea></td></tr>`).join('')}</tbody></table></div>`,
      alAbrir: (m) => { m.body.addEventListener('click', async (e) => { const b = e.target.closest('[data-vcert]'); if (!b) return; const d = estados[+b.dataset.vcert].doc; UI.verPDF({ titulo: d.nombre, blob: await S.fileBlob(d.archivo), nombre: d.nombre }); }); },
      acciones: [{ t: 'Volver a revisar todo', fn: async () => { const cfg = { ...(ent.config || {}) }; delete cfg.verif_metro_ia; if (await A.guardarConfig(ent, cfg)) ent.config = cfg; revisarYVerificar(ent, eqs, consDe, v, firma); } }, { t: 'Generar PDF', cls: 'pri', fn: (m) => {
        m.body.querySelectorAll('[data-k]').forEach((el) => { filas[+el.dataset.i][el.dataset.k] = el.value; });
        const doc = A.pdfVerifMetro(ent, { sede: v.sede, fecha: v.fecha, filas, verifica: { nombre: v.nombre, cargo: v.cargo }, firma });
        const blob = doc.output('blob'), nombre = `FT-VMEB-029 Verificacion metrologica${v.sede ? ' ' + v.sede : ''} ${String(v.fecha || '').split('-').reverse().join('_')}.pdf`;
        S.log('CREAR', 'documentos', null, `Verificación metrológica con IA (${n('ok')} certificados) · ${ent.razon_social}`);
        UI.verPDF({ titulo: 'Verificación metrológica', blob, nombre, extras: A.esProp() ? [{ t: 'Guardar en la carpeta', fn: async () => { await A.guardarPDF({ blob, nombre, entidad_id: ent.id, equipo_id: null, carpeta: 'cronogramas', subcarpeta: `${v.sede ? v.sede + '/' : ''}CRONOGRAMA METROLOGÍA/VERIFICACIÓN METROLÓGICA` }); toast('Guardado en 2. Cronogramas › Cronograma metrología › Verificación metrológica'); } }] : [] });
        return false;
      } }] });
  };

  // ventana: elegir en blanco o con equipos; vista previa y guardar en la carpeta del cronograma de metrología
  A.formVerifMetro = ({ ent, eqs = [], consDe = null, sede = '' }) => {
    const emp = st.emp || {};
    modal({ titulo: 'Verificación metrológica · FT-VMEB-029', size: 'sm',
      cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="font-size:.86rem;margin:0 0 8px">Lista de chequeo del certificado de calibración de ${h(ent.razon_social)}. ${eqs.length ? `Con los equipos se llenan equipo, marca, modelo, serie, ubicación, el último certificado y su fecha, la magnitud, la unidad y los puntos de calibración. «Revisar certificados con IA» lee el último certificado PDF cargado en Información del equipo › Metrología de cada equipo y propone el error declarado, el error máximo permitido y la conformidad para revisarlos antes del PDF.` : ''}</p>
        <div class="fields">${f.input('sede', 'Sede', sede)}${f.input('fecha', 'Fecha', UI.hoy(), { type: 'date' })}${f.input('nombre', 'Verificación realizada por', emp.responsable || '')}${f.input('cargo', 'Cargo', emp.cargo || 'Ingeniera Biomédica')}</div>
        <label class="checks"><input type="checkbox" name="firma" ${st.firma ? 'checked' : ''}> Incluir la firma de Mi empresa</label></form>`,
      acciones: [{ t: 'Cancelar' }, { t: 'En blanco', fn: (m) => { generar(m, true); } }, ...(eqs.length ? [{ t: `Con los ${eqs.length} equipos`, fn: (m) => { generar(m, false); } }, { t: 'Revisar certificados con IA', cls: 'pri', fn: (m) => { const v = leer(m.body); revisarYVerificar(ent, eqs, consDe, v, v.firma && typeof st.firma === 'string' && st.firma.startsWith('data:') ? st.firma : null); } }] : [])] });
    const generar = async (m, vacio) => {
      const v = leer(m.body), firma = v.firma && typeof st.firma === 'string' && st.firma.startsWith('data:') ? st.firma : null;
      try {
        const filas = vacio ? [] : await A.filasVerifMetro(ent, eqs, consDe);
        const doc = A.pdfVerifMetro(ent, { sede: v.sede, fecha: vacio ? '' : v.fecha, filas, verifica: vacio ? {} : { nombre: v.nombre, cargo: v.cargo }, firma: vacio ? null : firma });
        const blob = doc.output('blob'), nombre = `FT-VMEB-029 Verificacion metrologica${v.sede ? ' ' + v.sede : ''}${vacio ? ' (en blanco)' : ' ' + String(v.fecha || '').split('-').reverse().join('_')}.pdf`;
        UI.verPDF({ titulo: `Verificación metrológica${vacio ? ' (en blanco)' : ''}`, blob, nombre, extras: A.esProp() ? [{ t: 'Guardar en la carpeta', fn: async () => { await A.guardarPDF({ blob, nombre, entidad_id: ent.id, equipo_id: null, carpeta: 'cronogramas', subcarpeta: `${v.sede ? v.sede + '/' : ''}CRONOGRAMA METROLOGÍA/VERIFICACIÓN METROLÓGICA` }); S.log('CREAR', 'documentos', null, `${nombre} · ${ent.razon_social}`); toast('Guardado en 2. Cronogramas › Cronograma metrología › Verificación metrológica'); } }] : [] });
      } catch (e) { console.error(e); toast('No se pudo generar: ' + e.message, true); }
    };
  };
})();
