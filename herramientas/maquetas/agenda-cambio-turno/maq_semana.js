// Dos formas de mostrar la semana en la Agenda del alumno (maqueta)
const fs = require('fs');
const { chromium } = require('playwright');
const A = require(__dirname + '/../../arnes.js');
const OUT = __dirname + '/capturas/sem-';
const src = fs.readFileSync(__dirname + '/maqueta.js', 'utf8');
const CSS_P = src.match(/const CSS_P=`([\s\S]*?)`;/)[1];
const CSS_T = fs.readFileSync(__dirname + '/maq_tabs.js', 'utf8').match(/const CSS = `([\s\S]*?)`;/)[1];
const CSS = CSS_P + CSS_T + `
.pt-nav .pt-pr{position:absolute;top:0;left:calc(50% + 4px);font-size:0.5rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:1px 4px;border-radius:5px;background:var(--pd-crema);color:#1d1a12}
.pt-nav button.off{opacity:.55}
/* Opción A: tira de días + detalle del día */
.sa-tira{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.sa-d{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 7px;border-radius:12px;border:1px solid var(--pd-border2);background:var(--pd-card);color:var(--pd-text3);font:inherit;position:relative}
.sa-d small{font-size:0.62rem;text-transform:uppercase;letter-spacing:.05em}
.sa-d b{font-size:1rem;color:var(--pd-text)}
.sa-d i{font-style:normal;font-size:0.6rem;font-weight:700;min-height:12px}
.sa-d.toca{border-color:color-mix(in srgb,var(--pd-verde) 55%,transparent)} .sa-d.toca i{color:var(--pd-verde)}
.sa-d.hecho{background:var(--pd-verde-dim)} .sa-d.hecho i{color:var(--pd-verde)}
.sa-d.hoy::after{content:'';position:absolute;bottom:-6px;width:5px;height:5px;border-radius:50%;background:var(--pd-crema)}
.sa-d.sel{outline:2px solid var(--pd-crema);outline-offset:1px}
.sa-d.cerr{opacity:.45}
.sa-det{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:14px;padding:14px}
.sa-det h4{margin:0 0 2px;font-size:1rem;color:var(--pd-text)}
.sa-det>p{margin:0 0 12px;font-size:0.74rem;color:var(--pd-text3)}
.sa-mio{display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;background:var(--pd-verde-dim);border:1px solid color-mix(in srgb,var(--pd-verde) 40%,transparent);margin-bottom:12px}
.sa-mio b{display:block;font-size:1.05rem;color:var(--pd-text)} .sa-mio small{font-size:0.72rem;color:var(--pd-verde);font-weight:600}
.sa-mio div{flex:1}
.sa-mio button{padding:8px 12px;border-radius:10px;border:1px solid var(--pd-border2);background:var(--pd-card);color:var(--pd-text);font:inherit;font-size:0.76rem;font-weight:700}
.sa-eti{font-size:0.62rem;text-transform:uppercase;letter-spacing:0.09em;color:var(--pd-text3);font-weight:700;margin:2px 0 7px}
.sa-vacio{font-size:0.8rem;color:var(--pd-text3);padding:6px 0}
/* Opción B: grilla tipo horario */
.sb-card{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:14px;padding:10px 8px 10px}
.sb-g{display:grid;grid-template-columns:34px repeat(5,1fr);gap:4px}
.sb-h{font-size:0.62rem;color:var(--pd-text3);display:flex;align-items:center;justify-content:flex-end;padding-right:2px}
.sb-c{height:38px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:0.6rem;font-weight:700;line-height:1.15}
.sb-c.x{background:transparent}
.sb-c.lib{background:var(--pd-bg3);color:var(--pd-verde);border:1px solid var(--pd-border2)}
.sb-c.poco{background:var(--pd-bg3);color:var(--pd-amber);border:1px solid var(--pd-border2)}
.sb-c.full{background:transparent;color:var(--pd-text3);border:1px dashed var(--pd-border2);font-weight:500}
.sb-c.pas{background:transparent;color:var(--pd-text3);opacity:.45;border:1px solid var(--pd-border)}
.sb-c.mio{background:var(--pd-verde);color:var(--pd-sobre-acento)}
.sb-c.mio.hecho{background:var(--pd-verde-dim);color:var(--pd-verde);border:1px solid color-mix(in srgb,var(--pd-verde) 40%,transparent)}
.sb-dh{text-align:center;font-size:0.66rem;color:var(--pd-text3);padding-bottom:2px}
.sb-dh b{display:block;font-size:0.86rem;color:var(--pd-text)}
.sb-dh.hoy b{color:var(--pd-crema)}
.sb-ley{display:flex;flex-wrap:wrap;gap:10px;font-size:0.66rem;color:var(--pd-text3);margin:10px 4px 0}
.sb-ley i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.sb-res{display:flex;gap:8px}
.sb-res div{flex:1;background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:12px;padding:10px 12px}
.sb-res small{display:block;font-size:0.62rem;text-transform:uppercase;letter-spacing:.08em;color:var(--pd-text3)}
.sb-res b{font-size:0.95rem;color:var(--pd-text)}
.sb-res .ok{color:var(--pd-verde);font-size:0.72rem;font-weight:700}
`;
const FECHA = () => { const fijo = new Date(2026, 11, 16, 10, 30).getTime(), D = Date; class F extends D { constructor(...a) { a.length ? super(...a) : super(fijo); } static now() { return fijo; } } window.Date = F; };
const FR = { Lunes: [[15, 20]], Martes: [[8, 10], [18, 20]], 'Miércoles': [[15, 20]], Jueves: [[18, 20]], Viernes: [[8, 10], [15, 20]] };
const OC = { Lunes: { 17: 1, 18: 2 }, Martes: { 8: 3, 9: 1, 18: 2, 19: 2 }, 'Miércoles': { 17: 1, 18: 1, 19: 1 }, Jueves: { 18: 4 }, Viernes: { 8: 3, 9: 1, 17: 1, 18: 2, 19: 1 } };
(async () => {
  const b = await chromium.launch();
  for (const tema of ['nocturno', 'calma']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-AR' });
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.addInitScript(FECHA);
    await A.abrirPortal(p, { alumno: { nombre: 'Alumno A', horario: 'Martes:18:00 - 19:00|Jueves:19:00 - 20:00', dias: 'Martes|Jueves', frecuencia: '2', estado: 'activo', diaPago: '10', fechaNac: '01/01/1990', estatura: '175', pesoInicial: '80', pesoActual: '78', entrevista: '{"fecha":"01/12/2026"}' }, asistencias: [['15/12/2026', 'asistencia']], pagos: ['10/12/2026'], frases: ['x'], perfilEditable: true, version: '1.6' });
    await p.evaluate(t => { document.documentElement.dataset.tema = t; document.querySelectorAll('.ct-fest').forEach(x => x.remove()); _portalRepintar(); }, tema);
    await p.addStyleTag({ content: CSS });
    await p.evaluate(({ FR, OC }) => {
      const w = document.querySelector('.portal-wrap');
      const nav = `<nav class="pt-nav">${[['inicio', ic('home'), 'Inicio'], ['agenda', ic('cal'), 'Agenda'], ['registro', ic('leaf'), 'Registro'], ['perfil', '<span class="pt-av">AA</span>', 'Perfil']].map(([k, i, l]) => `<button class="${k === 'agenda' ? 'on' : ''}${k === 'registro' ? ' off' : ''}">${i}${k === 'registro' ? '<span class="pt-pr">Pronto</span>' : ''}<span>${l}</span></button>`).join('')}</nav>`;
      const hora = h => `${String(h).padStart(2, '0')}:00`;
      const tit = `<div class="pt-tit"><h2>Tu semana</h2><small>13 al 19 de diciembre</small></div>`;
      // ── Opción A
      const tira = sel => { const D = [['Dom', 13], ['Lun', 14], ['Mar', 15, 'hecho'], ['Mié', 16], ['Jue', 17, 'toca'], ['Vie', 18], ['Sáb', 19]];
        return `<div class="sa-tira">${D.map(([d, n, e]) => `<button class="sa-d${e ? ' toca ' + e : ''}${n === 16 ? ' hoy' : ''}${n === sel ? ' sel' : ''}${(n < 17 && e !== 'hecho') || n === 19 || n === 13 ? ' cerr' : ''}"><small>${d}</small><b>${n}</b><i>${e === 'hecho' ? '✓' : e === 'toca' ? '19' : ''}</i></button>`).join('')}</div>`; };
      const slots = (d, sel) => { const hs = []; FR[d].forEach(([i, f]) => { for (let h = i; h < f; h++) hs.push(h); });
        return `<div class="ag-grid">${hs.map(h => { const tuyo = d === 'Jueves' && h === 19, lib = 4 - (OC[d][h] || 0);
          if (tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>tu turno</small></button>`;
          if (lib <= 0) return `<button class="ag-s lleno" disabled><b>${hora(h)}</b><small>completo</small></button>`;
          return `<button class="ag-s${lib === 1 ? ' poco' : ''}${sel === h ? ' on' : ''}"><b>${hora(h)}</b><small>${lib === 1 ? '1 lugar' : lib + ' lugares'}</small></button>`; }).join('')}</div>`; };
      const A1 = tit + tira(17) + `<div class="sa-det"><h4>Jueves 17</h4><p>Mañana</p>
        <div class="sa-mio"><div><b>De 19 a 20</b><small>Tu turno · Fuerza</small></div><button>Cambiar</button></div>
        <div class="sa-eti">Otros horarios ese día</div>${slots('Jueves')}</div>`;
      const A2 = tit + tira(18) + `<div class="sa-det"><h4>Viernes 18</h4><p>No entrenás este día · tocá un horario con lugar para pasar un turno acá</p>
        <div class="sa-eti">Horarios con lugar</div>${slots('Viernes')}</div>`;
      // ── Opción B
      const dias = [['Lunes', 'L', 14], ['Martes', 'M', 15], ['Miércoles', 'X', 16], ['Jueves', 'J', 17], ['Viernes', 'V', 18]];
      const horas = [8, 9, 15, 16, 17, 18, 19];
      const mios = { 'Martes|18': 'hecho', 'Jueves|19': 'prox' };
      let g = `<div class="sb-g"><div></div>${dias.map(([, l, n]) => `<div class="sb-dh${n === 16 ? ' hoy' : ''}">${l}<b>${n}</b></div>`).join('')}`;
      horas.forEach(h => {
        g += `<div class="sb-h">${h}</div>`;
        dias.forEach(([d, , n]) => {
          const en = FR[d].some(([i, f]) => h >= i && h < f), mio = mios[d + '|' + h], lib = 4 - (OC[d][h] || 0);
          const pasado = n < 17 || (n === 17 && h < 11);
          let c = '<div class="sb-c x"></div>';
          if (mio) c = `<div class="sb-c mio${mio === 'hecho' ? ' hecho' : ''}">${mio === 'hecho' ? '✓ vos' : 'VOS'}</div>`;
          else if (en && pasado) c = `<div class="sb-c pas">·</div>`;
          else if (en) c = lib <= 0 ? '<div class="sb-c full">lleno</div>' : `<div class="sb-c ${lib === 1 ? 'poco' : 'lib'}">${lib}<span style="font-weight:500;font-size:.55rem">lugar${lib > 1 ? 'es' : ''}</span></div>`;
          g += c;
        });
      });
      g += '</div>';
      const B = tit + `<div class="sb-res"><div><small>Esta semana</small><b>1 de 2</b> <span class="ok">✓ martes</span></div><div><small>Próximo</small><b>Jueves 19 hs</b></div></div>
        <div class="sb-card">${g}<div class="sb-ley"><span><i style="background:var(--pd-verde)"></i>Tu turno</span><span><i style="background:var(--pd-bg3);border:1px solid var(--pd-border2)"></i>Con lugar</span><span><i style="border:1px dashed var(--pd-border2)"></i>Lleno</span></div></div>
        <p style="font-size:0.74rem;color:var(--pd-text3);margin:0 4px">Tocá tu turno para cambiarlo, o un horario con lugar para pasarte ahí (solo esta semana, con 24 h de anticipación).</p>`;
      window._v = { A1, A2, B };
      window._ver = k => { w.innerHTML = _v[k]; document.querySelectorAll('.pt-nav').forEach(x => x.remove()); document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', nav); window.scrollTo(0, 0); };
    }, { FR, OC });
    for (const k of ['A1', 'A2', 'B']) { await p.evaluate(k => _ver(k), k); await p.waitForTimeout(200); await p.screenshot({ path: OUT + k + '-' + tema + '.png' }); }
    await p.close();
  }
  await b.close();
})();
