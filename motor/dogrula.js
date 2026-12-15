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

const MUZIKLER = ['neseli', 'sakin', 'gizemli', 'uzgun', 'heyecanli', 'kutlama', 'komik'];
const ORTAMLAR = ['kuslar', 'circir', 'yagmur', 'ruzgar', 'dalga', 'yok'];
const SERITLER = ['kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor'];
const EFEKTLER = ['pop', 'boing', 'parilti', 'vuus', 'zil', 'vurgu', 'davul', 'alkis', 'kanat', 'su', 'sihir'];
const BPM = { neseli: 104, sakin: 72, gizemli: 80, uzgun: 64, heyecanli: 132, kutlama: 116, komik: 112 };
for (const alan of ['baslik', 'ders', 'karakterler', 'sahneler']) if (!s[alan]) hatalar.push(`"${alan}" alanı eksik`);
bilinmeyen(s.son_muzik, MUZIKLER, 'son_muzik');
for (const [ad, k] of Object.entries(s.klipler || {})) {
  if (!['acilis', 'kapanis'].includes(ad)) hatalar.push(`klipler.${ad}: yalnızca "acilis" ve "kapanis" desteklenir`);
  if (!k.istek) hatalar.push(`klipler.${ad}: "istek" (İngilizce kamera/atmosfer tarifi) gerekli`);
  if (k.kaynak_sahne != null && !(s.sahneler || [])[k.kaynak_sahne]) hatalar.push(`klipler.${ad}.kaynak_sahne: ${k.kaynak_sahne} numaralı sahne yok`);
  else if (k.kaynak_sahne != null && !(s.sahneler[k.kaynak_sahne].yz_arkaplan)) uyarilar.push(`klipler.${ad}: kaynak sahnenin "yz_arkaplan" alanı yok; klip görselden değil yalnızca metinden üretilir (stil tutarlılığı düşer)`);
}

