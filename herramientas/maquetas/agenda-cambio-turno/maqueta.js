// Maqueta: cambio de turno de una sola semana (portal + app de Luca). No toca index.html.
const A=require('../../arnes.js');
const {chromium}=require('playwright');
const OUT=__dirname+'/capturas/';

// Ocupación de la semana (sin contar al Alumno A, que va martes 18 y jueves 19)
const OCUP={Lunes:{15:2,16:3,17:2,18:3,19:2},Martes:{8:1,9:2,18:2,19:2},'Miércoles':{15:2,16:3,17:1,18:3,19:0},Jueves:{18:3,19:1},Viernes:{8:1,9:0,15:2,16:1,17:3,18:2,19:1}};
const FRANJAS={Lunes:[[15,20]],Martes:[[8,10],[18,20]],'Miércoles':[[15,20]],Jueves:[[18,20]],Viernes:[[8,10],[15,20]]};
const alumnos=[{id:'a0',nombre:'Alumno A',dias:['Martes','Jueves'],horario:'Martes:18:00-19:00|Jueves:19:00-20:00',frecuencia:'2',diaPago:'10',monto:'30000',carpetaDrive:'x'}];
let n=1;
for(const [dia,hs] of Object.entries(OCUP)) for(const [h,c] of Object.entries(hs)) for(let i=0;i<c;i++){
  alumnos.push({id:'b'+n,nombre:'Alumno '+(n+1),dias:[dia],horario:`${dia}:${String(h).padStart(2,'0')}:00-${String(+h+1).padStart(2,'0')}:00`,frecuencia:String(1+(n%3)),diaPago:String(1+(n%27)),monto:'30000',carpetaDrive:'x'}); n++;
}
const FECHA=()=>{ const fijo=new Date(2026,11,16,10,30).getTime(),D=Date; class F extends D{constructor(...a){a.length?super(...a):super(fijo);} static now(){return fijo;}} window.Date=F; };

// ── Portal ──
const CSS_P=`
.ag-cambiar{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:12px;padding:9px 12px;border-radius:11px;border:1px solid var(--pd-border2);background:linear-gradient(180deg,color-mix(in srgb,var(--pd-card) 100%,#fff 5%),color-mix(in srgb,var(--pd-card) 92%,#000));box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 2px 4px rgba(0,0,0,.18);color:var(--pd-text);font:inherit;font-size:0.8rem;font-weight:600}
.ag-cambiar svg{width:15px;height:15px;color:var(--pd-verde)}
.ag-estado{margin-top:12px;padding:10px 12px;border-radius:11px;font-size:0.78rem;line-height:1.4;color:var(--pd-text)}
.ag-estado b{display:block;font-size:0.8rem}
.ag-estado small{color:var(--pd-text3);font-size:0.72rem}
.ag-estado.esp{background:color-mix(in srgb,var(--pd-amber) 12%,transparent);border:1px solid color-mix(in srgb,var(--pd-amber) 40%,transparent)}
.ag-estado.esp b{color:var(--pd-amber)}
.ag-estado.ok{background:var(--pd-verde-dim);border:1px solid color-mix(in srgb,var(--pd-verde) 40%,transparent)}
.ag-estado.ok b{color:var(--pd-verde)}
.ag-estado .lnk{display:inline-block;margin-top:5px;background:none;border:none;padding:0;color:var(--pd-text2);text-decoration:underline;font:inherit;font-size:0.72rem}
.bq-sem .sm.mov{opacity:.55}
.bq-sem .sm.mov small{text-decoration:line-through}
.bq-sem .sm.camb{border-style:dashed}
.ag-velo{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:900}
.ag-hoja{position:fixed;left:0;right:0;bottom:0;z-index:901;max-height:92vh;overflow:auto;background:var(--pd-card);border-radius:20px 20px 0 0;border-top:1px solid var(--pd-border2);padding:10px 18px 18px;color:var(--pd-text)}
.ag-asa{width:38px;height:4px;border-radius:2px;background:var(--pd-border2);margin:0 auto 12px}
.ag-hoja h3{margin:0;font-size:1.05rem}
.ag-hoja .sub{margin:3px 0 14px;font-size:0.76rem;color:var(--pd-text3);line-height:1.4}
.ag-eti{font-size:0.62rem;text-transform:uppercase;letter-spacing:0.09em;color:var(--pd-text3);font-weight:700;margin:12px 0 7px}
.ag-mio{display:flex;gap:6px;flex-wrap:wrap}
.ag-mio button{padding:7px 11px;border-radius:10px;border:1px solid var(--pd-border2);background:var(--pd-bg3);color:var(--pd-text);font:inherit;font-size:0.78rem;font-weight:600}
.ag-mio button.on{border-color:var(--pd-verde);background:var(--pd-verde-dim);color:var(--pd-verde)}
.ag-dia{margin-bottom:10px}
.ag-dia>div:first-child{font-size:0.76rem;font-weight:700;margin-bottom:5px}
.ag-dia>div:first-child small{font-weight:500;color:var(--pd-text3)}
.ag-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.ag-s{padding:6px 0 5px;border-radius:9px;border:1px solid var(--pd-border2);background:var(--pd-bg3);color:var(--pd-text);font:inherit;text-align:center}
.ag-s b{display:block;font-size:0.8rem}
.ag-s small{display:block;font-size:0.58rem;color:var(--pd-verde);font-weight:600;margin-top:1px}
.ag-s.poco small{color:var(--pd-amber)}
.ag-s.lleno{background:transparent;border-style:dashed;color:var(--pd-text3)}
.ag-s.lleno small{color:var(--pd-text3);font-weight:500}
.ag-s.tuyo{background:transparent;color:var(--pd-text3)}
.ag-s.tuyo small{color:var(--pd-text3)}
.ag-s.on{border-color:var(--pd-verde);background:var(--pd-verde);color:var(--pd-sobre-acento)}
.ag-s.on small{color:var(--pd-sobre-acento)}
.ag-res{margin-top:8px;padding:10px 12px;border-radius:11px;background:var(--pd-bg3);font-size:0.8rem;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ag-res s{color:var(--pd-text3)}
.ag-res b{color:var(--pd-verde)}
.ag-msg{width:100%;box-sizing:border-box;margin-top:8px;min-height:54px;border-radius:10px;border:1px solid var(--pd-border2);background:var(--pd-bg);color:var(--pd-text);font:inherit;font-size:16px;padding:8px 10px;resize:none}
.ag-bts{display:flex;gap:8px;margin-top:12px}
.ag-bts button{flex:1;padding:11px;border-radius:11px;font:inherit;font-size:0.86rem;font-weight:700}
.ag-bts .no{background:transparent;border:1px solid var(--pd-border2);color:var(--pd-text2)}
.ag-bts .si{flex:2;border:none;color:var(--pd-sobre-acento);background:linear-gradient(180deg,color-mix(in srgb,var(--pd-verde) 100%,#fff 10%),var(--pd-verde));box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 2px 5px rgba(0,0,0,.25)}
`;
const ICONO_CAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/></svg>';

