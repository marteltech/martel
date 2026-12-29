// Oyunun kural dosyalarını tarayıcı olmadan yükler. Testler ekranı değil, maç motorunu sınar.
const fs = require('fs'), path = require('path');
module.exports = (kok = path.join(__dirname, '..'), tohum) => {
  if (tohum != null) { let h = tohum >>> 0; Math.random = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; } // kadrolar da yinelenebilsin
  const html = fs.readFileSync(path.join(kok, 'index.html'), 'utf8'), hepsi = [...html.matchAll(/<script src="([\w-]+\.js)"/g)].map(m => m[1]);
  const gerek = ['ilceler', 'ligler', 'nufus', 'uyruk', 'motor', 'altyapi', 'mac', 'ekip', 'olay', 'yuzler', 'donem', 'muze'].map(x => x + '.js').filter(f => hepsi.includes(f)).sort((a, b) => hepsi.indexOf(a) - hepsi.indexOf(b));
  const bos = () => {}, el = () => ({ style: {}, dataset: {}, classList: { add: bos, remove: bos, toggle: bos }, addEventListener: bos, append: bos });
  const c = { console, document: { addEventListener: bos, querySelector: () => null, createElement: el, documentElement: el() }, localStorage: { getItem: () => null, setItem: bos }, addEventListener: bos, setTimeout: bos, matchMedia: () => ({ matches: false }) };
  c.window = c;  const ek = 'const Ayar = { dil: "tr" };\n';
  new Function(...Object.keys(c).filter(k => k !== 'console'), 'globalThis', '(() => {' + ek + gerek.map(f => fs.readFileSync(path.join(kok, f), 'utf8')).join('\n;\n') + '\n;globalThis.kos = s => eval(s); })()')(...Object.keys(c).filter(k => k !== 'console').map(k => c[k]), c);
  return c.kos; };
