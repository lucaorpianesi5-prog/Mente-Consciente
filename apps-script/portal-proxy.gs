// ═══════════════════════════════════════════════════════════════════════
// portal-proxy.gs — versión con "Entrar con Google" para alumnos (22/11)
// Basado en la versión del 28/09 (caché 5 min + pagos).
// Cambios del 24/11 (marcados con [24/11]):
//   1. doGet() devuelve también mapeoUrl (botón Mapeo del portal) y
//      perfilEditable:true (así el portal activa la entrevista inicial solo).
//   2. doPost() acepta la acción "perfil": el alumno guarda SU fecha de
//      nacimiento, altura, peso, objetivo y molestia (entrevista inicial).
//      Es la única escritura del portal; ver guardarPerfilAlumno_() al final.
//   3. doGet(?alumno=TOKEN&plan=fuerza|mapeo) devuelve, SOLO PARA LEER, la
//      planilla de Fuerza o de Mapeo de ESE alumno (ver planPortal_()).
//      Asistencias suma la columna D (día del plan terminado).
//   El login con Google queda exactamente igual.
// Cambios de la auditoría del 24/11 (marcados con [aud 24/11]):
//   4. Un alumno "inactivo" ya no ve NADA del portal: doGet responde not_found
//      (el portal borra la sesión y vuelve al login) y el login con Google
//      responde 'inactivo' en vez de entregar el token.
//   5. [25/11] doGet devuelve también la modalidad (columna W): el portal de un
//      alumno online dice "Entrenás online, a tu ritmo" en vez de "Sin días asignados".
//   6. [26/11] Entrevista ampliada: doGet devuelve la entrevista guardada (columna X) y
//      entrevista2:true; la acción "perfil" acepta datos.entrevista, que se valida campo
//      por campo contra las opciones permitidas y se guarda como JSON en la columna X de
//      la fila del alumno (no toca nada más).
//   7. [26/11] "Terminé el día" desde el portal, SOLO alumnos online (columna W):
//      acciones "terminarDia" y "deshacerDia" (ver terminarDia_()). Escriben solo en
//      Asistencias, solo filas de ese alumno, y marcan la columna E con "portal" para
//      que el alumno pueda deshacer únicamente lo suyo y únicamente el mismo día.
//   8. [27/11] Nutrición desde el portal (ver nutriPortal_() y guardarComida_() al final):
//      doGet(?alumno=TOKEN&plan=nutri) devuelve, SOLO PARA LEER, las pestañas Track y Datos
//      de la planilla de Nutri de ESE alumno (columna R). La acción "comida" escribe SOLO la
//      columna "Comida" (y "Alcohol") de UNA fila de su Track: la de esa fecha y esa comida del
//      día, hasta hoy, y solo mientras Luca no le cargó los macros. doGet avisa con nutri:true.
//   9. [27/11, v1.4] Favoritas: pestaña "Favoritas" en la planilla de Nutri (la crea el proxy). El alumno
//      marca ⭐ una comida que Luca ya revisó (acción "favorita": nombre y macros salen de la planilla) y la
//      saca ("quitarFavorita"). Al cargar una comida puede elegir favoritas: el proxy suma los macros (el
//      alumno nunca manda números) y la comida queda "⭐ …" completa; puede corregirla mientras tenga la ⭐
//      (Luca la saca al revisarla desde la app). doGet avisa con favoritas:true.
//  10. [03/12, v1.5] RIR del alumno ONLINE: acción "rir" (guardarRir_): escribe solo la celda RIR de un
//      ejercicio de la semana activa en SU planilla de Fuerza; lo que ya estaba cargado solo lo puede
//      cambiar si lo marcó él mismo ese día (pestaña RirPortal). plan=fuerza devuelve también rirHoy
//      (las celdas que marcó hoy). doGet avisa con rirPortal:true.
//  11. [14/12, v1.6, auditoría] (a) Fuerza: nunca adivinar entre varias pestañas (podrían ser de otro
//      alumno): con #gid, esa; sin #gid (o si ya no existe), solo si el archivo tiene UNA pestaña de plan
//      (además de "Notas"). Vale para ver el plan, "Terminé el día" y el RIR (_elegirHojaFuerza_).
//      (b) RirPortal guarda la fecha como TEXTO (appendRow la convertía en fecha y "5/1/2027" no era
//      "05/01/2027": del 1 al 9 y de enero a septiembre el alumno no podía corregir su RIR del día).
//      Las filas viejas, ya convertidas, se comparan normalizadas.
//  12. [16/12, v1.7] Agenda: doGet devuelve "turnos" (solo alumnos presenciales activos: franjas, cupo,
//      cantidad de alumnos por hora de la semana —nunca nombres— y SUS cambios de la semana) y
//      agenda:true. Acciones "pedirCambio" y "cancelarCambio" (ver pedirCambio_() al final): escriben
//      solo en la pestaña Cambios, solo filas de ese alumno. Luca acepta o rechaza desde la app.
//  13. [18/12, v1.8] Agenda: esta semana y las dos siguientes (turnos.semanas, ocupación y cambios de las
//      tres); el cambio tiene que quedar dentro de la misma semana. Anticipación mínima: 12 h (antes 24 h).
//  14. [29/12, v1.9] Nutrición, cerrar la semana (ver cerrarSemana_()): con la semana terminada y completa, la
//      acción "cerrarSemana" copia la semana a la pestaña "Historial" de SU planilla de Nutri (la crea el proxy),
//      verifica la copia y recién ahí vacía el Track y corre las fechas. plan=nutri devuelve también semana,
//      proxima, historial y cierre:true; plan=nutriSemana&desde=dd/mm/aaaa, una semana guardada. La acción
//      "comida" acepta noComi:true ("No comí", todo en 0; el alumno la puede corregir).
//  15. [29/12, v1.10] Cerrar la semana: las fechas se escriben sin tocar el formato (si Track es una "tabla" de
//      Sheets, la columna Fecha tiene tipo y Google rechaza el cambio: quedaban las fechas viejas). Una semana que
//      quedó a medio cerrar se termina repitiendo la acción, sin borrar lo que el alumno cargó después.
// ═══════════════════════════════════════════════════════════════════════

// Versión del proxy: el portal la muestra al pie ("Proxy 1.0 · 25/11/2026") para saber si ya se publicó.
// SUBIRLA CADA VEZ QUE SE CAMBIA ESTE ARCHIVO.
const VERSION_PROXY = '1.10 · 29/12/2026';

const SHEET_ID_PORTAL = '1mHE-llV4vVZqwS-_mKjOmse_sOGJJaeO81jT6wOsUSY';

// Cuánto tiempo (segundos) se sirve una respuesta ya calculada para un mismo
// alumno sin volver a abrir el Sheet (handoff optimizacion-carga-portal,
// continuación 2026-09-28). El costo grande de este proxy es abrir la
// planilla entera con SpreadsheetApp.openById() — pasa igual sin importar
// cuánto se lea después — así que reabrir el MISMO portal dentro de esta
// ventana sale casi instantáneo. Decisión de Luca: 5 minutos, porque la
// fuente de verdad para él sigue siendo el Sheet, no el portal — un dato
// desactualizado por hasta 5 min ahí no le genera problema.
const CACHE_TTL_SEGUNDOS = 300;

function doGet(e) {
  try {
    // B-5: el parámetro 'alumno' ahora es el token no adivinable
    // (columna S = portalToken), no el ID real de la fila.
    const token = e.parameter.alumno;
    if (!token) {
      return _jsonOut({ error: 'missing_id' });
    }
    if (e.parameter.plan === 'nutri') return nutriPortal_(token);   // [27/11]
    if (e.parameter.plan === 'nutriSemana') return nutriSemana_(token, e.parameter.desde);   // [29/12]
    if (e.parameter.plan) return planPortal_(token, String(e.parameter.plan));   // [24/11]

    // Cache por token: solo se usa para respuestas ya exitosas (ver más abajo)
    // — un token inválido o un error transitorio no queda pegado en caché.
    const cache = CacheService.getScriptCache();
    const cacheKey = 'portal_' + token;
    const cached = cache.get(cacheKey);
    if (cached) {
      return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);

    // ── Alumnos: buscar la fila que tenga este token ──
    const alumnosSheet = ss.getSheetByName('Alumnos');
    const alumnosData = alumnosSheet.getDataRange().getValues();
    let fila = null;
    for (let i = 1; i < alumnosData.length; i++) {
      // Columna S = índice 18 = portalToken
      if (alumnosData[i][18] && String(alumnosData[i][18]) === token) { fila = alumnosData[i]; break; }
    }
    if (!fila) {
      return _jsonOut({ error: 'not_found' });
    }
    // [aud 24/11] Inactivo: como si no existiera (no se cachea)
    if (String(fila[8]).trim() === 'inactivo') return _jsonOut({ error: 'not_found' });
    const id = fila[0]; // ID real — solo se usa puertas adentro, nunca se devuelve al cliente

    // Solo los campos que el portal muestra — nada de teléfono, notas
    // internas, ID real, ni datos de otros alumnos. El monto sí se expone
    // (handoff vencimiento-cuota-portal-y-ficha, decisión de Luca 28/09: el
    // alumno ve su propia cuota a propósito, el token sigue siendo el
    // control de acceso).
    const alumno = {
      nombre:       fila[1] || '',
      horario:      fila[2] || '',
      dias:         fila[3] || '',
      frecuencia:   fila[4] || '',
      monto:        fila[5] || '',
      objetivos:    fila[6] || '',
      estado:       fila[8] || 'activo',
      fechaNac:     fila[10] || '',
      estatura:     fila[11] || '',
      pesoInicial:  fila[12] || '',
      pesoActual:   fila[13] || '',
      carpetaDrive: fila[16] || '',
      nutriDrive:   fila[17] || '',
      diaPago:      fila[19] || '',
      mapeoUrl:     fila[20] || '',   // [24/11] columna U: botón Mapeo del portal
      modalidad:    fila[22] || '',   // [25/11] columna W: 'online' o vacío (presencial)
      entrevista:   fila[23] || '',   // [26/11] columna X: su entrevista (JSON), para editarla
    };

    // ── Asistencias: solo registros de este alumno ──
    const asSheet = ss.getSheetByName('Asistencias');
    const asData = asSheet ? asSheet.getDataRange().getValues() : [];
    const asistencias = [];
    for (let i = 1; i < asData.length; i++) {
      if (String(asData[i][0]) === id && asData[i][1]) {
        asistencias.push([asData[i][1], asData[i][2] || '', asData[i][3] || '', asData[i][4] || '']);   // [24/11] D = día del plan · [26/11] E = 'portal' si lo marcó el alumno
      }
    }

    // ── Frases: todas las frases cargadas (columna A, sin encabezado) ──
    // El portal elige una al azar del lado del cliente. Pestaña opcional:
    // si no existe o está vacía, el portal usa una frase fija de respaldo.
    const frasesSheet = ss.getSheetByName('Frases');
    const frasesData = frasesSheet ? frasesSheet.getDataRange().getValues() : [];
    const frases = frasesData.map(r => r[0]).filter(f => f && String(f).trim());

    // ── Cobros: solo las FECHAS de pago de este alumno (para calcular su
    // vencimiento del lado del cliente con la misma función que la app) ──
    // getDisplayValues() y no getValues(): la app escribe las fechas como
    // strings 'd/m/yyyy' (RAW), pero si alguien tipea una fecha a mano en el
    // Sheet, getValues() la devuelve como objeto Date, que en JSON queda como
    // ISO y el parseo 'd/m/yyyy' del cliente la descarta sin avisar.
    const cobSheet = ss.getSheetByName('Cobros');
    const cobData  = cobSheet ? cobSheet.getDataRange().getDisplayValues() : [];
    const pagos = [];
    for (let i = 1; i < cobData.length; i++) {
      if (String(cobData[i][1]) === String(id) && cobData[i][2] === 'pagado' && cobData[i][3]) {
        pagos.push(cobData[i][3]); // 'd/m/yyyy', mismo formato que ve la app
      }
    }

    // [24/11] perfilEditable: avisa al portal que este proxy ya acepta la
    // entrevista inicial (acción "perfil" de doPost).
    // [16/12] Agenda: lugares por hora de la semana y sus cambios de turno (solo presenciales activos)
    let turnos = null;
    try { if (_presencialActivo_(fila)) turnos = _turnosPortal_(ss, alumnosData, fila); } catch (tErr) { Logger.log('Turnos: ' + tErr); }

    const resultado = { alumno, asistencias, frases, pagos, perfilEditable: true, planPortal: true, entrevista2: true, terminarDia: true, nutri: true, favoritas: true, rirPortal: true, agenda: true, turnos, version: VERSION_PROXY };
    const resultadoStr = JSON.stringify(resultado);
    try {
      cache.put(cacheKey, resultadoStr, CACHE_TTL_SEGUNDOS);
    } catch (cacheErr) {
      // Caché llena o falla al guardar: no debe romper la respuesta al alumno.
      Logger.log('No se pudo cachear la respuesta del portal: ' + cacheErr);
    }
    return ContentService.createTextOutput(resultadoStr).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    Logger.log(err);
    return _jsonOut({ error: 'server_error' });
  }
}

