const fs=require('fs');
const src=fs.readFileSync(__dirname+'/maqueta.js','utf8');
const CSS_P=eval(src.match(/const CSS_P=(`[\s\S]*?`);/)[1]);
const A=require('../../arnes.js');
const {chromium}=require('playwright');
const OCUP={Jueves:{18:3,19:1},Viernes:{8:1,9:0,15:2,16:1,17:3,18:2,19:1}};
const FRANJAS={Jueves:[[18,20]],Viernes:[[8,10],[15,20]]};
(async()=>{
  const b=await chromium.launch();
  for(const tema of ['nocturno','calma']){
  const page=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'es-AR'});
  const err=[]; page.on('pageerror',e=>err.push(e.message));
  await page.addInitScript(()=>{ const fijo=new Date(2026,11,16,10,30).getTime(),D=Date; class F extends D{constructor(...a){a.length?super(...a):super(fijo);} static now(){return fijo;}} window.Date=F; });
  await A.abrirPortal(page,{alumno:{nombre:'Alumno B',horario:'Jueves:13:00-14:00|Viernes:09:00-10:00',dias:'Jueves|Viernes',frecuencia:'2',monto:'30000',estado:'activo',diaPago:'10'},asistencias:[],pagos:[],frases:[],version:'1.6'});
  await page.evaluate(t=>{document.documentElement.dataset.tema=t; document.body.dataset.tema=t;},tema);
  await page.addStyleTag({content:CSS_P+'.ag-nota{margin-top:7px;font-size:0.7rem;color:var(--pd-text3);line-height:1.4}.ag-nota b{color:var(--pd-crema)}'});
  await page.evaluate(({OCUP,FRANJAS})=>{
    const hora=h=>`${String(h).padStart(2,'0')}:00`;
    const dias=[['Jueves',17],['Viernes',18]];
    const grupos=dias.map(([d,num])=>{
      const hs=[]; FRANJAS[d].forEach(([i,f])=>{for(let h=i;h<f;h++) hs.push(h);});
      const slots=hs.map(h=>{
        const tuyo=d==='Viernes'&&h===9, lib=3-(OCUP[d][h]||0), sel=d==='Viernes'&&h===18;
        if(tuyo) return `<button class="ag-s tuyo" disabled><b>${hora(h)}</b><small>tu turno</small></button>`;
        if(lib<=0) return `<button class="ag-s lleno" disabled><b>${hora(h)}</b><small>completo</small></button>`;
        return `<button class="ag-s${lib===1?' poco':''}${sel?' on':''}"><b>${hora(h)}</b><small>${lib===1?'1 lugar':lib+' lugares'}</small></button>`;
      }).join('');
      return `<div class="ag-dia"><div>${d} ${num}</div><div class="ag-grid">${slots}</div></div>`;
    }).join('');
    let e=document.querySelector('.bq-prox'); while(e.parentElement&&e.parentElement!==document.body) e=e.parentElement;
    e.insertAdjacentHTML('beforeend',`<div class="ag-velo"></div><div class="ag-hoja">
      <div class="ag-asa"></div>
      <h3>Cambiar un turno</h3>
      <p class="sub">Solo para esta semana: la que viene volvés a tu horario de siempre. Pedilo hasta 24 h antes del horario nuevo; tu entrenador lo tiene que confirmar.</p>
      <div class="ag-eti">Turno que querés mover</div>
      <div class="ag-mio"><button class="on">Jueves 17 · 13:00</button><button>Viernes 18 · 09:00</button></div>
      <p class="ag-nota"><b>Tu horario del jueves es especial</b> (fuera de los turnos generales): sigue siendo tuyo, y la semana que viene volvés a él.</p>
      <div class="ag-eti">¿A cuándo?</div>
      ${grupos}
      <div class="ag-res"><s>Jueves 17 · 13:00</s> → <b>Viernes 18 · 18:00</b></div>
      <div class="ag-bts"><button class="no">Cancelar</button><button class="si">Pedir el cambio</button></div>
    </div>`);
  },{OCUP,FRANJAS});
  await page.waitForTimeout(150);
  await page.screenshot({path:__dirname+`/capturas/esp-hoja-${tema}.png`});
  console.log(tema,err); await page.close();
  }
  await b.close();
})();
