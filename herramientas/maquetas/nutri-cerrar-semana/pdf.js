// Resumen semanal: HTML → PDF A4 (muestra). node pdf.js
const { chromium } = require('playwright');
const path = require('path'), D = require('./datos.js');
const R = 'file://' + path.resolve(__dirname, '../../..');
const f = n => Math.round(n).toLocaleString('es-AR');
const K = ['k', 'p', 'c', 'g', 'f'], N = ['Kcal', 'Proteína', 'Carbohidratos', 'Grasas', 'Fibra'], COL = ['#9A6B1F', '#5E8397', '#A07A2A', '#86874A', '#2E7D4F'];
const NOM = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dia = x => { const [d, m, a] = x.split('/'); return NOM[new Date(a, m - 1, d).getDay()] + ' ' + d + '/' + m; };
const sum = (ms, k) => ms.reduce((s, m) => s + m[k], 0);
const tot = Object.fromEntries(K.map(k => [k, D.DIAS.reduce((s, x) => s + sum(x[1], k), 0)]));
const alc = D.DIAS.flatMap(x => x[1]).filter(m => m.a).length;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><style>
@font-face{font-family:Sora;src:url(${R}/Sora-Variable.woff2);font-weight:400 800}
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font:10.5px/1.45 Sora,sans-serif;color:#14201A;-webkit-print-color-adjust:exact}
.p{width:210mm;height:296.5mm;padding:13mm 14mm 11mm;position:relative;page-break-after:always;overflow:hidden}.p:last-child{page-break-after:auto}
header{display:flex;align-items:center;gap:12px;border-bottom:2px solid #2E7D4F;padding-bottom:11px}
header img{width:42px;height:42px;border-radius:11px}header div{flex:1}header h1{margin:0;font-size:19px;line-height:1.2}header small{color:#4D5E55;font-size:10.5px}
header .r{text-align:right;flex:0 0 auto}header .r b{display:block;font-size:12px}
h2{font-size:12.5px;margin:17px 0 7px;color:#1F5C3A}
.kp{display:grid;grid-template-columns:1.25fr repeat(4,1fr);gap:8px}
.k{border:1px solid #d9e0da;border-radius:10px;padding:9px 10px}.k span{color:#4D5E55;font-size:9.5px}.k b{display:block;font-size:19px;line-height:1.25}.k small{color:#4D5E55;font-size:9px}
.b{height:6px;border-radius:4px;background:#e8ece8;margin:6px 0 3px;overflow:hidden}.b i{display:block;height:100%}
.k em{font-style:normal;font-weight:700;font-size:9.5px}
table{width:100%;border-collapse:collapse}th{font-size:9px;color:#4D5E55;text-align:right;padding:4px 6px;font-weight:600}td{padding:5.5px 6px;border-top:1px solid #e3e8e3;text-align:right;font-variant-numeric:tabular-nums}
th:first-child,td:first-child{text-align:left}tr.t td{font-weight:700;background:#EEF3EE}
.res{display:flex;gap:18px;margin-top:9px;color:#4D5E55}.res b{color:#14201A}
ul{margin:0;padding-left:15px}li{margin:3px 0}
.ch{margin-top:18px;border-top:1px solid #d9e0da;padding-top:8px;font-size:8.5px;color:#4D5E55;display:flex;flex-wrap:wrap;gap:3px 16px}.ch b{color:#14201A}
.c td,.c th{padding:3.6px 6px;font-size:9.4px}.c th{font-size:8.5px}.c tr:not(.d) td:nth-child(2),.c th:nth-child(2){text-align:left}.c td:first-child{color:#4D5E55;width:66px}
.c tr.d td{background:#EEF3EE;font-weight:700;color:#14201A;border-top:none;padding-top:4.5px;padding-bottom:4.5px}.c tr.no td{color:#7b877f}
.al{font-size:8px;font-weight:700;color:#8a560f;background:#f6eedd;border-radius:8px;padding:1px 6px;margin-left:5px;white-space:nowrap}
footer{position:absolute;left:14mm;right:14mm;bottom:8mm;display:flex;justify-content:space-between;font-size:8.5px;color:#627166}
</style><body>
<div class="p"><header><img src="${R}/icon-192.png"><div><h1>Resumen de Nutrición</h1><small>Alumno Prueba</small></div><div class="r"><b>Mes 8 · Semana 4</b><small>22/12/2026 al 28/12/2026</small></div></header>
<h2>Promedio por día y objetivo</h2><div class="kp">${K.map((k, i) => { const v = tot[k] / 7, p = Math.round(v / D.OBJ[k] * 100), u = i ? ' g' : ''; return `<div class="k"><span>${N[i]}</span><b>${f(v)}${u}</b><div class="b"><i style="width:${Math.min(100, p)}%;background:${COL[i]}"></i></div><em>${p}%</em> <small>de ${f(D.OBJ[k])}${u}</small></div>`; }).join('')}</div>
<div class="res"><span><b>7 de 7</b> días completos</span><span><b>${alc}</b> comidas con alcohol</span><span>Peso actual <b>78 kg</b></span><span>Peso deseado <b>75 kg</b></span></div>
<h2>Total de cada día</h2><table><tr><th>Día</th>${N.map((n, i) => `<th>${n}${i ? ' (g)' : ''}</th>`).join('')}</tr>
${D.DIAS.map(([d, ms]) => `<tr><td>${dia(d)}</td>${K.map(k => `<td>${f(sum(ms, k))}</td>`).join('')}</tr>`).join('')}
<tr class="t"><td>Suma de la semana</td>${K.map(k => `<td>${f(tot[k])}</td>`).join('')}</tr><tr class="t"><td>Promedio por día</td>${K.map(k => `<td>${f(tot[k] / 7)}</td>`).join('')}</tr></table>
<h2>Notas de Luca</h2><ul>${D.NOTAS.map(n => `<li>${n}</li>`).join('')}</ul>
<div class="ch"><span>Metabolismo basal <b>1.720 kcal</b></span><span>Gasto total estimado <b>2.480 kcal</b></span><span>Déficit <b>280 kcal</b></span><span>30 años · 175 cm · Hombre</span><span>Grasa corporal <b>24%</b></span><span>Actividad <b>Moderada</b></span></div>
<footer><span>Mente Consciente</span><span>1 de 2</span></footer></div>
<div class="p"><header><div><h1>Comidas de la semana</h1><small>Alumno Prueba</small></div><div class="r"><b>Mes 8 · Semana 4</b><small>22/12/2026 al 28/12/2026</small></div></header>
<table class="c" style="margin-top:10px"><tr><th></th><th>Comida</th><th>Kcal</th><th>Prot.</th><th>Carb.</th><th>Grasas</th><th>Fibra</th></tr>
${D.DIAS.map(([d, ms]) => `<tr class="d"><td colspan="2" style="color:inherit">${dia(d)}</td>${K.map(k => `<td>${f(sum(ms, k))}</td>`).join('')}</tr>` + ms.map((m, e) => `<tr class="${m.k ? '' : 'no'}"><td>${D.ETAPAS[e]}</td><td>${m.t}${m.a ? '<span class="al">con alcohol</span>' : ''}</td>${K.map(k => `<td>${f(m[k])}</td>`).join('')}</tr>`).join('')).join('')}</table>
<footer><span>Mente Consciente</span><span>2 de 2</span></footer></div></body></html>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 794, height: 1122 }, deviceScaleFactor: 2 });
  require('fs').writeFileSync(__dirname + '/_r.html', html);
  await p.goto('file://' + __dirname + '/_r.html'); await p.waitForTimeout(400);
  await p.pdf({ path: __dirname + '/capturas/Nutricion - Mes 8 Semana 4.pdf', preferCSSPageSize: true, printBackground: true });
  const e = await p.$$('.p'); for (let i = 0; i < e.length; i++) await e[i].screenshot({ path: `${__dirname}/capturas/pdf-${i + 1}.png` });
  console.log(await p.$$eval('.p', x => x.map(y => [y.scrollHeight, y.clientHeight])));
  require('fs').unlinkSync(__dirname + '/_r.html'); await b.close();
})();
