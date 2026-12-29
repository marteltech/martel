// Dosyalar tek kapsamı paylaşır: aynı adlı iki üst düzey işlev birbirini sessizce ezer. node test/ad-test.js
const fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '..'), yer = {}; let hata = 0;
for (const [, f] of fs.readFileSync(path.join(KOK, 'index.html'), 'utf8').matchAll(/<script src="([\w-]+\.js)"/g)) fs.readFileSync(path.join(KOK, f), 'utf8').split('\n').forEach((s, i) => { const m = s.match(/^(?:async )?function\*? ([\w$]+)/) || s.match(/^(?:const|let|var) ([\w$]+)/); if (m) (yer[m[1]] ||= []).push(f + ':' + (i + 1)); });
for (const [ad, l] of Object.entries(yer)) if (l.length > 1) { hata++; console.log('SORUN  ' + ad + ' birden çok yerde: ' + l.join(', ')); }
console.log(hata ? hata + ' sorun' : 'geçti  ' + Object.keys(yer).length + ' üst düzey adın hepsi tek'); process.exit(hata ? 1 : 0);
