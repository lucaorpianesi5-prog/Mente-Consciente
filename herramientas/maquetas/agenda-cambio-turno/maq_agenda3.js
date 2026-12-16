// Maqueta completa de la Agenda (portal + app de Luca) con las decisiones del 16/12. No toca index.html.
const fs = require('fs');
const { chromium } = require('playwright');
const A = require(__dirname + '/../../arnes.js');
const OUT = process.argv[2] || __dirname + '/capturas/ag3/';
fs.mkdirSync(OUT, { recursive: true });
const src = fs.readFileSync(__dirname + '/maqueta.js', 'utf8');
const CSS_P = src.match(/const CSS_P=`([\s\S]*?)`;/)[1];
const tabsSrc = fs.readFileSync(__dirname + '/maq_tabs.js', 'utf8');
const CSS_T = tabsSrc.match(/const CSS = `([\s\S]*?)`;/)[1];
const CSS = CSS_P + CSS_T + `
.bq-inst{display:none!important}
.pt-dia .t s{color:var(--pd-text3)}
.pt-dia.mov{opacity:.55}
.pt-dia.camb{outline:1.5px dashed var(--pd-verde);outline-offset:-4px;border-radius:12px}
.pt-chip.esp{color:var(--pd-amber);border-color:color-mix(in srgb,var(--pd-amber) 45%,transparent)}
.pt-dia.desc{padding-top:7px;padding-bottom:7px}.pt-dia.desc .f b{font-size:0.85rem}
.ag-lug{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:14px;padding:12px 14px 6px}
.ag-lug h4{margin:0;font-size:0.9rem;color:var(--pd-text)}
.ag-lug p{margin:2px 0 12px;font-size:0.74rem;color:var(--pd-text3);line-height:1.4}
.ag-estado{margin-top:0}
.ag-estado.no{background:var(--pd-bg3);border:1px solid var(--pd-border2)}
.ag-estado.no b{color:var(--pd-text)}
.ag-wa{display:inline-flex;align-items:center;gap:5px;margin-top:7px;padding:6px 10px;border-radius:9px;border:1px solid var(--pd-border2);background:var(--pd-card);color:var(--pd-text);font:inherit;font-size:0.74rem;font-weight:600}
.ag-wa svg{width:14px;height:14px;color:#25D366}
.pt-nav .pt-pr{position:absolute;top:0;left:calc(50% + 4px);font-size:0.5rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:1px 4px;border-radius:5px;background:var(--pd-crema);color:#1d1a12}
.pt-dia .t .on{color:var(--pd-verde)}
/* App de Luca */
.ag-cmb{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.8rem;margin-top:3px;color:var(--texto)}
.ag-cmb s{color:var(--texto3)} .ag-cmb em{font-style:normal;color:var(--verde);font-weight:700}
.ag-q{display:block;margin-top:3px;font-size:0.74rem;color:var(--suave);font-style:italic}
.ag-acc{display:flex;gap:6px;margin-top:8px} .ag-acc .rc-btn{flex:1}
.ag-aviso{display:block;margin-top:5px;font-size:0.72rem;color:var(--amarillo);font-weight:600}
.turno-card.movido{opacity:.45} .turno-card.movido .turno-nombre{text-decoration:line-through}
.turno-card.cambio{outline:1.5px dashed var(--verde);outline-offset:-1px}
.turno-card .ag-tag{font-size:0.6rem;color:var(--verde);font-weight:700;white-space:nowrap}
.turno-card.movido .ag-tag{color:var(--texto3)}
.ag-tipo{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border-radius:11px;background:var(--pd-bg3);margin:4px 0 4px}
.ag-tipo button{padding:8px;border-radius:9px;border:none;background:none;color:var(--pd-text2);font:inherit;font-size:0.8rem;font-weight:600}
.ag-tipo button.on{background:var(--pd-card);color:var(--pd-text);box-shadow:0 1px 3px rgba(0,0,0,.25)}
.ag-otro{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:0.74rem;color:var(--pd-text3)}
.ag-otro input{width:90px;padding:6px 8px;border-radius:8px;border:1px solid var(--pd-border2);background:var(--pd-bg);color:var(--pd-text);font:inherit;font-size:0.8rem}
.ag-deshacer{margin-top:10px;padding:10px 12px;border-radius:11px;background:var(--pd-verde-dim);border:1px solid color-mix(in srgb,var(--pd-verde) 40%,transparent);font-size:0.78rem;color:var(--pd-text)}
.ag-deshacer b{color:var(--pd-verde)}
.ag-deshacer button{display:block;margin-top:6px;background:none;border:none;padding:0;color:var(--pd-text2);text-decoration:underline;font:inherit;font-size:0.74rem}
.hw-cupo{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:0.5px solid var(--pd-border)}
.hw-cupo b{font-size:0.86rem} .hw-cupo small{display:block;font-size:0.72rem;color:var(--pd-text3)}
.hw-step{display:flex;align-items:center;border:1px solid var(--pd-border2);border-radius:10px;overflow:hidden}
.hw-step button{width:34px;height:34px;background:var(--pd-bg3);border:none;color:var(--pd-verde);font-size:1.1rem;font-weight:700}
.hw-step span{width:38px;text-align:center;font-weight:800;font-size:1rem}
.hw-dia{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:0.5px solid var(--pd-border);flex-wrap:wrap}
.hw-dia>b{width:84px;font-size:0.84rem}
.hw-dia .fr{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:var(--pd-verde-dim);border:1px solid color-mix(in srgb,var(--pd-verde) 40%,transparent);color:var(--pd-verde);font-size:0.78rem;font-weight:700}
.hw-dia .fr i{font-style:normal;color:var(--pd-text3);font-weight:500}
.hw-dia .mas{padding:6px 10px;border-radius:999px;border:1px dashed var(--pd-border2);background:none;color:var(--pd-text3);font:inherit;font-size:0.76rem}
.hw-dia .no{font-size:0.78rem;color:var(--pd-text3);font-style:italic}
.hw-nota{font-size:0.74rem;color:var(--pd-text3);line-height:1.45;margin:12px 0 0}
`;
const FECHA = () => { const fijo = new Date(2026, 11, 16, 10, 30).getTime(), D = Date; class F extends D { constructor(...a) { a.length ? super(...a) : super(fijo); } static now() { return fijo; } } window.Date = F; };
const FRANJAS = { Lunes: [[15, 20]], Martes: [[8, 10], [18, 20]], 'Miércoles': [[15, 20]], Jueves: [[18, 20]], Viernes: [[8, 10], [15, 20]] };
// Ocupación real de la planilla (por hora de inicio, redondeado a 1 h), sin contar al Alumno A (martes 18 y jueves 19)
const OCUP = { Lunes: { 17: 1, 18: 2 }, Martes: { 8: 3, 9: 1, 18: 2, 19: 2 }, 'Miércoles': { 17: 1, 18: 1, 19: 1 }, Jueves: { 18: 4 }, Viernes: { 8: 3, 9: 1, 17: 1, 18: 2, 19: 1 } };
const CUPO = 4;
const hh = h => `${String(h).padStart(2, '0')}:00`;
// Alumnos inventados para la app de Luca, con esa ocupación
const alumnos = [{ id: 'a0', nombre: 'Alumno A', dias: ['Martes', 'Jueves'], horario: 'Martes:18:00 - 19:00|Jueves:19:00 - 20:00', frecuencia: '2', diaPago: '10', monto: '30000', carpetaDrive: 'x', portalToken: 't0' }];
let n = 1;
for (const [dia, hs] of Object.entries(OCUP)) for (const [h, c] of Object.entries(hs)) for (let i = 0; i < c; i++) {
  alumnos.push({ id: 'b' + n, nombre: 'Alumno ' + (n + 1), dias: [dia], horario: `${dia}:${hh(+h)} - ${hh(+h + 1)}`, frecuencia: String(1 + (n % 3)), diaPago: String(1 + (n % 27)), monto: '30000', carpetaDrive: 'x' }); n++;
}
alumnos.push({ id: 'e1', nombre: 'Alumno 13 h', dias: ['Lunes', 'Miércoles', 'Viernes'], horario: 'Lunes:13:00 - 14:00|Miércoles:13:00 - 14:00|Viernes:13:00 - 14:00', frecuencia: '3', diaPago: '5', monto: '30000', carpetaDrive: 'x' });

