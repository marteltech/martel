// Yüksek çözünürlüklü görüntü varlıkları: fotoğraftan taranmış malzemeler ve gökyüzleri. Dosyalar varlik/ klasöründedir, dizini varlik-liste.js (varlik/hazirla.py üretir).
// Her maçta yalnızca o maçın statına, ilçesine ve havasına gereken 8-10 dosya açılır, kalite düzeyine göre küçültülür, ekran kartına geçince bellekten bırakılır.
// Bir dosya yoksa ya da yetişmezse yerini programla çizilen eski görüntü alır; oyun varlık klasörü olmadan da çalışır.
const Varlik = (() => {
  // En büyük kenar: gökyüzü, geniş zeminler (çim, saha çevresi, arazi), öteki malzemeler. 0: bu kalitede kullanılmaz
  const BOY = { dusuk: { gok: 2048, zemin: 0, mal: 0 }, orta: { gok: 4096, zemin: 1024, mal: 512 }, yuksek: { gok: 8192, zemin: 2048, mal: 1024 }, ultra: { gok: 8192, zemin: 2048, mal: 1024 } };
  const YOL = 'varlik/', SURE = 1900; // ms: maç başı jeneriği bitmeden sahne kurulmalı
  const adlar = on => Object.keys(VARLIK).filter(a => a.startsWith(on)), sec = (l, r) => l[Math.floor(r() * l.length)];
  let D = null; // açık maç: { an: anahtar, S: rol -> { bmp }, bek, t0 }
  // Rol -> dosya. Malzemeler ilçeye bağlıdır (stat hep aynı görünür), gökyüzü maça
  function plan(ev, dep, hv) { const r = zar('varlık' + CLUBS[ev].ad), o = {}, tur = hv.gece ? 'gece' : { gunes: 'acik', bulut: 'kapali' }[hv.hava] || hv.hava;
    for (const [rol, on] of [['cim', 'cim'], ['zemin', 'zemin'], ['arazi', 'arazi'], ['siva', 'siva'], ['siva2', 'siva'], ['tugla', 'tugla'], ['beton', 'beton'], ['sac', 'sac'], ['kiremit', 'kiremit'], ['agac', 'agac'], ['govde', 'govde']]) o[rol] = sec(adlar(on), r);
    // güneşli havada güneşin fotoğraftaki yüksekliği maç saatine uysun
    let g = adlar('gok_').filter(a => VARLIK[a].tur === tur); if (tur === 'acik') { const y = g.filter(a => hv.saat >= 17 ? VARLIK[a].yuk < 22 : VARLIK[a].yuk >= 22); if (y.length) g = y; } o.gok = sec(g, zar('gök' + hv.gun + CLUBS[ev].ad + CLUBS[dep].ad)); if (hv.hava === 'kar') delete o.kiremit; return o; }
  async function ac(ad, en) { const v = VARLIK[ad], c = await fetch(YOL + ad + '.webp'); if (!c.ok) throw 0; const o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (en < v.w) Object.assign(o, { resizeWidth: en, resizeHeight: Math.round(v.h * en / v.w), resizeQuality: 'high' }); return createImageBitmap(await c.blob(), o); }
  // Maç ekranı açılırken çağrılır, dosyalar arka planda iner ve çözülür
  function hazirla(ev, dep) { const hv = Gor.hava(ev, dep), kal = Kalite.sonraki(), an = [ev, dep, hv.gun, kal].join(); if (D && D.an === an) return; birak(); const d = D = { an, S: {}, bek: 0, t0: 0 }, B = BOY[kal]; if (typeof createImageBitmap !== 'function' || typeof VARLIK !== 'object') return;
    for (const [rol, ad] of Object.entries(plan(ev, dep, hv))) { const en = B[rol === 'gok' ? 'gok' : ['cim', 'zemin', 'arazi'].includes(rol) ? 'zemin' : 'mal']; if (!en || !ad) continue; d.bek++; ac(ad, en).then(b => { if (D !== d || d.kapali) b.close(); else d.S[rol] = { bmp: b, v: VARLIK[ad], ad }; }, () => {}).then(() => { d.bek--; }); } }
  // Sahne kurulmadan önce: hâlâ gelen dosya var mı? En çok SURE kadar beklenir
  function bekle() { if (!D || !D.bek) return false; D.t0 ||= Date.now(); return Date.now() - D.t0 < SURE; }
  const al = rol => D && !D.kapali && D.S[rol] || null;
  // three.js dokusu; renk: ekran renk uzayında resim (yoksa ham sayı)
  function doku(rol, { renk = true, tekrar = [1, 1], mip = true } = {}) { const v = al(rol); if (!v) return null; const t = new THREE.CanvasTexture(v.bmp); t.flipY = false; if (renk) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = rol === 'gok' ? 1001 : THREE.RepeatWrapping; t.repeat.set(...tekrar); t.anisotropy = mip ? Kalite.p().an : 1; if (!mip) { t.generateMipmaps = false; t.minFilter = 1006; } t.needsUpdate = true; D.T = (D.T || []).concat(t); return t; }
  // Sahne kurulunca: dokular ekran kartına şimdi yüklenir (maç içinde takılma olmasın), ana bellekteki resimler bırakılır
  function yukle(R) { if (!D || D.kapali) return; for (const t of D.T || []) R.initTexture(t); D.kapali = true; D.ozet = { kalite: D.an.split(',').pop(), dosya: Object.values(D.S).map(x => x.ad), mb: +(sum(Object.values(D.S).map(x => x.v.b)) / 1e6).toFixed(1), vram: +(sum((D.T || []).map(t => t.image.width * t.image.height * 4 * (t.generateMipmaps ? 1.333 : 1))) / 1e6).toFixed(0) }; for (const x of Object.values(D.S)) x.bmp.close(); D.T = null; }
  function birak() { if (D && !D.kapali) { for (const x of Object.values(D.S)) x.bmp.close(); D.kapali = true; } D = null; }
  return { hazirla, bekle, al, doku, yukle, birak, plan, durum: () => D };
})();
