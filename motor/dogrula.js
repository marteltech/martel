#!/usr/bin/env node
// Senaryo doğrulayıcı. Kullanım: node motor/dogrula.js <bolum_klasoru>
// Çıkış kodu 0: geçerli (uyarılar olabilir), 1: hata var.
const fs = require('fs');
const path = require('path');
const { KATALOG } = require('./cizim.js');

const bolum = process.argv[2];
if (!bolum) { console.error('Kullanım: node motor/dogrula.js <bolum_klasoru>'); process.exit(1); }
const hatalar = [], uyarilar = [];
let s;
try { s = JSON.parse(fs.readFileSync(path.join(bolum, 'senaryo.json'), 'utf8')); }
catch (e) { console.error('senaryo.json okunamadı: ' + e.message); process.exit(1); }

const bilinmeyen = (deger, liste, yer) => { if (deger != null && deger !== '' && !liste.includes(deger)) hatalar.push(`${yer}: "${deger}" bilinmiyor. Seçenekler: ${liste.filter(Boolean).join(', ')}`); };
const aralik = (v, a, b, yer) => { if (v != null && (typeof v !== 'number' || v < a || v > b)) hatalar.push(`${yer}: ${v} değeri ${a}..${b} aralığında olmalı`); };

for (const alan of ['baslik', 'ders', 'karakterler', 'sahneler']) if (!s[alan]) hatalar.push(`"${alan}" alanı eksik`);
if (s.baslik && s.baslik.length > 40) uyarilar.push(`Başlık uzun (${s.baslik.length} karakter); ekranda 2 satıra bölünür. 30 karakter altı önerilir.`);