function _jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Entrar con Google (alumnos) ───────────────────────────────────────────
// Mismo CLIENT_ID que index.html: el ID token tiene que haber sido emitido
// PARA esta app (si no, cualquier sitio con login de Google podría usarlo).
const CLIENT_ID = '349654954450-p8rua8o64semm4nd934dbl5mq29hcu3l.apps.googleusercontent.com';

// Recibe { id_token } (el "credential" de Sign in with Google), verifica con
// Google que sea válido y que el mail esté verificado, busca ese mail en la
// columna V de Alumnos y devuelve SOLO el portalToken de ese alumno. Los datos
// del portal se siguen pidiendo por doGet() con ese token, como siempre.
// [24/11] Si en vez de id_token llega { accion: 'perfil' }, va a
// guardarPerfilAlumno_() (entrevista inicial). El login no cambia.
function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.accion === 'perfil') return guardarPerfilAlumno_(body);   // [24/11]
    if (body.accion === 'terminarDia' || body.accion === 'deshacerDia') return terminarDia_(body);   // [26/11]
    if (body.accion === 'comida') return guardarComida_(body);   // [27/11]
    if (body.accion === 'cerrarSemana') return cerrarSemana_(body);   // [29/12]
    if (body.accion === 'favorita') return favorita_(body);   // [favoritas 27/11]
    if (body.accion === 'rir') return guardarRir_(body);   // [03/12] RIR del alumno online
    if (body.accion === 'quitarFavorita') return quitarFavorita_(body);
    if (body.accion === 'pedirCambio') return pedirCambio_(body);   // [16/12] Agenda
    if (body.accion === 'cancelarCambio') return cancelarCambio_(body);

    const idToken = body.id_token;
    if (!idToken) return _jsonOut({ error: 'missing_token' });

    // Google verifica firma y vencimiento; acá se chequea para quién se emitió,
    // quién lo emitió y que el mail esté verificado.
    const r = UrlFetchApp.fetch(
      'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
      { muteHttpExceptions: true }
    );
    if (r.getResponseCode() !== 200) return _jsonOut({ error: 'invalid_token' });
    const info = JSON.parse(r.getContentText());
    const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
    if (info.aud !== CLIENT_ID || !issOk || String(info.email_verified) !== 'true') {
      return _jsonOut({ error: 'invalid_token' });
    }

    const email = String(info.email || '').trim().toLowerCase();
    if (!email) return _jsonOut({ error: 'invalid_token' });

    const filas = SpreadsheetApp.openById(SHEET_ID_PORTAL)
      .getSheetByName('Alumnos').getRange('A2:V1000').getValues();
    // Columna V (índice 21) = email, columna S (índice 18) = portalToken.
    // Sin token no hay a dónde mandarlo: la app lo genera al guardar el mail.
    const fila = filas.find(f => String(f[21] || '').trim().toLowerCase() === email && f[18]);
    if (!fila) return _jsonOut({ error: 'no_habilitado' });
    if (String(fila[8]).trim() === 'inactivo') return _jsonOut({ error: 'inactivo' });   // [aud 24/11]

    return _jsonOut({ token: String(fila[18]) });
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ error: 'server_error' });
  }
}

function probarConexionGoogle() {
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=prueba', { muteHttpExceptions: true });
  Logger.log('Respuesta de Google: ' + r.getResponseCode());
}

// ── [24/11] Entrevista inicial del alumno ─────────────────────────────────
// El alumno completa o edita su fecha de nacimiento, altura, peso, objetivo y
// molestia. Se escribe SOLO en la fila del alumno dueño del token y SOLO en:
//   K fechaNac · L estatura · M pesoInicial (solo si estaba vacío) · N pesoActual
//   G objetivos y H molestias: ítems con origen "entrevista" (hasta 7 y 8; al
//   editar se reemplazan esos ítems; los que cargó Luca no se tocan).
// Nunca toca monto, estado, horario, días, token, email ni datos de otros.
// Los valores se validan y recortan; un alumno "inactivo" no puede escribir.
// LockService evita que dos guardados simultáneos se pisen.
const COL_PERFIL = { objetivos: 7, notas: 8, estado: 9, fechaNac: 11, estatura: 12, pesoInicial: 13, pesoActual: 14, token: 19, entrevista: 24 };

// [26/11] Opciones válidas de la entrevista ampliada (las mismas que ENT_OP en index.html).
// Todo lo que no esté en estas listas se descarta: el alumno no puede escribir texto libre acá.
const ENT_VALIDAS = {
  modalidad: ['presencial', 'online'],
  sexo: ['Mujer', 'Hombre', 'Prefiero no decir'],
  actPrev: ['Fútbol', 'Running', 'Natación', 'Artes marciales', 'Danza', 'Yoga', 'Ciclismo', 'Crossfit', 'Tenis / pádel', 'Gimnasio', 'Otro', 'Ninguna'],
  pesas: ['Nunca', 'Menos de 6 meses', '6 meses a 2 años', 'Más de 2 años'],
  ahora: ['Sí, entreno ahora', 'Paré hace menos de un año', 'Paré hace más de un año'],
  actividad: ['Sedentario', 'Algo activo', 'Muy activo'],
  trabajo: ['Sentado casi todo el día', 'De pie', 'En movimiento', 'Físico pesado'],
  principal: ['Ganar fuerza', 'Ganar músculo', 'Bajar de peso', 'Salud y bienestar', 'Rendimiento deportivo', 'Movilidad y menos dolor'],
  dias: ['2 días', '3 días', '4 días', '5 días'],
  duracion: ['30 min', '45 min', '60 min', '90 min'],
  lugares: ['Casa', 'Gimnasio', 'Plaza o parque'],
  elementos: ['Mancuernas', 'Barra y discos', 'Bandas elásticas', 'Kettlebell', 'Barra de dominadas', 'Banco', 'Colchoneta', 'Nada'],
  salud: ['Una lesión actual', 'Dolor al moverme', 'Una condición médica diagnosticada', 'Medicación que afecte el ejercicio', 'Embarazo', 'Una cirugía reciente']
};
function limpiarEntrevista_(e, hoy) {
  if (!e || typeof e !== 'object') return null;
  const out = { v: 1, fecha: hoy };
  ['modalidad', 'sexo', 'pesas', 'ahora', 'actividad', 'trabajo', 'principal', 'dias', 'duracion'].forEach(k => {
    if (ENT_VALIDAS[k].indexOf(String(e[k])) >= 0) out[k] = String(e[k]);
  });
  ['actPrev', 'lugares', 'elementos', 'salud'].forEach(k => {
    if (!Array.isArray(e[k])) return;
    const v = e[k].map(String).filter((x, i, a) => ENT_VALIDAS[k].indexOf(x) >= 0 && a.indexOf(x) === i);
    if (v.length || k === 'salud') out[k] = v;
  });
  ['sueno', 'estres'].forEach(k => { const n = parseInt(e[k], 10); if (n >= 1 && n <= 5) out[k] = n; });
  out.apto = e.apto === true;
  return out;
}

