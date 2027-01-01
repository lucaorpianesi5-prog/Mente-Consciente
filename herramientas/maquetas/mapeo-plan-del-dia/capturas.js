// node capturas.js [carpeta] → recorre la maqueta y saca las capturas; si se le pasa una carpeta, deja ahí index.html con la letra adentro
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../../../Sora-Variable.woff2')).toString('base64');
const html = fs.readFileSync(path.join(__dirname, 'maqueta.html'), 'utf8').replace('SORA_SRC', font);
if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'index.html'), html);
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all(['dark', 'light'].map(async colorScheme => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme }); p.setDefaultTimeout(4000);
    p.on('pageerror', e => { errs.push(e.message); console.log('ERROR', e.message); }); await p.setContent(html);
    const t = (a, v) => p.click(`[data-a="${a}"]${v == null ? '' : `[data-v="${v}"]`}`), txt = s => p.textContent(s);
    const f = async (n, ms = 650) => { await p.waitForTimeout(ms);
      const o = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(x => x.scrollWidth > x.clientWidth + 2 && x.clientWidth && !x.matches('.tabs,.tabs *,.slots,.slot,svg *')).map(x => x.className + ':' + x.textContent.slice(0, 20))); if (o.length) console.log(n, 'desborda', o.slice(0, 4));
      await p.screenshot({ path: `${__dirname}/capturas/${n}-${colorScheme === 'dark' ? 'nocturno' : 'calma'}.png` }); };
    const nc = colorScheme === 'dark' ? 'nocturno' : 'calma', sigue = () => p.waitForTimeout(450);
    await f('1-brote'); assert.match(await txt('.hero'), /Armado por Luca · Día 1 de 2.*Press banca.*descarga/s);
    await p.evaluate(() => document.querySelector('main').scrollTop = 420); await f('2-brote-abajo');
    // el plan de Luca, un ejercicio por vez: el favorito con 4 semanas seguidas pide descarga
    await t('ya'); await f('3-descarga'); assert.match(await txt('.paso.gr'), /30/); await t('nodesc'); assert.match(await txt('.paso.gr'), /40/); await t('atras'); await t('seguir');
    await p.click('[data-a="guardar"]'); assert.match(await txt('.gt'), /Rodilla/); await t('ir', 0); await t('corregir'); assert.match(await txt('.paso.gr'), /40/);
    await p.setContent(html); await t('ya'); await t('guardar'); assert.match(await txt('.gt'), /Rodilla/);   // ahora sí, con la descarga
    for (const k of [1, 2]) await p.click('[data-f="kg"][data-v="1"]'); await f('4-ejercicio'); await t('guardar'); await f('5-subio', 500); await p.waitForTimeout(1000);
    await t('guardar'); await t('guardar'); await t('guardar'); await f('6-terminado'); assert.match(await txt('main'), /30 kg.*Descarga ✓/s); await t('guardarP'); assert.match(await txt('main'), /Está en tus planes/);
    await t('amapeo'); await p.waitForTimeout(2300); await f('7-biblioteca'); assert.match(await txt('.ej >> nth=0'), /Press banca.*40.*kg/s);
    await p.click('.ej >> nth=0'); await f('8-progreso'); await p.keyboard.press('Escape'); await p.click('.cj .fv[data-v="0"]'); await t('solo'); assert.equal(await p.locator('.ej').count(), 4); await t('solo');
    await t('tab', 'entrenar'); assert.equal(await p.locator('[data-a="mio"]').count(), 2);
    // armar uno propio: avanza solo de patrón y, con el cuarto, pasa a core
    await t('armar'); await p.click('.ej >> nth=1'); await sigue(); assert.match(await txt('.tabs .on'), /Tracción/); await p.click('.ej >> nth=0'); await p.waitForTimeout(2300); await f('9-armar');
    await p.click('.ej >> nth=0'); await sigue(); assert.match(await txt('.tabs .on'), /Cadera/); await p.click('.ej >> nth=0'); await sigue(); assert.match(await txt('h1'), /core/); await p.click('.ej >> nth=1'); await f('10-core');
    // el lado de Luca
    await p.setContent(html); await t('nav', 'perfil'); await t('aluca'); await f('11-luca'); await t('cambiarL', 3); await f('12-luca-cambiar'); await p.click('[data-a="poner"] >> nth=0'); await t('dia2', 1); await t('cero');
    for (let k = 0; k < 4; k++) { await p.click('.ej >> nth=0'); await sigue(); } await p.click('.ej >> nth=0'); await t('listo'); assert.match(await txt('.seg .on'), /Día 2/); await t('mandar'); assert.match(await txt('.hero'), /Día 2/);
  }));
  console.log('errores:', errs); await b.close();
})();
