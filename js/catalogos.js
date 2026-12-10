// Catálogos: carpetas, formatos y valores por defecto del gestor IBCOL
window.CAT = (() => {
  const EMPRESA = {
    nombre: 'IBCOL Ingeniería Biomédica de Colombia',
    sigla: 'IBCOL',
    direccion: 'Carrera 39 # 6B-22 B/ Colombia II Etapa',
    ciudad: 'Popayán - Cauca',
    telefono: '3146872775',
    telefono2: '3146586628',
    email: 'ibcolgerencia@gmail.com',
    responsable: 'Laura María Pistala Enríquez',
    cedula: '',
    cargo: 'Ingeniera Biomédica',
    matricula: '19244-317669 CAU',
    invima: 'RH-201601-032',
    banco: 'Bancolombia',
    tipo_cuenta: 'Ahorros',
    numero_cuenta: '91236834269',
    cobro_titular: 'Miller Albeiro Navia Daza',
    cobro_documento: '10298069',
    cobro_expedicion: 'Popayán – Cauca',
    cobro_ciudad: 'Popayán',
    regimen: 'No responsable de IVA',
  };

  // Carpetas generales de cada entidad (cliente)
  // Estructura documental definida por IBCOL (11 carpetas por entidad)
  const G1 = 'Estructura documental', G2 = 'Otros módulos';
  const SUBS_CRONO = ['MANTENIMIENTOS PREVENTIVOS', 'CRONOGRAMA METROLOGÍA', 'CRONOGRAMA CAPACITACIÓN'];
  const CARPETAS_ENTIDAD = [
    { k: 'inventarios', n: '1. INVENTARIOS', g: G1, gen: 'inventario' },
    { k: 'cronogramas', n: '2. CRONOGRAMAS', g: G1, gen: 'cronogramas', subs: SUBS_CRONO },
    { k: 'equipos', n: '3. INFORMACIÓN DEL EQUIPO', g: G1, nav: 'areas' },
    { k: 'alertas', n: '5. ALERTAS SANITARIAS', g: G1, gen: 'alertas', subsAnio: (a) => String(a), ia: true, soloTV: true }, // se ve dentro del programa de tecnovigilancia → Alertas e informes
    { k: 'capacitaciones', n: '6. PLAN DE CAPACITACIÓN', g: G1, ia: true },
    { k: 'limpieza', n: '7. LISTA CHEQUEO LIMPIEZA Y DESINFECCIÓN', g: G1, gen: 'limpieza', ia: true },
    { k: 'indicadores', n: '8. GESTIÓN DE INDICADORES', g: G1, gen: 'indicadores', ia: true },
    { k: 'glucometro', n: '9. CONTROL CALIDAD GLUCÓMETRO', g: G1, gen: 'glucometro', ia: true },
    { k: 'actas_revision', n: '10. ACTAS REVISIÓN SEDES', g: G1, gen: 'revisionSedes', ia: true },
    { k: 'hv_ingenieros', n: '11. HOJAS DE VIDA INGENIEROS BIOMÉDICOS', g: G1 },
    { k: 'temperatura', n: '12. TEMPERATURA Y HUMEDAD', g: G1, gen: 'temperatura' },
    // opcional: solo en las entidades donde se active (Carpetas › marcar)
    { k: 'esterilizacion', n: 'CONTROL DE ESTERILIZACIÓN (BITÁCORA DE CARGAS)', g: G2, gen: 'esterilizacion', opcional: true },
    // solo en la documentación general de la entidad (no se repite en cada sede)
    { k: 'protocolos', n: 'PROTOCOLOS Y PROGRAMAS', g: G2, gen: 'protocolos', ia: true, soloGeneral: true },
    { k: 'tecnovigilancia', n: 'PROGRAMA DE TECNOVIGILANCIA', g: G2, gen: 'tecnovigilancia', ia: true, subsFlex: true,
      subs: ['1. PROGRAMA DE TECNOVIGILANCIA', '2. ANEXOS DEL PROGRAMA', '3. COMITÉS DE TECNOVIGILANCIA', '4. REPORTES TRIMESTRALES', '5. REPORTES SERIOS 72 HORAS', '6. CAPACITACIONES', '7. INDICADORES'] },
    { k: 'contratos', n: 'CONTRATOS DE PRESTACIÓN DE SERVICIOS', g: G2 },
    { k: 'archivo', n: 'CARPETA DE ARCHIVO', g: G2 },
    { k: 'cotizaciones', n: 'COTIZACIONES', g: G2, gen: 'cotizaciones' },
    { k: 'facturas', n: 'FACTURAS', g: G2, gen: 'facturas' },
    { k: 'cuentas_cobro', n: 'CUENTAS DE COBRO', g: G2, gen: 'cuentas_cobro' },
  ];

  // 3. Información del equipo → Servicio o consultorio → carpeta de cada equipo
  const CARPETAS_EQUIPO = [
    { k: 'hoja_vida', n: '1. HOJA DE VIDA', gen: 'hoja_vida' },
    { k: 'mto_preventivo', n: '2. MANTENIMIENTOS PREVENTIVOS', gen: 'mto:preventivo' },
    { k: 'mto_correctivo', n: '3. MANTENIMIENTOS CORRECTIVOS', gen: 'mto:correctivo' },
    { k: 'metrologia', n: '4. METROLOGÍA', gen: 'mto:metrologia' },
    { k: 'registro_sanitario', n: '5. REGISTRO SANITARIO' },
    { k: 'factura', n: '6. FACTURAS' },
    { k: 'manual', n: '7. MANUAL O FICHA TÉCNICA' },
    { k: 'importacion', n: '8. CERTIFICADO IMPORTACIÓN' },
    { k: 'acta_baja', n: '9. ACTA BAJA', gen: 'acta:baja' },
    { k: 'acta_entrega', n: '10. ACTA ENTREGA', gen: 'acta:entrega' },
  ];

  // Encabezados de formatos (el propietario puede modificarlos)
  const FORMATOS = {
    hoja_vida: { titulo: 'Hoja de vida de equipo biomédico', codigo: 'FHVEB-001', version: '002', fecha: '2025-01-15' },
    inventario: { titulo: 'Inventario', codigo: 'FMB-001', version: '01', fecha: '2021-08-02' },
    cronograma: { titulo: 'Cronograma de mantenimiento preventivo', codigo: 'FMB-002', version: '01', fecha: '2021-08-02' },
    mto_preventivo: {
      titulo: 'Lista de chequeo mantenimiento preventivo', codigo: 'FMB-004', version: '01', fecha: '2021-08-02',
      pruebas: ['Inspección física de carcasa y estructura', 'Estado de cable de poder y conectores', 'Encendido y autodiagnóstico',
        'Funcionamiento de controles e indicadores', 'Alarmas audibles y visuales', 'Estado de accesorios', 'Prueba funcional general'],
      actividades: ['Limpieza general externa con limpiador neutro', 'Limpieza interna y soplado de polvo',
        'Ajuste de tornillería y conexiones', 'Lubricación de partes móviles (si aplica)', 'Verificación de variables de funcionamiento',
        'Rotulado de mantenimiento'],
      herramientas: ['Herramientas de mano', 'Limpiador neutro', 'Paño limpio', 'Silicona', 'Paño húmedo', 'Aplicadores',
        'Alcohol etílico al 75%', 'Sopladora'],
    },
    mto_correctivo: { titulo: 'Reporte de mantenimiento correctivo', codigo: 'FMB-005', version: '01', fecha: '2024-01-09' },
    metrologia: { titulo: 'Registro de metrología / calibración', codigo: 'FMB-006', version: '01', fecha: '2024-01-09' },
    alertas: { titulo: 'Formato bitácora de consulta de alertas sanitarias', codigo: 'FT-PGTV-015', version: '001', fecha: '2024-01-09' },
    evento: { titulo: 'Formato reporte voluntario de evento / incidente adverso con dispositivos médicos', codigo: 'FT-PGTV-016', version: '001', fecha: '2024-09-01' },
    lista_limpieza: { titulo: 'Lista de chequeo limpieza y desinfección equipo biomédico', codigo: 'FMB-006', version: '02', fecha: '2025-07-01' },
    acta_comite: { titulo: 'Formato acta de reunión', codigo: 'FAR-013', version: '002', fecha: '2024-01-09' },
    acta_baja: { titulo: 'Acta de baja', codigo: 'FT-AB-033', version: '001', fecha: '2024-09-01' },
    acta_entrega: { titulo: 'Acta de entrega', codigo: 'FT-AE-032', version: '001', fecha: '2024-09-01' },
    cotizacion: { titulo: 'Cotización', codigo: 'FT-COT-001', version: '001', fecha: '2024-01-09',
      condiciones: 'Forma de pago: 50% anticipo, 50% contra entrega del informe.\nLos repuestos no incluidos se cotizan por separado.\nIncluye informe técnico, hojas de vida actualizadas y rotulación de equipos.',
      // objeto por defecto de toda cotización nueva; {ENTIDAD} se reemplaza por el nombre de la entidad
      objeto: "La siguiente propuesta económica está enfocada en el desarrollo de actividades de mantenimiento preventivo y actualización de documentación. Lo anterior tiene como objetivo primordial garantizar el normal funcionamiento de los equipos biomédicos, de tal manera que todo funcione de acuerdo con lo establecido en las normas técnicas, minimizando las posibilidades de que sus equipos presenten fallas y, por consiguiente, disminuyendo los riesgos y posibles mantenimientos correctivos que afecten las labores diarias del personal de su institución. De igual manera, es un privilegio poder ofrecer nuestros servicios, los cuales están enfocados en brindar soluciones integrales y oportunas con alto nivel profesional y sentido humano.\n\nLas actividades a desarrollar durante la prestación del servicio de mantenimiento preventivo a equipos biomédicos, pertenecientes a {ENTIDAD}, son:\n\n• Elaboración de carpeta historial de equipos biomédicos e industriales, incluyendo inventarios, cronogramas, hojas de vida de equipos biomédicos e industriales y lista de chequeo de limpieza y desinfección.\n• Mantenimiento preventivo de equipos biomédicos e industriales, según programación en cronogramas de mantenimiento preventivo.\n• Entrega de reportes de servicio técnico, una vez realizado el mantenimiento preventivo programado bajo cronograma a equipos biomédicos e industriales. El reporte incluirá firma del profesional encargado del desarrollo de dicha actividad.\n• Si una vez realizado el mantenimiento preventivo a equipos biomédicos e industriales se requiere el cambio de repuestos o accesorios, se informará al personal de la institución encargado de gestionar la compra o reemplazo de los mismos.\n• Asesoría en la adquisición de equipos biomédicos e industriales de soporte bajo el servicio de tercerización, en caso de ser requeridos.\n• Si se requiere el servicio de mantenimiento correctivo, este tendrá un valor adicional al servicio pago dentro del contrato pactado entre las partes. Para solicitar el servicio se debe comunicar al siguiente contacto: 3146872775; se dará respuesta a su solicitud en el menor tiempo posible.\n• La visita de mantenimiento correctivo NO INCLUYE repuestos o accesorios; EL CONTRATANTE asumirá este costo. En caso de requerirlos para el buen funcionamiento del equipo, se enviará cotización al área encargada para la respectiva gestión, si es el caso.\n• La mano de obra para mantenimiento correctivo aplica exclusivamente para equipos biomédicos e industriales relacionados dentro del contrato de prestación de servicios de mantenimiento preventivo.\n• Dentro de esta propuesta económica también está incluido el servicio de Calibración y/o Validación; este solo aplica para los equipos inventariados dentro de {ENTIDAD}. Esta actividad se realizará una sola vez al año, en la fecha establecida entre las partes.\n\nEste servicio de Calibración y/o Validación se presta a través de un tercero, quien aporta los certificados de calibración y/o validación, la hoja de vida del ingeniero experto en metrología y los certificados de los equipos patrones utilizados en la Calibración y/o Validación." },
    // Programa de tecnovigilancia (documento, capacitación e indicadores)
    programa_tv: { titulo: 'PROGRAMA INSTITUCIONAL DE TECNOVIGILANCIA', codigo: 'PG-TV-001', version: '001', fecha: '2024-09-01' },
    temp_ambiente: { titulo: 'TEMPERATURA AMBIENTE Y HUMEDAD RELATIVA', codigo: 'FOR-03', version: '1', fecha: '2024-09-01' },
    temp_refrigeracion: { titulo: 'TEMPERATURA REFRIGERACIÓN', codigo: 'F-01', version: '1', fecha: '2024-09-01' },
    temp_congelacion: { titulo: 'TEMPERATURA CONGELACIÓN', codigo: 'F-001', version: '1', fecha: '2024-09-01' },
    acto_tv: { titulo: 'ACTO ADMINISTRATIVO ASIGNACIÓN Y CONFORMACIÓN DEL COMITÉ DE TECNOVIGILANCIA', codigo: 'AA-PGTV-035', version: '001', fecha: '2023-02-01' },
    test_tv: { titulo: 'FORMATO PRE Y POST TEST', codigo: 'FMB-008', version: '01', fecha: '2022-06-01' },
    asistencia_tv: { titulo: 'LISTA DE ASISTENCIA A CAPACITACIÓN', codigo: 'FMB-009', version: '01', fecha: '2022-06-01' },
    plan_cap_tv: { titulo: 'PLAN DE CAPACITACIÓN SEMESTRAL EN TECNOVIGILANCIA', codigo: 'FT-PGTV-023', version: '001', fecha: '2024-09-01' },
    indicadores_tv: { titulo: 'FORMATO GESTIÓN DE INDICADORES DE TECNOVIGILANCIA', codigo: 'GT-IND-036', version: '001', fecha: '2024-09-01' },
    cuenta_cobro: { titulo: 'Cuenta de cobro', codigo: 'CC', version: '001', fecha: '2026-01-01' },
    cronograma_metro: { titulo: 'CRONOGRAMA DE ASEGURAMIENTO METROLÓGICO', codigo: 'FMB-003', version: '01', fecha: '2021-08-02', proveedor: '' },
    // 9. Control calidad glucómetro (formato de la entidad, igual al Excel)
    glucometro: { titulo: 'FORMATO CONTROL DE GLUCOMETRÍA', codigo: 'MIS-ACT-LC-FOR-14', version: '1', fecha: '2025-03-01', proceso: 'APOYO DIAGNÓSTICO Y COMPLEMENTACIÓN TERAPÉUTICA', subproceso: 'LABORATORIO CLÍNICO', franja: 'EQUIPO GLUCÓMETRO' },
    // 9.5 de la hoja de vida: magnitud, unidad y puntos de calibración por tipo de equipo (equipos con metrología)
    mediciones: { titulo: 'Metrología - Calibración | Recomendaciones para mediciones (cantidad / unidad)', codigo: 'RM-001', version: '01', fecha: '2026-11-05',
      filas: [{"e": "Báscula", "m": "Masa", "u": "kg", "p": ["0", "60", "100", "140", "180", "220"], "o": ""}, {"e": "Tensiómetro", "m": "Presión", "u": "mmHg", "p": ["60", "80", "120", "180", "200", "250"], "o": ""}, {"e": "Pulsoxímetro", "m": "Saturación de O2", "u": "%", "p": ["85", "90", "93", "95", "97", "99"], "o": ""}, {"e": "Tens-Ems (2 canales)", "m": "Frecuencia", "u": "Hz", "p": ["5", "100", "150"], "o": "Se mide en 2 canales"}, {"e": "Tens-Ems (2 canales)", "m": "Corriente", "u": "mA", "p": ["20", "60", "80"], "o": "Se mide en 2 canales"}, {"e": "Centrífuga", "m": "Velocidad", "u": "rpm", "p": ["1500", "2500", "3500"], "o": ""}, {"e": "Compresor", "m": "Presión", "u": "PSI", "p": ["40", "80", "120", "150"], "o": ""}, {"e": "Nevera", "m": "Calificación", "u": "—", "p": ["Calificación de Instalación", "Calificación Operacional", "Calificación de Desempeño"], "o": "Calificación IQ/OQ/PQ"}, {"e": "Lámpara de fotocurado", "m": "Irradiancia", "u": "mW/cm²", "p": ["1000", "2500"], "o": ""}, {"e": "Electrobisturí", "m": "Potencia - Coagulación", "u": "W", "p": ["10", "30", "50"], "o": ""}, {"e": "Electrobisturí", "m": "Impedancia", "u": "Ω", "p": ["400"], "o": ""}, {"e": "Electrobisturí", "m": "Potencia - Corte", "u": "W", "p": ["20", "40", "80"], "o": ""}, {"e": "Autoclave", "m": "Calificación", "u": "—", "p": ["Calificación de Instalación", "Calificación Operacional", "Calificación de Desempeño"], "o": "Calificación IQ/OQ/PQ"}, {"e": "Mini incubadora", "m": "Temperatura", "u": "°C", "p": ["57"], "o": "4 posiciones"}, {"e": "Termohigrómetro", "m": "Temperatura", "u": "°C", "p": ["15", "20", "30"], "o": ""}, {"e": "Termohigrómetro", "m": "Humedad relativa", "u": "%HR", "p": ["33", "60", "75"], "o": ""}, {"e": "Termómetro Max/Min (IN)", "m": "Temperatura", "u": "°C", "p": ["15", "20", "30"], "o": "Sensor interno"}, {"e": "Termómetro Max/Min (OUT) - Congelación", "m": "Temperatura", "u": "°C", "p": ["-15", "-22", "-30"], "o": "Sensor externo"}, {"e": "Termómetro Max/Min (OUT) - Refrigeración", "m": "Temperatura", "u": "°C", "p": ["2", "5", "8"], "o": "Sensor externo"}, {"e": "Báscula P", "m": "Masa", "u": "g / kg", "p": ["1000 g", "2000 g", "5000 g", "10 kg", "15 kg", "20 kg"], "o": ""}, {"e": "Báscula colgante", "m": "Masa", "u": "kg", "p": ["0", "10", "20", "30", "40", "50"], "o": ""}, {"e": "Agitador Mazini", "m": "Velocidad", "u": "RPM", "p": ["50", "100", "120", "150", "180", "200"], "o": ""}, {"e": "Micropipeta 20-200 µL", "m": "Volumen", "u": "µL", "p": ["20", "100", "200"], "o": ""}, {"e": "Micropipeta 100-1000 µL", "m": "Volumen", "u": "µL", "p": ["200", "500", "1000"], "o": ""}] },
  };

  const VALORACION = [
    'Equipo queda en funcionamiento', 'Se adjunta verificación de variables', 'Se debe enviar a laboratorio',
    'No usar, retirar del servicio', 'Requiere cotización', 'Tecnología obsoleta requiere cambio',
    'Equipo encontrado en servicio', 'Servicio concluido',
  ];

  const PERIODICIDAD = { 'Mensual': 1, 'Bimestral': 2, 'Trimestral': 3, 'Cuatrimestral': 4, 'Semestral': 6, 'Anual': 12, 'No aplica': 0 };
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const RIESGO = { I: 'Clase I · Bajo', IIa: 'Clase IIa · Moderado', IIb: 'Clase IIb · Alto', III: 'Clase III · Muy alto' };
  const ESTADOS = ['Activo', 'En mantenimiento', 'Fuera de servicio', 'Dado de baja'];
  const CONSECUENCIAS = ['Muerte', 'Deterioro grave', 'Lesión temporal', 'Sin consecuencias'];

  return { EMPRESA, SUBS_CRONO, CARPETAS_ENTIDAD, CARPETAS_EQUIPO, FORMATOS, VALORACION, PERIODICIDAD, MESES, RIESGO, ESTADOS, CONSECUENCIAS };
})();
