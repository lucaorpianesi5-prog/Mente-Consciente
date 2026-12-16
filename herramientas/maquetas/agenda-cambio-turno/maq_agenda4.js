// Agenda del alumno con la tira de días (opción A) + mejoras en la app de Luca. No toca index.html.
const fs = require('fs');
const { chromium } = require('playwright');
const A = require(__dirname + '/../../arnes.js');
const OUT = process.argv[2] || __dirname + '/capturas/ag4/';
fs.mkdirSync(OUT, { recursive: true });
const S = __dirname + '/';
const CSS_P = fs.readFileSync(__dirname + '/maqueta.js', 'utf8').match(/const CSS_P=`([\s\S]*?)`;/)[1];
const CSS_T = fs.readFileSync(S + 'maq_tabs.js', 'utf8').match(/const CSS = `([\s\S]*?)`;/)[1];
const CSS_3 = fs.readFileSync(S + 'maq_agenda3.js', 'utf8').match(/const CSS = CSS_P \+ CSS_T \+ `([\s\S]*?)`;/)[1];
const CSS_S = fs.readFileSync(S + 'maq_semana.js', 'utf8').match(/const CSS = CSS_P \+ CSS_T \+ `([\s\S]*?)`;/)[1];
const CSS = CSS_P + CSS_T + CSS_3 + CSS_S + `
.sa-d.mov{opacity:.4} .sa-d.mov b{text-decoration:line-through}
.sa-d.camb{border-style:dashed;border-color:var(--pd-verde)} .sa-d.camb i{color:var(--pd-verde)}
.sa-d.esp i{color:var(--pd-amber)}
.sa-mio.esp{background:color-mix(in srgb,var(--pd-amber) 10%,transparent);border-color:color-mix(in srgb,var(--pd-amber) 40%,transparent)}
.sa-mio.esp small{color:var(--pd-amber)}
.sa-mio.camb{border-style:dashed}
.sa-mio.mov{background:var(--pd-bg3);border-color:var(--pd-border2)} .sa-mio.mov b{text-decoration:line-through;color:var(--pd-text3)} .sa-mio.mov small{color:var(--pd-text3)}
.sa-mio .lnk{background:none;border:none;padding:0;color:var(--pd-text2);text-decoration:underline;font-size:0.72rem;font-weight:500}
.ag-avisar{margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--verde-bg,rgba(108,203,138,.1));border:1px solid color-mix(in srgb,var(--verde) 35%,transparent);font-size:0.78rem;color:var(--texto)}
.ag-avisar b{color:var(--verde)}
.ag-avisar p{margin:6px 0 8px;padding:8px 10px;border-radius:8px;background:var(--fondo,rgba(0,0,0,.2));font-size:0.74rem;color:var(--suave);font-style:italic}
.ag-avisar button{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:9px;border:none;background:#25D366;color:#06210f;font:inherit;font-size:0.78rem;font-weight:800}
.ag-avisar button svg{width:15px;height:15px}
.ag-vence{display:inline-block;margin-top:4px;font-size:0.7rem;font-weight:700;color:var(--amarillo)}
`;
const FECHA = () => { const fijo = new Date(2026, 11, 16, 10, 30).getTime(), D = Date; class F extends D { constructor(...a) { a.length ? super(...a) : super(fijo); } static now() { return fijo; } } window.Date = F; };
const FR = { Lunes: [[15, 20]], Martes: [[8, 10], [18, 20]], 'Miércoles': [[15, 20]], Jueves: [[18, 20]], Viernes: [[8, 10], [15, 20]] };
const OC = { Lunes: { 17: 1, 18: 2 }, Martes: { 8: 3, 9: 1, 18: 2, 19: 2 }, 'Miércoles': { 17: 1, 18: 1, 19: 1 }, Jueves: { 18: 4 }, Viernes: { 8: 3, 9: 1, 17: 1, 18: 2, 19: 1 } };
const hh = h => `${String(h).padStart(2, '0')}:00`;
const alumnos = [{ id: 'a0', nombre: 'Alumno A', dias: ['Martes', 'Jueves'], horario: 'Martes:18:00 - 19:00|Jueves:19:00 - 20:00', frecuencia: '2', diaPago: '10', monto: '30000', carpetaDrive: 'x', telefono: '1100000000' }];
let n = 1;
for (const [dia, hs] of Object.entries(OC)) for (const [h, c] of Object.entries(hs)) for (let i = 0; i < c; i++) { alumnos.push({ id: 'b' + n, nombre: 'Alumno ' + (n + 1), dias: [dia], horario: `${dia}:${hh(+h)} - ${hh(+h + 1)}`, frecuencia: String(1 + (n % 3)), diaPago: String(1 + (n % 27)), monto: '30000', carpetaDrive: 'x' }); n++; }