const karakterler = s.karakterler || {};
for (const [id, k] of Object.entries(karakterler)) {
  bilinmeyen(k.tur, KATALOG.turler, `karakterler.${id}.tur`);
  if (!k.ad) uyarilar.push(`karakterler.${id}: "ad" alanı yok (YouTube açıklaması için gerekli)`);
  for (const a of [].concat(k.aksesuar || [])) bilinmeyen(a, KATALOG.aksesuarlar, `karakterler.${id}.aksesuar`);
  for (const r of ['renk', 'gobek', 'kiyafet', 'pantolon', 'sac', 'aksesuar_renk']) if (k[r] && !/^#[0-9a-fA-F]{6}$/.test(k[r])) hatalar.push(`karakterler.${id}.${r}: "#rrggbb" biçiminde olmalı`);
}

const sahneler = s.sahneler || [];
// "hedef_dk" verilirse (ör. 7) süre sınırları ona göre: hedef ± 1 dk; yoksa 2-5 dk
const hedef = typeof s.hedef_dk === 'number' ? s.hedef_dk : null;
const enAz = hedef ? (hedef - 1) * 60 : 120, enCok = hedef ? (hedef + 1) * 60 : 300;
const sahneUst = hedef ? Math.max(16, Math.round(hedef * 3.5)) : 16;
if (sahneler.length < 6 || sahneler.length > sahneUst) uyarilar.push(`Sahne sayısı ${sahneler.length}; ${hedef ? `${Math.round(hedef * 2.5)}-${sahneUst}` : '8-14'} arası önerilir.`);
if (s.mirilti !== false && s.seri === 'lalu') hatalar.push('La & Lu dizisinde insan sesine benzeyen hiçbir ses olmamalı: "mirilti": false ekleyin.');
let toplamSure = 0;
const kullanilan = new Set();
sahneler.forEach((sh, i) => {
  const yer = `sahneler[${i}] (sahne ${i + 1})`;
  if (sh.anlatim) hatalar.push(`${yer}: "anlatim" alanı kaldırıldı (konuşma yok). Olayı "aciklama" alanına yaz, ekranda hareketlerle anlat.`);
  if (!sh.aciklama) uyarilar.push(`${yer}: "aciklama" yok (sahnede ne olduğunu animatör ve kontrol için tek cümleyle yaz)`);
  if (sh.sure == null) hatalar.push(`${yer}: "sure" (saniye) gerekli`);
  aralik(sh.sure, 3, 24, `${yer}.sure`);
  bilinmeyen(sh.muzik, MUZIKLER, `${yer}.muzik`);
  if (!sh.muzik) uyarilar.push(`${yer}: "muzik" yok (varsayılan neseli)`);
  bilinmeyen(sh.ortam, ORTAMLAR, `${yer}.ortam`);
  (sh.efektler || []).forEach((e, j) => { bilinmeyen(e.tip, EFEKTLER, `${yer}.efektler[${j}].tip`); aralik(e.an, 0, 1, `${yer}.efektler[${j}].an`); });
  if (sh.yz_arkaplan && /[ğüşıöçĞÜŞİÖÇ]/.test(sh.yz_arkaplan)) uyarilar.push(`${yer}: yz_arkaplan İngilizce yazılmalı`);
  const olcu = 240 / (BPM[sh.muzik] || 104);
  toplamSure += Math.max(1, Math.round((sh.sure || 8) / olcu)) * olcu;
  const hareketSayisi = (sh.oyuncular || []).reduce((n, o) => n + (o.hareketler || []).length + (o.konusuyor ? 1 : 0), 0);
  if ((sh.oyuncular || []).length && hareketSayisi === 0) uyarilar.push(`${yer}: hiçbir hareket yok; konuşma olmadığı için sahne ancak hareketle anlaşılır`);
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
    aralik(n.kaybol, 0, 1, `${yer}.nesneler[${j}].kaybol`);
    aralik(n.kon, 0, 1, `${yer}.nesneler[${j}].kon`);
    if (n.renk != null && !/^#[0-9a-fA-F]{6}$/.test(n.renk)) hatalar.push(`${yer}.nesneler[${j}].renk: "#rrggbb" biçiminde olmalı`);
    if (n.git != null) {
      if (!Array.isArray(n.git)) hatalar.push(`${yer}.nesneler[${j}].git: [{ "x", "y", "bas", "bit" }] listesi olmalı`);
      else n.git.forEach((g, m) => { aralik(g.x, -0.2, 1.2, `${yer}.nesneler[${j}].git[${m}].x`); aralik(g.y, -0.2, 1.2, `${yer}.nesneler[${j}].git[${m}].y`); aralik(g.bas, 0, 1, `${yer}.nesneler[${j}].git[${m}].bas`); aralik(g.bit, 0, 1, `${yer}.nesneler[${j}].git[${m}].bit`); if (g.bas != null && g.bit != null && g.bit < g.bas) hatalar.push(`${yer}.nesneler[${j}].git[${m}]: bit bas'tan küçük`); });
    }
    if (n.tur === 'gokkusagi') {
      const gy = `${yer}.nesneler[${j}] (gokkusagi)`;
      if (n.solgun != null && typeof n.solgun !== 'boolean') hatalar.push(`${gy}.solgun: true/false olmalı`);
      if (n.renkli != null) { if (!Array.isArray(n.renkli)) hatalar.push(`${gy}.renkli: şerit adları listesi olmalı`); else n.renkli.forEach((r) => bilinmeyen(r, SERITLER, `${gy}.renkli`)); }
      if (n.renk_an != null) {
        if (typeof n.renk_an !== 'object' || Array.isArray(n.renk_an)) hatalar.push(`${gy}.renk_an: {"serit": 0-1} olmalı`);
        else for (const [r, v] of Object.entries(n.renk_an)) { bilinmeyen(r, SERITLER, `${gy}.renk_an`); aralik(v, 0, 1, `${gy}.renk_an.${r}`); if ((n.renkli || []).includes(r) && n.solgun) uyarilar.push(`${gy}: "${r}" hem renkli listesinde hem renk_an'da (zaten renkli, pop görünmez)`); }
        if (!n.solgun) uyarilar.push(`${gy}: renk_an yalnızca "solgun": true iken anlamlı (şerit griden renge geçer)`);
      }
      if (n.parla != null) { bilinmeyen(n.parla, SERITLER, `${gy}.parla`); if ((n.renkli || []).includes(n.parla)) uyarilar.push(`${gy}: parla "${n.parla}" zaten renkli; ışıldamaz`); }
    }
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
      if (h.tip === 'balon') { bilinmeyen(h.icerik, KATALOG.balon_icerikleri, `${hy}.icerik`); if (h.renk != null && !/^#[0-9a-fA-F]{6}$/.test(h.renk)) hatalar.push(`${hy}.renk: "#rrggbb" biçiminde olmalı`); if (h.tur && !['dusunce', 'konusma'].includes(h.tur)) hatalar.push(`${hy}.tur: "dusunce" ya da "konusma"`); }
      if (h.tip === 'tasi') bilinmeyen(h.nesne, KATALOG.nesneler, `${hy}.nesne`);
    });
    const sonX = (o.hareketler || []).filter((h) => h.x != null).reduce((x, h) => h.x, o.x != null ? o.x : 0.5);
    xler.push({ id: o.karakter, x: o.x != null ? o.x : 0.5, sonX, d: o.derinlik || 0 });
  });
  for (let a = 0; a < xler.length; a++) for (let b = a + 1; b < xler.length; b++) {
    if (Math.abs(xler[a].d - xler[b].d) < 0.2 && Math.abs(xler[a].x - xler[b].x) < 0.08) uyarilar.push(`${yer}: "${xler[a].id}" ile "${xler[b].id}" başlangıçta üst üste (x farkı < 0.08)`);
    if (Math.abs(xler[a].d - xler[b].d) < 0.2 && Math.abs(xler[a].sonX - xler[b].sonX) < 0.08) uyarilar.push(`${yer}: "${xler[a].id}" ile "${xler[b].id}" sahne sonunda üst üste`);
  }
});
for (const id of Object.keys(karakterler)) if (!kullanilan.has(id)) uyarilar.push(`karakterler.${id} hiçbir sahnede kullanılmıyor`);

