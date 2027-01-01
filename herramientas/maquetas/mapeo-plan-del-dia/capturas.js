// node capturas.js → recorre la maqueta y saca las capturas; también arma publicar.html (con la letra adentro) en la carpeta que se le pase
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, '../../../Sora-Variable.woff2')).toString('base64');
const html = fs.readFileSync(path.join(__dirname, 'maqueta.html'), 'utf8').replace('SORA_SRC', font);
if (process.argv[2]) fs.writeFileSync(path.join(process.argv[2], 'index.html'), html);
(async () => {
  const b = await chromium.launch(), errs = [];
  await Promise.all(['dark', 'light'].map(async colorScheme => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme });
    p.setDefaultTimeout(4000); p.on('pageerror', e => { errs.push(e.message); console.log('ERROR', e.message); }); await p.setContent(html);
    const t = (a, v) => p.click(`[data-a="${a}"]${v == null ? '' : `[data-v="${v}"]`}`), f = async n => { await p.waitForTimeout(350); const o = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(x => x.scrollWidth > x.clientWidth + 2 && x.clientWidth && !x.matches('.chips,.tabs,.tabs *,.slots,.slot,svg *')).map(x => x.className + ':' + x.textContent.slice(0, 20))); if (o.length) console.log(n, 'desborda', o.slice(0, 4)); await p.screenshot({ path: `${__dirname}/capturas/${n}-${colorScheme === 'dark' ? 'nocturno' : 'calma'}.png` }); };
    await f('1-principal'); await t('plan', 'hace'); await f('2-plan-listo'); await t('cambiar', 0); await f('3-cambiar'); await p.mouse.click(190, 20); await t('atras');
    await t('armar'); await t('tog', 0); await t('pat', 'traccion'); await t('tog', 6); await t('pat', 'rodilla'); await t('tog', 12); await f('4-elegir');
    await t('pat', 'cadera'); await t('tog', 17); await t('tog', 18); await p.waitForTimeout(100); if (await p.locator('.ej.on').count() !== 1) errs.push('dejó elegir 5');
    await t('acore'); await t('tog', 31); await f('5-core'); await t('listo'); await t('cargar', 0); await p.click('[data-f="kg"][data-v="1"]'); await p.click('[data-f="kg"][data-v="1"]'); await f('6-anotar');
    await t('guardar'); await t('cargar', 1); await t('guardar'); await p.waitForTimeout(2600); await f('7-plan-del-dia');
    for (const k of [2, 3, 4]) { await t('cargar', k); if (k === 2) await p.click('[data-f="r"][data-v="1"]'); await t('guardar'); } await t('terminar'); await p.waitForTimeout(2400); await f('8-terminado');
    await t('amapeo'); await t('el', 'KB'); await f('9-mapeo'); await t('ver', 0); await f('10-progreso'); await p.keyboard.press('Escape');
    await t('tab', 'entrenar'); await t('el', 'KB'); for (const e of ['KB', 'TRX', 'Banda', 'Landmine', 'Barra']) { await t('el', e); console.log(colorScheme, e, await p.$$eval('.plan b', x => x.map(y => y.textContent).join(', '))); if (e === 'TRX') await f('11-planes-por-elemento'); }
  }));
  console.log('errores:', errs); await b.close();
})();
