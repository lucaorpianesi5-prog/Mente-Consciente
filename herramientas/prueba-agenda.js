// Prueba de punta a punta de la Agenda (1.41–1.42), SOLO con datos inventados:
// proxy real (apps-script/portal-proxy.gs en un vm con stubs de Apps Script) + portal del alumno + app de Luca.
// Uso:  node herramientas/prueba-agenda.js <carpeta-de-capturas> [nocturno|calma]
// Fecha simulada: viernes 18/12/2026 10:30. Recorre: deslizar a las semanas siguientes, pedir un cambio con la
// hoja (día → hora), reglas del proxy (misma semana, 12 h, un pendiente, tope de tres semanas), Luca acepta
// (Calendar + Seguimiento + WhatsApp) y lo que ve después el alumno; también un alumno online.
const fs = require('fs'), vm = require('vm');
const { chromium } = require('playwright');
const A = require('./arnes.js');
const OUT = (process.argv[2] || require('os').tmpdir() + '/prueba-agenda').replace(/\/?$/, '/');
fs.mkdirSync(OUT, { recursive: true });
const AHORA = new Date(2026, 11, 18, 10, 30).getTime();   // miércoles 16/12/2026 10:30

// ── Planilla en memoria ──
const tok = n => ('tok' + n).padEnd(32, 'x');
const fila = (id, nombre, horario, dias, extra = {}) => { const r = Array(24).fill(''); r[0] = id; r[1] = nombre; r[2] = horario; r[3] = dias; r[4] = '2'; r[5] = '30000'; r[8] = 'activo'; r[9] = '1100000000'; r[10] = '01/01/1990'; r[11] = '175'; r[12] = '80'; r[13] = '78'; r[23] = '{"v":1,"fecha":"01/12/2026","modalidad":"presencial"}'; r[18] = tok(id); Object.entries(extra).forEach(([k, v]) => r[k] = v); return r; };
const OC = { Lunes: { 17: 1, 18: 2 }, Martes: { 8: 3, 9: 1, 18: 2, 19: 2 }, 'Miércoles': { 17: 1, 18: 1, 19: 1 }, Jueves: { 18: 4 }, Viernes: { 8: 3, 9: 1, 17: 1, 18: 2, 19: 1 } };
const hh = h => `${h}:00`;
const alumnos = [['id', 'nombre'], fila('a0', 'Alumno A', 'Martes:18:00 - 19:15|Jueves:19:00 - 20:00', 'Martes|Jueves')];
let n = 1;
for (const [d, hs] of Object.entries(OC)) for (const [h, c] of Object.entries(hs)) for (let i = 0; i < c; i++) alumnos.push(fila('b' + n, 'Alumno ' + (++n), `${d}:${hh(+h)} - ${hh(+h + 1)}`, d));
alumnos.push(fila('on1', 'Alumno Online', '', '', { 22: 'online', 4: '3' }));
const LIBRO = {
  Alumnos: alumnos,
  Asistencias: [['a', 'f'], ['a0', '15/12/2026', 'asistencia', '', ''], ['on1', '14/12/2026', 'asistencia', 'Mes 2 · Día 1 · Semana 3', 'portal'], ['on1', '16/12/2026', 'asistencia', 'Mes 2 · Día 2 · Semana 3', 'portal']],
  Cobros: [['m']], Frases: [['Paso a paso.']], Perfil: [['Clave', 'Valor'], ['telefono', '11 5555-1234']],
};
// ── Stubs de Apps Script ──
function hoja(nombre) {
  const D = () => LIBRO[nombre];
  const rng = (r, c, nr = 1, nc = 1) => ({
    getValues: () => [...Array(nr)].map((_, i) => [...Array(nc)].map((_, j) => ((D()[r - 1 + i] || [])[c - 1 + j]) ?? '')),
    getDisplayValues() { return this.getValues().map(f => f.map(String)); },
    setValues(v) { v.forEach((f, i) => { const R = D()[r - 1 + i] = D()[r - 1 + i] || []; f.forEach((x, j) => R[c - 1 + j] = x); }); return this; },
    setValue(x) { return this.setValues([[x]]); },
    setNumberFormat() { return this; }, clearContent() { return this.setValues([...Array(nr)].map(() => Array(nc).fill(''))); },
  });
  return {
    getName: () => nombre, isSheetHidden: () => false, getSheetId: () => 1,
    getDataRange: () => { const nc = Math.max(...D().map(f => f.length)); return rng(1, 1, D().length, nc); },
    getRange: (r, c, nr, nc) => rng(r, c, nr, nc),
    getLastRow: () => D().length, getLastColumn: () => Math.max(...D().map(f => f.length)),
  };
}
const cache = {};
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(AHORA); } static now() { return AHORA; } }
const pad = x => String(x).padStart(2, '0');
const ctx = {
  Date: FD, JSON, Math, String, Number, Object, Array, parseInt, parseFloat, isNaN, RegExp, Error,
  SpreadsheetApp: { openById: () => ({ getSheetByName: nm => LIBRO[nm] ? hoja(nm) : null, insertSheet: nm => { LIBRO[nm] = []; return hoja(nm); }, getSheets: () => Object.keys(LIBRO).map(hoja) }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Session: { getScriptTimeZone: () => 'America/Argentina/Buenos_Aires' },
  Utilities: { getUuid: () => 'c-' + Math.random().toString(36).slice(2, 10), formatDate: (d, tz, f) => f.replace('yyyy', d.getFullYear()).replace('MM', pad(d.getMonth() + 1)).replace('dd', pad(d.getDate())).replace('HH', pad(d.getHours())).replace('mm', pad(d.getMinutes())) },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
  Logger: { log: x => console.log('[proxy]', String(x)) }, UrlFetchApp: {},
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'apps-script', 'portal-proxy.gs'), 'utf8'), ctx);
const proxyGet = q => JSON.parse(ctx.doGet({ parameter: q }).s);
const proxyPost = b => JSON.parse(ctx.doPost({ postData: { contents: b } }).s);

