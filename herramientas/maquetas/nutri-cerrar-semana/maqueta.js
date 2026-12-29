// Pantallas: abre la app real con datos inventados y le inyecta lo nuevo encima. node maqueta.js
const { chromium } = require('playwright');
const A = require('../../arnes.js'), D = require('./datos.js');
const LINK = 'https://docs.google.com/spreadsheets/d/PLANILLA_DE_PRUEBA_0123456789/edit#gid=1';
const CSS = `
#entrevista{display:none!important}
.cs{background:var(--pd-card);border:1px solid var(--pd-border2);border-radius:14px;padding:13px 14px}
.cs.ok{border-color:color-mix(in srgb,var(--pd-verde) 55%,transparent)}
.cs b.t{display:block;font-size:.95rem}.cs p{margin:2px 0 0;font-size:.76rem;color:var(--pd-text2);line-height:1.45}
.cs .nv-bt{width:100%;margin-top:11px}.cs-l{border-top:1px solid var(--pd-border);margin-top:10px}
.cs-f{display:flex;align-items:center;gap:8px;width:100%;padding:9px 0;border:none;border-bottom:1px solid var(--pd-border);background:none;font:inherit;color:var(--pd-text);font-size:.79rem;text-align:left}
.cs-f:last-child{border-bottom:none;padding-bottom:0}.cs-f span{flex:1}.cs-f em{font-style:normal;font-size:.72rem;font-weight:700;color:var(--pd-verde)}.cs-f.l em{color:var(--pd-text3);font-weight:600}
.cs-nc{display:block;margin:9px auto 0;background:none;border:none;font:inherit;font-size:.78rem;font-weight:600;color:var(--pd-text2);padding:6px 10px;text-decoration:underline;text-underline-offset:3px}
.cs-h{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--pd-border)}.cs-h:first-of-type{border-top:none}.cs-h div{flex:1;font-size:.82rem;font-weight:700}.cs-h small{display:block;font-weight:400;font-size:.7rem;color:var(--pd-text2)}
.cs-h button{border:1px solid var(--pd-border2);background:var(--pd-card2);color:var(--pd-text);border-radius:10px;font:inherit;font-size:.74rem;font-weight:700;padding:9px 13px}
.cs-r{font-size:.82rem;color:var(--pd-text2);line-height:1.5;margin:0}.cs-r b{color:var(--pd-text)}`;
const HIST = (l, primero) => `<div class="nv-card"><div class="nv-eti">Semanas anteriores</div>${[...(primero ? [['Mes 8 · Semana 4', '22/12 al 28/12', '1.914']] : []), ['Mes 8 · Semana 3', '15/12 al 21/12', '2.105'], ['Mes 8 · Semana 2', '08/12 al 14/12', '2.040'], ['Mes 8 · Semana 1', '01/12 al 07/12', '1.985']].map(x => `<div class="cs-h"><div>${x[0]}<small>${x[1]} · ${x[2]} kcal por día</small></div><button>PDF</button></div>`).join('')}</div>`;
const DESC = '<div class="cs ok"><b class="t">¡Semana completa!</b><p>Luca ya revisó todas tus comidas. Descargá el resumen y después arrancás la próxima.</p><button class="nv-bt pri">Descargar resumen (PDF)</button></div>';
const SIG = '<div class="cs ok"><b class="t">Resumen descargado</b><p>Guardalo en tu celu. Ya podés arrancar la semana que sigue.</p><button class="nv-bt pri">Comenzar Mes 9 · Semana 1<br><span style="font-weight:500;font-size:.72rem">martes 29/12 al lunes 04/01</span></button><button class="cs-nc" style="margin-bottom:-6px">Descargar de nuevo</button></div>';
const poner = (page, o) => page.evaluate(o => {
  if (!document.getElementById('cs-css')) { const s = document.createElement('style'); s.id = 'cs-css'; s.textContent = o.CSS; document.head.append(s); }
  const v = document.getElementById('nutri-vista'), b = v.querySelector('.nv-body');
  v.querySelector('.nv-nota-top')?.remove();
  if (o.meta) v.querySelector('.pv-meta').textContent = o.meta;
  if (o.quitar) b.querySelector(o.quitar)?.remove();
  if (o.arriba) b.insertAdjacentHTML('afterbegin', o.arriba);
  if (o.trasTira) b.querySelector('.nv-tira').insertAdjacentHTML('afterend', o.trasTira);
  if (o.abajo) b.insertAdjacentHTML('beforeend', o.abajo);
  if (o.noComi) b.querySelector('.nv-com.abierta .nv-fila').insertAdjacentHTML('afterend', '<button class="cs-nc">No comí nada</button>');
  if (o.hoja) v.querySelector('.nv-col').insertAdjacentHTML('beforeend', o.hoja);
  if (o.bajar) b.scrollTop = 99999;
}, { CSS, ...o });
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all(['nocturno', 'calma'].map(async tema => {
    const nueva = async () => { const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message)); return p; };
    const foto = async (p, n) => { await p.waitForTimeout(250); await p.screenshot({ path: `${__dirname}/capturas/${n}-${tema}.png` }); };
    const portal = async (track, hoy) => {
      const p = await nueva();
      await A.abrirPortal(p, { alumno: { nombre: 'Alumno Prueba', dias: 'Lunes|Miércoles', horario: 'Lunes:18:00|Miércoles:18:00', frecuencia: '2', estado: 'activo', nutriDrive: LINK }, asistencias: [], frases: [], pagos: [], perfilEditable: true, planPortal: true, nutri: true, favoritas: true, version: '1.8' }, { nutri: { track: { hoja: 'Track', filas: track }, datos: D.datos, favoritas: [], hoy } });
      await p.evaluate(t => { document.documentElement.dataset.tema = t; abrirNutri(PORTAL_ID); }, tema); await p.waitForTimeout(500); return p;
    };
    // 1 · faltan cosas: cena del domingo sin cargar; dos del lunes sin macros
    const falta = D.track((d, e, m) => d === 5 && e === 3 ? null : d === 6 && e > 1 ? { t: m.t } : m);
    const META = 'Mes 8 · Semana 4 · 22/12 al 28/12';
    let p = await portal(falta, '29/12/2026');
    await poner(p, { meta: META, trasTira: '<div class="cs"><b class="t">Para cerrar la semana faltan 3 comidas</b><div class="cs-l"><button class="cs-f"><span>Domingo 27/12 · Cena</span><em>Cargar ›</em></button><div class="cs-f l"><span>Lunes 28/12 · Merienda</span><em>La revisa Luca</em></div><div class="cs-f l"><span>Lunes 28/12 · Cena</span><em>La revisa Luca</em></div></div></div>' });
    await foto(p, '1-falta');
    await p.evaluate(() => { nutriVista.dia = '27/12/2026'; nutriVista.abierta = '27/12/2026|Cena'; nutriRender(); });
    await poner(p, { meta: META, noComi: true, bajar: true }); await foto(p, '2-no-comi'); await p.close();
    p = await portal(D.track(), '29/12/2026');
    await poner(p, { meta: META, trasTira: DESC }); await foto(p, '3-completa');
    await p.evaluate(() => nutriRender()); await poner(p, { meta: META, trasTira: SIG }); await foto(p, '4-comenzar');
    await poner(p, { hoja: '<div class="nv-velo"></div><div class="nv-hoja"><div class="nv-hd"><b>¿Comenzar Mes 9 · Semana 1?</b></div><p class="cs-r">Va del <b>martes 29/12</b> al <b>lunes 04/01</b>, con las comidas vacías para cargar.</p><p class="cs-r">La semana del 22/12 al 28/12 queda guardada en <b>Mi semana → Semanas anteriores</b>. Ya no se puede modificar.</p><button class="nv-bt pri" style="flex:none">Comenzar semana</button><button class="nv-bt sec" style="flex:none">Todavía no</button></div>' });
    await foto(p, '5-confirmar'); await p.close();
    const nuevas = ['29/12/2026', '30/12/2026', '31/12/2026', '01/01/2027', '02/01/2027', '03/01/2027', '04/01/2027'].map(f => [f, [0, 0, 0, 0]]);
    p = await portal(D.track(() => null, nuevas), '29/12/2026');
    const M9 = 'Mes 9 · Semana 1 · 29/12 al 04/01';
    await poner(p, { meta: M9 }); await foto(p, '6-nueva');
    await p.evaluate(() => { nutriVista.tab = 'semana'; nutriRender(); }); await poner(p, { meta: M9, abajo: HIST('', true), quitar: '.nv-card:last-child', bajar: true }); await foto(p, '7-anteriores'); await p.close();
    // Luca
    const luca = async track => { const q = await nueva();
      await q.addInitScript(() => { const R = Date, t = new R(2026, 11, 29, 15).getTime(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; });
      await A.simularSheets(q, { planillas: { PLANILLA_DE_PRUEBA_0123456789: [{ id: 1, title: 'Track', filas: track }, { id: 2, title: 'Datos', filas: D.datos }] } });
      await A.abrirEntrenador(q, { alumnos: [{ id: 'a1', nombre: 'Alumno Prueba', tieneNutri: true, nutriDrive: LINK }] });
      await q.evaluate(t => { document.documentElement.dataset.tema = t; abrirNutri('a1'); }, tema); await q.waitForTimeout(700); return q; };
    p = await luca(D.track());
    await poner(p, { meta: META, quitar: '.nv-alerta', arriba: '<div class="nv-alerta ok"><span class="n">✓</span><div><b>Semana completa</b><small>El alumno ya puede descargar el resumen y comenzar Mes 9 · Semana 1</small></div></div>' }); await foto(p, '8-luca');
    await p.evaluate(() => { nutriVista.tab = 'semana'; nutriRender(); });
    await poner(p, { meta: META, abajo: '<div class="nv-card"><div class="nv-eti">Semana en curso</div><div class="cs-h"><div>Mes 8 · Semana 4<small>22/12 al 28/12 · completa</small></div><button>Corregir n.º</button><button>PDF</button></div></div>' + HIST('') , bajar: true }); await foto(p, '9-luca-semana'); await p.close();
  }));
  // Láminas con títulos
  const lam = async (n, xs, w = 390, ext = '-nocturno') => { const p = await b.newPage({ viewport: { width: xs.length * (w + 28) + 28, height: 700 }, deviceScaleFactor: 1.5 });
    require('fs').writeFileSync(__dirname + '/_l.html', `<body style="margin:0;background:#dfe4df;font:600 19px Sora,system-ui;color:#14201A"><style>@font-face{font-family:Sora;src:url(../../../Sora-Variable.woff2);font-weight:400 800}</style><div style="display:flex;gap:28px;padding:24px 28px">${xs.map(([f, t]) => `<div style="width:${w}px"><div style="height:58px">${t}</div><img src="capturas/${f}${ext}.png" style="width:${w}px;border-radius:18px;display:block"></div>`).join('')}</div>`);
    await p.goto('file://' + __dirname + '/_l.html'); await p.waitForTimeout(400); await p.screenshot({ path: `${__dirname}/capturas/${n}.png`, fullPage: true }); await p.close(); require('fs').unlinkSync(__dirname + '/_l.html'); };
  await lam('lamina-1-alumno', [['1-falta', '1. Terminó la semana y falta algo'], ['2-no-comi', '2. Botón «No comí nada»'], ['3-completa', '3. Todo cargado: descarga']]);
  await lam('lamina-2-alumno', [['4-comenzar', '4. Ya descargó: aparece Comenzar'], ['5-confirmar', '5. Confirma'], ['6-nueva', '6. Semana nueva, vacía']]);
  await lam('lamina-3-historial-y-luca', [['7-anteriores', '7. Alumno: semanas anteriores'], ['8-luca', '8. Vos: semana completa'], ['9-luca-semana', '9. Vos: PDF y número de semana']]);
  await lam('lamina-4-claro', [['3-completa', 'Tema claro'], ['4-comenzar', ''], ['7-anteriores', '']], 390, '-calma');
  await b.close(); console.log('errores', errs);
})();
