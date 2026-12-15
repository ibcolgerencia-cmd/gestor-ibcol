// =====================================================================
//  Capa de datos: misma interfaz para la NUBE (Supabase) y el MODO DEMO
// =====================================================================

// ---- seguridad: validación de archivos y contraseñas (se usa en nube y en demostración)
const IBCOL_SEG = (() => {
  const BLOQ = /\.(exe|msi|msp|bat|cmd|com|scr|pif|cpl|gadget|js|jse|mjs|vbs|vbe|wsf|wsh|ps1|psm1|psd1|sh|bash|zsh|jar|apk|app|dmg|dll|sys|drv|lnk|hta|html?|xhtml|shtml|svg|svgz|php\d?|phtml|asp|aspx|jsp|cgi|py|pyc|rb|pl|reg|inf|iso|img|vhdx?|xlsm|xltm|xlam|docm|dotm|pptm|potm|ppsm|ppam|sldm|zip|rar|7z|tar|gz|tgz|bz2|cab|swf)$/i;
  const MAX = 60 * 1024 * 1024;
  const empieza = async (blob, firmas) => { const b = new Uint8Array(await blob.slice(0, 8).arrayBuffer()); return firmas.some((f) => f.every((x, i) => b[i] === x)); };
  async function validarArchivo(path, blob) {
    const nombre = String(path || '').split('/').pop() || '';
    if (!blob) throw new Error('Archivo vacío');
    if (blob.size > MAX) throw new Error(`El archivo «${nombre}» supera el máximo permitido (60 MB).`);
    if (BLOQ.test(nombre) || /(html|javascript|svg|x-msdownload|x-msdos|x-sh|x-executable|java-archive|x-php)/i.test(blob.type || '')) throw new Error(`Por seguridad no se permite subir «${nombre}» (programas, páginas web, scripts, archivos comprimidos o documentos con macros pueden contener virus). Súbalo en PDF, imagen, Excel o Word sin macros.`);
    if (/\.pdf$/i.test(nombre) && !(await empieza(blob, [[0x25, 0x50, 0x44, 0x46]]))) throw new Error(`«${nombre}» no es un PDF válido (el contenido no corresponde a un PDF).`);
    if (/\.png$/i.test(nombre) && !(await empieza(blob, [[0x89, 0x50, 0x4e, 0x47]]))) throw new Error(`«${nombre}» no es una imagen PNG válida.`);
    if (/\.jpe?g$/i.test(nombre) && !(await empieza(blob, [[0xff, 0xd8, 0xff]]))) throw new Error(`«${nombre}» no es una imagen JPG válida.`);
    if (/\.(xlsx|docx|pptx)$/i.test(nombre) && !(await empieza(blob, [[0x50, 0x4b, 0x03, 0x04]]))) throw new Error(`«${nombre}» no es un archivo de Office válido.`);
    if (await empieza(blob, [[0x4d, 0x5a]])) throw new Error(`«${nombre}» contiene un programa ejecutable y no se puede subir.`);
  }
  function claveDebil(c) {
    c = String(c || '');
    if (c.length < 8) return 'La contraseña debe tener mínimo 8 caracteres.';
    if (!/[a-zA-Z]/.test(c) || !/\d/.test(c)) return 'La contraseña debe combinar letras y números.';
    if (/^(.)\1+$/.test(c) || /^(12345678|password|contraseña|ibcol\d*|qwerty)/i.test(c)) return 'La contraseña es demasiado fácil de adivinar.';
    return null;
  }
  return { validarArchivo, claveDebil };
})();
window.IBCOL_SEG = IBCOL_SEG;
window.Store = (() => {
  const C = window.IBCOL_CONFIG || {};
  // Los formatos en Excel nunca quedan visibles para las entidades (la regla de la base de datos exige visible_cliente)
  const ES_EXCEL = /\.(xlsx|xlsm|xls|xltx|xltm|xlsb|csv|ods)$/i;
  const sinExcel = (t, o) => (t === 'documentos' && o && ES_EXCEL.test(o.nombre || o.archivo || '') ? { ...o, visible_cliente: false } : o);
  window.IBCOL_ES_EXCEL = (n) => ES_EXCEL.test(n || '');
  const nube = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  // Si la app está configurada para la nube pero la librería no cargó, NO se abre el modo demostración
  if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY && !window.supabase) {
    document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('root').innerHTML = '<div style="max-width:420px;margin:15vh auto;padding:24px;font-family:sans-serif;text-align:center"><h2>No se pudo conectar con el servidor</h2><p>Revise su conexión a internet y vuelva a cargar la página.</p><button onclick="location.reload()" style="padding:10px 18px;border-radius:8px;border:0;background:#0d6e8c;color:#fff;font-size:1rem;cursor:pointer">Volver a cargar</button></div>';
    });
    throw new Error('Librería de Supabase no disponible');
  }
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  const ahora = () => new Date().toISOString();
  const aCorreo = (u) => (u.includes('@') ? u.trim().toLowerCase() : `${u.trim().toLowerCase()}@${C.DOMINIO_USUARIOS || 'ibcol.app'}`);
  const KEYS = { empresa: 'id', formatos: 'clave' };

  // -------------------------------------------------------------- NUBE
  function crearNube() {
    const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    let perfil = null;
    const chk = ({ data, error }) => { if (error) throw new Error(traducir(error.message)); return data; };

    async function cargarPerfil() {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return null;
      const p = chk(await sb.from('perfiles').select('*').eq('id', user.id).maybeSingle());
      if (!p) throw new Error('El usuario no tiene perfil. Verifique que ejecutó el script SQL.');
      if (!p.activo) { await sb.auth.signOut(); throw new Error('Usuario desactivado. Contacte a IBCOL.'); }
      perfil = p; return p;
    }
    // Si en otra pestaña del mismo navegador se entra con OTRO usuario, la sesión de Supabase
    // cambia para todas las pestañas: se avisa para recargar (si no, esta pestaña seguiría
    // mostrando el menú del propietario pero guardaría como el otro usuario → "No tiene permiso").
    const avisarCambio = (uid) => { if (perfil && uid !== perfil.id) window.dispatchEvent(new CustomEvent('ibcol-sesion-cambio', { detail: { uid } })); };
    sb.auth.onAuthStateChange((_ev, session) => avisarCambio(session?.user?.id || null));
    window.addEventListener('storage', (e) => {
      if (!e.key || !/^sb-.*-auth-token$/.test(e.key)) return;
      let uid = null; try { uid = JSON.parse(e.newValue || 'null')?.user?.id || null; } catch {}
      avisarCambio(uid);
    });
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState !== 'visible' || !perfil) return;
      try { const { data } = await sb.auth.getSession(); avisarCambio(data.session?.user?.id || null); } catch {}
    });
    function aplicar(q, filtros) {
      Object.entries(filtros || {}).forEach(([k, v]) => { q = v === null ? q.is(k, null) : q.eq(k, v); });
      return q;
    }
    // ---- Cloudflare R2 (guardián de archivos)
    const R2 = String(C.R2_URL || '').replace(/\/+$/, '');
    // v273 · si la sesión venció (computador suspendido, pestaña abierta mucho tiempo) se renueva antes de usar el guardián de archivos
    const token = async (forzar = false) => {
      let ses = (await sb.auth.getSession()).data.session;
      if (forzar || !ses || (ses.expires_at && ses.expires_at * 1000 - Date.now() < 120000)) { try { const r = await sb.auth.refreshSession(); if (r.data?.session) ses = r.data.session; } catch {} }
      return ses?.access_token || '';
    };
    const enc = (p) => String(p).split('/').map(encodeURIComponent).join('/');
    // si devolver404 es true, un archivo que no está en R2 devuelve null (se busca en Supabase)
    async function r2(method, path, blob = null, devolver404 = false) {
      const ir = async (forzar) => fetch(`${R2}/o/${enc(path)}`, { method, cache: 'no-store', headers: { Authorization: `Bearer ${await token(forzar)}`, ...(blob ? { 'Content-Type': blob.type || 'application/octet-stream' } : {}) }, body: blob || undefined });
      let r = await ir(false);
      if (r.status === 401) r = await ir(true); // sesión vencida: se renueva y se intenta otra vez
      if (r.status === 401) throw new Error('Su sesión venció. Cierre sesión y vuelva a ingresar (lo que no se guardó se debe repetir).');
      if (method === 'GET') { if (r.ok) return await r.blob(); if (r.status === 404 && devolver404) return null; }
      else if (r.ok || (method === 'DELETE' && r.status === 404)) return true;
      const j = await r.json().catch(() => ({}));
      throw new Error(j.error === 'Sin permiso' ? 'Su usuario no tiene permiso para este archivo' : j.error || `Error de almacenamiento (${r.status})`);
    }
    // ---- caché en memoria de las lecturas (ahorra transferencia de Supabase): la misma consulta dentro de
    //      90 s se responde desde la memoria; cualquier cambio (crear, editar, borrar, rpc) la invalida.
    const CACHE = new Map(), TTL = 90000;
    const ckey = (...a) => JSON.stringify(a);
    const copia = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
    const deCache = async (tabla, k, fn) => {
      const c = CACHE.get(k); if (c && Date.now() - c.at < TTL) return copia(await c.p);
      const p = fn(); CACHE.set(k, { t: tabla, at: Date.now(), p });
      try { return copia(await p); } catch (e) { CACHE.delete(k); throw e; }
    };
    // columnas pesadas (imágenes en base64, fotos de auditoría) que NO se descargan en las listas; se traen
    // solo cuando hacen falta con S.completar(tabla, fila|filas) o con S.get / list(..., { completo: true }).
    const PESADOS = { mantenimientos: ['firma_realizo', 'firma_recibe'], equipos: ['foto'], auditoria: ['antes', 'despues'] };
    const COLS = {}, TODAS = {}, verC = () => String(window.IBCOL_VERSION || '');
    async function columnasLigeras(t) {
      if (!PESADOS[t]) return '*';
      if (!COLS[t]) {
        let cols = null; try { cols = JSON.parse(localStorage.getItem(`ibcol.cols.${verC()}.${t}`) || 'null'); } catch {}
        if (!cols) { const r = await sb.from(t).select('*').limit(1); if (r.error || !r.data?.length) return '*'; cols = Object.keys(r.data[0]); try { localStorage.setItem(`ibcol.cols.${verC()}.${t}`, JSON.stringify(cols)); } catch {} }
        TODAS[t] = cols; COLS[t] = cols.filter((c) => !PESADOS[t].includes(c)).join(',');
      }
      return COLS[t];
    }
    async function listRed(t, filtros, orden, limite = 100000, completo = false) {
      const out = [], key = KEYS[t] || 'id';
      const sel = completo || (t === 'auditoria' && limite <= 50) ? '*' : await columnasLigeras(t);
      for (let desde = 0; desde < limite; desde += 1000) {
        let q = aplicar(sb.from(t).select(sel), filtros);
        if (orden) q = q.order(orden.replace('-', ''), { ascending: !orden.startsWith('-') });
        if (!orden || orden.replace('-', '') !== key) q = q.order(key, { ascending: true });
        const hasta = Math.min(desde + 999, limite - 1);
        const r = chk(await q.range(desde, hasta));
        out.push(...r);
        if (r.length < hasta - desde + 1) break;
      }
      return out;
    }
    const limpiar = (tabla = null) => { if (!tabla) return CACHE.clear(); for (const [k, v] of CACHE) if (v.t === tabla) CACHE.delete(k); };
    window.addEventListener('ibcol-sesion-cambio', () => limpiar());
    return {
      modo: 'nube',
      limpiarCache: () => limpiar(),
      get perfil() { return perfil; },
      async sesion() { try { return await cargarPerfil(); } catch { return null; } },
      async login(usuario, clave) {
        limpiar();
        chk(await sb.auth.signInWithPassword({ email: aCorreo(usuario), password: clave }));
        const p = await cargarPerfil();
        this.log('LOGIN', 'perfiles', p.id, 'Ingreso al sistema');
        return p;
      },
      async logout() { limpiar(); try { await this.log('LOGOUT', 'perfiles', perfil?.id, 'Salida'); } catch {} perfil = null; await sb.auth.signOut(); },
      // Supabase entrega máximo 1000 filas por consulta: se pide por páginas hasta traer todo
      async list(t, filtros, orden, limite = 100000, opts = {}) { const c = !!opts.completo; return deCache(t, ckey('l', t, filtros || {}, orden || '', limite, c), () => listRed(t, filtros, orden, limite, c)); },
      // trae las columnas pesadas que faltan (firmas, foto, antes/después) de una fila o de varias
      async completar(t, filas) {
        if (!PESADOS[t] || !filas) return filas;
        await columnasLigeras(t); const P = PESADOS[t].filter((k) => !TODAS[t] || TODAS[t].includes(k));
        if (!P.length) { (Array.isArray(filas) ? filas : [filas]).forEach((r) => r && PESADOS[t].forEach((k) => { if (!(k in r)) r[k] = null; })); return filas; }
        const lista = Array.isArray(filas) ? filas : [filas], key = KEYS[t] || 'id';
        const faltan = lista.filter((r) => r && r[key] && P.some((k) => !(k in r)));
        for (let i = 0; i < faltan.length; i += 100) {
          const ids = faltan.slice(i, i + 100).map((r) => r[key]);
          let datos = []; try { datos = await deCache(t, ckey('c', t, ids), async () => chk(await sb.from(t).select([key, ...P].join(',')).in(key, ids))); } catch (e) { if (!/column|columna/i.test(e.message)) throw e; console.warn('completar', t, e.message); }
          datos.forEach((d) => { const r = faltan.find((x) => x[key] === d[key]); if (r) P.forEach((k) => { r[k] = d[k] ?? null; }); });
        }
        faltan.forEach((r) => PESADOS[t].forEach((k) => { if (!(k in r)) r[k] = null; }));
        return filas;
      },
      async get(t, id) { return deCache(t, ckey('g', t, id), async () => chk(await sb.from(t).select('*').eq(KEYS[t] || 'id', id).maybeSingle())); },
      async insert(t, o) { limpiar(t); try { return chk(await sb.from(t).insert(sinExcel(t, o)).select().single()); } finally { limpiar(t); } },
      async update(t, id, o) { limpiar(t); try { return chk(await sb.from(t).update(sinExcel(t, o)).eq(KEYS[t] || 'id', id).select().single()); } finally { limpiar(t); } },
      async upsert(t, o) { limpiar(t); try { return chk(await sb.from(t).upsert(o).select().single()); } finally { limpiar(t); } },
      // al borrar se limpia todo: la base puede borrar en cascada registros de otras tablas
      async remove(t, id) { limpiar(); try { chk(await sb.from(t).delete().eq(KEYS[t] || 'id', id)); } finally { limpiar(); } },
      claveDebil: IBCOL_SEG.claveDebil,
      // ---- ARCHIVOS: Cloudflare R2 (guardián en cloudflare/worker.js); Supabase Storage solo como respaldo
      //      mientras se pasan los archivos antiguos (lectura: primero R2, si no está, Supabase).
      r2: R2,
      async upload(path, blob) {
        await IBCOL_SEG.validarArchivo(path, blob);
        // PDF grandes: se comprimen las imágenes escaneadas antes de subir (js/almacenamiento.js)
        try { if (window.IBCOL_COMPRIMIR) blob = await window.IBCOL_COMPRIMIR(path, blob); } catch {}
        if (R2) { await r2('PUT', path, blob); return path; }
        chk(await sb.storage.from('documentos').upload(path, blob, { upsert: true, contentType: blob.type || 'application/octet-stream' }));
        return path;
      },
      async reemplazarArchivo(path, blob) {
        if (R2) { await r2('PUT', path, blob); try { await sb.storage.from('documentos').remove([path]); } catch {} return path; }
        chk(await sb.storage.from('documentos').upload(path, blob, { upsert: true, contentType: blob.type || 'application/octet-stream' })); return path;
      },
      // v216 · PAPELERA: al eliminar un documento ya NO se borra el archivo de la nube; queda para poder restaurarlo desde «Papelera».
      // Cada documento (y cada sede y entidad) tiene su propio archivo, así que eliminar uno nunca afecta a otro.
      async removeFiles(paths) { /* se conserva el archivo (papelera) */ },
      // borrado definitivo, solo para limpieza de almacenamiento (archivos que ningún documento usa)
      async purgeFiles(paths) {
        if (!paths?.length) return;
        const d = await sb.from('documentos').select('archivo').in('archivo', paths); const enUso = new Set((d.data || []).map((x) => x.archivo));
        const libres = paths.filter((p) => !enUso.has(p)); if (!libres.length) return;
        if (R2) for (let i = 0; i < libres.length; i += 8) await Promise.all(libres.slice(i, i + 8).map((p) => r2('DELETE', p).catch(() => {})));
        const r = await sb.storage.from('documentos').remove(libres); if (!R2) chk(r);
      },
      async removeFile(path) { if (path) await this.removeFiles([path]); },
      async fileBlob(path) {
        if (R2) { const r = await r2('GET', path, null, true); if (r) return r; }
        return chk(await sb.storage.from('documentos').download(path));
      },
      // enlace seguro y temporal para enviar un documento por WhatsApp o correo
      async enlace(path, segundos = 604800, nombre) {
        if (R2) {
          const r = await fetch(`${R2}/firmar`, { method: 'POST', headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ ruta: path, segundos, nombre: nombre || '' }) });
          if (r.ok) return (await r.json()).url;
          if (r.status !== 404) throw new Error((await r.json().catch(() => ({}))).error || 'No se pudo crear el enlace');
        }
        const r = chk(await sb.storage.from('documentos').createSignedUrl(path, segundos)); return r.signedUrl;
      },
      // paso de archivos de Supabase a R2 (propietario)
      async r2Existe(path) { const r = await fetch(`${R2}/existe/${enc(path)}`, { headers: { Authorization: `Bearer ${await token()}` } }); if (!r.ok) throw new Error('Guardián R2 no disponible'); return (await r.json()).existe; },
      async r2Lista() { const out = []; let cursor = ''; do { const r = await fetch(`${R2}/lista${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`, { headers: { Authorization: `Bearer ${await token()}` } }); if (!r.ok) throw new Error('Guardián R2 no disponible'); const j = await r.json(); out.push(...j.objetos); cursor = j.cursor; } while (cursor); return out; },
      async r2Subir(path, blob) { await r2('PUT', path, blob); },
      async supaBlob(path) { return chk(await sb.storage.from('documentos').download(path)); },
      async supaBorrar(paths) { if (paths?.length) chk(await sb.storage.from('documentos').remove(paths)); },
      async log(accion, tabla, registro, detalle) {
        limpiar('auditoria'); try { await sb.rpc('registrar_evento', { p_accion: accion, p_tabla: tabla, p_registro: String(registro || ''), p_detalle: detalle || '' }); } catch {}
      },
      async crearUsuarioCliente({ usuario, clave, nombre, entidad_id, rol = 'cliente', sede = null }) {
        const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil);
        // cliente temporal sin sesión persistente para no cerrar la sesión del propietario
        const tmp = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY,
          { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'ibcol-tmp' } });
        const r = chk(await tmp.auth.signUp({ email: aCorreo(usuario), password: clave, options: { data: { usuario, nombre } } }));
        if (!r.user) throw new Error('No se pudo crear el usuario');
        if (r.user.identities && r.user.identities.length === 0) throw new Error('Ese usuario ya existe');
        const args = { p_user: r.user.id, p_entidad: entidad_id, p_nombre: nombre, p_usuario: usuario };
        if (rol === 'calidad' && sede) args.p_sede = sede;
        limpiar('perfiles'); const rr = await sb.rpc(rol === 'calidad' ? 'asignar_perfil_calidad' : 'asignar_perfil', args);
        if (rr.error && sede && /function|schema cache|p_sede/i.test(rr.error.message)) throw new Error('Falta activar los usuarios de calidad por sede en la base de datos (supabase/calidad_sedes.sql). El usuario quedó creado sin sede: asígnela después de ejecutar el SQL.');
        chk(rr);
        return r.user.id;
      },
      async eliminarUsuario(id) {
        limpiar('perfiles'); const r = await sb.rpc('eliminar_usuario', { p_user: id });
        if (r.error && /eliminar_usuario|function|schema cache/i.test(r.error.message) && !/propietario|trabajando/i.test(r.error.message)) throw new Error('Falta activar la opción de eliminar usuarios en la base de datos (supabase/eliminar_usuario.sql).');
        chk(r);
      },
      async cambiarClave(id, clave) { const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil); chk(await sb.rpc('cambiar_clave', { p_user: id, p_clave: clave })); },
      async rpc(fn, args) { limpiar(); try { return chk(await sb.rpc(fn, args)); } finally { limpiar(); } },
      async ia(body) {
        const { data, error } = await sb.functions.invoke('asistente-ia', { body });
        if (error) {
          let msg = error.message || 'Error del asistente';
          try { const j = await error.context?.json?.(); if (j?.error) msg = j.error; } catch {}
          if (/Failed to send|not found|404/i.test(msg)) msg = 'El asistente de IA aún no está instalado en Supabase (función "asistente-ia").';
          throw new Error(msg);
        }
        if (data?.error) throw new Error(data.error);
        return data.texto || '';
      },
      async buscar(body) {
        const { data, error } = await sb.functions.invoke('buscar-equipo', { body });
        if (error) {
          let msg = error.message || 'Error en la búsqueda';
          try { const j = await error.context?.json?.(); if (j?.error) msg = j.error; } catch {}
          if (/Failed to send/i.test(msg) && !error.context?.status) msg = 'No se pudo conectar con la función "buscar-equipo" de Supabase (revise la conexión a internet o vuelva a intentar).';
          throw new Error(msg);
        }
        if (data?.error) throw new Error(data.error);
        return data;
      },
      async cambiarMiClave(clave) { const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil); chk(await sb.auth.updateUser({ password: clave })); },
    };
  }

  function traducir(m) {
    const t = {
      'Invalid login credentials': 'Usuario o contraseña incorrectos',
      'Email not confirmed': 'Debe desactivar "Confirm email" en Supabase (Authentication > Providers > Email)',
      'User already registered': 'Ese usuario ya existe',
      'new row violates row-level security policy': 'No tiene permiso para esta acción',
      'Password should be at least 6 characters': 'La contraseña debe tener mínimo 6 caracteres',
    };
    for (const k in t) if (m.includes(k)) return t[k];
    if (m.includes('duplicate key')) return 'Ya existe un registro con ese código o número';
    return m;
  }

  // -------------------------------------------------------------- DEMO (navegador)
  function crearDemo() {
    const LS = 'ibcol_demo_v1', SS = 'ibcol_demo_sesion';
    let db = null, perfil = null;
    const leer = () => { try { return JSON.parse(localStorage.getItem(LS)); } catch { return null; } };
    const guardar = () => { try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e) { console.warn('No se pudo guardar', e); } };
    const memFiles = new Map();
    let idb = null;
    const abrirIDB = () => new Promise((res) => {
      try {
        const r = indexedDB.open('ibcol_demo_files', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('f');
        r.onsuccess = () => res(r.result); r.onerror = () => res(null);
      } catch { res(null); }
    });
    const idbOp = (modo, fn) => new Promise((res) => {
      if (!idb) return res(undefined);
      try { const tx = idb.transaction('f', modo); const r = fn(tx.objectStore('f')); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); } catch { res(undefined); }
    });
    const hash = async (s) => {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ibcol:' + s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    };
    const esProp = () => perfil?.rol === 'propietario';
    const tabla = (t) => (db[t] = db[t] || []);
    const key = (t) => KEYS[t] || 'id';
    function auditar(accion, t, reg, antes, despues, detalle) {
      tabla('auditoria').unshift({
        id: Date.now() + Math.random(), fecha: ahora(), usuario_id: perfil?.id, usuario: perfil?.usuario,
        accion, tabla: t, registro_id: String(reg ?? ''), entidad_id: (despues || antes || {}).entidad_id || perfil?.entidad_id || null,
        detalle: detalle || null, antes: antes || null, despues: despues || null,
      });
      if (db.auditoria.length > 3000) db.auditoria.length = 3000;
    }
    const noPermiso = () => { throw new Error('No tiene permiso para esta acción'); };
    function visible(t, r) {
      if (esProp()) return true;
      if (perfil?.rol === 'calidad') {
        if (['empresa', 'formatos'].includes(t)) return true;
        if (t === 'perfiles') return r.id === perfil.id;
        if (t === 'entidades') return r.id === perfil.entidad_id;
        if (!['consultorios', 'equipos', 'listas_limpieza', 'reportes_dano', 'control_glucometro', 'temp_humedad', 'eventos'].includes(t) || r.entidad_id !== perfil.entidad_id) return false;
        if (!perfil.sede) return true;
        const sedeDe = (cid) => { const c = tabla('consultorios').find((x) => x.id === cid); return c ? (c.sede || 'Sede principal') : null; };
        if (t === 'consultorios') return (r.sede || 'Sede principal') === perfil.sede;
        if (t === 'reportes_dano') return sedeDe(r.consultorio_id) === perfil.sede || r.sede === perfil.sede;
        return sedeDe(r.consultorio_id) === perfil.sede;
      }
      if (['auditoria', '_usuarios', 'catalogo_cotizacion', 'cotizaciones_detalle'].includes(t)) return false;
      if (['empresa', 'formatos'].includes(t)) return true;
      if (t === 'perfiles') return r.id === perfil.id;
      if (t === 'entidades') return r.id === perfil.entidad_id;
      if (t === 'documentos') return r.entidad_id === perfil.entidad_id && r.visible_cliente !== false;
      return r.entidad_id && r.entidad_id === perfil.entidad_id;
    }

    return {
      modo: 'demo',
      get perfil() { return perfil; },
      async init() {
        idb = await abrirIDB();
        db = leer();
        if (!db) { db = await window.DemoSeed(hash, uid); guardar(); }
      },
      async sesion() {
        if (!db) await this.init();
        let id = null; try { id = sessionStorage.getItem(SS); } catch {}
        perfil = id ? (db.perfiles || []).find((p) => p.id === id) || null : null;
        return perfil;
      },
      async login(usuario, clave) {
        if (!db) await this.init();
        const u = (usuario || '').trim().toLowerCase();
        const p = db.perfiles.find((x) => x.usuario === u || x.email === u);
        const cred = p && db._usuarios.find((x) => x.id === p.id);
        if (!cred || cred.clave !== (await hash(clave))) throw new Error('Usuario o contraseña incorrectos');
        if (!p.activo) throw new Error('Usuario desactivado. Contacte a IBCOL.');
        perfil = p; try { sessionStorage.setItem(SS, p.id); } catch {}
        auditar('LOGIN', 'perfiles', p.id, null, null, 'Ingreso al sistema'); guardar();
        return p;
      },
      async logout() { auditar('LOGOUT', 'perfiles', perfil?.id, null, null, 'Salida'); guardar(); perfil = null; try { sessionStorage.removeItem(SS); } catch {} },
      async completar(t, filas) { return filas; },
      async list(t, filtros, orden, limite = 100000) {
        let r = tabla(t).filter((x) => visible(t, x));
        Object.entries(filtros || {}).forEach(([k, v]) => { r = r.filter((x) => (v === null ? x[k] == null : x[k] === v)); });
        if (orden) {
          const c = orden.replace('-', ''), d = orden.startsWith('-') ? -1 : 1;
          r = [...r].sort((a, b) => (a[c] > b[c] ? d : a[c] < b[c] ? -d : 0));
        }
        return JSON.parse(JSON.stringify(r.slice(0, limite)));
      },
      async get(t, id) { const r = tabla(t).find((x) => x[key(t)] === id); return r && visible(t, r) ? JSON.parse(JSON.stringify(r)) : null; },
      async insert(t, o) {
        if (!esProp() && !(['listas_limpieza', 'reportes_dano', 'control_glucometro', 'temp_humedad', 'eventos'].includes(t) && o.entidad_id === perfil?.entidad_id)) noPermiso();
        if (t === 'equipos' && tabla(t).some((x) => x.entidad_id === o.entidad_id && x.codigo_inv === o.codigo_inv)) throw new Error('Ya existe un equipo con ese código de inventario en esta entidad');
        const r = { id: uid(), created_at: ahora(), updated_at: ahora(), ...sinExcel(t, o) };
        tabla(t).push(r); auditar('INSERT', t, r[key(t)], null, r);
        if (t === 'eventos' && r.equipo_id && ['Muerte', 'Deterioro grave'].includes(r.consecuencia)) {
          const eq = tabla('equipos').find((x) => x.id === r.equipo_id);
          if (eq) { const a = { ...eq }; eq.estado = 'Fuera de servicio'; auditar('UPDATE', 'equipos', eq.id, a, eq, 'Bloqueo automático por evento adverso grave'); }
        }
        guardar(); return JSON.parse(JSON.stringify(r));
      },
      async update(t, id, o) {
        const r = tabla(t).find((x) => x[key(t)] === id); if (!r) throw new Error('Registro no encontrado');
        if (!esProp() && !(t === 'listas_limpieza' && r.entidad_id === perfil?.entidad_id)) noPermiso();
        const antes = JSON.parse(JSON.stringify(r)); Object.assign(r, o, { updated_at: ahora() });
        auditar('UPDATE', t, id, antes, r); guardar(); return JSON.parse(JSON.stringify(r));
      },
      async upsert(t, o) {
        const k = key(t); return tabla(t).some((x) => x[k] === o[k]) ? this.update(t, o[k], o) : this.insert(t, o);
      },
      async remove(t, id) {
        if (!esProp()) noPermiso();
        const i = tabla(t).findIndex((x) => x[key(t)] === id); if (i < 0) return;
        const [antes] = tabla(t).splice(i, 1); auditar('DELETE', t, id, antes, null);
        if (t === 'equipos') ['documentos', 'mantenimientos', 'cronogramas'].forEach((tt) => { db[tt] = tabla(tt).filter((x) => x.equipo_id !== id); });
        if (t === 'entidades') ['consultorios', 'equipos', 'documentos', 'mantenimientos', 'cronogramas', 'alertas', 'eventos'].forEach((tt) => { db[tt] = tabla(tt).filter((x) => x.entidad_id !== id); });
        guardar();
      },
      claveDebil: IBCOL_SEG.claveDebil,
      async upload(path, blob) {
        if (!esProp()) noPermiso();
        await IBCOL_SEG.validarArchivo(path, blob);
        memFiles.set(path, blob); await idbOp('readwrite', (s) => s.put(blob, path)); return path;
      },
      async fileBlob(path) {
        if (!esProp() && path.split('/')[0] !== perfil?.entidad_id) noPermiso();
        return memFiles.get(path) || (await idbOp('readonly', (s) => s.get(path))) || null;
      },
      async removeFile(path) { if (!esProp()) noPermiso(); memFiles.delete(path); await idbOp('readwrite', (s) => s.delete(path)); },
      async removeFiles(paths) { for (const p of paths || []) await this.removeFile(p); },
      async purgeFiles(paths) { for (const p of paths || []) await this.removeFile(p); },
      async reemplazarArchivo(path, blob) { if (!esProp()) noPermiso(); memFiles.set(path, blob); await idbOp('readwrite', (s) => s.put(blob, path)); return path; },
      async log(accion, t, reg, detalle) { auditar(accion, t, reg, null, null, detalle); guardar(); },
      async crearUsuarioCliente({ usuario, clave, nombre, entidad_id, rol = 'cliente', sede = null }) {
        if (!esProp()) noPermiso();
        const u = usuario.trim().toLowerCase();
        if (db.perfiles.some((p) => p.usuario === u)) throw new Error('Ese usuario ya existe');
        const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil);
        const id = uid();
        db.perfiles.push({ id, usuario: u, nombre, email: aCorreo(u), rol: rol === 'calidad' ? 'calidad' : 'cliente', entidad_id, sede: rol === 'calidad' ? (sede || null) : null, activo: true, created_at: ahora() });
        db._usuarios.push({ id, clave: await hash(clave) });
        auditar('INSERT', 'perfiles', id, null, { usuario: u, entidad_id }); guardar(); return id;
      },
      async eliminarUsuario(id) {
        if (!esProp()) noPermiso();
        const p = db.perfiles.find((x) => x.id === id); if (!p) return;
        if (p.rol === 'propietario' || id === perfil?.id) throw new Error('No se puede eliminar un usuario propietario');
        db.perfiles = db.perfiles.filter((x) => x.id !== id); db._usuarios = db._usuarios.filter((x) => x.id !== id);
        auditar('DELETE', 'perfiles', id, p, null, `Usuario eliminado: ${p.usuario}`); guardar();
      },
      async cambiarClave(id, clave) {
        if (!esProp()) noPermiso();
        const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil);
        const c = db._usuarios.find((x) => x.id === id); c.clave = await hash(clave);
        auditar('UPDATE', 'perfiles', id, null, null, 'Cambio de contraseña'); guardar();
      },
      async cambiarMiClave(clave) {
        const debil = IBCOL_SEG.claveDebil(clave); if (debil) throw new Error(debil);
        const c = db._usuarios.find((x) => x.id === perfil.id); c.clave = await hash(clave); guardar();
      },
      async rpc(fn) { throw new Error(`Función ${fn} no disponible en modo demostración`); },
      async ia() { throw new Error('El asistente de IA funciona solo con la nube conectada (no en modo demostración).'); },
      async buscar() { throw new Error('La búsqueda con Google funciona solo con la nube conectada (no en modo demostración).'); },
      reiniciarDemo() { try { localStorage.removeItem(LS); sessionStorage.removeItem(SS); } catch {} location.reload(); },
    };
  }

  const S = nube ? crearNube() : crearDemo();
  S.uid = uid;
  S.aCorreo = aCorreo;
  return S;
})();