function guardarPerfilAlumno_(cuerpo) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    const datos = (cuerpo && cuerpo.datos) || {};
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const hoja = SpreadsheetApp.openById(SHEET_ID_PORTAL).getSheetByName('Alumnos');
      const ultima = hoja.getLastRow();
      if (ultima < 2) return _jsonOut({ ok: false, error: 'not_found' });
      const tokens = hoja.getRange(2, COL_PERFIL.token, ultima - 1, 1).getValues();
      let fila = -1;
      for (let i = 0; i < tokens.length; i++) {
        if (String(tokens[i][0]).trim() === token) { fila = i + 2; break; }
      }
      if (fila === -1) return _jsonOut({ ok: false, error: 'not_found' });

      const actual = hoja.getRange(fila, 1, 1, 22).getValues()[0];
      if (String(actual[COL_PERFIL.estado - 1]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'inactivo' });

      // ── Datos simples (validados) ──
      if (datos.fechaNac !== undefined) {
        const m = String(datos.fechaNac).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        const anio = new Date().getFullYear();
        const f = m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;   // fecha real (rechaza 31/02)
        if (f && f.getDate() === +m[1] && f.getMonth() === +m[2] - 1 && +m[3] > anio - 100 && +m[3] <= anio - 8) {
          hoja.getRange(fila, COL_PERFIL.fechaNac).setNumberFormat('@')
            .setValue(('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[3]);
        }
      }
      if (datos.estatura !== undefined) {
        const h = parseFloat(String(datos.estatura).replace(',', '.'));
        if (h >= 100 && h <= 230) hoja.getRange(fila, COL_PERFIL.estatura).setNumberFormat('@').setValue(String(Math.round(h)));
      }
      if (datos.pesoActual !== undefined) {
        const p = parseFloat(String(datos.pesoActual).replace(',', '.'));
        if (p >= 30 && p <= 250) {
          const pTxt = String(Math.round(p * 10) / 10);
          // Como texto con punto, igual que lo guarda la app (un número quedaría "64,5" y la app lee 64)
          hoja.getRange(fila, COL_PERFIL.pesoActual).setNumberFormat('@').setValue(pTxt);
          if (!String(actual[COL_PERFIL.pesoInicial - 1]).trim()) hoja.getRange(fila, COL_PERFIL.pesoInicial).setNumberFormat('@').setValue(pTxt);
        }
      }

      // ── Objetivo y molestia: un ítem "de la entrevista" que se reemplaza al editar ──
      const hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');   // mismo formato que la ficha
      const recortar = (s, n) => String(s || '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);
      // Reemplaza TODOS los ítems "de la entrevista" de la celda por los nuevos (los de Luca quedan)
      const ponerItems = (col, items) => {
        const lineas = String(actual[col - 1] || '').split('\n').filter(l => l.trim());
        const otras = lineas.filter(l => {
          try { const o = JSON.parse(l); return !(o && o.origen === 'entrevista'); } catch (e) { return true; }
        });
        items.forEach(it => otras.push(JSON.stringify(it)));
        hoja.getRange(fila, col).setValue(otras.join('\n'));
      };
      // Varios objetivos (máx. 7) — o un solo ítem, el formato anterior
      const objs = Array.isArray(datos.objetivos) ? datos.objetivos.slice(0, 7) : (datos.objetivo ? [datos.objetivo] : null);
      if (objs) {
        const items = objs.filter(o => o && o.texto).map(o => ({ texto: recortar(o.texto, 140), categoria: recortar(o.categoria, 40), estado: 'activo', fecha: hoy, origen: 'entrevista' }));
        if (items.length) ponerItems(COL_PERFIL.objetivos, items);
      }
      // [26/11] Entrevista ampliada: validada y guardada como JSON en la columna X
      if (cuerpo && cuerpo.datos && cuerpo.datos.entrevista) {
        const ent = limpiarEntrevista_(cuerpo.datos.entrevista, hoy);
        if (ent) hoja.getRange(fila, COL_PERFIL.entrevista).setNumberFormat('@').setValue(JSON.stringify(ent));
      }
      // Varias molestias (máx. 8); una lista vacía ("No tengo") borra las de una entrevista anterior
      const mols = Array.isArray(datos.molestias) ? datos.molestias.slice(0, 8) : (datos.molestia ? [datos.molestia] : null);
      if (mols) {
        const items = mols.filter(m => m && m.texto).map(m => ({ texto: recortar(m.texto, 140), zona: recortar(m.zona, 30), estado: 'activa', fecha: hoy, origen: 'entrevista' }));
        ponerItems(COL_PERFIL.notas, items);
      }
    } finally {
      lock.releaseLock();
    }

    // El portal tiene que ver los datos nuevos ya, no dentro de 5 minutos
    try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}
    return _jsonOut({ ok: true });
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}

// ── [24/11] Fuerza y Mapeo del alumno, SOLO PARA LEER ─────────────────────
// El alumno no tiene permiso de Google sobre las planillas; este proxy corre con
// la cuenta de Luca y las lee por él. Reglas:
//   - Solo la planilla de SU fila: Q (carpetaDrive) para Fuerza, U (mapeoUrl) para Mapeo.
//   - Solo UNA pestaña: la del #gid del link. Sin #gid: en Fuerza la primera que no
//     se llame "Notas"; en Mapeo, solo si el archivo tiene una única pestaña (un
//     Mapeo con una pestaña por alumno nunca expone las de los demás).
//   - Solo valores (lo que se ve en la celda), nunca fórmulas. No escribe nada.
//   - Alumnos "inactivo": no.
function planPortal_(token, tipo) {
  try {
    if (tipo !== 'fuerza' && tipo !== 'mapeo') return _jsonOut({ error: 'tipo' });
    const cache = CacheService.getScriptCache();
    const cacheKey = 'plan_' + tipo + '_' + token;
    const cached = cache.get(cacheKey);
    if (cached) return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);

    const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);
    const alumnosData = ss.getSheetByName('Alumnos').getDataRange().getValues();
    let fila = null;
    for (let i = 1; i < alumnosData.length; i++) {
      if (alumnosData[i][18] && String(alumnosData[i][18]) === token) { fila = alumnosData[i]; break; }
    }
    if (!fila) return _jsonOut({ error: 'not_found' });
    if (String(fila[8]).trim() === 'inactivo') return _jsonOut({ error: 'not_found' });

    const url = String((tipo === 'fuerza' ? fila[16] : fila[20]) || '').trim();
    const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{20,})/);
    if (!m) return _jsonOut({ error: 'sin_planilla' });
    const g = url.match(/[#?&]gid=(\d+)/);
    const gid = g ? g[1] : null;

    let plan;
    try { plan = SpreadsheetApp.openById(m[1]); } catch (err) { return _jsonOut({ error: 'acceso' }); }
    const hojas = plan.getSheets().filter(h => !h.isSheetHidden());
    const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const leer = (h, maxF, maxC) => {
      const nf = Math.min(h.getLastRow(), maxF), nc = Math.min(h.getLastColumn(), maxC);
      if (nf < 1 || nc < 1) return [];
      return h.getRange(1, 1, nf, nc).getDisplayValues();
    };

    let res;
    if (tipo === 'fuerza') {
      const h = _elegirHojaFuerza_(hojas, gid);   // [1.6]
      if (!h) return _jsonOut({ error: 'formato' });
      res = { hoja: h.getName(), filas: leer(h, 120, 22) };
      res.rirHoy = _rirHoy_(ss, fila[0], m[1], Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy'));   // [03/12]
      // Ejercicios que el entrenador marcó como listos (pestaña Listos, fila de este alumno)
      res.listos = null;
      const ls = ss.getSheetByName('Listos');
      if (ls) {
        const v = ls.getDataRange().getValues();
        for (let i = 1; i < v.length; i++) {
          if (String(v[i][0]) === String(fila[0])) {
            let marcas = {}; try { marcas = JSON.parse(v[i][2] || '{}') || {}; } catch (e) {}
            res.listos = { ciclo: String(v[i][1] || ''), marcas: marcas };
            break;
          }
        }
      }
    } else {
      const h = gid != null ? hojas.find(x => String(x.getSheetId()) === gid) : (hojas.length === 1 ? hojas[0] : null);
      if (!h) return _jsonOut({ error: 'pestana' });
      res = { tabs: [{ id: String(h.getSheetId()), title: h.getName(), filas: leer(h, 400, 26) }] };
    }

    const str = JSON.stringify(res);
    if (str.length < 95000) { try { cache.put(cacheKey, str, CACHE_TTL_SEGUNDOS); } catch (e) {} }
    return ContentService.createTextOutput(str).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ error: 'server_error' });
  }
}

