// Prueba de punta a punta de "cerrar la semana" (1.43 + proxy 1.9), SOLO con datos inventados:
// proxy real (portal-proxy.gs en un vm con stubs de Apps Script) + portal del alumno + app de Luca + PDF.
// Uso: node herramientas/prueba-nutri-cierre.js <carpeta-de-capturas>
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const A = require('./arnes.js'), D = require('./maquetas/nutri-cerrar-semana/datos.js');
const OUT = (process.argv[2] || require('os').tmpdir() + '/prueba-nutri').replace(/\/?$/, '/');
fs.mkdirSync(OUT, { recursive: true });
let AHORA = new Date(2026, 11, 29, 15).getTime();
const TOK = 'tok-prueba-1234567890abcdef', ID = 'PLANILLA_DE_PRUEBA_0123456789', pad = x => String(x).padStart(2, '0');
const LINK = `https://docs.google.com/spreadsheets/d/${ID}/edit#gid=1`;
const serie = f => { const p = f.split('/'); return Date.UTC(p[2], p[1] - 1, p[0]) / 864e5 + 25569; };
const deSerie = n => { const d = new Date((n - 25569) * 864e5); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`; };
// Libros en memoria. Celda: valor, { n: serie } (fecha) o { mas: fila } (fórmula: fecha de esa fila + 7 comidas… +1 día)
let LIBROS, escrituras = 0, fallarEn = 0, rechazaNumero = false;
function armar({ formula = true, track, historial } = {}) {
  const T = (track || D.track()).map(f => f.slice());
  T.forEach((f, i) => { if (i && f[0]) f[0] = formula && i > 1 ? { mas: i - 4 } : { n: serie(f[0]) }; });
  const fila = Array(24).fill(''); fila[0] = 'a1'; fila[1] = 'Alumno Prueba'; fila[8] = 'activo'; fila[17] = LINK; fila[18] = TOK;
  LIBROS = { principal: { Alumnos: [['id'], fila] }, [ID]: { Datos: DATOS.map(f => f.slice()), Track: T } };
  if (historial) LIBROS[ID].Historial = historial;
  Object.keys(cache).forEach(k => delete cache[k]); escrituras = 0; fallarEn = 0;
}
const DATOS = [['Peso actual (kg)', '78', 'Kcal óptimas', 'Proteínas óptimas', 'Carbohidratos óptimos', 'Grasas óptimas', 'Fibras óptimas'], ['', '', '2200', '140', '240', '70', '30'], ['Peso deseado (kg)', '75'], ['Edad', '30'], ['Altura (cm)', '175'], ['Sexo', 'Hombre'], ['% Grasa corporal', '24%'], ['Deportes', 'Moderado'],
  ['Tasa metabólica basal (BMR)\nKcal x día', '1720'], ['Gasto total estimado (TDEE)\nKcal x día', '2480'], ['Déficit calórico', '280'],
  ['Notas y recomendaciones prácticas', 'Distribución práctica:', '', '', '• Proteína 140 g: repartir en 3-5 comidas\n• CH 240 g: la mayor parte alrededor del entrenamiento'], ['', 'Puntos claves:', '', '', '• Vigilar calidad: priorizar alimentos poco procesados y fuentes proteicas variadas (carnes blancas, pescados, legumbres, huevos, frutos secos) y repartirlas bien a lo largo de toda la semana\n• Re-evaluar en 2-4 semanas']];
const val = (H, v) => v && v.mas != null ? val(H, H[v.mas][0]) + 1 : v && v.n != null ? v.n : v;
const ver = (H, v) => v == null ? '' : v && (v.mas != null || v.n != null) ? deSerie(val(H, v)) : typeof v === 'boolean' ? String(v).toUpperCase() : typeof v === 'number' ? String(v).replace('.', ',') : String(v);
const filas = (lib, h) => LIBROS[lib][h].map(f => Array.from(f, x => ver(LIBROS[lib][h], x)));
function hoja(lib, nombre) {
  const H = () => LIBROS[lib][nombre], usada = f => (f || []).some(x => x !== '' && x != null);
  const rng = (r, c, nr = 1, nc = 1) => ({
    getValues: () => [...Array(nr)].map((_, i) => [...Array(nc)].map((_, j) => (H()[r - 1 + i] || [])[c - 1 + j] ?? '')),
    getDisplayValues() { return this.getValues().map(f => f.map(x => ver(H(), x))); },
    getFormula() { const v = this.getValues()[0][0]; return v && v.mas != null ? '=A+1' : ''; },
    setValues(v) {
      assert.equal(v.length, nr); v.forEach(f => assert.equal(f.length, nc));
      if (rechazaNumero && nombre === 'Track' && c === 1 && typeof v[0][0] === 'number') throw new Error('columna con tipo');
      if (fallarEn && ++escrituras === fallarEn) throw new Error('corte simulado');
      v.forEach((f, i) => { const R = H()[r - 1 + i] = H()[r - 1 + i] || []; f.forEach((x, j) => R[c - 1 + j] = nombre === 'Track' && c === 1 && typeof x === 'number' ? { n: x } : x && x.getTime ? { n: Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5 + 25569 } : x); }); return this;
    },
    setValue(x) { return this.setValues([[x]]); }, // Track es una "tabla" de Sheets con la columna Fecha de tipo fecha: Google no deja cambiarle el formato (falla del 29/12)
    setNumberFormat() { if (nombre === 'Track' && c === 1) throw new Error('No se puede cambiar el formato de una columna con tipo'); return this; }, setFontWeight() { return this; },
    clearContent() { return this.setValues([...Array(nr)].map(() => Array(nc).fill(''))); },
  });
  const h = { getName: () => nombre, isSheetHidden: () => false, getSheetId: () => nombre === 'Track' ? 1 : 2, getRange: rng, getMaxRows: () => 1000, insertRowsAfter() {},
    getLastRow: () => { let n = H().length; while (n && !usada(H()[n - 1])) n--; return n; }, getLastColumn: () => Math.max(...H().map(f => f.length)), getDataRange: () => rng(1, 1, H().length, h.getLastColumn()) };
  return h;
}
const cache = {};
class FD extends Date { constructor(...a) { a.length ? super(...a) : super(AHORA); } static now() { return AHORA; } }
const ctx = { Date: FD, SpreadsheetApp: { flush() {}, openById: id => { const l = LIBROS[id] ? id : 'principal'; return { getSheetByName: n => LIBROS[l][n] ? hoja(l, n) : null, getSheets: () => Object.keys(LIBROS[l]).map(n => hoja(l, n)) }; } },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, Session: { getScriptTimeZone: () => '' },
  Utilities: { formatDate: d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` },
  ContentService: { MimeType: {}, createTextOutput: s => ({ s, setMimeType() { return this; } }) }, Logger: { log() {} }, UrlFetchApp: {} };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/portal-proxy.gs'), 'utf8'), ctx);
