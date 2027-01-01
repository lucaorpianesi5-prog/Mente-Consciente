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
    await f('1-principal'); await t('filtros'); await t('el', 'KB'); await t('el', 'TRX'); await f('2-filtros'); await t('el', ''); await p.click('.hoja [data-a="cerrar"]');
    await t('plan', 'sup'); await f('3-plan-listo'); await t('cambiar', 0); await p.keyboard.press('Escape'); await t('atras');
    // armar: avanza solo de patrón y, con el cuarto, pasa a core
    await t('armar'); await p.click('.ej >> nth=0'); await p.waitForTimeout(190); await p.screenshot({ path: `${__dirname}/capturas/4-viaja-${colorScheme === 'dark' ? 'nocturno' : 'calma'}.png` });
    await p.waitForTimeout(450); assert.match(await txt('.tabs .on'), /Tracción/); await p.click('.ej >> nth=0'); await p.waitForTimeout(450); await f('5-elegir');
    await p.click('.ej >> nth=0'); await p.waitForTimeout(450); assert.match(await txt('.tabs .on'), /Cadera/); await p.click('.ej >> nth=0'); await p.waitForTimeout(450); assert.match(await txt('h1'), /core/);
    await p.click('.ej >> nth=1'); await f('6-core');
    // un ejercicio por vez: subir, igual, corregir, saltar
    await t('listo'); await f('7-ejercicio'); await p.click('[data-f="kg"][data-v="1"]'); await p.click('[data-f="kg"][data-v="1"]'); assert.match(await txt('.bt.gr'), /Guardar 14 kg/); await t('guardar'); await f('8-subio', 500); await p.waitForTimeout(1000);
    assert.match(await txt('.gt'), /Tracción/); await t('ir', 0); await t('corregir'); await p.click('[data-f="kg"][data-v="1"]'); await t('guardar'); await p.waitForTimeout(1500); await t('guardar'); await f('9-otro-patron');
    await t('saltar'); await t('guardar'); await p.waitForTimeout(100); await t('guardar'); await t('guardar'); await f('10-terminado'); assert.equal(await p.locator('.it').count(), 5); assert(!/Sin hacer/.test(await txt('main')));
    await t('amapeo'); await f('11-mapeo'); await p.click('.ej >> nth=0'); await f('12-progreso'); await p.keyboard.press('Escape'); await t('tab', 'entrenar'); await f('13-despues');
  }));
  console.log('errores:', errs); await b.close();
})();