// ── [26/11] "Terminé el día" desde el portal (solo alumnos online) ─────────
// Reglas: token válido · alumno no inactivo · modalidad (columna W) = online · el "Mes N",
// el día y la semana tienen que existir en SU planilla de Fuerza y la semana tiene que estar
// cargada (no se puede marcar una semana futura). Escribe solo en Asistencias:
//   - si ya hay una asistencia de hoy sin día del plan (p. ej. la marcó Luca) → le suma el día (D) y E='portal-dia'
//   - si no → agrega [id, hoy, asistencia|dia, "Mes N · Día d · Semana s", 'portal']
// Deshacer: solo filas de ese alumno, de HOY, con E 'portal'/'portal-dia' (nunca lo que marcó Luca).
// [1.6] Pestaña del plan de Fuerza: con #gid, esa (si existe y no es "Notas"); si no, solo cuando
// queda UNA sola pestaña de plan. Con varias y sin #gid no se adivina: podrían ser de otro alumno.
function _elegirHojaFuerza_(hojas, gid) {
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const plan = hojas.filter(h => norm(h.getName()) !== 'notas');
  if (gid != null) { const h = plan.find(x => String(x.getSheetId()) === gid); if (h) return h; }
  return plan.length === 1 ? plan[0] : null;
}
function _hojaFuerza_(fila) {
  const url = String(fila[16] || '').trim();
  const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{20,})/);
  if (!m) return null;
  const g = url.match(/[#?&]gid=(\d+)/), gid = g ? g[1] : null;
  return _elegirHojaFuerza_(SpreadsheetApp.openById(m[1]).getSheets().filter(h => !h.isSheetHidden()), gid);
}
function terminarDia_(cuerpo) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });
    const dia = parseInt(cuerpo.dia, 10), sem = parseInt(cuerpo.sem, 10);
    const mesN = (String(cuerpo.mes || '').match(/^\s*mes\s*(\d{1,3})\s*$/i) || [])[1];
    if (!(dia >= 1 && dia <= 7) || !(sem >= 1 && sem <= 12) || !mesN) return _jsonOut({ ok: false, error: 'datos' });
    const det = 'Mes ' + (+mesN) + ' · Día ' + dia + ' · Semana ' + sem;

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);
      const al = ss.getSheetByName('Alumnos').getDataRange().getValues();
      let fila = null;
      for (let i = 1; i < al.length; i++) { if (al[i][18] && String(al[i][18]) === token) { fila = al[i]; break; } }
      if (!fila) return _jsonOut({ ok: false, error: 'not_found' });
      if (String(fila[8]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'not_found' });
      if (!/online/i.test(String(fila[22] || ''))) return _jsonOut({ ok: false, error: 'no_online' });
      const id = String(fila[0]);
      const hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
      const as = ss.getSheetByName('Asistencias');
      const v = as.getDataRange().getDisplayValues();

      if (cuerpo.accion === 'deshacerDia') {
        for (let i = v.length - 1; i >= 1; i--) {
          const r = v[i];
          if (String(r[0]) === id && r[3] === det && r[1] === hoy && /^portal/.test(String(r[4] || ''))) {
            if (r[4] === 'portal') as.getRange(i + 1, 1, 1, 5).clearContent();
            else as.getRange(i + 1, 4, 1, 2).clearContent();   // 'portal-dia': la asistencia era de Luca, queda
            try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}
            return _jsonOut({ ok: true });
          }
        }
        return _jsonOut({ ok: false, error: 'no_encontrado' });
      }

      // Validar contra SU planilla de Fuerza: mismo Mes, el día existe, la semana está cargada
      const h = _hojaFuerza_(fila);
      if (!h) return _jsonOut({ ok: false, error: 'sin_planilla' });
      const nf = Math.min(h.getLastRow(), 120), nc = Math.min(h.getLastColumn(), 40);
      const g = h.getRange(1, 1, nf, nc).getDisplayValues();
      const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
      const mesPl = (String(g[0][0]).match(/(\d+)/) || [])[1];
      if (!/^mes/.test(norm(g[0][0])) || +mesPl !== +mesN) return _jsonOut({ ok: false, error: 'plan' });
      let nDias = 0, activa = 0, bloque = '';
      const semanas = [];
      for (let c = 4; c < g[0].length; c++) { const mm = norm(g[0][c]).match(/^semana (\d+)$/); if (mm) semanas.push({ n: +mm[1], col: c }); }
      for (let r = 1; r < g.length; r++) {
        if (norm(g[r][1]) === 'ejercicios' && /^dia \d+$/.test(norm(g[r][0]))) { nDias++; bloque = ''; continue; }
        if (g[r][1]) bloque = norm(g[r][1]);
        if (!g[r][3] || /activacion|movilidad/.test(bloque)) continue;
        semanas.forEach(s => { if (String(g[r][s.col] || '').trim() && s.n > activa) activa = s.n; });
      }
      if (dia > nDias || !semanas.some(s => s.n === sem) || sem > activa) return _jsonOut({ ok: false, error: 'semana' });

      for (let i = 1; i < v.length; i++) { if (String(v[i][0]) === id && v[i][3] === det) return _jsonOut({ ok: true, ya: true }); }
      let k = -1, asistioHoy = false;
      for (let i = 1; i < v.length; i++) {
        const r = v[i];
        if (String(r[0]) !== id || r[1] !== hoy || (r[2] && r[2] !== 'asistencia')) continue;
        asistioHoy = true;
        if (!r[3]) { k = i; break; }
      }
      if (k >= 0) {
        as.getRange(k + 1, 4, 1, 2).setNumberFormat('@').setValues([[det, 'portal-dia']]);
      } else {
        const n = as.getLastRow() + 1;
        as.getRange(n, 1, 1, 5).setNumberFormat('@').setValues([[id, hoy, asistioHoy ? 'dia' : 'asistencia', det, 'portal']]);
      }
      try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}
      return _jsonOut({ ok: true, fecha: hoy, det: det, tipo: k >= 0 ? 'asistencia' : (asistioHoy ? 'dia' : 'asistencia'), origen: k >= 0 ? 'portal-dia' : 'portal' });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}

// ── [27/11] Nutrición del alumno (planilla de la columna R) ─────────────────
// Formato (el de "Template - Nutri"): una pestaña Track con títulos en una de las primeras
// 5 filas (Fecha · Etapa del día · Comida · Kcal · Proteína · Carbohidratos · Grasas · Fibra ·
// Alcohol, en cualquier orden: las columnas se reconocen POR EL TÍTULO, nunca por la posición,
// así un macro no puede caer en la columna de otro) y una pestaña Datos con los objetivos.
// La fecha va en la primera fila de cada día; las filas siguientes son de ese mismo día.
// Mismas reglas que index.html (nutriParse): si se cambia una, cambiar la otra.
const _nNorm_ = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const NUTRI_COLS_ = { fecha: /^fecha/, etapa: /^etapa|^momento/, comida: /^comidas?$/, kcal: /^kcal|^calorias/, prot: /^proteina/, carb: /^carbohidrato/, grasa: /^grasa/, fibra: /^fibra/, alcohol: /^alcohol/ };
function _nutriCols_(filas) {
  for (let r = 0; r < Math.min(filas.length, 5); r++) {
    const cols = {};
    filas[r].forEach((v, c) => { const t = _nNorm_(v); Object.keys(NUTRI_COLS_).forEach(k => { if (cols[k] == null && NUTRI_COLS_[k].test(t)) cols[k] = c; }); });
    if (['fecha', 'etapa', 'comida', 'kcal', 'prot', 'carb', 'grasa'].every(k => cols[k] != null)) { cols.fila = r; return cols; }
  }
  return null;
}
// '25/11/2026', '25/11/26', '25-11' (sin año: el año actual) → 'dd/mm/aaaa'
function _nutriFecha_(v) {
  const m = String(v || '').trim().match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?$/);
  if (!m) return '';
  let a = m[3] ? +m[3] : new Date().getFullYear(); if (a < 100) a += 2000;
  const d = +m[1], mes = +m[2];
  if (d < 1 || d > 31 || mes < 1 || mes > 12) return '';
  return ('0' + d).slice(-2) + '/' + ('0' + mes).slice(-2) + '/' + a;
}
const _nutriNum_ = f => { const p = f.split('/'); return +(p[2] + p[1] + p[0]); };
// "1.691" (miles) · "4,6" · "35" → número; vacío o texto → null (igual que _nutriValor de index.html)
function _nutriValor_(v) {
  let s = String(v == null ? '' : v).trim().replace(/\s/g, '');
  if (!s) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s.replace(',', '.'));
  return isFinite(n) ? n : null;
}
const NUTRI_MAC_ = ['kcal', 'prot', 'carb', 'grasa', 'fibra'];
const _esFavHoja_ = h => _nNorm_(h.getName()) === 'favoritas';
const _esHistHoja_ = h => _nNorm_(h.getName()) === 'historial';
// "No comí" cargado por el alumno (todo en 0): lo puede corregir, y no es favorita
const _noComio_ = (txt, kcal) => _nNorm_(txt) === 'no comi' && _nutriValor_(kcal) === 0;
// Pestañas de la planilla de Nutri del alumno: { ss, track:{hoja, filas, cols}, datos:filas|null, favs:hoja|null } o { error }
function _nutriHojas_(fila) {
  const url = String(fila[17] || '').trim();
  const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{20,})/);
  if (!m) return { error: 'sin_planilla' };
  const g = url.match(/[#?&]gid=(\d+)/), gid = g ? g[1] : null;
  let ss;
  try { ss = SpreadsheetApp.openById(m[1]); } catch (err) { return { error: 'acceso' }; }
  const tracks = [], datos = [];
  let favs = null;
  const hist = ss.getSheets().find(_esHistHoja_) || null;   // [29/12] aunque Luca la oculte
  ss.getSheets().filter(h => !h.isSheetHidden() && !_esHistHoja_(h)).slice(0, 15).forEach(h => {
    if (_esFavHoja_(h)) { favs = h; return; }   // [favoritas] nunca es el Track (también tiene Comida/Kcal…)
    const nf = Math.min(h.getLastRow(), 200), nc = Math.min(h.getLastColumn(), 14);
    if (nf < 1 || nc < 1) return;
    const filas = h.getRange(1, 1, nf, nc).getDisplayValues();
    const cols = _nutriCols_(filas);
    if (cols) tracks.push({ hoja: h, filas: filas, cols: cols });
    else if (filas.slice(0, 10).some(f => f.some(v => /optim/.test(_nNorm_(v))))) datos.push(filas);
  });
  // Nunca adivinar entre varias pestañas: podrían ser de otros alumnos
  const track = (gid != null && tracks.find(t => String(t.hoja.getSheetId()) === gid)) || (tracks.length === 1 ? tracks[0] : null);
  if (!track) return { error: tracks.length ? 'pestana' : 'formato' };
  return { ss: ss, track: track, datos: datos.length === 1 ? datos[0] : null, favs: favs, hist: hist };
}
function _alumnoPorToken_(ss, token) {
  const al = ss.getSheetByName('Alumnos').getDataRange().getValues();
  for (let i = 1; i < al.length; i++) { if (al[i][18] && String(al[i][18]) === token) return al[i]; }
  return null;
}
// ── [favoritas] Pestaña "Favoritas" de la planilla de Nutri: Comida · Etapas (Desayuno|Merienda) ·
// Kcal · Proteína · Carbohidratos · Grasas · Fibra · Fecha. Solo salen de comidas que Luca revisó.
const FAV_TITULOS_ = ['Comida', 'Etapas', 'Kcal', 'Proteína', 'Carbohidratos', 'Grasas', 'Fibra', 'Fecha'];
function _favFilas_(h) {
  if (!h) return [];
  const nf = Math.min(h.getLastRow(), 201);
  return nf < 1 ? [] : h.getRange(1, 1, nf, 8).getDisplayValues();
}
function _favItems_(filas) {
  return filas.slice(1).map((f, i) => {
    const it = { fila: i + 2, nombre: String(f[0] || '').trim(), etapas: String(f[1] || '').split('|').map(s => s.trim()).filter(Boolean) };
    NUTRI_MAC_.forEach((k, j) => { it[k] = _nutriValor_(f[2 + j]); });
    return it;
  }).filter(it => it.nombre && it.kcal != null);
}
function _favHoja_(n) {
  if (n.favs) return n.favs;
  const h = n.ss.insertSheet('Favoritas');
  h.getRange(1, 1, 1, 8).setValues([FAV_TITULOS_]).setFontWeight('bold');
  n.favs = h;
  return h;
}
// Fila del Track de esa fecha + etapa (índice en t.filas) o -1
function _nutriFila_(t, fecha, etapa) {
  const c = t.cols;
  let actual = '';
  for (let i = c.fila + 1; i < t.filas.length; i++) {
    const f = _nutriFecha_(t.filas[i][c.fecha]);
    if (f) actual = f;
    if (actual === fecha && _nNorm_(t.filas[i][c.etapa]) === etapa) return i;
  }
  return -1;
}

// Lectura (solo valores visibles, solo Track, Datos y Favoritas). Caché corta: Luca carga macros desde la app
// y el alumno tiene que verlos pronto.
function nutriPortal_(token) {
  try {
    const cache = CacheService.getScriptCache(), cacheKey = 'nutri_' + token;
    const cached = cache.get(cacheKey);
    if (cached) return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
    const fila = _alumnoPorToken_(SpreadsheetApp.openById(SHEET_ID_PORTAL), token);
    if (!fila || String(fila[8]).trim() === 'inactivo') return _jsonOut({ error: 'not_found' });
    const n = _nutriHojas_(fila);
    if (n.error) return _jsonOut({ error: n.error });
    const semanas = _histSemanas_(n.hist), dias = _nutriDias_(n.track), sem = _histActual_(n.hist);
    const aMedias = dias.length ? semanas.find(s => s.desde === dias[0].fecha) : null;   // ya copiada, con las fechas sin correr
    const extra = {
      cierre: true, semana: sem, proxima: dias.length ? _semProxima_(dias, aMedias || sem) : null,
      historial: semanas.map(s => ({ mes: s.mes, sem: s.sem, desde: s.desde, hasta: s.hasta, kcal: s.kcal })).reverse()
    };
    const res = { ...extra, track: { hoja: n.track.hoja.getName(), filas: n.track.filas }, datos: n.datos, favoritas: _favFilas_(n.favs), hoy: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy') };
    const str = JSON.stringify(res);
    if (str.length < 95000) { try { cache.put(cacheKey, str, 60); } catch (e) {} }
    return ContentService.createTextOutput(str).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ error: 'server_error' });
  }
}