const get = q => JSON.parse(ctx.doGet({ parameter: { alumno: TOK, ...q } }).s), post = b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ token: TOK, ...b }) } }).s);
const cerrar = () => post({ accion: 'cerrarSemana', desde: '22/12/2026' });
const NUM = s => [Array(12).fill('').concat(['Semana en curso', s])];
const comidas = () => filas(ID, 'Track').slice(1), fechas = () => comidas().filter(f => f[0]).map(f => f[0]);
let n = 0; const ok = t => { n++; console.log('✓', t); };

// Como quedó la planilla real el 29/12: copiada, vaciada, con número nuevo y las fechas viejas
function aMedias() {
  armar({ historial: NUM('Mes 8 · Semana 4') }); cerrar(); LIBROS[ID].Track[1][0] = { n: serie('22/12/2026') }; Object.keys(cache).forEach(k => delete cache[k]);
}

function reglas() {
  for (const formula of [true, false]) {
    armar({ formula, historial: NUM('Mes 8 · Semana 4') });
    const antes = comidas(), r = cerrar();
    assert.deepEqual(JSON.parse(JSON.stringify(r)), { ok: true, proxima: { desde: '29/12/2026', hasta: '04/01/2027', mes: 9, sem: 1 } });
    assert.deepEqual(fechas(), ['29/12/2026', '30/12/2026', '31/12/2026', '1/1/2027', '2/1/2027', '3/1/2027', '4/1/2027']);
    assert(comidas().every(f => f.slice(2, 8).every(x => x === '') && f[8] === 'FALSE' && f[1]));
    const H = filas(ID, 'Historial'); assert.equal(H.length, 29); assert.equal(H[0][13], 'Mes 9 · Semana 1');
    H.slice(1).forEach((f, i) => assert.deepEqual(f.slice(3, 9), antes[i].slice(2, 8)));
    if (formula) assert(LIBROS[ID].Track[5][0].mas != null, 'conserva la fórmula');
    assert.deepEqual(cerrar(), { ok: true, ya: true }); assert.equal(filas(ID, 'Historial').length, 29);
    const g = get({ plan: 'nutri' }); assert.equal(g.semana.mes, 9); assert.equal(g.historial[0].kcal, 1914); assert.equal(g.track.filas.length, 29);
    assert.equal(get({ plan: 'nutriSemana', desde: '22/12/2026' }).filas.length, 28);
  }
  ok('cierra, copia, vacía, corre fechas (con y sin fórmulas) y tocar dos veces no repite');
  armar(); assert.equal(cerrar().error, 'sin_numero');
  armar({ historial: NUM('Mes 8 · Semana 4'), track: D.track((d, e, m) => d === 6 && e === 3 ? { t: m.t } : m) }); assert.equal(cerrar().error, 'incompleta'); assert.equal(filas(ID, 'Historial').length, 1);
  armar({ historial: NUM('Mes 8 · Semana 4') }); AHORA = new Date(2026, 11, 27, 15).getTime(); assert.equal(cerrar().error, 'no_termino');
  AHORA = new Date(2027, 0, 13, 9).getTime(); assert.equal(cerrar().proxima.desde, '12/01/2027'); AHORA = new Date(2026, 11, 29, 15).getTime();
  assert.equal(post({ accion: 'cerrarSemana', desde: '22/12/2026', token: 'x'.repeat(30) }).error, 'not_found');
  assert.equal(get({ plan: 'nutriSemana', desde: '01/01/2020' }).error, 'sin_semana');
  ok('no cierra sin número, incompleta, antes de terminar o con otro token; saltea semanas enteras');
  // Corte en cualquier escritura: al repetir queda igual que sin corte, sin duplicar ni perder
  armar({ historial: NUM('Mes 8 · Semana 4') }); fallarEn = 999; cerrar(); const total = escrituras, bien = [filas(ID, 'Track'), filas(ID, 'Historial')];
  for (let k = 1; k <= total; k++) { armar({ historial: NUM('Mes 8 · Semana 4') }); fallarEn = k; const r1 = cerrar(); assert(!r1.ok || k > total - 1, 'corte ' + k); fallarEn = 0; assert.equal(cerrar().ok, true, 'corte ' + k); assert.deepEqual([filas(ID, 'Track'), filas(ID, 'Historial')], bien, 'corte ' + k); }
  ok(`corte simulado en cada una de las ${total} escrituras: al repetir queda bien`);
  armar({ historial: NUM('Mes 8 · Semana 4') }); rechazaNumero = true; assert.equal(cerrar().ok, true); assert.equal(fechas()[0], '29/12/2026'); rechazaNumero = false;
  aMedias(); LIBROS[ID].Track[1][2] = 'Café con tostadas';
  const g = get({ plan: 'nutri' }); assert.deepEqual([g.proxima.mes, g.proxima.sem, g.proxima.desde], [9, 1, '29/12/2026']);
  assert.equal(cerrar().ok, true); assert.equal(fechas()[0], '29/12/2026'); assert.equal(comidas()[0][2], 'Café con tostadas'); assert.equal(filas(ID, 'Historial').length, 29);
  ok('semana a medio cerrar (falla del 29/12): se termina, sin borrar lo que se cargó después');
  armar({ historial: NUM('Mes 8 · Semana 4'), track: D.track((d, e, m) => d === 5 && e === 3 ? null : m) });
  const c = { accion: 'comida', fecha: '27/12/2026', etapa: 'Cena' };
  assert.equal(post({ ...c, noComi: true, alcohol: true }).comida, 'No comí'); assert.deepEqual(comidas()[23].slice(2), ['No comí', '0', '0', '0', '0', '0', 'FALSE']);
  assert.equal(post({ accion: 'favorita', fecha: c.fecha, etapa: 'Cena' }).error, 'sin_revisar');
  assert.equal(post({ ...c, texto: 'Sopa' }).ok, true); assert.deepEqual(comidas()[23].slice(2, 5), ['Sopa', '', '']);
  assert.equal(post({ ...c, etapa: 'Almuerzo', noComi: true }).error, 'revisada');
  ok('"No comí": pone ceros, se corrige, no es favorita y no pisa lo revisado');
}
(async () => {
  reglas();
  const b = await chromium.launch(), errs = [], tipos = { '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };
  const nueva = async () => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true, serviceWorkers: 'block' }); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(t => { const R = Date; window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; }, AHORA);
    // Mismo origen (http) para que el logo se pueda dibujar en el PDF, como en la app publicada
    await p.route('https://app.prueba/**', r => { const f = path.join(A.RAIZ, new URL(r.request().url()).pathname); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: tipos[path.extname(f)] || 'text/plain' }) : r.abort(); });
    return p;
  };
  const foto = (p, x) => p.screenshot({ path: OUT + x + '.png' }), t = (p, s) => p.click(`#nutri-vista ${s}`);
  // Portal conectado al proxy real
  armar({ historial: NUM('Mes 8 · Semana 4'), track: D.track((d, e, m) => d === 5 && e === 3 ? null : m) });
  let p = await nueva();
  await p.route(/accounts\.google|gstatic|googleapis/, r => r.abort());
  await p.route(/script\.google\.com/, r => { const q = r.request(), res = q.method() === 'POST' ? ctx.doPost({ postData: { contents: q.postData() } }) : ctx.doGet({ parameter: Object.fromEntries(new URL(q.url()).searchParams) }); return r.fulfill({ contentType: 'application/json', body: res.s }); });
  await p.goto('https://app.prueba/index.html'); await p.waitForTimeout(300);
  await p.evaluate(tk => { _modoPortalCSS(); cargarPortalAlumno(tk); }, TOK); await p.waitForTimeout(900);
  await p.addStyleTag({ content: '#entrevista{display:none!important}' });
  await p.evaluate(() => abrirNutri(PORTAL_ID)); await p.waitForSelector('.nv-cs'); await foto(p, '1-falta');
  await t(p, '[data-nv="ir-comida"]'); await foto(p, '2-cargar'); await t(p, '[data-nv="no-comi"]');
  await p.waitForSelector('[data-nv="pdf"]'); await foto(p, '3-completa');
  let [dl] = await Promise.all([p.waitForEvent('download'), t(p, '[data-nv="pdf"]')]); assert.equal(dl.suggestedFilename(), 'Nutricion - Mes 8 Semana 4.pdf'); await dl.saveAs(OUT + 'resumen.pdf');
  await p.waitForSelector('[data-nv="cierre-abrir"]'); await foto(p, '4-comenzar');
  await t(p, '[data-nv="cierre-abrir"]'); await foto(p, '5-confirmar'); await t(p, '[data-nv="cierre-ok"]');
  await p.waitForFunction(() => /Mes 9 · Semana 1 · 29\/12 al 04\/01/.test(document.querySelector('#nutri-vista .pv-meta').textContent)); await p.waitForTimeout(100); await foto(p, '6-nueva');
  await t(p, '[data-k="semana"]'); await p.evaluate(() => { document.querySelector('#nutri-vista .nv-body').scrollTop = 1e5; }); await foto(p, '7-anteriores');
  [dl] = await Promise.all([p.waitForEvent('download'), t(p, '[data-d="22/12/2026"]')]); await dl.saveAs(OUT + 'resumen-historial.pdf'); assert.equal(dl.suggestedFilename(), 'Nutricion - Mes 8 Semana 4.pdf');
  ok('portal: falta → No comí → PDF → comenzar → semana nueva → bajar una anterior');
  // A medio cerrar: el alumno la termina desde un botón
  const hechas = [filas(ID, 'Track'), filas(ID, 'Historial')].map(f => f.map(r => r.slice())); aMedias();
  await p.evaluate(() => { cerrarNutri(); delete nutriCache[PORTAL_ID]; }); await p.waitForTimeout(300); await p.evaluate(() => abrirNutri(PORTAL_ID));
  await p.waitForSelector('.nv-cs [data-nv="cierre-ok"]'); await foto(p, '12-a-medias'); await t(p, '[data-nv="cierre-ok"]');
  await p.waitForFunction(() => /Mes 9 · Semana 1 · 29\/12 al 04\/01/.test(document.querySelector('#nutri-vista .pv-meta').textContent)); assert(hechas[0].length);
  ok('portal: botón para terminar de abrir la semana');
  await p.close();
  // Luca: pone el número (la pestaña Historial no existe todavía)
  const luca = async (tabs, ancho = 390) => { const q = await nueva(); await q.setViewportSize({ width: ancho, height: 844 }); const esc = await A.simularSheets(q, { planillas: { [ID]: tabs } });
    await A.abrirEntrenador(q, { alumnos: [{ id: 'a1', nombre: 'Alumno Prueba', tieneNutri: true, nutriDrive: LINK }] }); await q.evaluate(() => abrirNutri('a1')); await q.waitForSelector('.nv-alerta'); return [q, esc]; };
  const tab = (id, title, f) => ({ id, title, filas: f });
  let [q, esc] = await luca([tab(1, 'Track', D.track()), tab(2, 'Datos', DATOS)]); await foto(q, '8-luca-sin-numero');
  await t(q, '[data-nv="num-abrir"]'); await q.fill('[data-nv-campo="num-mes"]', '8'); await q.fill('[data-nv-campo="num-sem"]', '4'); await foto(q, '9-luca-numero'); await t(q, '[data-nv="num-ok"]');
  await q.waitForFunction(() => /Mes 8 · Semana 4/.test(document.querySelector('#nutri-vista .pv-meta').textContent));
  assert(esc.some(e => /addSheet/.test(e.cuerpo))); const w = JSON.parse(esc.find(e => /values:batchUpdate/.test(e.url)).cuerpo); assert.deepEqual(w.data[1], { range: "'Historial'!M1:N1", values: [['Semana en curso', 'Mes 8 · Semana 4']] }); await foto(q, '10-luca-completa'); await q.close();
  // Luca con el Historial que dejó el proxy
  for (const an of [390, 1366]) { [q] = await luca([tab(1, 'Track', filas(ID, 'Track')), tab(2, 'Datos', DATOS), tab(3, 'Historial', filas(ID, 'Historial'))], an); await t(q, '[data-k="semana"]'); assert.equal(await q.locator('.nv-hs').count(), 2);
    await q.evaluate(() => { document.querySelector('#nutri-vista .nv-body').scrollTop = 1e5; }); await foto(q, '11-luca-historial-' + an); await q.close(); }
  ok('Luca: pone el número (crea la pestaña) y ve las semanas anteriores');
  // Proxy viejo: todo como antes
  p = await nueva(); await A.abrirPortal(p, { alumno: { nombre: 'Alumno Prueba', estado: 'activo', nutriDrive: LINK }, asistencias: [], frases: [], pagos: [], nutri: true }, { nutri: { track: { hoja: 'Track', filas: D.track() }, datos: DATOS, hoy: '29/12/2026' } });
  await p.evaluate(() => abrirNutri(PORTAL_ID)); await p.waitForSelector('.nv-nota-top'); assert.equal(await p.locator('.nv-cs').count(), 0); ok('con el proxy viejo se ve como antes');
  await b.close(); assert.deepEqual(errs, []); console.log(`${n} pruebas bien, sin errores de JS`);
})().catch(e => { console.error(e); process.exit(1); });