const karakterler = s.karakterler || {};
for (const [id, k] of Object.entries(karakterler)) {
  bilinmeyen(k.tur, KATALOG.turler, `karakterler.${id}.tur`);
  if (!k.ad) uyarilar.push(`karakterler.${id}: "ad" alanı yok (YouTube açıklaması için gerekli)`);
  for (const a of [].concat(k.aksesuar || [])) bilinmeyen(a, KATALOG.aksesuarlar, `karakterler.${id}.aksesuar`);
  for (const r of ['renk', 'gobek', 'kiyafet', 'pantolon', 'sac', 'aksesuar_renk']) if (k[r] && !/^#[0-9a-fA-F]{6}$/.test(k[r])) hatalar.push(`karakterler.${id}.${r}: "#rrggbb" biçiminde olmalı`);
}

const sahneler = s.sahneler || [];
if (sahneler.length < 6 || sahneler.length > 16) uyarilar.push(`Sahne sayısı ${sahneler.length}; 8-14 arası önerilir.`);
let kelime = 0;
const kullanilan = new Set();
sahneler.forEach((sh, i) => {
  const yer = `sahneler[${i}] (sahne ${i + 1})`;
  if (!sh.anlatim || !sh.anlatim.trim()) hatalar.push(`${yer}: "anlatim" boş`);
  const k = (sh.anlatim || '').split(/\s+/).filter(Boolean).length;
  kelime += k;
  if (k > 75) uyarilar.push(`${yer}: anlatım ${k} kelime; sahne çok uzun kalır, ikiye bölün (en fazla ~60 kelime).`);
  if (/\d/.test(sh.anlatim || '')) uyarilar.push(`${yer}: anlatımda rakam var; seslendirme için sayıları yazıyla yazın.`);
  bilinmeyen(sh.arkaplan, KATALOG.arkaplanlar, `${yer}.arkaplan`);
  bilinmeyen(sh.zaman, KATALOG.zamanlar, `${yer}.zaman`);
  bilinmeyen(sh.hava, KATALOG.havalar, `${yer}.hava`);
  if (!sh.arkaplan) hatalar.push(`${yer}: "arkaplan" eksik`);
  if (sh.arkaplan === 'ev_ici' && sh.hava) uyarilar.push(`${yer}: ev içinde hava efekti (${sh.hava}) tuhaf görünür`);
  (sh.nesneler || []).forEach((n, j) => {
    bilinmeyen(n.tur, KATALOG.nesneler, `${yer}.nesneler[${j}].tur`);
    aralik(n.x, -0.2, 1.2, `${yer}.nesneler[${j}].x`);
    aralik(n.derinlik, 0, 1, `${yer}.nesneler[${j}].derinlik`);
    aralik(n.gorun, 0, 1, `${yer}.nesneler[${j}].gorun`);
  });
  const oyuncular = sh.oyuncular || [];
  if (!oyuncular.length) uyarilar.push(`${yer}: sahnede hiç karakter yok`);
  const xler = [];
  oyuncular.forEach((o, j) => {
    const oy = `${yer}.oyuncular[${j}]`;
    if (!karakterler[o.karakter]) hatalar.push(`${oy}: "${o.karakter}" karakterler listesinde yok`);
    kullanilan.add(o.karakter);
    aralik(o.x, -0.3, 1.3, `${oy}.x`);
    aralik(o.derinlik, 0, 1, `${oy}.derinlik`);
    aralik(o.yukseklik, 0, 0.6, `${oy}.yukseklik`);
    if (o.yon && !['sag', 'sol'].includes(o.yon)) hatalar.push(`${oy}.yon: "sag" ya da "sol" olmalı`);
    bilinmeyen(o.ifade, KATALOG.ifadeler, `${oy}.ifade`);
    (o.hareketler || []).forEach((h, m) => {
      const hy = `${oy}.hareketler[${m}]`;
      bilinmeyen(h.tip, KATALOG.hareketler, `${hy}.tip`);
      aralik(h.bas, 0, 1, `${hy}.bas`); aralik(h.bit, 0, 1, `${hy}.bit`);
      if (h.bas != null && h.bit != null && h.bit < h.bas) hatalar.push(`${hy}: bit (${h.bit}) bas'tan (${h.bas}) küçük`);
      if (['yuru', 'kos', 'uc'].includes(h.tip) && h.x == null) hatalar.push(`${hy}: "${h.tip}" için hedef "x" gerekli`);
      if (h.tip === 'ifade') bilinmeyen(h.ifade, KATALOG.ifadeler, `${hy}.ifade`);
      if (h.tip === 'don' && !['sag', 'sol'].includes(h.yon)) hatalar.push(`${hy}: "don" için yon "sag"/"sol" gerekli`);
    });
    const sonX = (o.hareketler || []).filter((h) => h.x != null).reduce((x, h) => h.x, o.x != null ? o.x : 0.5);
    xler.push({ id: o.karakter, x: o.x != null ? o.x : 0.5, sonX, d: o.derinlik || 0 });
  });
  for (let a = 0; a < xler.length; a++) for (let b = a + 1; b < xler.length; b++) {
    if (Math.abs(xler[a].d - xler[b].d) < 0.2 && Math.abs(xler[a].x - xler[b].x) < 0.08) uyarilar.push(`${yer}: "${xler[a].id}" ile "${xler[b].id}" başlangıçta üst üste (x farkı < 0.08)`);
    if (Math.abs(xler[a].d - xler[b].d) < 0.2 && Math.abs(xler[a].sonX - xler[b].sonX) < 0.08) uyarilar.push(`${yer}: "${xler[a].id}" ile "${xler[b].id}" sahne sonunda üst üste`);
  }
  const konusan = oyuncular.filter((o) => o.konusuyor || (o.hareketler || []).some((h) => h.tip === 'konus'));
  if (/[“"«]|dedi|diye sordu|diye bağırdı/.test(sh.anlatim || '') && !konusan.length) uyarilar.push(`${yer}: anlatımda konuşma var ama hiçbir karakter "konusuyor" değil`);
});
for (const id of Object.keys(karakterler)) if (!kullanilan.has(id)) uyarilar.push(`karakterler.${id} hiçbir sahnede kullanılmıyor`);

// süre tahmini: ~1.6 kelime/sn + sahne başına ~1.5 sn boşluk + başlık/son ~14 sn
const tahmin = kelime / 1.6 + sahneler.length * 1.5 + 14;
if (tahmin < 120) uyarilar.push(`Tahmini süre ${(tahmin / 60).toFixed(1)} dk; hedef 2-5 dk. Hikâyeyi uzatın (toplam ${kelime} kelime).`);
if (tahmin > 300) hatalar.push(`Tahmini süre ${(tahmin / 60).toFixed(1)} dk; 5 dakikayı aşıyor. Kısaltın (toplam ${kelime} kelime).`);

console.log(`Sahne: ${sahneler.length} | Kelime: ${kelime} | Tahmini süre: ${(tahmin / 60).toFixed(1)} dk`);
uyarilar.forEach((u) => console.log('UYARI: ' + u));
hatalar.forEach((h) => console.log('HATA:  ' + h));
console.log(hatalar.length ? `\n${hatalar.length} hata — senaryo düzeltilmeli.` : '\nSenaryo geçerli.');
process.exit(hatalar.length ? 1 : 0);