// Escrituras de Nutrición: valida token, alumno activo y su planilla; corre con lock; limpia la caché.
function _nutriEscribir_(cuerpo, hacer) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let res;
    try {
      const fila = _alumnoPorToken_(SpreadsheetApp.openById(SHEET_ID_PORTAL), token);
      if (!fila || String(fila[8]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'not_found' });
      const n = _nutriHojas_(fila);
      if (n.error) return _jsonOut({ ok: false, error: n.error });
      res = hacer(n);
    } finally {
      lock.releaseLock();
    }
    try { CacheService.getScriptCache().remove('nutri_' + token); } catch (e) {}
    return _jsonOut(res);
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}

// { accion:'comida', token, fecha:'dd/mm/aaaa', etapa:'Almuerzo', texto, alcohol:true|false, favoritas:['nombre', …] }
// Solo la fila de esa fecha + etapa en SU Track; la fecha no puede ser futura. Se puede escribir si la comida
// no tiene kcal o si la cargó el alumno con favoritas ("⭐ …", todavía sin revisar por Luca); si Luca ya la
// revisó, no se toca (error 'revisada').
//   · Sin favoritas: Comida = texto (sin ⭐) y, si tenía macros de favoritas, se borran (queda para Luca).
//   · Con favoritas, sin texto: Comida = "⭐ A + B" y los macros = la suma de esas favoritas (los calcula
//     ESTE proxy desde la pestaña Favoritas: el alumno nunca manda números) → queda completa.
//   · Con favoritas y texto: Comida = "⭐ A + B (N kcal) + texto", sin macros → queda para Luca.
function guardarComida_(cuerpo) {
  const fecha = _nutriFecha_(cuerpo && cuerpo.fecha), etapa = _nNorm_(cuerpo && cuerpo.etapa);
  if (!fecha || !etapa || etapa.length > 30) return _jsonOut({ ok: false, error: 'datos' });
  const texto = String(cuerpo.texto == null ? '' : cuerpo.texto).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^⭐\s*/, '').slice(0, 300);
  const pedidas = Array.isArray(cuerpo.favoritas) ? cuerpo.favoritas.slice(0, 10).map(x => String(x).slice(0, 300)) : [];
  const hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
  if (_nutriNum_(fecha) > _nutriNum_(hoy)) return _jsonOut({ ok: false, error: 'futuro' });
  return _nutriEscribir_(cuerpo, n => {
    const t = n.track, c = t.cols, r = _nutriFila_(t, fecha, etapa);
    if (r < 0) return { ok: false, error: 'sin_fila' };
    const conEstrella = /^⭐/.test(String(t.filas[r][c.comida] || '').trim()) || _noComio_(t.filas[r][c.comida], t.filas[r][c.kcal]);
    if (String(t.filas[r][c.kcal] || '').trim() && !conEstrella) return { ok: false, error: 'revisada' };
    let comida = texto, macros = null;
    if (cuerpo.noComi === true) {   // [29/12]
      comida = 'No comí'; macros = {};
      NUTRI_MAC_.forEach(k => { macros[k] = 0; });
    } else if (pedidas.length) {
      const lista = _favItems_(_favFilas_(n.favs));
      const elegidas = pedidas.map(x => lista.find(f => _nNorm_(f.nombre) === _nNorm_(x)));
      if (elegidas.some(x => !x)) return { ok: false, error: 'favoritas' };
      const suma = {};
      NUTRI_MAC_.forEach(k => { suma[k] = elegidas.every(f => f[k] == null) ? null : Math.round(elegidas.reduce((s, f) => s + (f[k] || 0), 0) * 10) / 10; });
      const base = '⭐ ' + elegidas.map(f => f.nombre).join(' + ');
      const extra = texto.replace(/^\+\s*/, '').trim();
      if (extra) comida = base + ' (' + Math.round(suma.kcal) + ' kcal) + ' + extra;
      else { comida = base; macros = suma; }
    }
    // Como texto ('@'): algo que empiece con "=" queda escrito tal cual, nunca como fórmula
    t.hoja.getRange(r + 1, c.comida + 1).setNumberFormat('@').setValue(comida.slice(0, 700));
    if (macros || conEstrella) NUTRI_MAC_.forEach(k => { if (c[k] != null) t.hoja.getRange(r + 1, c[k] + 1).setValue(macros && macros[k] != null ? macros[k] : ''); });
    if (c.alcohol != null && typeof cuerpo.alcohol === 'boolean') t.hoja.getRange(r + 1, c.alcohol + 1).setValue(cuerpo.noComi === true ? false : cuerpo.alcohol);
    return { ok: true, comida: comida, macros: macros };
  });
}

// { accion:'favorita', token, fecha, etapa } — marca/desmarca como favorita UNA comida revisada por Luca
// (con kcal y sin ⭐): nombre y macros salen de la planilla, nunca del alumno. Si ya es favorita de esa
// etapa, la desmarca; si es favorita de otra etapa, le suma esta.
function favorita_(cuerpo) {
  const fecha = _nutriFecha_(cuerpo && cuerpo.fecha), etapa = _nNorm_(cuerpo && cuerpo.etapa);
  if (!fecha || !etapa || etapa.length > 30) return _jsonOut({ ok: false, error: 'datos' });
  return _nutriEscribir_(cuerpo, n => {
    const t = n.track, c = t.cols, r = _nutriFila_(t, fecha, etapa);
    if (r < 0) return { ok: false, error: 'sin_fila' };
    const nombre = String(t.filas[r][c.comida] || '').trim().slice(0, 300);
    if (!nombre || /^⭐/.test(nombre) || _nutriValor_(t.filas[r][c.kcal]) == null || _noComio_(nombre, t.filas[r][c.kcal])) return { ok: false, error: 'sin_revisar' };
    const etapaTxt = String(t.filas[r][c.etapa]).trim();
    const h = _favHoja_(n), items = _favItems_(_favFilas_(h));
    const ya = items.find(f => _nNorm_(f.nombre) === _nNorm_(nombre));
    const macros = NUTRI_MAC_.map(k => { const v = c[k] != null ? _nutriValor_(t.filas[r][c[k]]) : null; return v == null ? '' : v; });
    if (ya) {
      const tiene = ya.etapas.some(e => _nNorm_(e) === etapa);
      const etapas = tiene ? ya.etapas.filter(e => _nNorm_(e) !== etapa) : ya.etapas.concat([etapaTxt]);
      if (!etapas.length) { h.deleteRow(ya.fila); return { ok: true, favorita: false }; }
      h.getRange(ya.fila, 2).setNumberFormat('@').setValue(etapas.join('|'));
      if (!tiene) h.getRange(ya.fila, 3, 1, 5).setValues([macros]);
      return { ok: true, favorita: !tiene };
    }
    if (items.length >= 150) return { ok: false, error: 'muchas' };
    const nf = h.getLastRow() + 1;
    h.getRange(nf, 1, 1, 2).setNumberFormat('@').setValues([[nombre, etapaTxt]]);
    h.getRange(nf, 3, 1, 5).setValues([macros]);
    h.getRange(nf, 8).setNumberFormat('@').setValue(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy'));
    return { ok: true, favorita: true };
  });
}

// { accion:'quitarFavorita', token, nombre, etapa } — la saca de esa etapa (si no le queda ninguna, borra la fila)
function quitarFavorita_(cuerpo) {
  const nombre = _nNorm_(cuerpo && cuerpo.nombre), etapa = _nNorm_(cuerpo && cuerpo.etapa);
  if (!nombre || !etapa || etapa.length > 30) return _jsonOut({ ok: false, error: 'datos' });
  return _nutriEscribir_(cuerpo, n => {
    if (!n.favs) return { ok: false, error: 'no_encontrada' };
    const ya = _favItems_(_favFilas_(n.favs)).find(f => _nNorm_(f.nombre) === nombre);
    if (!ya || !ya.etapas.some(e => _nNorm_(e) === etapa)) return { ok: false, error: 'no_encontrada' };
    const etapas = ya.etapas.filter(e => _nNorm_(e) !== etapa);
    if (etapas.length) n.favs.getRange(ya.fila, 2).setNumberFormat('@').setValue(etapas.join('|'));
    else n.favs.deleteRow(ya.fila);
    return { ok: true };
  });
}

// ── [29/12] Cerrar la semana de Nutrición ───────────────────────────────────
// Pestaña "Historial" de la planilla de Nutri: una fila por comida, las semanas una abajo de la otra.
// La primera fila de cada semana lleva en K la pestaña Datos de ese momento (JSON): objetivos y notas quedan
// como estaban. N1 = semana en curso ("Mes 8 · Semana 4"; la pone Luca desde la app y después avanza sola).
// Los títulos son distintos a los del Track a propósito: así nunca se la confunde con el Track.
// Mismas reglas que index.html (_nvHistLeer / _nvSemTxt): si se cambia una, cambiar la otra.
const HIST_TITULOS_ = ['Semana', 'Día', 'Momento', 'Qué comió', 'Kcal', 'Proteína', 'Carbohidratos', 'Grasas', 'Fibra', 'Con alcohol', 'Datos de esa semana'];
const _semTxt_ = s => 'Mes ' + s.mes + ' · Semana ' + s.sem;
function _semLeer_(v) {
  const m = _nNorm_(v).match(/mes\s*(\d+)\D+semana\s*(\d+)/);
  return m ? { mes: +m[1], sem: +m[2] } : null;
}
const _semSig_ = s => s.sem >= 4 ? { mes: s.mes + 1, sem: 1 } : { mes: s.mes, sem: s.sem + 1 };   // meses de 4 semanas
// Fechas como número de día de Sheets (sin husos horarios)
const _fSerie_ = f => { const p = f.split('/'); return Date.UTC(+p[2], +p[1] - 1, +p[0]) / 864e5 + 25569; };
const _fDeSerie_ = n => { const d = new Date((n - 25569) * 864e5); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); };
const _nutriHoy_ = () => Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');

