#!/usr/bin/env node
/* Kanal görselleri: node motor/kanal.js kanal
 *  sahne 1 -> cikti/banner.png (2560x1440; karakterler ortadaki 1546x423 güvenli alanda)
 *  sahne 2 -> cikti/profil.png (800x800; YouTube daire kırpar) */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const BOLUM = path.resolve(process.argv[2] || 'kanal');
const s = JSON.parse(fs.readFileSync(path.join(BOLUM, 'senaryo.json'), 'utf8'));
s._kok = 'file://' + BOLUM + '/';
(async () => {
  const cikti = path.join(BOLUM, 'cikti'); fs.mkdirSync(cikti, { recursive: true });
  const t = await chromium.launch();
  const ac = async (dsf) => {
    const p = await t.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dsf });
    await p.goto('file://' + path.join(__dirname, 'sahne.html'));
    await p.evaluate(async () => { await document.fonts.ready; });
    await p.evaluate((x) => window.yukle(x), s);
    return p;
  };
  let p = await ac(4 / 3);
  await p.evaluate(() => window.ciz({ tip: 'sahne', i: 0, sure: 8 }, 2.4));
  await p.screenshot({ path: path.join(cikti, 'banner.png') });
  const k = JSON.parse(process.env.PROFIL_KIRP || '{"x":665,"y":330,"b":590}');
  p = await ac(800 / k.b);
  await p.evaluate(() => window.ciz({ tip: 'sahne', i: 1, sure: 8 }, 2.4));
  await p.screenshot({ path: path.join(cikti, 'profil.png'), clip: { x: k.x, y: k.y, width: k.b, height: k.b } });
  await t.close();
  console.log('Hazır:', cikti);
})().catch((e) => { console.error(e); process.exit(1); });
