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

  // ventana: elegir en blanco o con equipos; vista previa y guardar en la carpeta del cronograma de metrología
  A.formVerifMetro = ({ ent, eqs = [], consDe = null, sede = '' }) => {
    const emp = st.emp || {};
    modal({ titulo: 'Verificación metrológica · FT-VMEB-029', size: 'sm',
      cuerpo: `<form class="form" onsubmit="return false"><p class="muted" style="font-size:.86rem;margin:0 0 8px">Lista de chequeo del certificado de calibración de ${h(ent.razon_social)}. ${eqs.length ? `Con los equipos se llenan equipo, marca, modelo, serie, ubicación, el último certificado y su fecha, la magnitud, la unidad y los puntos de calibración (formato «Recomendaciones para mediciones»); el error máximo permitido, el error declarado y la conformidad se revisan contra cada certificado.` : ''}</p>
        <div class="fields">${f.input('sede', 'Sede', sede)}${f.input('fecha', 'Fecha', UI.hoy(), { type: 'date' })}${f.input('nombre', 'Verificación realizada por', emp.responsable || '')}${f.input('cargo', 'Cargo', emp.cargo || 'Ingeniera Biomédica')}</div>
        <label class="checks"><input type="checkbox" name="firma" ${st.firma ? 'checked' : ''}> Incluir la firma de Mi empresa</label></form>`,
      acciones: [{ t: 'Cancelar' }, { t: 'En blanco', fn: (m) => { generar(m, true); } }, ...(eqs.length ? [{ t: `Con los ${eqs.length} equipos`, cls: 'pri', fn: (m) => { generar(m, false); } }] : [])] });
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