function _histActual_(h) { return h ? _semLeer_(h.getRange(1, 14).getDisplayValues()[0][0]) : null; }
function _histSemanas_(h) {
  const nf = h ? h.getLastRow() : 0, res = [];
  if (nf < 2) return res;
  h.getRange(2, 1, nf - 1, 11).getDisplayValues().forEach(f => {
    if (String(f[10] || '').trim()) { const s = _semLeer_(f[0]) || { mes: 0, sem: 0 }; res.push({ mes: s.mes, sem: s.sem, filas: [], datos: f[10] }); }
    if (res.length && _nutriFecha_(f[1])) res[res.length - 1].filas.push(f.slice(0, 10));
  });
  res.forEach(s => {
    const dia = {};
    s.filas.forEach(f => { const d = _nutriFecha_(f[1]); dia[d] = (dia[d] || 0) + (_nutriValor_(f[4]) || 0); });
    const fs = Object.keys(dia).sort((a, b) => _nutriNum_(a) - _nutriNum_(b)), con = fs.filter(d => dia[d] > 0);
    s.desde = fs[0] || ''; s.hasta = fs[fs.length - 1] || '';
    s.kcal = con.length ? Math.round(con.reduce((t, d) => t + dia[d], 0) / con.length) : 0;
  });
  return res.filter(s => s.desde);
}
// Días del Track: [{ fecha, filas:[índices de comidas], conFecha:[índices con la fecha escrita] }]
function _nutriDias_(t) {
  const c = t.cols, dias = [];
  for (let i = c.fila + 1; i < t.filas.length; i++) {
    const f = _nutriFecha_(t.filas[i][c.fecha]);
    if (f && (!dias.length || dias[dias.length - 1].fecha !== f)) dias.push({ fecha: f, filas: [], conFecha: [] });
    if (!dias.length) continue;
    const d = dias[dias.length - 1];
    if (f) d.conFecha.push(i);
    if (String(t.filas[i][c.etapa] || '').trim()) d.filas.push(i);
  }
  return dias;
}
// La que sigue: arranca el mismo día de la semana; si ya pasaron semanas enteras, la que incluye a hoy
function _semProxima_(dias, sem) {
  const ini = _fSerie_(dias[0].fecha), largo = _fSerie_(dias[dias.length - 1].fecha) - ini + 1, hoy = _fSerie_(_nutriHoy_());
  let d = ini + largo;
  while (largo > 0 && hoy >= d + largo) d += largo;
  const s = sem ? _semSig_(sem) : null;
  return { desde: _fDeSerie_(d), hasta: _fDeSerie_(d + largo - 1), mes: s ? s.mes : null, sem: s ? s.sem : null };
}

// ?plan=nutriSemana&desde=dd/mm/aaaa → una semana guardada de SU planilla (para volver a bajar el resumen)
function nutriSemana_(token, desde) {
  try {
    const fila = _alumnoPorToken_(SpreadsheetApp.openById(SHEET_ID_PORTAL), token);
    if (!fila || String(fila[8]).trim() === 'inactivo') return _jsonOut({ error: 'not_found' });
    const n = _nutriHojas_(fila);
    if (n.error) return _jsonOut({ error: n.error });
    const s = _histSemanas_(n.hist).find(x => x.desde === _nutriFecha_(desde));
    return _jsonOut(s ? { filas: s.filas, datos: s.datos } : { error: 'sin_semana' });
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ error: 'server_error' });
  }
}

// { accion:'cerrarSemana', token, desde:'dd/mm/aaaa' } — desde = primer día de la semana que cierra.
// Solo si la semana terminó, todas las comidas tienen kcal y Luca le puso número. Orden: copiar al Historial →
// verificar la copia → número nuevo → vaciar → fechas. Tocar dos veces no saltea una semana, y si se corta a la
// mitad, al repetirlo sigue desde la copia ya guardada (no la duplica ni la pisa).
function cerrarSemana_(cuerpo) {
  const desde = _nutriFecha_(cuerpo && cuerpo.desde);
  if (!desde) return _jsonOut({ ok: false, error: 'datos' });
  return _nutriEscribir_(cuerpo, n => {
    const t = n.track, c = t.cols, dias = _nutriDias_(t);
    if (!dias.length) return { ok: false, error: 'formato' };
    const guardada = _histSemanas_(n.hist).find(s => s.desde === desde);
    if (dias[0].fecha !== desde) return guardada ? { ok: true, ya: true } : { ok: false, error: 'cambio' };
    // Fechas seguidas y en orden (si no, no se sabe qué semana sigue)
    if (dias.some((d, i) => _fSerie_(d.fecha) !== _fSerie_(desde) + i)) return { ok: false, error: 'fechas' };
    const filas = dias.reduce((a, d) => a.concat(d.filas), []);
    let sem = guardada ? { mes: guardada.mes, sem: guardada.sem } : _histActual_(n.hist);
    if (!sem) return { ok: false, error: 'sin_numero' };
    const h = n.hist;   // si hay número, la pestaña existe
    if (!guardada) {
      if (_nutriNum_(_nutriHoy_()) < _nutriNum_(dias[dias.length - 1].fecha)) return { ok: false, error: 'no_termino' };
      if (!filas.length || filas.some(i => _nutriValor_(t.filas[i][c.kcal]) == null)) return { ok: false, error: 'incompleta' };
      const copia = [];
      dias.forEach(d => d.filas.forEach(i => {
        const f = t.filas[i];
        copia.push([_semTxt_(sem), d.fecha, String(f[c.etapa]).trim(), String(f[c.comida] || '').trim()]
          .concat(NUTRI_MAC_.map(k => { const v = c[k] != null ? _nutriValor_(f[c[k]]) : null; return v == null ? '' : v; }))
          .concat([c.alcohol != null && /^(true|verdadero|si|x|1)$/.test(_nNorm_(f[c.alcohol])) ? 'Sí' : '', '']));
      }));
      copia[0][10] = JSON.stringify(n.datos || []).slice(0, 45000);
      const r0 = h.getLastRow() + 1;
      if (r0 + copia.length > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), copia.length + 200);
      h.getRange(1, 1, 1, 11).setValues([HIST_TITULOS_]);
      // Textos como texto ('@'): ni las fechas ni una comida que empiece con "=" se convierten
      h.getRange(r0, 1, copia.length, 4).setNumberFormat('@');
      h.getRange(r0, 10, copia.length, 2).setNumberFormat('@');
      h.getRange(r0, 1, copia.length, 11).setValues(copia);
      SpreadsheetApp.flush();
      const ok = _histSemanas_(h).find(s => s.desde === desde);
      const bien = ok && ok.filas.length === filas.length && ok.filas.every((f, j) =>
        String(f[3]).trim() === copia[j][3] && Math.abs(_nutriValor_(f[4]) - copia[j][4]) < 1);
      if (!bien) { h.getRange(r0, 1, copia.length, 11).clearContent(); return { ok: false, error: 'copia' }; }
    }
    const prox = _semProxima_(dias, sem);
    h.getRange(1, 13, 1, 2).setNumberFormat('@').setValues([['Semana en curso', _semTxt_(prox)]]);
    // Vaciar (sin borrar filas: las fórmulas de Datos apuntan a estas celdas)
    // Si se está terminando una que quedó a medias, no se tocan las comidas que ya no son las guardadas
    const vaciar = !guardada ? filas : filas.filter((i, j) => {
      const txt = String(t.filas[i][c.comida] || '').trim();
      return !txt || txt === String((guardada.filas[j] || [])[3] || '').trim();
    });
    const poner = (col, v) => {
      if (col == null || !vaciar.length) return;
      const seguidas = vaciar[vaciar.length - 1] - vaciar[0] === vaciar.length - 1;
      if (seguidas) t.hoja.getRange(vaciar[0] + 1, col + 1, vaciar.length, 1).setValues(vaciar.map(() => [v]));
      else vaciar.forEach(i => t.hoja.getRange(i + 1, col + 1).setValue(v));
    };
    poner(c.comida, '');
    NUTRI_MAC_.forEach(k => poner(c[k], ''));
    poner(c.alcohol, false);
    // Fechas: la primera se escribe; las que son fórmula (anterior + 1) se corren solas; después se verifica cada una
    const corr = _fSerie_(prox.desde) - _fSerie_(desde);
    const quedo = (i, f) => { SpreadsheetApp.flush(); return _nutriFecha_(t.hoja.getRange(i + 1, c.fecha + 1).getDisplayValues()[0][0]) === f; };
    // Sin cambiar el formato de la celda (ver nota 15). Si no queda bien como número, se prueba como fecha y como texto
    const escribir = (i, f) => {
      const p = f.split('/');
      return [_fSerie_(f), new Date(+p[2], +p[1] - 1, +p[0], 12), f].some(v => {
        try { t.hoja.getRange(i + 1, c.fecha + 1).setValue(v); return quedo(i, f); } catch (err) { Logger.log('Fecha: ' + err); return false; }
      });
    };
    const fechas = [];
    dias.forEach(d => d.conFecha.forEach(i => fechas.push([i, _fDeSerie_(_fSerie_(d.fecha) + corr)])));
    fechas.forEach((x, j) => { if (!j || !t.hoja.getRange(x[0] + 1, c.fecha + 1).getFormula()) escribir(x[0], x[1]); });
    if (!fechas.every(x => quedo(x[0], x[1]) || escribir(x[0], x[1]))) return { ok: false, error: 'fechas_nuevas' };
    return { ok: true, proxima: prox };
  });
}

