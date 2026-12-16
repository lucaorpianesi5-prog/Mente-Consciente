const { chromium } = require('playwright');
const A = require(__dirname + '/../../arnes.js');
const D = __dirname + '/capturas/tb-';
const CSS = `
.portal-wrap{padding-bottom:96px!important}
.pt-nav{position:fixed;left:0;right:0;bottom:0;z-index:150;display:flex;justify-content:space-around;background:var(--pd-bg2,var(--pd-card));border-top:0.5px solid var(--pd-border2);padding:6px 6px calc(8px + env(safe-area-inset-bottom));backdrop-filter:blur(10px)}
.pt-nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;font:inherit;font-size:0.66rem;color:var(--pd-text3);padding:6px 0;cursor:pointer;position:relative}
.pt-nav .i{width:22px;height:22px}
.pt-nav .pt-av{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.6rem;font-weight:800;border:1.5px solid currentColor}
.pt-nav button.on{color:var(--pd-verde);font-weight:700}
.pt-nav button.on::before{content:'';position:absolute;top:-6px;width:28px;height:3px;border-radius:0 0 3px 3px;background:var(--pd-verde)}
.pt-nav .pt-dot{position:absolute;top:4px;left:calc(50% + 8px);width:7px;height:7px;border-radius:50%;background:var(--pd-crema)}
@media(min-width:769px){.pt-nav{max-width:560px;margin:0 auto;bottom:16px;border:0.5px solid var(--pd-border2);border-radius:18px}}
.pt-tit{margin:0.2rem 0.2rem 0}
.pt-tit h2{margin:0;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-weight:400;font-size:1.9rem;color:var(--pd-text)}
.pt-tit small{display:block;font-size:0.8rem;color:var(--pd-text3);margin-top:2px}
.pt-sem{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:14px;overflow:hidden}
.pt-dia{display:flex;align-items:center;gap:12px;padding:12px 14px;border-top:0.5px solid var(--pd-border)}
.pt-dia:first-child{border-top:none}
.pt-dia .f{width:42px;text-align:center;flex-shrink:0}
.pt-dia .f b{display:block;font-size:0.95rem;color:var(--pd-text)} .pt-dia .f small{font-size:0.66rem;color:var(--pd-text3);text-transform:uppercase;letter-spacing:.05em}
.pt-dia .t{flex:1;min-width:0;font-size:0.86rem;color:var(--pd-text)} .pt-dia .t small{display:block;font-size:0.72rem;color:var(--pd-text3)}
.pt-dia.desc .t{color:var(--pd-text3)}
.pt-dia.hoy{background:color-mix(in srgb,var(--pd-verde) 10%,transparent)}
.pt-chip{font-size:0.68rem;font-weight:700;padding:4px 9px;border-radius:999px;border:0.5px solid var(--pd-border2);color:var(--pd-text2);white-space:nowrap}
.pt-chip.ok{color:var(--pd-verde);border-color:color-mix(in srgb,var(--pd-verde) 40%,transparent)}
.pt-chip.hoy{background:var(--pd-verde);color:#08130d;border-color:var(--pd-verde)}
.pt-pronto{border:1px dashed var(--pd-border2);border-radius:14px;padding:14px;display:flex;gap:12px;align-items:flex-start;color:var(--pd-text2);font-size:0.8rem;line-height:1.45}
.pt-pronto .i{width:20px;height:20px;color:var(--pd-crema);flex-shrink:0;margin-top:1px}
.pt-pronto b{display:block;color:var(--pd-text);font-size:0.88rem;margin-bottom:2px}
.pt-badge{display:inline-block;font-size:0.6rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--pd-crema);border:0.5px solid var(--pd-crema);border-radius:999px;padding:2px 7px;margin-left:6px;vertical-align:2px}
.pt-reg{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:14px;padding:6px 14px 12px;opacity:.6}
.pt-q{padding:10px 0;border-top:0.5px solid var(--pd-border)} .pt-q:first-child{border-top:none}
.pt-q>span{display:block;font-size:0.82rem;color:var(--pd-text);margin-bottom:8px}
.pt-caras{display:flex;justify-content:space-between}
.pt-caras i{width:44px;height:44px;border-radius:50%;border:0.5px solid var(--pd-border2);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:1.25rem;background:var(--pd-bg3)}
.pt-yo{display:flex;align-items:center;gap:14px;padding:4px 2px}
.pt-yo .av{width:60px;height:60px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.15rem;color:var(--pd-verde);background:var(--pd-verde-dim);border:2px solid var(--pd-verde);flex-shrink:0}
.pt-yo b{display:block;font-family:'Instrument Serif',Georgia,serif;font-style:italic;font-weight:400;font-size:1.6rem;color:var(--pd-text)} .pt-yo small{font-size:0.8rem;color:var(--pd-text3)}
.pt-lista{background:var(--pd-card);border:0.5px solid var(--pd-border2);border-radius:12px;overflow:hidden}
.pt-lista .tt{font-size:0.62rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--pd-text3);padding:0.7rem 1rem 0.3rem}
.pt-fila{display:flex;align-items:center;gap:12px;width:100%;padding:0.7rem 1rem;background:none;border:none;border-top:0.5px solid var(--pd-border);font:inherit;font-size:0.86rem;color:var(--pd-text);text-align:left;min-height:46px}
.tt+.pt-fila{border-top:none}
.pt-fila .i{width:17px;height:17px;color:var(--pd-text3);flex-shrink:0}
.pt-fila span{flex:1} .pt-fila small{color:var(--pd-text3);font-size:0.72rem}
.pt-fila.peligro,.pt-fila.peligro .i{color:var(--pd-red)}
`;
const respBase = {
  alumno: { nombre: 'Alumno Prueba', dias: 'Lunes|Miércoles|Viernes', horario: 'Lunes:18:00|Miércoles:18:00|Viernes:18:00', frecuencia: '3', estado: 'activo', diaPago: '10', monto: '45000', fechaNac: '01/01/1990', estatura: '175', pesoInicial: '80', pesoActual: '77', entrevista: '{"fecha":"01/12/2026"}', carpetaDrive: 'https://docs.google.com/spreadsheets/d/ABCabcdefghijklmnopqrstuvwxyz0123/edit', mapeoUrl: 'https://docs.google.com/spreadsheets/d/MAPabcdefghijklmnopqrstuvwxyz0123/edit#gid=0', nutriDrive: '' },
  asistencias: [['14/12/2026', 'asistencia'], ['11/12/2026', 'asistencia'], ['09/12/2026', 'asistencia'], ['07/12/2026', 'asistencia'], ['04/12/2026', 'asistencia'], ['02/12/2026', 'recuperacion'], ['30/11/2026', 'asistencia'], ['27/11/2026', 'asistencia'], ['25/11/2026', 'asistencia']],
  pagos: ['10/12/2026'], frases: ['Paso a paso, todos los días.'], perfilEditable: true, entrevista2: true, planPortal: true, version: '1.6'
};
async function tabs(b, nombre, w, calma) {
  const p = await b.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => { const R = Date; const T = new R(2026, 11, 16, 10).getTime(); class F extends R { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } } window.Date = F; });
  await A.abrirPortal(p, respBase);
  if (calma) await p.evaluate(() => { alternarTema(); _portalRepintar(); });
  await p.addStyleTag({ content: CSS });
  await p.evaluate(() => {
    document.querySelectorAll('.ct-fest').forEach(x => x.remove());
    const w = document.querySelector('.portal-wrap');
    const pick = sel => { const n = w.querySelector(sel); return n ? n.outerHTML : ''; };
    const cards = [...w.children];
    const cuerpo = cards.find(x => /Tu cuerpo/i.test(x.textContent) && x.classList.contains('bq-card'));
    window._P = {
      head: pick('.bq-head'), prox: pick('.bq-prox'), planes: pick('.bq-planes'), inst: pick('.bq-inst'), cons: pick('.bq-card.cons') || cards.find(x => /TU ÁRBOL/i.test(x.textContent))?.outerHTML || '',
      cuota: pick('.bq-cuota'), cuerpo: cuerpo ? cuerpo.outerHTML : '', frase: pick('.bq-frase'), ver: pick('.version') || cards[cards.length - 1].outerHTML
    };
    const a = _portalAlumnoActual;
    const ini = 'AP';
    window._nav = t => `<nav class="pt-nav">${[['inicio', ic('home'), 'Inicio'], ['agenda', ic('cal'), 'Agenda'], ['registro', ic('leaf'), 'Registro'], ['perfil', `<span class="pt-av">${ini}</span>`, 'Perfil']].map(([k, i, l]) => `<button class="${k === t ? 'on' : ''}" onclick="_tab('${k}')">${i}<span>${l}</span></button>`).join('')}</nav>`;
    const semana = () => {
      const nom = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], cor = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const hoy = new Date(2026, 11, 16); const dom = new Date(hoy); dom.setDate(hoy.getDate() - hoy.getDay());
      const hpd = stringToHorariosPorDia(a.horario);
      return [...Array(7)].map((_, i) => {
        const d = new Date(dom); d.setDate(dom.getDate() + i);
        const n = nom[i], toca = a.dias.includes(n), h = (Array.isArray(hpd[n]) ? hpd[n][0] : hpd[n]) || '';
        const pas = d < hoy, esHoy = i === hoy.getDay();
        const hizo = pas && toca && (i === 1);
        let chip = '', cls = '', t = '';
        if (!toca) { cls = 'desc'; t = 'Descanso'; }
        else { t = `Entrenamiento · ${h} hs`; chip = esHoy ? '<span class="pt-chip hoy">Hoy</span>' : hizo ? '<span class="pt-chip ok">✓ Entrenaste</span>' : '<span class="pt-chip">Próximo</span>'; }
        if (esHoy) cls += ' hoy';
        return `<div class="pt-dia ${cls}"><div class="f"><small>${cor[i]}</small><b>${d.getDate()}</b></div><div class="t">${t}${toca && !esHoy && !pas ? '<small>Con tu entrenador</small>' : ''}</div>${chip}</div>`;
      }).join('');
    };
    window._tab = t => {
      const P = _P; let html = '';
      if (t === 'inicio') html = P.head + P.prox + P.planes + P.inst + P.cons + P.frase;
      if (t === 'agenda') html = `<div class="pt-tit"><h2>Tu semana</h2><small>14 al 20 de diciembre</small></div><div class="pt-sem">${semana()}</div>
        <div class="pt-pronto">${ic('sync')}<div><b>Cambiar de día u horario<span class="pt-badge">Pronto</span></b>Vas a poder pedirle a tu entrenador un cambio, desde ahora o solo por esta semana, y ver qué horarios tienen lugar.</div></div>`;
      if (t === 'registro') html = `<div class="pt-tit"><h2>¿Cómo venís?</h2><small>Una vez por semana · menos de un minuto · lo ve solo tu entrenador</small></div>
        <div class="pt-pronto">${ic('leaf')}<div><b>Tu registro semanal<span class="pt-badge">Pronto</span></b>Contale cómo estás de energía, sueño, estrés y ánimo, y si te molesta algo. Así tu entrenador ajusta el plan a tu semana.</div></div>
        <div class="pt-reg">${['Energía', 'Sueño', 'Estrés', 'Ánimo', '¿Cómo está tu cuerpo?'].map(q => `<div class="pt-q"><span>${q}</span><div class="pt-caras">${['😣', '🙁', '😐', '🙂', '😄'].map(c => `<i>${c}</i>`).join('')}</div></div>`).join('')}</div>`;
      if (t === 'perfil') html = `<div class="pt-yo"><div class="av">${ini}</div><div><b>${escaparHTML(a.nombre)}</b><small>Presencial · 3 veces por semana</small></div></div>
        ${P.cuota}${P.cuerpo}
        <div class="pt-lista"><div class="tt">Mis datos</div>
          <button class="pt-fila">${ic('notebook')}<span>Mi entrevista</span><small>Ver o cambiar</small>${ic('chev', 'i')}</button></div>
        <div class="pt-lista"><div class="tt">La app</div>
          <button class="pt-fila">${ic(document.documentElement.dataset.tema === 'calma' ? 'luna' : 'sol')}<span>Tema: ${document.documentElement.dataset.tema === 'calma' ? 'Calma' : 'Nocturno'}</span><small>cambiar</small></button>
          <button class="pt-fila">${ic('download')}<span>Instalar como app</span>${ic('chev', 'i')}</button>
          <button class="pt-fila peligro">${ic('logout')}<span>Salir</span></button></div>
        <p class="portal-footer">Tu entrenador personal · Mente Consciente</p>${P.ver}`;
      w.innerHTML = html;
      document.querySelectorAll('.pt-nav').forEach(x => x.remove());
      document.getElementById('portal-alumno').insertAdjacentHTML('beforeend', _nav(t));
      window.scrollTo(0, 0);
    };
  });
  for (const t of ['inicio', 'agenda', 'registro', 'perfil']) {
    await p.evaluate(t => _tab(t), t); await p.waitForTimeout(250);
    await p.screenshot({ path: D + nombre + '-' + t + '.png' });
    if (t === 'inicio' || t === 'perfil') { await p.evaluate(() => window.scrollTo(0, 1e6)); await p.waitForTimeout(150); await p.screenshot({ path: D + nombre + '-' + t + '-abajo.png' }); }
  }
  await p.close();
}
(async () => {
  const b = await chromium.launch();
  await tabs(b, 'noc', 390, 0);
  await tabs(b, 'cal', 390, 1);
  await tabs(b, 'pc', 1366, 0);
  await b.close();
})();