async function portal(b, tema) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(FECHA);
  await A.abrirPortal(p, { alumno: { nombre: 'Alumno A', horario: 'Martes:18:00 - 19:00|Jueves:19:00 - 20:00', dias: 'Martes|Jueves', frecuencia: '2', estado: 'activo', diaPago: '10', monto: '30000', fechaNac: '01/01/1990', estatura: '175', pesoInicial: '80', pesoActual: '78', entrevista: '{"fecha":"01/12/2026"}' }, asistencias: [['15/12/2026', 'asistencia'], ['10/12/2026', 'asistencia']], pagos: ['10/12/2026'], frases: ['x'], perfilEditable: true, version: '1.6' });
  await p.evaluate(t => { document.documentElement.dataset.tema = t; document.querySelectorAll('.ct-fest').forEach(x => x.remove()); _portalRepintar(); }, tema);
  await p.addStyleTag({ content: CSS });
  await p.evaluate(({ FR, OC }) => {
    const w = document.querySelector('.portal-wrap');
    const head = w.querySelector('.bq-head').outerHTML, prox = w.querySelector('.bq-prox').outerHTML, resto = [...w.children].slice(2).map(x => x.outerHTML).join('');
    const nav = t => `<nav class="pt-nav">${[['inicio', ic('home'), 'Inicio'], ['agenda', ic('cal'), 'Agenda'], ['registro', ic('leaf'), 'Registro'], ['perfil', '<span class="pt-av">AA</span>', 'Perfil']].map(([k, i, l]) => `<button class="${k === t ? 'on' : ''}${k === 'registro' ? ' off' : ''}">${i}${k === 'registro' ? '<span class="pt-pr">Pronto</span>' : ''}<span>${l}</span></button>`).join('')}</nav>`;
    const hora = h => `${String(h).padStart(2, '0')}:00`;
    const tit = `<div class="pt-tit"><h2>Tu semana</h2><small>13 al 19 de diciembre</small></div>`;
    // est: libre | pedido | ok ; online
    const tira = (sel, est, online) => {
      const D = [['Dom', 13], ['Lun', 14], ['Mar', 15], ['Mié', 16], ['Jue', 17], ['Vie', 18], ['Sáb', 19]];
      return `<div class="sa-tira">${D.map(([d, n]) => {
        let c = '', i = '';
        if (online) { if (n === 14 || n === 16) { c = ' toca hecho'; i = '✓'; } else if (n < 16) c = ' cerr'; }
        else {
          if (n === 15) { c = ' toca hecho'; i = '✓'; }
          else if (n === 17) { c = est === 'ok' ? ' toca mov' : est === 'pedido' ? ' toca esp' : ' toca'; i = est === 'pedido' ? '19 →' : '19'; }
          else if (n === 18 && est === 'ok') { c = ' toca camb'; i = '16'; }
          else if (n < 17 || n === 13 || n === 19) c = ' cerr';
        }
        return `<button class="sa-d${c}${n === 16 ? ' hoy' : ''}${n === sel ? ' sel' : ''}"><small>${d}</small><b>${n}</b><i>${i}</i></button>`;
      }).join('')}</div>`;
    };
    const slots = (d, sel) => { const hs = []; FR[d].forEach(([i, f]) => { for (let h = i; h < f; h++) hs.push(h); });
      return `<div class="ag-grid">${hs.map(h => { const tuyo = d === 'Jueves' && h === 19, lib = 4 - (OC[d][h] || 0);
        if (tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>tu turno</small></button>`;
        if (lib <= 0) return `<button class="ag-s lleno" disabled><b>${hora(h)}</b><small>completo</small></button>`;
        return `<button class="ag-s${lib === 1 ? ' poco' : ''}${sel === h ? ' on' : ''}"><b>${hora(h)}</b><small>${lib === 1 ? '1 lugar' : lib + ' lugares'}</small></button>`; }).join('')}</div>`; };
    const wa = `<button class="ag-wa">${ic('wa')}Escribirle</button>`;
    window._ag = {
      jue: () => tit + tira(17, 'libre') + `<div class="sa-det"><h4>Jueves 17</h4><p>Mañana</p>
        <div class="sa-mio"><div><b>De 19 a 20</b><small>Tu turno · Fuerza</small></div><button>Cambiar</button></div>
        <div class="sa-eti">Otros horarios ese día</div>${slots('Jueves')}</div>`,
      vie: () => tit + tira(18, 'libre') + `<div class="sa-det"><h4>Viernes 18</h4><p>No entrenás este día · tocá un horario con lugar para pasar un turno acá</p>
        <div class="sa-eti">Horarios con lugar</div>${slots('Viernes')}</div>`,
      pedido: () => tit + `<div class="ag-estado esp"><b>Pediste pasar el jueves de 19 a 20 al viernes de 16 a 17</b><small>Esperando que tu entrenador lo confirme. Hasta entonces, tu turno sigue siendo el jueves.</small><br><button class="lnk">Cancelar pedido</button></div>`
        + tira(17, 'pedido') + `<div class="sa-det"><h4>Jueves 17</h4><p>Mañana</p>
        <div class="sa-mio esp"><div><b>De 19 a 20</b><small>Pediste pasarlo al viernes de 16 a 17</small></div><button class="lnk">Cancelar</button></div>
        <p style="font-size:0.74rem;color:var(--pd-text3);margin:0">Mientras esperás la respuesta no podés pedir otro cambio.</p></div>`,
      ok: () => tit + `<div class="ag-estado ok"><b>✓ Cambio confirmado</b><small>Esta semana venís el viernes 18 de 16 a 17 en lugar del jueves. La que viene, tu horario de siempre.</small></div>`
        + tira(18, 'ok') + `<div class="sa-det"><h4>Viernes 18</h4><p>Pasado mañana</p>
        <div class="sa-mio camb"><div><b>De 16 a 17</b><small>Solo esta semana · en lugar del jueves</small></div></div>
        <div class="sa-eti">Otros horarios ese día</div>${slots('Viernes').replace('<b>16:00</b><small>4 lugares</small>', '<b>16:00</b><small>tu turno</small>').replace('class="ag-s"><b>16:00', 'class="ag-s tuyo" disabled><b>16:00')}</div>`,
      no: () => tit + `<div class="ag-estado no"><b>Tu entrenador no pudo confirmar el cambio</b><small>Seguís con tu turno del jueves de 19 a 20. Si necesitás otra opción, escribile.</small><br>${wa}</div>` + tira(17, 'libre')
        + `<div class="ag-estado no" style="margin-top:0"><b>Otro caso: tu pedido venció sin respuesta</b><small>El viernes de 16 a 17 pasó sin que tu entrenador lo confirme. Seguís con tu turno de siempre.</small><br>${wa}</div>`,
      online: () => `<div class="pt-tit"><h2>Tu semana</h2><small>Entrenás online, a tu ritmo · 3 días por semana</small></div>` + tira(16, '', true)
        + `<div class="sa-det"><h4>Miércoles 16 · hoy</h4><p>Vas 2 de 3 días esta semana</p><div class="sa-mio"><div><b>Terminaste el Día 2</b><small>Mes 2 · Semana 3</small></div></div>
        <p style="font-size:0.74rem;color:var(--pd-text3);margin:0">Cuando terminás un día de tu plan, tocá "Terminé el día" en Fuerza y aparece acá.</p></div>`,
      inicio: () => head + prox.replace(/<\/div>\s*$/, `<button type="button" class="ag-cambiar">${ic('cal')}Cambiar un turno de esta semana</button></div>`) + resto,
    };
    window._hoja = () => `<div class="ag-velo"></div><div class="ag-hoja"><div class="ag-asa"></div><h3>Cambiar un turno</h3>
      <p class="sub">Solo para esta semana: la que viene volvés a tu horario de siempre. Tu entrenador lo tiene que confirmar.</p>
      <div class="ag-eti">Turno que querés mover</div><div class="ag-mio"><button class="on">Jueves 17 · 19 a 20</button></div>
      <div class="ag-eti">A dónde</div><div class="ag-dia"><div>Viernes 18</div>${slots('Viernes', 16)}</div><div class="ag-dia"><div>Jueves 17</div>${slots('Jueves')}</div>
      <div class="ag-res"><s>Jueves 17 · 19 a 20</s> → <b>Viernes 18 · 16 a 17</b></div>
      <textarea class="ag-msg" placeholder="Mensaje para tu entrenador (opcional)">El jueves tengo que trabajar hasta tarde</textarea>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Pedir el cambio</button></div></div>`;
    window._ver = (k, t) => { w.innerHTML = _ag[k](); document.querySelectorAll('.pt-nav,.ag-velo,.ag-hoja').forEach(x => x.remove()); document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', nav(t || 'agenda')); window.scrollTo(0, 0); };
  }, { FR, OC });
  const shot = async nm => { await p.waitForTimeout(200); await p.screenshot({ path: OUT + 'p' + nm + '-' + tema + '.png' }); };
  await p.evaluate(() => _ver('jue')); await shot('1jueves');
  await p.evaluate(() => _ver('vie')); await shot('2viernes');
  await p.evaluate(() => { _ver('vie'); document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', _hoja()); }); await shot('3hoja');
  await p.evaluate(() => _ver('pedido')); await shot('4pedido');
  await p.evaluate(() => _ver('ok')); await shot('5ok');
  await p.evaluate(() => _ver('no')); await shot('6no');
  await p.evaluate(() => _ver('online')); await shot('7online');
  await p.evaluate(() => _ver('inicio', 'inicio')); await shot('8inicio');
  await p.close();
}

async function luca(b, tema) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  p.on('pageerror', e => { if (!/gis/.test(e.message)) console.log('ERR', e.message); });
  await p.addInitScript(FECHA);
  await A.simularSheets(p, { valores: {} });
  await A.abrirEntrenador(p, { alumnos, cobros: {}, cobrosNutri: {} });
  await p.evaluate(t => { document.documentElement.dataset.tema = t; }, tema);
  await p.addStyleTag({ content: CSS });
  await p.evaluate(() => {
    const orig = _rcAtender;
    window._estadoPed = 'pend';
    window._rcAtender = function (...a) {
      const h = orig(...a);
      const pend = `<div class="rc-item ag" style="align-items:flex-start;flex-wrap:wrap"><span class="dot" style="background:var(--f1);margin-top:6px"></span><div style="flex:1;min-width:0"><b>Alumno A · pide cambiar un turno</b>
        <div class="ag-cmb"><s>jue 17 · 19 a 20</s> → <em>vie 18 · 16 a 17</em></div><small style="display:block;margin-top:2px;color:var(--texto3)">Solo esta semana · quedan 3 lugares a esa hora</small>
        <span class="ag-vence">⏱ Respondé antes del viernes a las 16</span>
        <span class="ag-q">"El jueves tengo que trabajar hasta tarde"</span>
        <div class="ag-acc"><button class="rc-btn">No puede ser</button><button class="rc-btn ok" style="flex:2">Aceptar cambio</button></div></div></div>`;
      const ok = `<div class="rc-item ag" style="align-items:flex-start;flex-wrap:wrap"><span class="dot" style="background:var(--verde);margin-top:6px"></span><div style="flex:1;min-width:0"><b>Alumno A · cambio aceptado ✓</b>
        <div class="ag-cmb"><s>jue 17 · 19 a 20</s> → <em>vie 18 · 16 a 17</em></div>
        <div class="ag-avisar"><b>Avisale</b>, así se entera aunque no abra la app:<p>¡Hola! Listo, esta semana venís el viernes 18 de 16 a 17 en lugar del jueves. La que viene, tu horario de siempre 💪</p><button>${ic('wa')}Avisarle por WhatsApp</button></div>
        <small style="display:block;margin-top:6px;color:var(--texto3)">Quedó anotado en su Seguimiento · <u>Deshacer</u></small></div></div>`;
      return h.replace(/<h3>Para atender <small>(\d*)<\/small><\/h3>/, (m, c) => `<h3>Para atender <small>${(+c || 0) + 1}</small></h3>${window._estadoPed === 'ok' ? ok : pend}`).replace('<p class="rc-vacio">Nada pendiente ✓</p>', '');
    };
    for (const k of Object.keys(cobros)) delete cobros[k];
    renderDashboard();
  });
  await p.evaluate(() => showPage('dashboard')); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.rc-item.ag').scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + 'l1pedido-' + tema + '.png' });
  await p.evaluate(() => { _estadoPed = 'ok'; renderDashboard(); }); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.rc-item.ag').scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + 'l2avisar-' + tema + '.png' });
  // Seguimiento en la ficha (inyectado: el historial real tiene un bug aparte)
  await p.evaluate(() => {
    verAlumno('a0');
    const l = document.getElementById('perfil-historial'); const ht = document.getElementById('sg-hist-t'); if (ht) ht.innerHTML = '<span>Historial · 2</span>';
    l.innerHTML = `<div class="sg-e"><div class="sg-d"><b>16</b><small>dic</small></div><div class="sg-c"><div class="sg-tags"><span class="sg-tag" style="--c:var(--f1)"><i style="background:var(--f1)"></i>Cambio de turno</span></div><p>Esta semana: jueves 17 de 19 a 20 → viernes 18 de 16 a 17. Lo pidió desde el portal: "El jueves tengo que trabajar hasta tarde".</p></div><div class="sg-acc"></div></div>
      <div class="sg-e"><div class="sg-d"><b>15</b><small>dic</small></div><div class="sg-c"><div class="sg-tags"><span class="sg-tag buena"><i></i>Buena</span></div><p>Subió carga en sentadilla.</p></div><div class="sg-acc"></div></div>`;
    l.scrollIntoView({ block: 'center' });
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'l3seguimiento-' + tema + '.png' });
  await p.close();
}
(async () => { const b = await chromium.launch(); for (const t of ['nocturno', 'calma']) { await portal(b, t); await luca(b, t); } await b.close(); })();