// ── [03/12] RIR que marca el alumno ONLINE al terminar un ejercicio (Fuerza) ────
// { accion:'rir', token, mes:'Mes 5', dia, sem, fila, col, rir:'0'|'1'|'2'|'3'|'4+' }
// Escribe SOLO la celda RIR de ese ejercicio en esa semana, en SU planilla de Fuerza. Reglas:
// alumno online y no inactivo · mismo "Mes N" · la semana es la ACTIVA (la última cargada) · la fila
// es un ejercicio de ese día que no es de Activación/Movilidad · la columna es la de RIR de esa semana
// · si la celda ya tenía algo, solo se puede cambiar si lo marcó ESTE alumno HOY (pestaña RirPortal
// de la planilla principal: Alumno · Fecha · Planilla · Fila · Columna · RIR, la crea el proxy).
const RIR_VALIDOS_ = ['0', '1', '2', '3', '4+'];
function _rirLog_(ss) {
  let h = ss.getSheetByName('RirPortal');
  if (!h) { h = ss.insertSheet('RirPortal'); h.getRange(1, 1, 1, 6).setValues([['Alumno', 'Fecha', 'Planilla', 'Fila', 'Columna', 'RIR']]); }
  return h;
}
// Celdas [fila, col] que este alumno marcó hoy en esa planilla (para dejarle cambiarlas)
function _rirHoy_(ss, id, planillaId, hoy) {
  const h = ss.getSheetByName('RirPortal');
  if (!h || h.getLastRow() < 2) return [];
  // [1.6] _nutriFecha_ normaliza: filas viejas guardadas como fecha se ven "5/1/2027", no "05/01/2027"
  return h.getRange(2, 1, h.getLastRow() - 1, 5).getDisplayValues()
    .filter(r => String(r[0]) === String(id) && _nutriFecha_(r[1]) === hoy && r[2] === planillaId)
    .map(r => [+r[3], +r[4]]);
}
function guardarRir_(cuerpo) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });
    const dia = parseInt(cuerpo.dia, 10), sem = parseInt(cuerpo.sem, 10), fila = parseInt(cuerpo.fila, 10), col = parseInt(cuerpo.col, 10);
    const mesN = (String(cuerpo.mes || '').match(/(\d{1,3})/) || [])[1];
    const rir = String(cuerpo.rir == null ? '' : cuerpo.rir).trim();
    if (!(dia >= 1 && dia <= 7) || !(sem >= 1 && sem <= 12) || !(fila >= 2 && fila <= 120) || !(col >= 4 && col <= 39) || !mesN || RIR_VALIDOS_.indexOf(rir) < 0) return _jsonOut({ ok: false, error: 'datos' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);
      const al = _alumnoPorToken_(ss, token);
      if (!al || String(al[8]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'not_found' });
      if (!/online/i.test(String(al[22] || ''))) return _jsonOut({ ok: false, error: 'no_online' });
      const h = _hojaFuerza_(al);
      if (!h) return _jsonOut({ ok: false, error: 'sin_planilla' });
      const planillaId = (String(al[16]).match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{20,})/) || [])[1];
      const nf = Math.min(h.getLastRow(), 120), nc = Math.min(h.getLastColumn(), 40);
      const g = h.getRange(1, 1, nf, nc).getDisplayValues();
      const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
      const mesPl = (String(g[0][0]).match(/(\d+)/) || [])[1];
      if (!/^mes/.test(norm(g[0][0])) || +mesPl !== +mesN) return _jsonOut({ ok: false, error: 'plan' });
      // Semanas (columna de "Semana N"; RIR = la columna siguiente) y semana activa (última con reps cargadas)
      const semanas = [];
      for (let c = 4; c < g[0].length; c++) { const mm = norm(g[0][c]).match(/^semana (\d+)$/); if (mm) semanas.push({ n: +mm[1], col: c }); }
      let activa = 0, bloque = '', diaAct = 0, filaOk = false;
      for (let r = 1; r < g.length; r++) {
        const md = norm(g[r][0]).match(/^dia (\d+)$/);
        if (norm(g[r][1]) === 'ejercicios' && md) { diaAct = +md[1]; bloque = ''; continue; }
        if (g[r][1]) bloque = norm(g[r][1]);
        if (!g[r][3] || /activacion|movilidad/.test(bloque)) continue;
        semanas.forEach(s => { if (String(g[r][s.col] || '').trim() && s.n > activa) activa = s.n; });
        if (diaAct === dia && r + 1 === fila) filaOk = true;
      }
      const s = semanas.find(x => x.n === sem);
      if (!s || sem !== activa) return _jsonOut({ ok: false, error: 'semana' });
      if (!filaOk || col !== s.col + 1) return _jsonOut({ ok: false, error: 'celda' });
      const hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
      const actual = String(g[fila - 1][col] || '').trim();
      const marcadas = _rirHoy_(ss, al[0], planillaId, hoy);
      const suya = marcadas.some(x => x[0] === fila && x[1] === col);
      if (actual && !suya) return _jsonOut({ ok: false, error: 'ya_marcado' });
      h.getRange(fila, col + 1).setValue(rir);
      if (!suya) {
        // [1.6] Como texto ('@'): con appendRow la fecha se volvía fecha y dejaba de coincidir con "hoy"
        const log = _rirLog_(ss), n = log.getLastRow() + 1;
        log.getRange(n, 1, 1, 6).setNumberFormat('@').setValues([[String(al[0]), hoy, planillaId, String(fila), String(col), rir]]);
      }
    } finally {
      lock.releaseLock();
    }
    try { const c = CacheService.getScriptCache(); c.remove('plan_fuerza_' + token); c.remove('portal_' + token); } catch (e) {}
    return _jsonOut({ ok: true });
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}