async function portal(b, tema) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(FECHA);
  await A.abrirPortal(p, { alumno: { nombre: 'Alumno A', horario: 'Martes:18:00 - 19:00|Jueves:19:00 - 20:00', dias: 'Martes|Jueves', frecuencia: '2', monto: '30000', estado: 'activo', diaPago: '10', fechaNac: '01/01/1990', estatura: '175', pesoInicial: '80', pesoActual: '78', entrevista: '{"fecha":"01/12/2026"}' }, asistencias: [['15/12/2026', 'asistencia'], ['10/12/2026', 'asistencia'], ['08/12/2026', 'asistencia']], pagos: ['10/12/2026'], frases: ['Paso a paso.'], perfilEditable: true, planPortal: true, version: '1.6' });
  await p.evaluate(t => { document.documentElement.dataset.tema = t; document.querySelectorAll('.ct-fest').forEach(x => x.remove()); _portalRepintar(); }, tema);
  await p.addStyleTag({ content: CSS });
  await p.evaluate(({ OCUP, FRANJAS, CUPO }) => {
    const w = document.querySelector('.portal-wrap');
    const head = w.querySelector('.bq-head').outerHTML, prox = w.querySelector('.bq-prox').outerHTML, resto = [...w.children].slice(2).map(x => x.outerHTML).join('');
    const nav = t => `<nav class="pt-nav">${[['inicio', ic('home'), 'Inicio'], ['agenda', ic('cal'), 'Agenda'], ['registro', ic('leaf'), 'Registro'], ['perfil', '<span class="pt-av">AA</span>', 'Perfil']].map(([k, i, l]) => `<button class="${k === t ? 'on' : ''}">${i}${k === 'registro' ? '<span class="pt-pr">Pronto</span>' : ''}<span>${l}</span></button>`).join('')}</nav>`;
    const hora = h => `${String(h).padStart(2, '0')}:00`;
    const semana = (est, online) => {
      const filas = [['Dom', 13, ''], ['Lun', 14, ''], ['Mar', 15, 18], ['Mié', 16, ''], ['Jue', 17, 19], ['Vie', 18, ''], ['Sáb', 19, '']];
      return filas.map(([d, n, h]) => {
        let cls = n === 16 ? 'hoy' : '', t = 'Descanso', chip = '';
        if (online) {
          const hizo = { 14: 'Día 1', 16: 'Día 2' }[n];
          if (hizo) { t = `Terminaste el ${hizo}`; chip = '<span class="pt-chip ok">✓</span>'; } else { t = n > 16 ? '—' : 'Sin entrenar'; cls += ' desc'; }
          if (n === 16) chip = '<span class="pt-chip ok">✓ Hoy</span>';
          return `<div class="pt-dia ${cls}"><div class="f"><small>${d}</small><b>${n}</b></div><div class="t">${t}</div>${chip}</div>`;
        }
        if (h) { t = `Entrenás de ${h} a ${h + 1}`; chip = n === 15 ? '<span class="pt-chip ok">✓ Entrenaste</span>' : '<span class="pt-chip">Próximo</span>'; } else cls += ' desc';
        if (n === 16) chip = '<span class="pt-chip">Hoy</span>';
        if (n === 17 && est === 'pedido') { t = `Entrenás de 19 a 20<small>Pediste pasarlo al viernes de 16 a 17</small>`; chip = '<span class="pt-chip esp">Esperando</span>'; }
        if (n === 17 && est === 'ok') { cls = 'mov'; t = `<s>Entrenás de 19 a 20</s><small>Movido al viernes</small>`; chip = ''; }
        if (n === 18 && est === 'ok') { cls = 'camb'; t = `Entrenás de 16 a 17<small class="on">Solo esta semana</small>`; chip = '<span class="pt-chip">Próximo</span>'; }
        return `<div class="pt-dia ${cls}"><div class="f"><small>${d}</small><b>${n}</b></div><div class="t">${t}</div>${chip}</div>`;
      }).join('');
    };
    const dias = [['Jueves', 17], ['Viernes', 18]];
    const grilla = sel => dias.map(([d, num]) => {
      const hs = []; FRANJAS[d].forEach(([i, f]) => { for (let h = i; h < f; h++) hs.push(h); });
      return `<div class="ag-dia"><div>${d} ${num}</div><div class="ag-grid">${hs.map(h => {
        const tuyo = d === 'Jueves' && h === 19, lib = CUPO - (OCUP[d][h] || 0), on = sel && d === 'Viernes' && h === 16;
        if (tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>tu turno</small></button>`;
        if (lib <= 0) return `<button class="ag-s lleno" disabled><b>${hora(h)}</b><small>completo</small></button>`;
        return `<button class="ag-s${lib === 1 ? ' poco' : ''}${on ? ' on' : ''}"><b>${hora(h)}</b><small>${lib === 1 ? '1 lugar' : lib + ' lugares'}</small></button>`;
      }).join('')}</div></div>`;
    }).join('');
    const lugares = dis => `<div class="ag-lug"${dis ? ' style="opacity:.5"' : ''}><h4>Lugares esta semana</h4><p>${dis ? 'Ya tenés un pedido esperando: cuando tu entrenador responda vas a poder pedir otro.' : 'Si necesitás cambiar un turno, tocá un horario con lugar. Se pide con 24 h de anticipación y solo para esta semana.'}</p>${grilla(false)}</div>`;
    const tit = `<div class="pt-tit"><h2>Tu semana</h2><small>13 al 19 de diciembre</small></div>`;
    const wa = `<button class="ag-wa">${ic('wa')}Escribirle</button>`;
    window._ag = {
      agenda: () => tit + `<div class="pt-sem">${semana('libre')}</div>` + lugares(false),
      pedido: () => tit + `<div class="ag-estado esp"><b>Pediste pasar el jueves de 19 a 20 al viernes de 16 a 17</b><small>Esperando que tu entrenador lo confirme. Hasta entonces, tu turno sigue siendo el jueves.</small><br><button class="lnk">Cancelar pedido</button></div><div class="pt-sem">${semana('pedido')}</div>` + lugares(true),
      ok: () => tit + `<div class="ag-estado ok"><b>✓ Cambio confirmado</b><small>Esta semana venís el viernes 18 de 16 a 17 en lugar del jueves. La que viene, tu horario de siempre.</small></div><div class="pt-sem">${semana('ok')}</div>` + lugares(false),
      no: () => tit + `<div class="ag-estado no"><b>Tu entrenador no pudo confirmar el cambio</b><small>Seguís con tu turno del jueves de 19 a 20. Si necesitás otra opción, escribile.</small><br>${wa}</div>`
        + `<div class="ag-estado no"><b>Tu pedido venció sin respuesta</b><small>El viernes de 16 a 17 ya pasó sin que tu entrenador lo confirme. Seguís con tu turno de siempre.</small><br>${wa}</div><div class="pt-sem">${semana('libre')}</div>`,
      online: () => `<div class="pt-tit"><h2>Tu semana</h2><small>Entrenás online, a tu ritmo · 3 días por semana</small></div><div class="pt-sem">${semana('', true)}</div>`
        + `<div class="pt-pronto">${ic('sprout')}<div><b>Vas 2 de 3 días</b>Cuando terminás un día de tu plan, tocá "Terminé el día" en Fuerza y aparece acá.</div></div>`,
      inicio: () => head + prox.replace(/<\/div>\s*$/, `<button type="button" class="ag-cambiar">${ic('cal')}Cambiar un turno de esta semana</button></div>`) + resto,
      registro: () => `<div class="pt-tit"><h2>¿Cómo venís?</h2><small>Una vez por semana · menos de un minuto · lo ve solo tu entrenador</small></div>
        <div class="pt-pronto">${ic('leaf')}<div><b>Tu registro semanal<span class="pt-badge">Próximamente</span></b>Muy pronto vas a poder contarle a tu entrenador cómo venís de energía, sueño, estrés y ánimo, y si te molesta algo. Así ajusta tu plan a tu semana.</div></div>
        <div class="pt-reg">${['Energía', 'Sueño', 'Estrés', 'Ánimo', '¿Cómo está tu cuerpo?'].map(q => `<div class="pt-q"><span>${q}</span><div class="pt-caras">${['😣', '🙁', '😐', '🙂', '😄'].map(c => `<i>${c}</i>`).join('')}</div></div>`).join('')}</div>`,
    };
    window._hoja = () => `<div class="ag-velo"></div><div class="ag-hoja"><div class="ag-asa"></div><h3>Cambiar un turno</h3>
      <p class="sub">Solo para esta semana: la que viene volvés a tu horario de siempre. Tu entrenador lo tiene que confirmar.</p>
      <div class="ag-eti">Turno que querés mover</div><div class="ag-mio"><button class="on">Jueves 17 · 19 a 20</button></div>
      <div class="ag-eti">A dónde</div>${grilla(true)}
      <div class="ag-res"><s>Jueves 17 · 19 a 20</s> → <b>Viernes 18 · 16 a 17</b></div>
      <textarea class="ag-msg" placeholder="Mensaje para tu entrenador (opcional)">El jueves tengo que trabajar hasta tarde</textarea>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Pedir el cambio</button></div></div>`;
    window._ver = (k, t) => { w.innerHTML = _ag[k](); document.querySelectorAll('.pt-nav,.ag-velo,.ag-hoja').forEach(x => x.remove()); document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', nav(t)); window.scrollTo(0, 0); };
  }, { OCUP, FRANJAS, CUPO });
  const shot = async nm => { await p.waitForTimeout(200); await p.screenshot({ path: OUT + 'p' + nm + '-' + tema + '.png' }); };
  await p.evaluate(() => _ver('agenda', 'agenda')); await shot('1agenda');
  await p.evaluate(() => window.scrollTo(0, 1e6)); await shot('1agenda-abajo');
  await p.evaluate(() => { window.scrollTo(0, 0); document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', _hoja()); }); await shot('2hoja');
  await p.evaluate(() => _ver('pedido', 'agenda')); await shot('3pedido');
  await p.evaluate(() => _ver('ok', 'agenda')); await shot('4ok');
  await p.evaluate(() => _ver('no', 'agenda')); await shot('5no');
  await p.evaluate(() => _ver('online', 'agenda')); await shot('6online');
  await p.evaluate(() => _ver('inicio', 'inicio')); await shot('7inicio');
  await p.evaluate(() => _ver('registro', 'registro')); await shot('8registro');
  console.log('portal', tema, err);
  await p.close();
}

async function luca(b, tema) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
  const err = []; p.on('pageerror', e => { if (!/gis/.test(e.message)) err.push(e.message); });
  await p.addInitScript(FECHA);
  await A.simularSheets(p, { valores: {} });
  await A.abrirEntrenador(p, { alumnos, cobros: {}, cobrosNutri: {} });
  await p.evaluate(t => { document.documentElement.dataset.tema = t; }, tema);
  await p.addStyleTag({ content: CSS });
  // Resumen → Para atender
  await p.evaluate(() => {
    const orig = _rcAtender;
    window._rcAtender = function (...a) {
      const h = orig(...a);
      const item = (full) => `<div class="rc-item ag" style="align-items:flex-start;flex-wrap:wrap"><span class="dot" style="background:var(--f1);margin-top:6px"></span><div style="flex:1;min-width:0"><b>Alumno A · pide cambiar un turno</b>
        <div class="ag-cmb"><s>jue 17 · 19 a 20</s> → <em>vie 18 · 16 a 17</em></div><small style="display:block;margin-top:2px;color:var(--texto3)">Solo esta semana · ${full ? '' : 'quedan 3 lugares a esa hora'}</small>
        ${full ? '<span class="ag-aviso">⚠ Ese horario ya tiene 4 de 4: si aceptás, quedan 5</span>' : ''}
        <span class="ag-q">"El jueves tengo que trabajar hasta tarde"</span>
        <div class="ag-acc"><button class="rc-btn">No puede ser</button><button class="rc-btn ok" style="flex:2">Aceptar cambio</button></div></div></div>`;
      return h.replace(/<h3>Para atender <small>(\d*)<\/small><\/h3>/, (m, c) => `<h3>Para atender <small>${(+c || 0) + 2}</small></h3>${item(false)}`).replace('<p class="rc-vacio">Nada pendiente ✓</p>', '');
    };
    for (const k of Object.keys(cobros)) delete cobros[k];
    renderDashboard();
  });
  await p.evaluate(() => showPage('dashboard')); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.rc-item.ag').scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + 'l1resumen-' + tema + '.png' });
  // Variante: horario completo
  await p.evaluate(() => { const it = document.querySelector('.rc-item.ag'); it.querySelector('small').textContent = 'Solo esta semana'; it.querySelector('.ag-cmb em').textContent = 'vie 18 · 18 a 19'; it.querySelector('.ag-q').insertAdjacentHTML('beforebegin', '<span class="ag-aviso">⚠ Se llenó mientras esperaba: ese horario ya tiene 4 de 4. Si aceptás, quedan 5.</span>'); });
  await p.evaluate(() => document.querySelector('.rc-item.ag').scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + 'l1resumen-lleno-' + tema + '.png' });
  // Agenda con el cambio aceptado
  await p.evaluate(() => showPage('agenda')); await p.waitForTimeout(300);
  await p.evaluate(() => {
    const jue = document.querySelector('.dia-body[data-dia="Jueves"] .turno-card[data-id="a0"]');
    jue.classList.add('movido'); jue.querySelector('.turno-fin').innerHTML = '<span class="ag-tag">→ vie</span>';
    const vie = document.querySelector('.dia-body[data-dia="Viernes"]');
    const nuevo = jue.cloneNode(true); nuevo.className = 'turno-card freq-2 cambio';
    nuevo.querySelector('.turno-hora').textContent = '16:00';
    nuevo.querySelector('.turno-fin').innerHTML = '<span class="ag-tag">esta semana</span>';
    const ref = [...vie.querySelectorAll('.turno-card')].find(c => parseInt(c.querySelector('.turno-hora').textContent) > 16);
    vie.insertBefore(nuevo, ref);
    const c = vie.parentElement.querySelector('.dia-count'); c.textContent = +c.textContent + 1;
    const c2 = document.querySelector('.dia-body[data-dia="Jueves"]').parentElement.querySelector('.dia-count'); c2.textContent = +c2.textContent - 1;
    const col=document.querySelector('.dia-body[data-dia="Jueves"]').parentElement; col.scrollIntoView({ block: 'start', inline:'start' }); window.scrollBy(0, -70); let sc=col.parentElement; while(sc && sc.scrollWidth<=sc.clientWidth) sc=sc.parentElement; if(sc) sc.scrollLeft=col.offsetLeft-8;
  });
  await p.waitForTimeout(150);
  await p.screenshot({ path: OUT + 'l2agenda-' + tema + '.png' });
  // Tocar el turno movido → ventana con "Deshacer"
  await p.evaluate(() => {
    abrirQuickAgenda('a0', 'Viernes');
    const body = document.querySelector('#modal-agenda-quick .modal-body');
    body.insertAdjacentHTML('afterbegin', `<div class="ct-ov" style="position:static;background:none;display:block"><div class="ag-deshacer"><b>Esta semana: viernes 18 de 16 a 17</b> (en lugar del jueves de 19 a 20), lo pidió desde su portal.<button>Deshacer el cambio</button></div></div>`);
  });
  await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + 'l3deshacer-' + tema + '.png' });
  // Mover vos un turno solo esta semana
  await p.evaluate(({ FRANJAS, OCUP, CUPO }) => {
    cerrarModal('modal-agenda-quick');
    const hora = h => `${String(h).padStart(2, '0')}:00`;
    const dias = [['Jueves', 17], ['Viernes', 18]];
    const grilla = dias.map(([d, num]) => {
      const hs = []; FRANJAS[d].forEach(([i, f]) => { for (let h = i; h < f; h++) hs.push(h); });
      return `<div class="ag-dia"><div>${d} ${num}</div><div class="ag-grid">${hs.map(h => {
        const tuyo = d === 'Jueves' && h === 19, oc = OCUP[d][h] || 0, lib = CUPO - oc, on = d === 'Viernes' && h === 17;
        if (tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>su turno</small></button>`;
        return `<button class="ag-s${lib <= 0 ? ' lleno' : lib === 1 ? ' poco' : ''}${on ? ' on' : ''}"><b>${hora(h)}</b><small>${oc} de ${CUPO}</small></button>`;
      }).join('')}</div></div>`;
    }).join('');
    document.body.insertAdjacentHTML('beforeend', `<div class="ct-ov"><div class="ag-hoja"><div class="ag-asa"></div><h3>Alumno A</h3>
      <div class="ag-tipo"><button>Siempre</button><button class="on">Solo esta semana</button></div>
      <p class="sub">Mueve una clase de esta semana. Su horario de siempre no cambia, y lo ve en su portal.</p>
      <div class="ag-eti">Turno que movés</div><div class="ag-mio"><button class="on">Jueves 17 · 19 a 20</button></div>
      <div class="ag-eti">A dónde</div>${grilla}
      <div class="ag-otro">Otro horario (fuera de tus franjas): <input placeholder="ej: 13:00"/></div>
      <div class="ag-res"><s>Jueves 17 · 19 a 20</s> → <b>Viernes 18 · 17 a 18</b></div>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Mover esta semana</button></div></div></div>`);
  }, { FRANJAS, OCUP, CUPO });
  await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + 'l4mover-' + tema + '.png' });
  // Horarios de trabajo (Mi perfil → Gestión)
  await p.evaluate(({ FRANJAS, CUPO }) => {
    document.querySelectorAll('.ct-ov').forEach(x => x.remove());
    _yoPleg.gestion = true; showPage('yo');
    const g = [...document.querySelectorAll('.yo-pleg-c button.yo-dato')].find(x => x.textContent.includes('Exportar'));
    g.insertAdjacentHTML('beforebegin', `<button type="button" class="yo-dato destacado">${ic('cal')}<span>Horarios de trabajo</span><small>4 por turno</small>${ic('chev', 'i chev')}</button>`);
    const D = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    document.body.insertAdjacentHTML('beforeend', `<div class="ct-ov"><div class="ag-hoja"><div class="ag-asa"></div><h3>Horarios de trabajo</h3>
      <p class="sub">Los turnos son de 1 hora. Tus alumnos solo pueden pedir cambios a estos horarios y ven cuántos lugares quedan (nunca quiénes van).</p>
      <div class="hw-cupo"><div><b>Lugares por turno</b><small>Máximo de alumnos a la misma hora</small></div><div class="hw-step"><button>−</button><span>${CUPO}</span><button>+</button></div></div>
      ${D.map(d => `<div class="hw-dia"><b>${d}</b>${(FRANJAS[d] || []).map(([i, f]) => `<span class="fr">${i} a ${f} <i>✕</i></span>`).join('') || '<span class="no">No trabajo</span>'}<button class="mas">+ franja</button></div>`).join('')}
      <p class="hw-nota">Los turnos que ya tenés fuera de estas franjas (por ejemplo a las 13) siguen igual: no se ofrecen a nadie y vos los movés desde tu Agenda.</p>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Guardar</button></div></div></div>`);
  }, { FRANJAS, CUPO });
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'l5horarios-' + tema + '.png' });
  console.log('luca', tema, err);
  await p.close();
}
(async () => {
  const b = await chromium.launch();
  for (const t of ['nocturno', 'calma']) { await portal(b, t); await luca(b, t); }
  await b.close();
})();
