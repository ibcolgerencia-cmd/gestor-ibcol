// =====================================================================
//  v265 · Base de IBCOL de protocolos de mantenimiento preventivo por
//  tipo de equipo: pruebas cualitativas, actividades y observaciones
//  establecidas. Se usa para crear el «protocolo de la marca»
//  (formatos.protocolos_grupo, clave NOMBRE|MARCA) de todos los equipos
//  del inventario y para sugerir observaciones en el reporte FMB-004.
//  Todo se puede modificar después en el editor del protocolo.
// =====================================================================
(() => {
  const A = window.APP;
  const P = (re, pruebas, actividades, observaciones) => ({ re, pruebas, actividades, observaciones });
  const ELEC_P = ['Inspección física de carcasa y accesorios', 'Cable de poder y enchufe en buen estado', 'Encendido y autodiagnóstico', 'Controles, perillas y teclado funcionan'];
  const ELEC_A = ['Limpieza externa y de accesorios', 'Revisión de cable de poder y conexiones', 'Ajuste de tornillería y partes sueltas'];
  const KB = [
    P(/tensi[oó]metro|esfigmo/i,
      ['Aguja en cero antes de inflar', 'Brazalete sin fugas con presión sostenida', 'Válvula de aire cierra y abre correctamente', 'Pera sin grietas ni resequedad', 'Aguja se mueve suave, sin trabarse', 'Lectura del manómetro legible', 'Mangueras sin cortes ni fugas', 'Velcro del brazalete sujeta firme', 'Desinflado controlado y sin saltos', 'Lectura contra patrón dentro de ±3 mmHg'],
      ['Limpieza de brazalete, pera, mangueras y manómetro', 'Revisión de costuras y velcro del brazalete', 'Revisión de mangueras, conectores y pera', 'Revisión y ajuste de la válvula de aire', 'Prueba de fugas del sistema neumático', 'Verificación del manómetro contra patrón', 'Ajuste de cero del manómetro'],
      ['Equipo en buen estado y funcionamiento; manómetro en cero y sin fugas.', 'Se recomienda no esterilizar con calor ni sumergir en líquidos.', 'Guardar en su estuche, evitar golpes y caídas que descalibran el manómetro.', 'Retirar del servicio si la aguja no vuelve a cero o supera ±3 mmHg.']),
    P(/fonendo|estetos/i,
      ['Diafragma sin fisuras y bien ajustado', 'Campana sella correctamente', 'Olivas completas y en buen estado', 'Tubo sin grietas ni endurecimiento', 'Biauricular con tensión adecuada', 'Transmisión de sonido clara en diafragma y campana', 'Rotación de la pieza torácica correcta'],
      ['Limpieza y desinfección de pieza torácica, tubo y olivas', 'Revisión de diafragma, campana y anillo', 'Revisión de olivas y biauricular', 'Ajuste de partes sueltas', 'Prueba de auscultación'],
      ['Equipo en buen estado; transmite el sonido sin interferencias.', 'Cambiar olivas o diafragma si presentan desgaste o fisuras.', 'No sumergir en líquidos; desinfectar después de cada paciente.']),
    P(/gluc[oó]metro/i,
      ['Encendido y pantalla completa', 'Lectura de tira de control dentro de rango', 'Puerto de tira limpio y sin daño', 'Fecha y hora correctas', 'Indicador de batería', 'Memoria de resultados', 'Mensajes de error ausentes'],
      ['Limpieza externa y del puerto de tira', 'Revisión del compartimiento y estado de la batería', 'Verificación con solución de control (normal / alto)', 'Ajuste de fecha y hora', 'Revisión del lote y vencimiento de tiras'],
      ['Glucómetro en buen estado; control de calidad dentro del rango del lote de tiras.', 'Realizar control de calidad diario con solución de control y registrarlo.', 'Usar solo tiras compatibles y vigentes; no usar con tiras de otro lote sin verificar.']),
    P(/ox[ií]metro|pulsiox/i,
      ['Encendido y pantalla legible', 'Lectura de SpO2 estable en voluntario sano', 'Lectura de frecuencia de pulso', 'Pinza del sensor cierra y ajusta', 'Indicador de batería', 'Alarmas (si aplica)'],
      ['Limpieza y desinfección de la pinza y carcasa', 'Revisión del compartimiento de baterías', 'Verificación de lectura contra equipo de referencia', 'Revisión de sensor y cable (si aplica)'],
      ['Equipo en buen estado; lecturas coherentes con el equipo de referencia.', 'Retirar baterías si no se usa por periodos largos.', 'Esmalte, uñas artificiales o movimiento pueden alterar la lectura.']),
    P(/term[oó]metro/i,
      ['Encendido y pantalla legible', 'Lectura estable en voluntario sano', 'Sensor o sonda en buen estado', 'Indicador de batería', 'Alarma de fin de medición'],
      ['Limpieza y desinfección del sensor y carcasa', 'Revisión del compartimiento de batería', 'Verificación contra termómetro patrón'],
      ['Termómetro en buen estado y lectura coherente con el patrón.', 'Desinfectar el sensor después de cada paciente.']),
    P(/termohigr/i,
      ['Encendido y pantalla legible', 'Lectura de temperatura coherente', 'Lectura de humedad coherente', 'Sonda externa en buen estado (si aplica)', 'Memoria máx./mín.'],
      ['Limpieza externa', 'Cambio o revisión de batería', 'Verificación contra patrón calibrado', 'Revisión de la ubicación del equipo'],
      ['Equipo en buen estado; aplicar el factor de corrección del certificado de calibración.', 'Ubicarlo lejos de fuentes de calor, ventanas y corrientes de aire.']),
    P(/b[aá]scula|balanza|pesa\b|pesabeb/i,
      ['Encendido y pantalla legible', 'Indicación en cero sin carga', 'Función de tara', 'Lectura con pesa patrón', 'Repetibilidad de la lectura', 'Plataforma o bandeja firme y nivelada', 'Indicador de batería'],
      ['Limpieza de plataforma, bandeja y display', 'Nivelación del equipo', 'Verificación con pesas patrón', 'Revisión de batería o adaptador', 'Ajuste de patas y tornillería'],
      ['Equipo en buen estado y funcionamiento; lectura dentro de tolerancia.', 'Ubicar sobre superficie firme y nivelada; no exceder la capacidad máxima.', 'Verificar el cero antes de cada uso.']),
    P(/tall[ií]metro|infant[oó]metro/i,
      ['Escala legible y completa', 'Tope móvil se desliza sin juego', 'Estructura firme y nivelada', 'Fijación a pared o base segura'],
      ['Limpieza y desinfección de la superficie y regla', 'Ajuste de la fijación y tornillería', 'Verificación de la escala con cinta patrón'],
      ['Equipo en buen estado; escala legible y tope firme.']),
    P(/[oó]rganos|otoscop|oftalmoscop/i,
      ['Encendido y bombillo o LED funcionan', 'Intensidad de luz regulable', 'Lentes limpios y sin rayones', 'Espéculos completos y en buen estado', 'Mango y baterías o cargador en buen estado', 'Acople de cabezas firme'],
      ['Limpieza de lentes y cabezas', 'Limpieza y desinfección de espéculos', 'Revisión de baterías o del cargador', 'Revisión de contactos eléctricos', 'Revisión del bombillo o LED'],
      ['Equipo en buen estado; buena iluminación en otoscopio y oftalmoscopio.', 'Desinfectar los espéculos después de cada paciente o usar desechables.', 'Retirar baterías si no se usa por periodos largos.']),
    P(/l[aá]mpara.*cuello|cuello de cisne|l[aá]mpara de examen|l[aá]mpara de pie/i,
      ['Encendido y bombillo o LED funcionan', 'Cuello flexible mantiene la posición', 'Base estable con ruedas en buen estado', 'Cable de poder y enchufe en buen estado', 'Interruptor funciona'],
      ['Limpieza externa', 'Revisión de cable de poder e interruptor', 'Ajuste de cuello, base y tornillería', 'Revisión del bombillo o LED'],
      ['Equipo en buen estado y funcionamiento.']),
    P(/electrocardi|\becg\b|\bekg\b/i,
      [...ELEC_P, 'Cables de paciente y derivaciones completos', 'Electrodos y pinzas en buen estado', 'Registro con simulador de ECG', 'Impresión legible del trazado', 'Batería y carga'],
      [...ELEC_A, 'Limpieza y desinfección de cables y electrodos', 'Revisión del cabezal térmico y del papel', 'Prueba con simulador de paciente', 'Verificación de velocidad y sensibilidad'],
      ['Equipo en buen estado; trazado correcto con simulador.', 'Se recomienda la limpieza correcta de los accesorios (cables y electrodos) después de cada paciente.', 'Usar papel térmico compatible y guardarlo lejos del calor.']),
    P(/desfibril|\bdea\b/i,
      [...ELEC_P, 'Autotest del equipo', 'Carga y descarga en analizador', 'Palas o parches vigentes y en buen estado', 'Batería y carga', 'Alarmas audibles y visuales'],
      [...ELEC_A, 'Prueba de energía entregada con analizador', 'Revisión de vencimiento de parches y batería', 'Revisión del monitor y derivaciones'],
      ['Equipo en buen estado; energía entregada dentro de tolerancia.', 'Verificar diariamente el autotest y la vigencia de parches.']),
    P(/monitor/i,
      [...ELEC_P, 'Parámetros con simulador (ECG, SpO2, PNI, T°)', 'Alarmas audibles y visuales', 'Accesorios y sensores completos', 'Batería y carga'],
      [...ELEC_A, 'Limpieza y desinfección de sensores y cables', 'Prueba con simulador de signos vitales', 'Prueba de fugas del brazalete de PNI', 'Revisión de batería'],
      ['Equipo en buen estado; parámetros correctos con simulador.']),
    P(/doppler/i,
      ['Encendido y pantalla legible', 'Sonido claro de frecuencia cardiaca fetal', 'Transductor sin fisuras', 'Cable del transductor en buen estado', 'Control de volumen', 'Batería y carga'],
      ['Limpieza y desinfección del transductor', 'Revisión de cable y conector', 'Revisión de baterías', 'Prueba funcional'],
      ['Equipo en buen estado y funcionamiento.', 'Retirar el gel del transductor después de cada uso; no usar alcohol sobre la membrana.']),
    P(/nebuliz/i,
      ['Encendido y funcionamiento del compresor', 'Flujo de aerosol adecuado', 'Filtro de aire limpio', 'Manguera y kit sin fisuras', 'Ruido y vibración normales'],
      ['Limpieza externa', 'Cambio o limpieza del filtro de aire', 'Revisión de manguera y kit', 'Prueba de nebulización'],
      ['Equipo en buen estado; el kit de nebulización es de uso individual.']),
    P(/succi[oó]n|aspirador/i,
      [...ELEC_P, 'Presión negativa alcanzada y regulable', 'Vacuómetro funciona', 'Frasco recolector sin fisuras', 'Filtro hidrofóbico en buen estado', 'Mangueras sin fugas'],
      [...ELEC_A, 'Limpieza y desinfección del frasco recolector', 'Cambio de filtro hidrofóbico', 'Prueba de vacío', 'Revisión de mangueras'],
      ['Equipo en buen estado; vacío adecuado.']),
    P(/concentrador/i,
      [...ELEC_P, 'Concentración de oxígeno con analizador', 'Flujómetro', 'Alarmas', 'Filtros limpios'],
      [...ELEC_A, 'Limpieza o cambio de filtros', 'Medición de concentración de O2', 'Revisión del humidificador'],
      ['Equipo en buen estado; concentración de O2 dentro de especificación.']),
    P(/centr[ií]fug/i,
      [...ELEC_P, 'Tapa cierra y traba con seguridad', 'Rotor y porta tubos sin fisuras', 'Velocidad (rpm) con tacómetro', 'Tiempo del temporizador', 'Ausencia de vibración y ruido anormal', 'Freno y parada'],
      [...ELEC_A, 'Limpieza y desinfección de cámara, rotor y porta tubos', 'Verificación de velocidad con tacómetro', 'Verificación del temporizador', 'Revisión de escobillas (si aplica)', 'Lubricación de partes móviles (si aplica)'],
      ['Equipo en buen estado; velocidad y tiempo verificados.', 'Cargar siempre los tubos balanceados; no abrir la tapa con el rotor en movimiento.', 'Limpiar derrames de inmediato.']),
    P(/nevera|refriger|congelador|minibar/i,
      ['Encendido y funcionamiento del compresor', 'Temperatura interna dentro de 2 °C a 8 °C', 'Empaque de puerta sella correctamente', 'Termostato regula', 'Ruido y vibración normales', 'Cable de poder y enchufe en buen estado', 'Luz interior'],
      ['Limpieza interna y externa', 'Limpieza del condensador y rejilla trasera', 'Revisión del empaque de la puerta', 'Verificación de temperatura con termómetro', 'Revisión de cable de poder', 'Descongelado (si aplica)'],
      ['Equipo en buen estado; temperatura interna dentro del rango.', 'Registrar la temperatura diariamente en el formato de temperatura.', 'No sobrecargar y evitar abrir la puerta por tiempos prolongados.']),
    P(/autoclave|esteriliz/i,
      [...ELEC_P, 'Hermeticidad de la puerta y empaque', 'Temperatura y presión del ciclo', 'Manómetro y termómetro', 'Válvula de seguridad', 'Tiempos del ciclo', 'Indicadores químicos o biológicos conformes'],
      [...ELEC_A, 'Limpieza de cámara, bandejas y empaque', 'Drenaje y cambio de agua (si aplica)', 'Revisión de válvula de seguridad', 'Revisión de resistencia y sensores', 'Ciclo de prueba con indicadores'],
      ['Equipo en buen estado; ciclo de prueba conforme.', 'Usar agua destilada; registrar cada carga en la bitácora de esterilización.']),
    P(/unidad odont|sill[oó]n odont/i,
      ['Movimientos del sillón', 'Lámpara de la unidad', 'Jeringa triple aire / agua', 'Succión y eyector', 'Salida de aire y agua a piezas de mano', 'Pedal de control', 'Escupidera y desagüe'],
      ['Limpieza y desinfección de tapicería y superficies', 'Purga de líneas de agua', 'Limpieza de filtros de succión', 'Revisión de mangueras y conexiones', 'Lubricación de partes móviles', 'Revisión de pedal y controles'],
      ['Unidad en buen estado y funcionamiento.', 'Purgar las líneas de agua al inicio de la jornada y entre pacientes.']),
    P(/pieza de mano|micromotor|turbina|contra[aá]ngulo/i,
      ['Giro sin ruido anormal', 'Sistema de fresa / pinza', 'Spray de agua', 'Iluminación (si aplica)', 'Conexión al acople'],
      ['Limpieza y lubricación', 'Esterilización en autoclave', 'Revisión de empaques del acople'],
      ['Pieza en buen estado; lubricar antes de cada esterilización.']),
    P(/fotocur|l[aá]mpara de luz/i,
      ['Encendido y temporizador', 'Intensidad con radiómetro', 'Guía de luz sin fisuras', 'Batería y base de carga'],
      ['Limpieza de la guía de luz', 'Medición de intensidad con radiómetro', 'Revisión de batería'],
      ['Equipo en buen estado; intensidad de luz adecuada.', 'Usar protector ocular de luz azul.']),
    P(/compresor/i,
      ['Encendido y apagado automático', 'Presión de trabajo', 'Válvula de seguridad', 'Purga del tanque', 'Ruido y vibración normales', 'Filtros'],
      ['Purga del tanque', 'Limpieza o cambio de filtros', 'Revisión de válvula de seguridad', 'Revisión de mangueras y conexiones', 'Revisión de cable de poder'],
      ['Compresor en buen estado; purgar el tanque según recomendación del fabricante.']),
    P(/rayos x|rx\b|radiograf/i,
      [...ELEC_P, 'Disparo y temporizador', 'Brazo articulado mantiene la posición', 'Indicadores de exposición', 'Cono y colimador'],
      [...ELEC_A, 'Revisión del brazo y articulaciones', 'Revisión del control remoto / disparador', 'Verificación de tiempos de exposición'],
      ['Equipo en buen estado; aplicar las medidas de protección radiológica.']),
    P(/ultrason|cavitr|scaler/i,
      [...ELEC_P, 'Emisión ultrasónica', 'Intensidad regulable', 'Transductor o pieza de mano en buen estado', 'Flujo de agua (si aplica)'],
      [...ELEC_A, 'Limpieza y desinfección del transductor', 'Revisión de cable y conectores', 'Prueba de emisión'],
      ['Equipo en buen estado y funcionamiento.']),
    P(/tens\b|electroestim|electroterap|estimulador/i,
      [...ELEC_P, 'Salida de corriente por canal', 'Intensidad regulable', 'Temporizador', 'Cables y electrodos en buen estado'],
      [...ELEC_A, 'Limpieza de cables y electrodos', 'Prueba de salida de cada canal', 'Revisión de batería'],
      ['Equipo en buen estado; cambiar electrodos cuando pierdan adherencia.']),
    P(/ec[oó]graf/i,
      [...ELEC_P, 'Imagen en todos los transductores', 'Transductores sin fisuras', 'Teclado y trackball', 'Impresora o almacenamiento'],
      [...ELEC_A, 'Limpieza y desinfección de transductores', 'Limpieza de filtros de ventilación', 'Revisión de cables de transductores'],
      ['Equipo en buen estado; imagen sin artefactos.']),
    P(/microscop/i,
      ['Iluminación y control de intensidad', 'Objetivos limpios y sin hongos', 'Enfoque macro y micrométrico', 'Platina y carro se desplazan', 'Condensador y diafragma'],
      ['Limpieza de oculares, objetivos y condensador', 'Lubricación de mecanismos', 'Revisión de bombillo o LED', 'Revisión de cable de poder'],
      ['Equipo en buen estado; guardar cubierto con su funda.']),
    P(/incubad|ba[nñ]o (serol|mar[ií]a)|horno|estufa/i,
      [...ELEC_P, 'Temperatura con termómetro patrón', 'Termostato regula', 'Alarmas (si aplica)', 'Puerta y empaque'],
      [...ELEC_A, 'Limpieza de cámara', 'Verificación de temperatura', 'Revisión de resistencia y sensor'],
      ['Equipo en buen estado; temperatura estable.']),
    P(/negatoscop/i,
      ['Encendido', 'Iluminación uniforme', 'Pinzas sujetan la placa'], ['Limpieza de la pantalla', 'Revisión de lámparas o LED', 'Revisión de cable de poder'], ['Equipo en buen estado.']),
    P(/camilla|mesa (de )?exam|div[aá]n/i,
      ['Estructura firme', 'Tapicería sin rupturas', 'Mecanismos de posición', 'Ruedas y frenos (si aplica)'],
      ['Limpieza y desinfección de tapicería', 'Ajuste de tornillería', 'Lubricación de mecanismos'], ['Camilla en buen estado.']),
  ];
  const GEN = { pruebas: ['Inspección física general', 'Encendido y funcionamiento', 'Controles e indicadores', 'Accesorios completos y en buen estado', 'Prueba funcional general'], actividades: ['Limpieza externa y de accesorios', 'Revisión de cable de poder y conexiones (si aplica)', 'Ajuste de tornillería y partes sueltas', 'Prueba funcional'], observaciones: ['Equipo en buen estado y funcionamiento.'] };
  A.protKB = (nombre) => { const k = KB.find((x) => x.re.test(String(nombre || ''))); const o = k || GEN; return { pruebas: [...o.pruebas].slice(0, 12), actividades: [...o.actividades].slice(0, 12), observaciones: [...o.observaciones], base: !!k }; };

  // tiempo empleado típico (mediana, redondeada a 15 min) de los reportes preventivos ya hechos de esos equipos
  const aMin = (t) => { const m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  const aHH = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  let mtosCache = null;
  A.tiempoTipico = (eqs, mtos = mtosCache) => {
    if (!mtos) return null; const ids = new Set(eqs.map((e) => e.id));
    const v = mtos.filter((m) => ids.has(m.equipo_id) && m.tipo === 'preventivo').map((m) => aMin(m.datos?.tiempo)).filter((x) => x && x > 0 && x <= 480).sort((a, b) => a - b);
    if (!v.length) return null; const med = v[Math.floor(v.length / 2)]; return aHH(Math.max(15, Math.round(med / 15) * 15));
  };
  A.cargarTiemposMto = async () => { try { mtosCache = await A.S.list('mantenimientos', { tipo: 'preventivo' }); } catch { mtosCache = []; } return mtosCache; };
  // crea el protocolo de la marca para todos los tipos y marcas del inventario
  A.generarProtocolos = async ({ reemplazar = false } = {}) => {
    const S = A.S;
    const eqs = await S.list('equipos'); let base = {}; try { base = (await S.list('formatos')).find((x) => x.clave === 'protocolos_grupo')?.datos || {}; } catch {}
    const grupos = {}; eqs.forEach((e) => { const k = A.grupoProtKey(e); if (k) (grupos[k] = grupos[k] || []).push(e); });
    const mtos = await A.cargarTiemposMto();
    const nx = { ...base }; let nuevos = 0, cambiados = 0, obsAgregadas = 0, tiempos = 0;
    for (const [k, l] of Object.entries(grupos)) {
      const e = l[0]; const kb = A.protKB(e.nombre);
      const tt = A.tiempoTipico(l, mtos);
      if (nx[k] && !reemplazar) { if (!(nx[k].observaciones || []).length) { nx[k] = { ...nx[k], observaciones: kb.observaciones }; obsAgregadas++; } if (!nx[k].tiempo && tt) { nx[k] = { ...nx[k], tiempo: tt }; tiempos++; } continue; }
      if (tt) tiempos++;
      if (nx[k]) cambiados++; else nuevos++;
      nx[k] = { nombre: String(e.nombre).toUpperCase(), marca: String(e.marca).toUpperCase(), pruebas: kb.pruebas, actividades: kb.actividades, observaciones: kb.observaciones, tiempo: tt || '01:00', fecha: UI.hoy(), por: A.st.perfil?.usuario || '', origen: kb.base ? 'Base IBCOL' : 'Base IBCOL (genérico)' };
    }
    await S.upsert('formatos', { clave: 'protocolos_grupo', datos: nx }); A.st.fmt.protocolos_grupo = nx;
    S.log('EDITAR', 'formatos', null, `Protocolos de mantenimiento por marca: ${nuevos} nuevos, ${cambiados} reemplazados, ${obsAgregadas} con observaciones agregadas, ${tiempos} con tiempo de los reportes (${Object.keys(grupos).length} tipos y marcas)`);
    return { nuevos, cambiados, obsAgregadas, tiempos, total: Object.keys(grupos).length, sinMarca: eqs.filter((e) => !A.grupoProtKey(e)).length };
  };
})();