// ══ [16/12, v1.7] AGENDA: cambio de turno de UNA sola semana ══════════════════════════════════
// El alumno presencial ve su semana (domingo a sábado) y cuántos lugares quedan en cada hora de las
// franjas de trabajo de Luca (NUNCA quiénes van), y le pide pasar UN turno de esta semana a otro
// horario. Luca acepta o rechaza desde la app. Su horario fijo (columna C) no se toca nunca.
// Pestaña "Cambios" (la crea el proxy o la app): A id · B alumnoId · C fecha vieja · D hora vieja ·
// E fecha nueva · F hora nueva · G estado (pendiente/aceptado/rechazado/cancelado/deshecho) ·
// H mensaje · I pedido el · J respondido el · K origen (portal/luca) · L Calendar (lo usa la app).
// Reglas (iguales a las de index.html, bloque "TURNOS"; si se cambia una, cambiar la otra):
//   · turnos de 1 h, contados por la HORA DE INICIO del turno (18:00-19:15 cuenta a las 18);
//   · franjas y cupo en la pestaña Perfil (claves "franjas" y "cupoTurno"); si no están, las de abajo;
//   · un pedido pendiente no ocupa lugar; se ocupa cuando Luca acepta;
//   · el horario nuevo, como mínimo 12 h después de pedirlo; esta semana o las dos siguientes (dentro de la misma);
//   · no a un día en que el alumno ya entrena (sí a otra hora del mismo día de ese turno);
//   · un pedido pendiente por alumno; vence solo si llega la hora pedida sin respuesta.
const CAMBIOS_TIT_ = ['Id', 'Alumno', 'Fecha vieja', 'Hora vieja', 'Fecha nueva', 'Hora nueva', 'Estado', 'Mensaje', 'Pedido', 'Respondido', 'Origen', 'Calendar'];
const FRANJAS_DEF_ = { 'Lunes': [[15, 20]], 'Martes': [[8, 10], [18, 20]], 'Miércoles': [[15, 20]], 'Jueves': [[18, 20]], 'Viernes': [[8, 10], [15, 20]] };
const SEM_ = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const _sinTilde_ = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
// Fechas "sin zona": medianoche en milisegundos UTC del día de la zona del script (así no hay corrimientos)
function _ahora_() {
  const t = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd-HH-mm').split('-').map(Number);
  return { ms: Date.UTC(t[0], t[1] - 1, t[2]), min: t[3] * 60 + t[4] };
}
const _dmy_ = ms => { const d = new Date(ms); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); };
const _msDe_ = s => { const m = String(s || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; };
const _diaDe_ = ms => SEM_[new Date(ms).getUTCDay()];
function _semana_(hoyMs) { const dow = new Date(hoyMs).getUTCDay(); const s = []; for (let i = 0; i < 7; i++) s.push(hoyMs + (i - dow) * 864e5); return s; }
function _turnosConfig_(ss) {
  let franjas = FRANJAS_DEF_, cupo = 4, tel = '';
  const h = ss.getSheetByName('Perfil');
  if (h && h.getLastRow() >= 2) {
    h.getRange(2, 1, Math.min(h.getLastRow() - 1, 60), 2).getDisplayValues().forEach(r => {
      if (r[0] === 'franjas') { try { const f = JSON.parse(r[1]); if (f && typeof f === 'object' && !Array.isArray(f)) franjas = f; } catch (e) {} }
      if (r[0] === 'cupoTurno') { const n = parseInt(r[1], 10); if (n >= 1 && n <= 20) cupo = n; }
      if (r[0] === 'telefono') tel = String(r[1] || '').replace(/\D/g, '').slice(0, 15);   // el de Luca (Mi perfil), para "Escribirle"
    });
  }
  return { franjas: franjas, cupo: cupo, tel: tel };
}
// Horas de inicio con turno ese día según las franjas ([[15,20]] → 15,16,17,18,19)
function _horasDia_(franjas, dia) {
  const k = Object.keys(franjas).find(x => _sinTilde_(x) === _sinTilde_(dia));
  const hs = [];
  ((k && franjas[k]) || []).forEach(f => { const i = +f[0], j = +f[1]; for (let h = i; h < j && h < 24; h++) if (h >= 0 && hs.indexOf(h) < 0) hs.push(h); });
  return hs.sort((a, b) => a - b);
}
const _presencialActivo_ = r => (String(r[8] || '').trim() || 'activo') === 'activo' && !/online/i.test(String(r[22] || ''));
// Hora de inicio del turno fijo de ese día (columna C/D): número, -1 si entrena sin horario, null si no entrena
function _turnoDia_(r, dia) {
  const dias = String(r[3] || '').split('|').map(_sinTilde_);
  if (dias.indexOf(_sinTilde_(dia)) < 0) return null;
  let txt = '';
  String(r[2] || '').split('|').forEach(p => { const i = p.indexOf(':'); if (i > 0 && _sinTilde_(p.slice(0, i)) === _sinTilde_(dia)) txt = p.slice(i + 1); });
  const m = txt.match(/(\d{1,2})[:.]\d{2}/) || txt.match(/^\s*(\d{1,2})\s*$/);
  return m && +m[1] < 24 ? +m[1] : -1;
}
function _cambiosHoja_(ss, crear) {
  let h = ss.getSheetByName('Cambios');
  if (!h && crear) { h = ss.insertSheet('Cambios'); h.getRange(1, 1, 1, 12).setValues([CAMBIOS_TIT_]); }
  return h;
}
function _cambiosLeer_(ss) {
  const h = _cambiosHoja_(ss, false);
  if (!h || h.getLastRow() < 2) return [];
  return h.getRange(2, 1, h.getLastRow() - 1, 11).getDisplayValues()
    .map((r, i) => ({ fila: i + 2, id: r[0], al: String(r[1]), fv: r[2], hv: parseInt(r[3], 10), fn: r[4], hn: parseInt(r[5], 10), estado: r[6], msg: r[7], origen: r[10] }))
    .filter(c => c.id && c.al);
}
// Pendiente que ya llegó a la hora pedida sin respuesta
const _vencido_ = (c, ahora) => { const ms = _msDe_(c.fn); return ms == null || ms < ahora.ms || (ms === ahora.ms && c.hn * 60 <= ahora.min); };
// Cantidad de alumnos por fecha y hora de inicio, con los cambios aceptados aplicados
function _ocupacion_(al, cambios, semana) {
  // Solo cuentan los alumnos presenciales activos (igual que la app): un pausado con un cambio aceptado no ocupa lugar
  const activos = {};
  for (let i = 1; i < al.length; i++) if (al[i][0] && _presencialActivo_(al[i])) activos[String(al[i][0])] = true;
  const acept = cambios.filter(c => c.estado === 'aceptado' && activos[c.al]), oc = {};
  semana.forEach(ms => {
    const f = _dmy_(ms), dia = _diaDe_(ms), o = {};
    for (let i = 1; i < al.length; i++) {
      const r = al[i];
      if (!r[0] || !_presencialActivo_(r)) continue;
      const h = _turnoDia_(r, dia);
      if (h == null || h < 0) continue;
      if (acept.some(c => c.al === String(r[0]) && c.fv === f)) continue;   // ese turno se movió
      o[h] = (o[h] || 0) + 1;
    }
    acept.forEach(c => { if (c.fn === f && c.hn >= 0) o[c.hn] = (o[c.hn] || 0) + 1; });
    oc[f] = o;
  });
  return oc;
}
// Lo que ve el portal: franjas, cupo, ocupación de la semana (solo cantidades) y SUS cambios de la semana
function _turnosPortal_(ss, al, fila) {
  const ahora = _ahora_(), semana = _semana_(ahora.ms);
  const semanas = [0, 1, 2].map(k => semana.map(ms => ms + k * 7 * 864e5));   // esta y las dos siguientes
  const fechasS = semanas.map(s => s.map(_dmy_)), todas = [].concat.apply([], fechasS);
  const cfg = _turnosConfig_(ss), cambios = _cambiosLeer_(ss), id = String(fila[0]);
  const mios = cambios.filter(c => c.al === id && (todas.indexOf(c.fv) >= 0 || todas.indexOf(c.fn) >= 0) && c.estado !== 'deshecho')
    .map(c => ({ id: c.id, fv: c.fv, hv: c.hv, fn: c.fn, hn: c.hn, estado: c.estado === 'pendiente' && _vencido_(c, ahora) ? 'vencido' : c.estado, msg: c.msg, origen: c.origen }));
  return { franjas: cfg.franjas, cupo: cfg.cupo, tel: cfg.tel, semana: fechasS[0], semanas: fechasS, ocupacion: _ocupacion_(al, cambios, [].concat.apply([], semanas)), cambios: mios, hoy: _dmy_(ahora.ms), min: ahora.min };
}
function pedirCambio_(cuerpo) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });
    const fv = String(cuerpo.fv || '').trim(), fn = String(cuerpo.fn || '').trim(), hn = parseInt(cuerpo.hn, 10);
    const msg = String(cuerpo.msg || '').replace(/[\r\n\t]+/g, ' ').replace(/^[=+\-@]+/, '').trim().slice(0, 200);
    if (_msDe_(fv) == null || _msDe_(fn) == null || !(hn >= 0 && hn <= 23)) return _jsonOut({ ok: false, error: 'datos' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);
      const al = ss.getSheetByName('Alumnos').getDataRange().getValues();
      let fila = null;
      for (let i = 1; i < al.length; i++) { if (al[i][18] && String(al[i][18]) === token) { fila = al[i]; break; } }
      if (!fila || String(fila[8]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'not_found' });
      if (!_presencialActivo_(fila)) return _jsonOut({ ok: false, error: 'no_presencial' });
      try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}   // si algo cambió, que el portal relea fresco
      const id = String(fila[0]), ahora = _ahora_(), semana = _semana_(ahora.ms), fechas = semana.map(_dmy_);
      const msV = _msDe_(fv), msN = _msDe_(fn), fV = _dmy_(msV), fN = _dmy_(msN);
      // Esta semana o una de las dos siguientes, y el turno nuevo en la MISMA semana que el que deja
      const misma = [0, 1, 2].some(k => { const f = semana.map(ms => _dmy_(ms + k * 7 * 864e5)); return f.indexOf(fV) >= 0 && f.indexOf(fN) >= 0; });
      if (!misma) return _jsonOut({ ok: false, error: 'semana' });
      const cambios = _cambiosLeer_(ss), acept = cambios.filter(c => c.estado === 'aceptado');
      // El turno que deja: uno suyo de ese día, que no se movió ya y que todavía no pasó
      const hv = _turnoDia_(fila, _diaDe_(msV));
      if (hv == null) return _jsonOut({ ok: false, error: 'sin_turno' });
      if (acept.some(c => c.al === id && c.fv === fV)) return _jsonOut({ ok: false, error: 'ya_movido' });
      if (msV < ahora.ms || (msV === ahora.ms && hv >= 0 && hv * 60 <= ahora.min)) return _jsonOut({ ok: false, error: 'pasado' });
      // A dónde: una hora de las franjas, con 12 h de anticipación
      if (_horasDia_(_turnosConfig_(ss).franjas, _diaDe_(msN)).indexOf(hn) < 0) return _jsonOut({ ok: false, error: 'franja' });
      if ((msN - ahora.ms) / 60000 + hn * 60 - ahora.min < 720) return _jsonOut({ ok: false, error: '12h' });
      if (fN === fV && hn === hv) return _jsonOut({ ok: false, error: 'mismo' });
      if (fN !== fV) {
        const fijo = _turnoDia_(fila, _diaDe_(msN)) != null && !acept.some(c => c.al === id && c.fv === fN);
        if (fijo || acept.some(c => c.al === id && c.fn === fN)) return _jsonOut({ ok: false, error: 'ya_entrena' });
      }
      if (cambios.some(c => c.al === id && c.estado === 'pendiente' && !_vencido_(c, ahora))) return _jsonOut({ ok: false, error: 'pendiente' });
      const cfg = _turnosConfig_(ss), oc = _ocupacion_(al, cambios, [msN]);
      if ((oc[fN][hn] || 0) >= cfg.cupo) return _jsonOut({ ok: false, error: 'lleno' });

      const h = _cambiosHoja_(ss, true), n = h.getLastRow() + 1;
      const pedido = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
      const cid = Utilities.getUuid();
      const hh = x => ('0' + x).slice(-2) + ':00';
      h.getRange(n, 1, 1, 11).setNumberFormat('@').setValues([[cid, id, fV, hv >= 0 ? hh(hv) : '', fN, hh(hn), 'pendiente', msg, pedido, '', 'portal']]);
      try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}
      return _jsonOut({ ok: true, cambio: { id: cid, fv: fV, hv: hv, fn: fN, hn: hn, estado: 'pendiente', msg: msg, origen: 'portal' } });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}
// Cancelar: solo un pedido SUYO que siga pendiente
function cancelarCambio_(cuerpo) {
  try {
    const token = String((cuerpo && cuerpo.token) || '').trim();
    if (token.length < 20 || token.length > 100) return _jsonOut({ ok: false, error: 'token' });
    const cid = String(cuerpo.id || '').trim();
    if (!cid) return _jsonOut({ ok: false, error: 'datos' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.openById(SHEET_ID_PORTAL);
      const fila = _alumnoPorToken_(ss, token);
      if (!fila || String(fila[8]).trim() === 'inactivo') return _jsonOut({ ok: false, error: 'not_found' });
      const c = _cambiosLeer_(ss).find(x => x.id === cid && x.al === String(fila[0]));
      if (!c) return _jsonOut({ ok: false, error: 'no_encontrado' });
      if (c.estado !== 'pendiente') return _jsonOut({ ok: false, error: 'estado', estado: c.estado });
      const h = _cambiosHoja_(ss, false);
      h.getRange(c.fila, 7).setValue('cancelado');
      h.getRange(c.fila, 10).setNumberFormat('@').setValue(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'));
      try { CacheService.getScriptCache().remove('portal_' + token); } catch (e) {}
      return _jsonOut({ ok: true });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    Logger.log(err);
    return _jsonOut({ ok: false, error: 'server_error' });
  }
}
