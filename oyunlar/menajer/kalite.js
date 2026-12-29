// Görüntü kalitesi: düşük, orta ve yüksek çizim ayarları, kare hızı ve cihaza göre kendiliğinden uyum.
// Kalite maç sürerken değişebilir; değişen değerler (çözünürlük, gölge boyu, seyirci, ayrıntı uzaklığı) gölgelendirici yeniden derletmez, takılma yapmaz.
const Kalite = (() => {
  // oran: çizim çözünürlüğü tavanı, golge: gölge haritası (gündüz), gece: projektör gölgesi başına, ara: gölge kaç karede bir yenilenir, halk: en çok seyirci,
  // ince, orta: ayrıntılı ve orta vücudun görüldüğü uzaklık, iki: gece ikinci projektör de gölge düşürür, yakin: ayrıntılı seyircinin uzaklığı, yap: çim yaprağı, doku: doku boyu çarpanı, ayak: ayak altı temas gölgesi
  const P = {
    dusuk: { ad: 'Düşük', oran: 1, golge: 1024, gece: 512, ara: 2, halk: 1700, ince: 7, orta: 34, iki: 0, yakin: 0, yap: 0, doku: .5, an: 2, ayak: 0 },
    orta: { ad: 'Orta', oran: 1.5, golge: 1024, gece: 1024, ara: 1, halk: 3400, ince: 14, orta: 78, iki: 1, yakin: 24, yap: 7000, doku: 1, an: 4, ayak: 1 },
    yuksek: { ad: 'Yüksek', oran: 2, golge: 2048, gece: 1024, ara: 1, halk: 6000, ince: 24, orta: 90, iki: 1, yakin: 42, yap: 15000, doku: 1, an: 8, ayak: 1 },
    // ultra: ekranın kendi çözünürlüğü (telefonda çoğunlukla 3 kat), iki kat ince gölge; dosyalar yüksekle aynıdır, bellek artmaz
    ultra: { ad: 'Ultra', oran: 4, golge: 4096, gece: 2048, ara: 1, halk: 6000, ince: 36, orta: 120, iki: 1, yakin: 64, yap: 22000, doku: 1.5, an: 16, ayak: 1 } };
  const SIRA = ['dusuk', 'orta', 'yuksek', 'ultra'], ANH = 'kulube-kalite', oku = () => { try { return JSON.parse(localStorage.getItem(ANH)) || {}; } catch (e) { return {}; } }, yaz_ = o => { try { localStorage.setItem(ANH, JSON.stringify(o)); } catch (e) {} };
  // İlk maçtan önceki tahmin: bellek ve çekirdek sayısı. Gerçek karar maçta ölçülen kare sürelerinden çıkar ve sonraki maça saklanır
  const tahmin = () => { const b = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return b <= 2 || c <= 3 ? 'dusuk' : matchMedia('(pointer:coarse)').matches ? b >= 8 && c >= 8 ? 'yuksek' : 'orta' : c >= 6 ? 'yuksek' : 'orta'; };
  const D = { ad: '', oran: 1, surum: 0, hz: 60, fps: 0, k30: false };
  let kare = [], isl = [], sonK = 0, enk = [], iyi = 0, kotu = 0, deneme = 0, isin = 0, cizim = -1e9;
  function sec(ad, oran) { D.ad = ad; D.oran = oran || Math.min(P[ad].oran, devicePixelRatio || 1); D.surum++; kare = []; isl = []; iyi = kotu = 0; isin = 20; }
  function basla() { const s = oku(); deneme = 0; D.k30 = false; if (Ayar.grf !== 'oto') sec(Ayar.grf); else { sec(P[s.ad] ? s.ad : tahmin()); D.k30 = !!s.k30 && s.bek > 0; if (s.bek > 0) { deneme = 1; yaz_({ ...s, bek: s.bek - 1 }); } } isin = 40; sonK = 0; cizim = -1e9; }
  // Sıradaki maçın başlayacağı kalite: varlıklar maçtan önce buna göre açılır
  const sonraki = () => { if (Ayar.grf !== 'oto') return Ayar.grf; const s = oku(); return P[s.ad] ? s.ad : tahmin(); };
  const enAz = () => Math.min(D.ad === 'dusuk' ? .8 : 1, devicePixelRatio || 1);
  function sakla(bek = 0) { if (Ayar.grf === 'oto') yaz_({ ad: D.ad, k30: D.k30, bek }); } // bek: düşüşten sonra kaç maç yukarısı denenmez
  // Kare süresi bütçeyi aşıyorsa önce çözünürlük, sonra kalite, en son kare hızı iner. Rahatsa bir kez yukarısı denenir
  function dusur(agir) { if (Ayar.grf === 'oto' && D.ad === 'ultra') sec('yuksek'); else if (agir && Ayar.grf === 'oto' && D.ad !== 'dusuk') sec(SIRA[SIRA.indexOf(D.ad) - 1], enAz()); else if (D.oran > enAz() + .05) sec(D.ad, Math.max(enAz(), D.oran - .25)); else if (Ayar.grf === 'oto' && D.ad !== 'dusuk') sec(SIRA[SIRA.indexOf(D.ad) - 1]); else if (Ayar.fps === 'oto' && !D.k30) { D.k30 = true; D.surum++; } else return; deneme++; sakla(5); }
  function yukselt() { const t = Math.min(P[D.ad].oran, devicePixelRatio || 1); if (D.oran < t - .05) sec(D.ad, Math.min(t, D.oran + .25)); else if (Ayar.grf === 'oto' && (D.ad === 'yuksek' ? (devicePixelRatio || 1) > P.yuksek.oran : D.ad !== 'ultra')) sec(SIRA[SIRA.indexOf(D.ad) + 1]); else return; // ultraya yalnızca ekranı daha keskin olan cihaz çıkar
    sakla(); }
  // Ekranın yenileme hızı art arda gelen karelerden, hedef kare aralığı ayardan bulunur
  const hedef = () => Ayar.fps === 'k30' || Ayar.fps === 'oto' && D.k30 ? 30 : Ayar.fps === 'en' ? 240 : 60;
  // 56'nın altındaki ölçüm yavaş ekran değil, yetişemeyen cihazdır.
  // Bu ekran yenilemesinde çizilsin mi? Duran maçta ve açık pencerenin arkasında saniyede 20 kare yeter: pil ve ısı
  function vakti(now, dur) { const f = now - (sonK || now); sonK = now; if (f > 3 && f < 60) { enk.push(f); if (enk.length > 40) { const s = enk.sort((a, b) => a - b)[8]; const h = Math.round(1000 / s); D.hz = h < 56 ? 60 : Math.min(h, 240); enk = []; } }
    const n = Math.max(1, Math.round(D.hz / (dur ? 20 : hedef()) - .01)); if (now - cizim < (n - .5) * 1000 / D.hz) return false; cizim = now; return true; }
  // Çizilen her kareden sonra: ms iki çizim arası, cpu bu karenin işlem süresi
  function olc(ms, cpu, dur) { if (dur || document.hidden || ms > 400) { kare = []; isl = []; isin = Math.max(isin, 6); return; } if (isin > 0) { isin--; return; } kare.push(ms); isl.push(cpu); if (kare.length < 60 && (kare.length < 12 || sum(kare) < 2500)) return;
    const o = sum(kare) / kare.length, c = sum(isl) / isl.length, b = 1000 / Math.min(D.hz, hedef()); D.fps = 1000 / o; kare = []; isl = [];
    if (o > b * 1.22) { iyi = 0; if (++kotu > 1 || o > b * 1.7) dusur(o > b * 2.4); } else { kotu = 0; if (o < b * 1.06 && c < b * .45) { if (++iyi > 9 && !deneme) { yukselt(); iyi = 0; } } else iyi = 0; } }

  // --- Ortak kaynaklar ---
  // Gürültü her pikselde yeniden hesaplanmaz, bir kez dokuya yazılır. A: üç boyutlu gürültü için kaydırılmış iki kanal; B: benekli zemin için hazır katmanlı gürültü
  let gur = null; function gurultu() { if (gur) return gur; const N = 256, r = zar('gürültü'), h = new Float32Array(N * N).map(() => r()), A = (x, y) => h[(x & 255) + (y & 255) * 256], yum = t => t * t * (3 - 2 * t), kt = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), a = yum(x - i), b = yum(y - j), q = (m, n) => A((m % p + p) % p + p, (n % p + p) % p); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
    const yap = (f, mip) => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = f(i, j), o = (j * N + i) * 4; for (let k = 0; k < 3; k++) d.data[o + k] = clamp(v[k] * 255, 0, 255); d.data[o + 3] = 255; } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; if (!mip) { t.generateMipmaps = false; t.minFilter = 1006; } else t.anisotropy = 1; return t; };
    const kat = (i, j, p) => { const x = i / N * p, y = j / N * p; return kt(x, y, p) * .5 + kt(x * 2, y * 2, p * 2) * .3 + kt(x * 4, y * 4, p * 4) * .2; };
    return gur = { a: { value: yap((i, j) => [A(i, j), A(i + 37, j + 17), 0]) }, b: { value: yap((i, j) => [kat(i, j, 32), A(i, j), kat(j + 91, 255 - i, 32)], 1) } }; }
  // Hareket etmeyen parçaları aynı gereçte tek yüzeyde toplar: çizim çağrısı azalır, görüntü değişmez. Yalnızca basit gereçler birleşir
  function birlestir(kok, haric) { kok.updateMatrixWorld(true); const ters = kok.matrixWorld.clone().invert(), G = new Map(), sil = [], gez = o => { if (haric.has(o)) return; o.children.forEach(gez); const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(m) || m.transparent || m.onBeforeCompile !== Object.getPrototypeOf(m).onBeforeCompile || !o.geometry.attributes.normal || !o.visible) return; const p = m.map, k = [m.type, m.color.getHex(), m.roughness, m.metalness, m.side, m.vertexColors, p && p.image && (p.uuid_ ||= p.source.uuid), m.emissive && m.emissive.getHex(), !!m.emissiveMap, m.emissiveIntensity, m.alphaTest, m.fog, m.toneMapped, o.castShadow, o.receiveShadow].join(); (G.get(k) || G.set(k, []).get(k)).push(o); }; kok.children.slice().forEach(gez);
    for (const l of G.values()) { if (l.length < 2) continue; const m = l[0].material, renk = m.vertexColors, P = [], N = [], T = [], C = [], v = new THREE.Vector3(), M4 = new THREE.Matrix4(), nm = new THREE.Matrix4();
      for (const o of l) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = g.attributes, rp = o.material.map ? o.material.map.repeat : null; M4.multiplyMatrices(ters, o.matrixWorld); nm.copy(M4).invert().transpose(); for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(M4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).transformDirection(nm); N.push(v.x, v.y, v.z); T.push(a.uv ? a.uv.getX(i) * (rp ? rp.x : 1) : 0, a.uv ? a.uv.getY(i) * (rp ? rp.y : 1) : 0); if (renk) C.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); } if (g !== o.geometry) g.dispose(); sil.push(o); }
      if (m.map) { m.map.repeat.set(1, 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); if (renk) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const b = new THREE.Mesh(g, m); b.castShadow = l[0].castShadow; b.receiveShadow = l[0].receiveShadow; kok.add(b); l.forEach((o, i) => { if (i && o.material !== m) { o.material.map !== m.map && o.material.map?.dispose(); o.material.dispose(); } }); }
    const geo = new Set(sil.map(o => o.geometry)); sil.forEach(o => o.parent.remove(o)); geo.forEach(g => g.dispose());
    const bos = o => { o.children.slice().forEach(bos); if (o.isGroup && !o.children.length && o.parent && !haric.has(o)) o.parent.remove(o); }; kok.children.slice().forEach(bos); }
  return { P, D, sonraki, p: () => P[D.ad] || P.orta, basla, vakti, olc, sec, gurultu, birlestir, ayarDegisti: () => { if (L) basla(); } };
})();