const FECHA = t => { const D = Date; class F extends D { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } } window.Date = F; };
async function portal(b, token, tema, nombre, acciones) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  const err = []; p.on('pageerror', e => { if (!/gis|google/.test(e.message)) err.push(e.message); });
  await p.addInitScript(FECHA, AHORA);
  await p.route(/accounts\.google|gstatic|googleapis/, r => r.abort());
  await p.route(/script\.google\.com/, r => {
    const req = r.request(), u = new URL(req.url());
    const body = req.method() === 'POST' ? proxyPost(req.postData()) : proxyGet(Object.fromEntries(u.searchParams));
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await p.goto(A.URL_APP); await p.waitForTimeout(300);
  await p.evaluate(({ token, tema }) => { localStorage.clear(); document.documentElement.dataset.tema = tema; _modoPortalCSS(); cargarPortalAlumno(token); }, { token, tema });
  await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelectorAll('.ct-fest').forEach(x => x.remove()));
  const shot = async nm => { await p.waitForTimeout(250); await p.screenshot({ path: OUT + nombre + '-' + nm + '-' + tema + '.png' }); };
  await acciones(p, shot);
  await p.close();
  return err;
}
async function luca(b, tema, acciones) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  const err = []; p.on('pageerror', e => { if (!/gis|google/.test(e.message)) err.push(e.message); });
  await p.addInitScript(FECHA, AHORA);
  const cal = [];
  await p.route(/googleapis\.com\/calendar/, r => { const q = r.request(); cal.push(q.method() + ' ' + decodeURIComponent(q.url()).replace(/.*events/, 'events') + (q.postData() ? ' ' + q.postData() : ''));
    if (q.method() === 'GET') { const tm = (new URL(q.url())).searchParams.get('timeMin') || '2026-12-24T00:00:00-03:00'; const d = tm.slice(0, 10); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [{ id: 'ev_' + d.replace(/-/g, ''), status: 'confirmed', start: { dateTime: d + 'T19:00:00-03:00' }, end: { dateTime: d + 'T20:00:00-03:00' } }] }) }); }
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
  const valores = { 'Cambios!A2:L': LIBRO.Cambios ? LIBRO.Cambios.slice(1).map(f => f.map(String)) : [], 'Seguimiento!A2:F': [] };
  const sh = await A.simularSheets(p, { valores });
  const al = LIBRO.Alumnos.slice(1).map(r => ({ id: r[0], nombre: r[1], horario: r[2], dias: r[3] ? r[3].split('|') : [], frecuencia: r[4], monto: r[5], estado: r[8], telefono: r[9], portalToken: r[18], modalidad: r[22] ? 'online' : '', carpetaDrive: 'x' }));
  await A.abrirEntrenador(p, { alumnos: al, miPerfil: { nombre: 'Luca', telefono: '1155551234' } });
  await p.evaluate(({ t, rows }) => { document.documentElement.dataset.tema = t; cambiosTurno = _cambiosDesdeFilas(rows); renderDashboard(); }, { t: tema, rows: valores['Cambios!A2:L'] });
  const shot = async nm => { await p.waitForTimeout(250); await p.screenshot({ path: OUT + 'luca-' + nm + '-' + tema + '.png' }); };
  await acciones(p, shot, valores);
  await p.close();
  return { err, cal };
}