// süre: sahneler (ölçüye yuvarlanmış) + açılış ~5 sn + kapanış ~6 sn + klipler
const klipSure = Object.keys(s.klipler || {}).length * 8;
const tahmin = toplamSure + 11 + klipSure;
if (tahmin < enAz) uyarilar.push(`Toplam süre ${(tahmin / 60).toFixed(1)} dk; hedef ${hedef ? hedef + ' dk' : '2-5 dk (3 dk civarı ideal)'}. Sahne süresi ekleyin.`);
if (tahmin > enCok) hatalar.push(`Toplam süre ${(tahmin / 60).toFixed(1)} dk; ${(enCok / 60).toFixed(0)} dakikayı aşıyor.`);
if (s.mirilti === false) sahneler.forEach((sh, i) => (sh.oyuncular || []).forEach((o) => { if (o.konusuyor || (o.hareketler || []).some((h) => h.tip === 'konus')) uyarilar.push(`sahneler[${i}]: "mirilti": false iken "konus"/"konusuyor" ses çıkarmaz, yalnızca ağız oynar; jestle anlatmayı tercih edin`); }));
const bayt = JSON.stringify(s);
if (/"(baslik_anlatimi|son_anlatimi|anlatim_hizi|kapak_yazisi)"/.test(bayt)) uyarilar.push('Eski anlatım alanları (baslik_anlatimi, son_anlatimi, anlatim_hizi, kapak_yazisi) artık kullanılmıyor; silin.');

console.log(`Sahne: ${sahneler.length} | Tahmini süre: ${(tahmin / 60).toFixed(1)} dk${klipSure ? ` (${klipSure} sn yapay zekâ klibi dahil)` : ''}`);
uyarilar.forEach((u) => console.log('UYARI: ' + u));
hatalar.forEach((h) => console.log('HATA:  ' + h));
console.log(hatalar.length ? `\n${hatalar.length} hata — senaryo düzeltilmeli.` : '\nSenaryo geçerli.');
process.exit(hatalar.length ? 1 : 0);