async function portal(b,tema){
  const page=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'es-AR'});
  const err=[]; page.on('pageerror',e=>err.push(e.message));
  await page.addInitScript(FECHA);
  await A.abrirPortal(page,{alumno:{nombre:'Alumno A',horario:alumnos[0].horario,dias:'Martes|Jueves',frecuencia:'2',monto:'30000',estado:'activo',diaPago:'10'},asistencias:[],pagos:[],frases:[],version:'1.6'});
  await page.evaluate(t=>{document.documentElement.dataset.tema=t; document.body.dataset.tema=t;},tema);
  await page.addStyleTag({content:CSS_P+'.pt-instalar,[class*="instal"]{display:none!important}'});
  // 1) Tarjeta con el botón
  await page.evaluate(ic=>{
    const p=document.querySelector('.bq-prox');
    p.insertAdjacentHTML('beforeend',`<button type="button" class="ag-cambiar" id="ag-btn">${ic}Cambiar un turno de esta semana</button>`);
  },ICONO_CAL);
  await page.waitForTimeout(150);
  const card=await page.$('.bq-prox');
  await card.screenshot({path:OUT+`p1-tarjeta-${tema}.png`});
  await page.screenshot({path:OUT+`pf1-portal-${tema}.png`,fullPage:true});
  // 2) Hoja para elegir
  await page.evaluate(({OCUP,FRANJAS})=>{
    const dias=[['Jueves',17,''],['Viernes',18,'']];
    const hora=h=>`${String(h).padStart(2,'0')}:00`;
    const grupos=dias.map(([d,num,et])=>{
      const hs=[]; FRANJAS[d].forEach(([i,f])=>{for(let h=i;h<f;h++) hs.push(h);});
      const slots=hs.filter(h=>!(d==='Jueves'&&h<11)).map(h=>{
        const tuyo=d==='Jueves'&&h===19, oc=OCUP[d][h]||0, lib=3-oc, sel=d==='Viernes'&&h===16;
        if(tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>tu turno</small></button>`;
        if(lib<=0) return `<button class="ag-s lleno" disabled><b>${hora(h)}</b><small>completo</small></button>`;
        return `<button class="ag-s${lib===1?' poco':''}${sel?' on':''}"><b>${hora(h)}</b><small>${lib===1?'1 lugar':lib+' lugares'}</small></button>`;
      }).join('');
      return `<div class="ag-dia"><div>${d} ${num} <small>${et?'· '+et:''}</small></div><div class="ag-grid">${slots}</div></div>`;
    }).join('');
    (()=>{let e=document.querySelector('.bq-prox');while(e.parentElement&&e.parentElement!==document.body)e=e.parentElement;return e;})().insertAdjacentHTML('beforeend',`<div class="ag-velo"></div><div class="ag-hoja">
      <div class="ag-asa"></div>
      <h3>Cambiar un turno</h3>
      <p class="sub">Solo para esta semana: la que viene volvés a tu horario de siempre. Se pide con 24 h de anticipación y tu entrenador lo tiene que confirmar.</p>
      <div class="ag-eti">Turno que querés mover</div>
      <div class="ag-mio"><button class="on">Jueves 17 · 19:00</button></div>
      <div class="ag-eti">¿A cuándo?</div>
      ${grupos}
      <div class="ag-res"><s>Jueves 17 · 19:00</s> → <b>Viernes 18 · 16:00</b></div>
      <textarea class="ag-msg" placeholder="Mensaje para tu entrenador (opcional)">El jueves tengo que trabajar hasta tarde</textarea>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Pedir el cambio</button></div>
    </div>`);
  },{OCUP,FRANJAS});
  await page.waitForTimeout(150);
  await page.screenshot({path:OUT+`p2-hoja-${tema}.png`});
  await page.evaluate(()=>{document.querySelector('.ag-hoja').scrollTop=9999;});
  await page.screenshot({path:OUT+`p2b-hoja-fin-${tema}.png`});
  // 3) Pedido enviado
  await page.evaluate(()=>{
    document.querySelectorAll('.ag-velo,.ag-hoja').forEach(e=>e.remove());
    document.getElementById('ag-btn').outerHTML=`<div class="ag-estado esp"><b>Pediste pasar el jueves 19:00 al viernes 16:00</b><small>Esperando que tu entrenador lo confirme. Hasta entonces, tu turno sigue siendo el jueves.</small><br><button class="lnk">Cancelar pedido</button></div>`;
  });
  await card.screenshot({path:OUT+`p3-pedido-${tema}.png`});
  await page.screenshot({path:OUT+`pf3-portal-${tema}.png`,fullPage:true});
  // 4) Confirmado
  await page.evaluate(()=>{
    const p=document.querySelector('.bq-prox');
    p.querySelector('.bq-cuando').innerHTML='<b>Viernes</b><span>18/12</span>';
    p.querySelector('.bq-hora').textContent='16:00 hs';
    const sm=p.querySelectorAll('.bq-sem .sm');
    sm[4].className='sm toca mov'; sm[4].innerHTML='J<small>19:00</small>';
    sm[5].className='sm toca prox camb'; sm[5].innerHTML='V<small>16:00</small>';
    p.querySelector('.ag-estado').outerHTML=`<div class="ag-estado ok"><b>✓ Cambio confirmado</b><small>Esta semana venís el viernes 18 a las 16:00 en lugar del jueves. La que viene, tu horario de siempre.</small></div>`;
  });
  await card.screenshot({path:OUT+`p4-confirmado-${tema}.png`});
  await page.screenshot({path:OUT+`pf4-portal-${tema}.png`,fullPage:true});
  console.log('portal',tema,err);
  await page.close();
}

// ── App de Luca ──
const CSS_L=`
.rc-item.ag b{white-space:normal}
.ag-cmb{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.78rem;margin-top:3px;color:var(--texto)}
.ag-cmb s{color:var(--texto3)}
.ag-cmb em{font-style:normal;color:var(--verde);font-weight:700}
.ag-q{display:block;margin-top:3px;font-size:0.74rem;color:var(--suave);font-style:italic}
.ag-acc{display:flex;gap:6px;margin-top:8px}
.ag-acc .rc-btn{flex:1}
.turno-card.movido{opacity:.45}
.turno-card.movido .turno-nombre{text-decoration:line-through}
.turno-card.cambio{border-style:dashed!important;border-color:var(--verde)!important}
.turno-card .ag-tag{font-size:0.6rem;color:var(--verde);font-weight:700;white-space:nowrap}
.turno-card.movido .ag-tag{color:var(--texto3)}
`;
async function luca(b,tema,w){
  const page=await b.newPage({viewport:{width:w,height:w>800?900:844},deviceScaleFactor:2,locale:'es-AR'});
  const err=[]; page.on('pageerror',e=>err.push(e.message)); page.on('dialog',d=>d.accept());
  await page.addInitScript(FECHA);
  await A.simularSheets(page,{valores:{}});
  await A.abrirEntrenador(page,{alumnos,cobros:{},cobrosNutri:{}});
  await page.evaluate(t=>{document.documentElement.dataset.tema=t;},tema);
  await page.addStyleTag({content:CSS_L});
  // Resumen: el pedido arriba de Para atender
  await page.evaluate(()=>{
    const orig=_rcAtender;
    window._rcAtender=function(...a){
      const h=orig(...a);
      const item=`<div class="rc-item ag" style="align-items:flex-start;flex-wrap:wrap"><span class="dot" style="background:var(--azul,#6aa9e0);margin-top:6px"></span><div style="flex:1;min-width:0"><b>Alumno A · pide cambiar un turno</b>
        <div class="ag-cmb"><s>jue 17 · 19:00</s> → <em>vie 18 · 16:00</em></div><small style="display:block;margin-top:2px;color:var(--texto3)">Solo esta semana · quedan 2 lugares a esa hora</small>
        <span class="ag-q">"El jueves tengo que trabajar hasta tarde"</span>
        <div class="ag-acc"><button class="rc-btn">No puede ser</button><button class="rc-btn ok" style="flex:2">Aceptar cambio</button></div></div></div>`;
      // lo mete como primer ítem de la tarjeta
      return h.replace(/<h3>Para atender <small>(\d*)<\/small><\/h3>/,(m,c)=>`<h3>Para atender <small>${(+c||0)+1}</small></h3>${item}`).replace('<p class="rc-vacio">Nada pendiente ✓</p>','');
    };
    for(const k of Object.keys(cobros)) delete cobros[k];
    renderDashboard();
  });
  await page.evaluate(()=>showPage('dashboard')); await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('.rc-item.ag').scrollIntoView({block:'center'}));
  await page.screenshot({path:OUT+`l1-resumen-${tema}-${w}.png`});
  // Agenda con el cambio aceptado
  await page.evaluate(()=>{ showPage('agenda'); });
  await page.waitForTimeout(300);
  await page.evaluate(()=>{
    const jue=document.querySelector('.dia-body[data-dia="Jueves"] .turno-card[data-id="a0"]');
    jue.classList.add('movido'); jue.querySelector('.turno-fin').innerHTML='<span class="ag-tag">→ vie</span>';
    const vie=document.querySelector('.dia-body[data-dia="Viernes"]');
    const ref=[...vie.querySelectorAll('.turno-card')].find(c=>c.querySelector('.turno-hora').textContent.trim()>='17'&&c.querySelector('.turno-hora').textContent.trim().length>=5&&c.querySelector('.turno-hora').textContent.trim()!=='15:00'&&c.querySelector('.turno-hora').textContent.trim()!=='16:00');
    const nuevo=jue.cloneNode(true); nuevo.className='turno-card freq-2 cambio';
    nuevo.querySelector('.turno-hora').textContent='16:00';
    nuevo.querySelector('.turno-fin').innerHTML='<span class="ag-tag">esta semana</span>';
    vie.insertBefore(nuevo,ref);
    const c=document.querySelector('.dia-body[data-dia="Viernes"]').parentElement.querySelector('.dia-count'); c.textContent=+c.textContent+1;
    const c2=document.querySelector('.dia-body[data-dia="Jueves"]').parentElement.querySelector('.dia-count'); c2.textContent=+c2.textContent-1;
  });
  await page.waitForTimeout(150);
  if(w<800){
    await page.evaluate(()=>document.querySelector('.dia-body[data-dia="Jueves"]').parentElement.scrollIntoView({block:'start'}));
    await page.evaluate(()=>window.scrollBy(0,-70));
  }
  await page.screenshot({path:OUT+`l2-agenda-${tema}-${w}.png`});
  console.log('luca',tema,w,err);
  await page.close();
}

(async()=>{
  const b=await chromium.launch();
  for(const t of ['nocturno','calma']) await portal(b,t);
  await luca(b,'nocturno',390); await luca(b,'calma',390); await luca(b,'calma',1366);
  await b.close();
})();