(async () => {
  const b = await chromium.launch();
  const tema = process.argv[3] || 'nocturno';
  const log = (...x) => console.log(...x);
  // 1) Alumno: esta semana → desliza → la que viene → pide
  let e = await portal(b, tok('a0'), tema, 'alumno', async (p, shot) => {
    log('atajo inicio:', await p.evaluate(() => document.querySelector('.ag-cambiar')?.textContent));
    await shot('0inicio');
    await p.evaluate(() => _ptIr('agenda')); await shot('1esta');
    // deslizar con el dedo (simulado): de derecha a izquierda
    await p.evaluate(() => { _agTs({ touches: [{ clientX: 300, clientY: 400 }] }); _agTe({ changedTouches: [{ clientX: 120, clientY: 410 }] }); });
    log('sem tras deslizar:', await p.evaluate(() => _agSem));
    await p.waitForTimeout(400); await shot('2queviene');
    await p.evaluate(() => { _agTs({ touches: [{ clientX: 300, clientY: 400 }] }); _agTe({ changedTouches: [{ clientX: 120, clientY: 410 }] }); });
    log('sem 3ra:', await p.evaluate(() => _agSem)); await p.waitForTimeout(400); await shot('2b-dos');
    await p.evaluate(() => { _agTs({ touches: [{ clientX: 300, clientY: 400 }] }); _agTe({ changedTouches: [{ clientX: 120, clientY: 410 }] }); });
    log('no pasa de 3:', await p.evaluate(() => _agSem));
    await p.evaluate(() => _agIrSem(1)); await p.waitForTimeout(300);
    await p.click('.sa-det button:has-text("Cambiar")'); await p.waitForTimeout(250); await shot('3hoja-abre');
    await p.click('.ag-dd:has-text("23")'); await p.waitForTimeout(150);
    await p.click('.ag-hoja .ag-grid .ag-s:has-text("17:00")'); await p.waitForTimeout(200);
    await p.fill('.ag-msg', 'Ese martes salgo tarde del trabajo'); await shot('4hoja');
    await p.click('#ag-pedir-ok'); await p.waitForTimeout(700); await shot('5pedido');
    // deslizar de vuelta
    await p.evaluate(() => { _agTs({ touches: [{ clientX: 100, clientY: 400 }] }); _agTe({ changedTouches: [{ clientX: 300, clientY: 395 }] }); });
    log('sem tras volver:', await p.evaluate(() => _agSem));
  });
  log('errores portal 1:', e);
  log('Cambios:', JSON.stringify(LIBRO.Cambios));
  // Reglas del proxy
  const vie = LIBRO.Alumnos.find(r => r[2] === 'Viernes:19:00 - 20:00')[0]; log('vie19:', vie);
  const P = b => proxyPost(JSON.stringify(Object.assign({ accion: 'pedirCambio' }, b)));
  log('cruza semanas (vie 18 → lun 21):', P({ token: tok(vie), fv: '18/12/2026', fn: '21/12/2026', hn: 17 }).error);
  log('en dos semanas (mar 29 → mié 30 17):', JSON.stringify(P({ token: tok(vie), fv: '01/01/2027', fn: '30/12/2026', hn: 17 })));
  log('tres semanas adelante:', P({ token: tok(vie), fv: '08/01/2027', fn: '06/01/2027', hn: 17 }).error);
  log('dos semanas adelante cruzando:', P({ token: tok(vie), fv: '01/01/2027', fn: '30/12/2026', hn: 17 }).error);
  log('hoy 18 a las 17 (6 h):', P({ token: tok(vie), fv: '18/12/2026', fn: '18/12/2026', hn: 17 }).error);
  // 2) Luca: Para atender → aceptar
  const r = await luca(b, tema, async (p, shot) => {
    await p.evaluate(() => showPage('dashboard')); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('.rc-item.ag-item')?.scrollIntoView({ block: 'center' })); await shot('1pedido');
    p.on('dialog', d => d.accept());
    await p.click('.ag-acc .rc-btn.ok'); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelector('.rc-item.ag-item')?.scrollIntoView({ block: 'center' })); await shot('2aceptado');
    log('seguimiento:', await p.evaluate(() => JSON.stringify((seguimiento.a0 || [])[0])));
    const filas = await p.evaluate(() => cambiosTurno.map(c => [c.id, c.al, c.fv, _tHH(c.hv), c.fn, _tHH(c.hn), c.estado, c.msg, c.pedido, c.resp, c.origen, c.cal]));
    LIBRO.Cambios = [LIBRO.Cambios[0], ...filas];
  });
  log('errores Luca:', r.err); log('Calendar:', r.cal.join('\n  '));
  Object.keys(cache).forEach(k => delete cache[k]);
  e = await portal(b, tok('a0'), tema, 'alumno', async (p, shot) => {
    await shot('6inicio-ok');
    await p.evaluate(() => _ptIr('agenda')); await shot('7esta-ok');
    await p.evaluate(() => _agIrSem(1)); await p.waitForTimeout(400); await shot('8queviene-ok');
  });
  log('errores portal 2:', e);
  e = await portal(b, tok('on1'), tema, 'online', async (p, shot) => { await p.evaluate(() => _ptIr('agenda')); await shot('1agenda');
    log('online flechas:', await p.evaluate(() => document.querySelectorAll('.ag-fl').length)); });
  log('errores online:', e);
  await b.close();
})();
