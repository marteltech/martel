// Gerçekçi oyuncu denemesi: taranmış gövde ve yüzler (Microsoft Rocketbox, MIT) ile gerçek insandan kaydedilmiş hareketler. Oyunda henüz kullanılmaz, yalnızca deneme.html açar.
// Veriyi oyuncu/hazirla/ içindeki betikler üretir. Kemik dönüşleri dünya eksenindedir: her kemik için dönüş (dinlenme duruşuna göre) ve kalça yeri saklanır.
const Oyuncu3 = (() => {
  let B = null, yuk = null; const G = {}, T = {}, AD = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L Clavicle', 'L UpperArm', 'L Forearm', 'L Hand', 'L Thigh', 'L Calf', 'L Foot', 'L Toe0', 'R Clavicle', 'R UpperArm', 'R Forearm', 'R Hand', 'R Thigh', 'R Calf', 'R Foot', 'R Toe0'], NK = 22;
  const DESEN = ['duz', 'cubuk', 'kusak', 'yarim', 'halka'], TIP = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array };
  // --- Yükleme ---
  function yukle(yol = 'oyuncu/', ilerle = () => {}) { return yuk ||= (async () => {
    const RES = ['govde_renk', 'govde_bolge', 'govde_kivrim', 'sac3', ...[1, 2, 3, 4].flatMap(i => [`bas${i}_renk`, `bas${i}_kivrim`])]; let n = 0; const say = () => ilerle(++n / (RES.length + 1));
    const al = async u => { const c = await fetch(yol + u); if (!c.ok) throw new Error(u + ' ' + c.status); return c; };
    const bin = al('oyuncu.bin').then(c => c.arrayBuffer()).then(b => { const u = new DataView(b).getUint32(0, true); B = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, u))); B.oku = ([o, n, t]) => new TIP[t](b, 4 + u + o, n); say(); });
    const res = RES.map(a => al(a + '.webp').then(c => c.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(b => { const t = T[a] = new THREE.CanvasTexture(b); t.flipY = false; t.anisotropy = 4; if (/renk|sac/.test(a)) t.colorSpace = THREE.SRGBColorSpace; if (a === 'govde_bolge') t.generateMipmaps = true; say(); }));
    await Promise.all([bin, ...res]);
    for (const [ad, l] of Object.entries(B.geo)) G[ad] = l.map(v => { const g = new THREE.BufferGeometry(), at = (a, d, n, k) => g.setAttribute(a, new THREE.BufferAttribute(d, n, k)); at('position', Float32Array.from(B.oku(v.P), x => x / 16000), 3); at('normal', Float32Array.from(B.oku(v.N), x => x / 127), 3); at('uv', B.oku(v.U), 2, true); at('skinIndex', B.oku(v.si), 4); at('skinWeight', B.oku(v.sw), 4, true); g.setIndex(new THREE.BufferAttribute(B.oku(v.F), 1)); return g; });
    B.H = {}; for (const [ad, v] of Object.entries(B.har)) B.H[ad] = { n: v.n, q: Float32Array.from(B.oku(v.q), x => x / 32767), p: Float32Array.from(B.oku(v.p), x => x / 10000), hiz: v.m[0], adim: v.m[1], sure: v.m[2], don: !!v.m[3] };
    B.K = B.kem.flat(); })(); }
  // --- Gereçler ---
  function formaGereci(o, bas) { const C = x => ({ value: new THREE.Color(x) }), l = B.ten.govde, h = B.ten[bas], lin = v => ((v / 255 + .055) / 1.055) ** 2.4;
    const m = new THREE.MeshStandardMaterial({ map: T.govde_renk, normalMap: T.govde_kivrim, roughness: .8 }), U = m.U = { uM: { value: T.govde_bolge }, uA: C(o.a), uB: C(o.b), uS: C(o.sort || o.b), uC: C(o.corap || o.a), uV: C(o.biye || o.b), uK: C(o.krampon || '#e9e9ea'), uT: { value: new THREE.Vector3(...[0, 1, 2].map(i => lin(h[i]) / lin(l[i]))) }, uD: { value: DESEN.indexOf(o.d || 'duz') }, uN: { value: o.no } };
    m.normalScale.set(.9, .9);
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vR; uniform sampler2D uM,uN; uniform vec3 uA,uB,uS,uC,uV,uK,uT; uniform float uD; float gP=.62;`)
        .replace('#include <map_fragment>', `{ vec4 t=texture2D(map,vMapUv); vec3 b=texture2D(uM,vMapUv).rgb, c, p=vR; vec2 u=vMapUv; float k=0.;
  float sari=min(b.r,b.g), biye=min(b.r,b.b), f=max(0.,b.r-max(b.g,b.b)), s=max(0.,b.g-b.r), co=max(0.,b.b-b.r), ten=clamp(1.-f-s-co-sari-biye,0.,1.);
  bool kol=u.x<.334||u.x>.666;
  if(uD>.5&&uD<1.5) k=step(.5,fract(p.x*7.4+.25)); else if(uD>1.5&&uD<2.5) k=step(abs(p.x*.75+(p.y-1.2)),.07); else if(uD>2.5&&uD<3.5) k=step(0.,p.x); else if(uD>3.5) k=step(.5,fract(p.y*6.6));
  if(kol&&uD<3.5) k=0.;
  vec3 g=t.rgb*1.45, fr=mix(uA,uB,k);
  if(!kol&&p.z<0.&&u.y>.5){ vec2 q=vec2(.5-(u.x-.5)/.2, 1.-(u.y-.605)/.235); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 n=texture2D(uN,q); fr=mix(fr,n.rgb/max(n.a,.001),n.a); } }
  c=t.rgb*uT*ten+g*(fr*f+uS*s+uC*co+uV*biye)+t.rgb*uK*1.1*sari; gP=mix(.86,.62,ten); gP=mix(gP,.38,sari); diffuseColor.rgb*=c; }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gP;'); }; return m; }
  const ORTAK = {}; function basGereci(b) { return ORTAK[b] ||= Object.assign(new THREE.MeshStandardMaterial({ map: T[`bas${b}_renk`], normalMap: T[`bas${b}_kivrim`], roughness: .6 }), {}); }
  function sacGereci() { return ORTAK.sac ||= new THREE.MeshStandardMaterial({ map: T.sac3, alphaTest: .42, side: THREE.DoubleSide, roughness: .75 }); }
  // --- Oyuncu --- o: forma renkleri (a, b, sort, corap, d), no: numara dokusu, bas: 1-4, boy: cm
  function kur(o) { const g = new THREE.Group(), kem = Array.from({ length: NK }, () => new THREE.Bone()), sk = new THREE.Skeleton(kem, kem.map(() => new THREE.Matrix4())), h = { g, sk, o, q: new Float32Array(NK * 4), p: new Float32Array(3), M: new Float32Array(NK * 3), f: 0, v: 0, t: Math.random() * 9, lod: -1, par: [], gecis: 0, eq: new Float32Array(NK * 4), ep: new Float32Array(3), an: '' };
    sk.update = () => {}; sk.computeBoneTexture(); const ekle = (ad, m) => { const n = new THREE.SkinnedMesh(G[ad][0], m); n.bindMode = 'detached'; n.bind(sk, new THREE.Matrix4()); n.bindMatrixInverse.identity(); n.castShadow = n.receiveShadow = true; n.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7); n.ad = ad; g.add(n); h.par.push(n); return n; };
    h.govde = ekle('govde', formaGereci(o, o.bas)); ekle('bas' + o.bas, basGereci(o.bas)); if (o.bas === 3) ekle('sac3', sacGereci()); const s = (o.boy || 180) / 180; h.s = s; g.scale.set(s, s, s); ayrinti(h, 0); return h; }
  function ayrinti(h, l) { if (h.lod === l) return; h.lod = l; for (const n of h.par) n.geometry = G[n.ad][l]; }
  // --- Duruş --- f: 0-1 döngü evresi ya da kare/uzunluk, w: ağırlık; sonuç h.q ve h.p içinde birikir
  function kat(h, ad, f, w, ilk) { const H = B.H[ad], n = H.n, x = H.don ? (f - Math.floor(f)) * n : Math.min(f * (n - 1), n - 1), i = Math.floor(x) % n, j = H.don ? (i + 1) % n : Math.min(i + 1, n - 1), t = x - Math.floor(x), q = h.q, a = i * NK * 4, b = j * NK * 4; if (ilk) { q.fill(0); h.p.fill(0); }
    for (let k = 0; k < NK * 4; k += 4) { let d = 0, e = 0; for (let m = 0; m < 4; m++) d += H.q[a + k + m] * H.q[b + k + m]; const s = d < 0 ? -t : t; for (let m = 0; m < 4; m++) e += q[k + m] * (H.q[a + k + m] * (1 - t) + H.q[b + k + m] * s); const r = e < 0 ? -w : w; for (let m = 0; m < 4; m++) q[k + m] += r * (H.q[a + k + m] * (1 - t) + H.q[b + k + m] * s); }
    for (let m = 0; m < 3; m++) h.p[m] += w * (H.p[i * 3 + m] * (1 - t) + H.p[j * 3 + m] * t); }
  function bitir(h) { const q = h.q, M = h.M, K = B.K, U = B.ust, bm = h.sk.boneMatrices;
    for (let k = 0; k < NK * 4; k += 4) { const l = 1 / (Math.hypot(q[k], q[k + 1], q[k + 2], q[k + 3]) || 1); q[k] *= l; q[k + 1] *= l; q[k + 2] *= l; q[k + 3] *= l; }
    // hareket değişince eski duruştan yenisine kısa geçiş
    if (h.gecis > 0) { const w = h.gecis * h.gecis * (3 - 2 * h.gecis); for (let k = 0; k < NK * 4; k += 4) { let d = 0, l = 0; for (let m = 0; m < 4; m++) d += q[k + m] * h.eq[k + m]; const r = d < 0 ? -w : w; for (let m = 0; m < 4; m++) { q[k + m] = q[k + m] * (1 - w) + h.eq[k + m] * r; l += q[k + m] ** 2; } l = 1 / Math.sqrt(l); for (let m = 0; m < 4; m++) q[k + m] *= l; } for (let m = 0; m < 3; m++) h.p[m] = h.p[m] * (1 - w) + h.ep[m] * w; }
    for (let j = 0; j < NK; j++) { const o = j * 16, k = j * 4, x = q[k], y = q[k + 1], z = q[k + 2], w = q[k + 3], u = U[j], kx = K[j * 3], ky = K[j * 3 + 1], kz = K[j * 3 + 2]; let X, Y, Z; if (u < 0) { X = h.p[0]; Y = h.p[1]; Z = h.p[2]; } else { const e = u * 16, dx = kx, dy = ky, dz = kz; X = bm[e] * dx + bm[e + 4] * dy + bm[e + 8] * dz + bm[e + 12]; Y = bm[e + 1] * dx + bm[e + 5] * dy + bm[e + 9] * dz + bm[e + 13]; Z = bm[e + 2] * dx + bm[e + 6] * dy + bm[e + 10] * dz + bm[e + 14]; }
      M[j * 3] = X; M[j * 3 + 1] = Y; M[j * 3 + 2] = Z; const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y + z * w), c = 2 * (x * z - y * w), d = 2 * (x * y - z * w), f = 1 - 2 * (x * x + z * z), g = 2 * (y * z + x * w), i = 2 * (x * z + y * w), l = 2 * (y * z - x * w), n = 1 - 2 * (x * x + y * y);
      bm[o] = a; bm[o + 1] = b; bm[o + 2] = c; bm[o + 3] = 0; bm[o + 4] = d; bm[o + 5] = f; bm[o + 6] = g; bm[o + 7] = 0; bm[o + 8] = i; bm[o + 9] = l; bm[o + 10] = n; bm[o + 11] = 0; bm[o + 12] = X - a * kx - d * ky - i * kz; bm[o + 13] = Y - b * kx - f * ky - l * kz; bm[o + 14] = Z - c * kx - g * ky - n * kz; bm[o + 15] = 1; }
    h.sk.boneTexture.needsUpdate = true; }
  const gec = (h, ad, dt, sure = .28) => { if (h.an !== ad) { if (h.an) { h.eq.set(h.q); h.ep.set(h.p); h.gecis = 1; } h.an = ad; } else h.gecis = Math.max(0, h.gecis - dt / sure); };
  // Hız -> adım: kayıtlar arasında, kaydedildikleri hızlara göre karışım. Evre, adım uzunluğundan gelir; ayak yerde kaymaz
  const YOL = ['bekle', 'yuru', 'hafif', 'kos', 'depar'];
  function yuru(h, dt) { gec(h, 'yuru', dt); const v = h.v / Math.sqrt(h.s), H = B.H, hz = YOL.map(a => H[a].hiz); let i = 0; while (i < 3 && hz[i + 1] < v) i++; const w = Math.min(1, Math.max(0, (v - hz[i]) / (hz[i + 1] - hz[i]))), a = YOL[i], b = YOL[i + 1]; h.t += dt;
    const adim = i ? H[a].adim * (1 - w) + H[b].adim * w : H.yuru.adim * (.45 + .55 * w), ek = i ? Math.max(1, (v / hz[4]) ** .55) : 1; h.f += v * dt / (adim * ek); kat(h, a, i ? h.f : h.t / H.bekle.sure % 2 < 1 ? h.t / H.bekle.sure % 1 : 1 - h.t / H.bekle.sure % 1, 1 - w, 1); if (w > 0) kat(h, b, h.f, w); bitir(h); }
  // Bir kez oynayan kayıt; t saniye. Bitince false döner
  function oynat(h, ad, t, dt) { gec(h, ad, dt, .22); const H = B.H[ad]; kat(h, ad, Math.min(1, t / H.sure), 1, 1); bitir(h); return t < H.sure; }
  const kemik = (h, ad) => { const j = AD.indexOf(ad) * 3; return [h.M[j], h.M[j + 1], h.M[j + 2]]; };
  function renk(h, o, no) { Object.assign(h.o, o); const m = h.govde.material; h.govde.material = formaGereci({ ...h.o, no: no || h.o.no }, h.o.bas); m.dispose(); }
  const kaldir = h => { h.g.parent?.remove(h.g); h.govde.material.dispose(); h.sk.dispose(); };
  return { yukle, kur, ayrinti, yuru, oynat, kemik, renk, kaldir, G: () => G, H: () => B.H, NK };
})();
