// Maç sahnesi: televizyon açısından görünen saha, tribün, futbolcular, hava, kamera ve maç grafikleri.
// Hava, saat ve tribün yalnızca görüntüdür; maçın sonucunu etkilemez.
const Gor = (() => {
  const WX = 121, WY = 79, X0 = -8, UST = 19, BOY = 54, EGIM = .25 / 68, PI2 = Math.PI * 2;
  // Saha koordinatından (x 0-105, y 0-68, z yükseklik) ekrandaki dünyaya izdüşüm
  const olc = y => 1 / (1 + EGIM * (68 - y)), iz = (x, y, z = 0) => { const s = olc(y); return [52.5 + (x - 52.5) * s, UST + (s - .8) / .2 * BOY - z * s]; };
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const cizgi = (c, p, kapa) => { c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...iz(...q))); if (kapa) c.closePath(); };
  const yay = (x, y, r, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
  const daire = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); };
  const HAVA = { gunes: 'Güneşli', bulut: 'Bulutlu', yagmur: 'Yağmurlu', kar: 'Karlı' };

  // Maçın saati ve havası tarihten ve takımlardan hesaplanır, aynı maç hep aynı görünür
  function kur(M) { const s = siradaki(), gun = s ? s.g : G.gun, ay = new Date(gun * 864e5).getUTCMonth(), saat = parseInt(s && s.s || '14'), z = zar('hava' + gun + M.S[0].t + '-' + M.S[1].t)(), kis = ay === 11 || ay < 2, yaz = ay > 4 && ay < 9;
    const kap = M.nt ? 40000 : stat(M.S[0].t); return { hava: kis && z < .22 ? 'kar' : z < (yaz ? .06 : .3) ? 'yagmur' : z < (yaz ? .25 : .6) ? 'bulut' : 'gunes', gece: saat >= (ay > 9 || ay < 2 ? 17 : 19), kap, dol: clamp(att(M) / kap, .05, 1), boy: kap < 2500 ? 0 : kap < 11000 ? 1 : 2, par: [], cam: { x: 52.5, y: WY / 2, z: 1 }, hk: { x: 50, y: 28 } }; }

  // Değişmeyen zemin, tribün ve çevre bir kez çizilir
  function zemin(g, px) { const M = L.M, ev = CLUBS[M.S[0].t], r = zar('stat' + ev.ad), t = tuval(WX * px, WY * px), c = t.getContext('2d'), gece = g.gece, kar = g.hava === 'kar', kapali = g.hava !== 'gunes'; c.setTransform(px, 0, 0, px, -X0 * px, 0);
    const gk = c.createLinearGradient(0, 0, 0, 15), [a, b] = gece ? ['#050d1c', '#1b3350'] : kapali ? ['#8c9ba6', '#c3ccd0'] : ['#3f8fce', '#bfe0ee']; gk.addColorStop(0, a); gk.addColorStop(1, b); c.fillStyle = gk; c.fillRect(X0, 0, WX, 20);
    if (!gece && g.hava !== 'gunes' || g.hava === 'gunes' && !gece) for (let i = 0; i < 5; i++) { c.fillStyle = kapali ? '#75848f55' : '#ffffff66'; const x = X0 + r() * WX, y = 1.5 + r() * 4; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * 2.4, y + (j % 2) * .6, 3.4, 1.1 + r(), 0, 0, PI2); c.fill(); } }
    if (gece && !kapali) for (let i = 0; i < 40; i++) { c.fillStyle = '#ffffffaa'; daire(c, X0 + r() * WX, r() * 8, .07 + r() * .08); }
    if (g.boy < 2) { // tepeler, evler ve ağaçlar
      c.fillStyle = gece ? '#0c1d2c' : kar ? '#dbe4e8' : kapali ? '#61786e' : '#6b9a74'; c.beginPath(); c.moveTo(X0, 16); for (let x = X0; x <= 114; x += 4) c.lineTo(x, 6 + Math.sin(x * .07 + r()) * 2 + Math.sin(x * .19) * 1.1); c.lineTo(114, 18); c.lineTo(X0, 18); c.fill();
      for (let x = X0; x < 114; x += 4 + r() * 4) { const w = 3.5 + r() * 3, h = 3 + r() * 4.5, y = 15.5; c.fillStyle = gece ? '#14202b' : ['#e6d8bd', '#dcc7a6', '#cfd6d4', '#e8c9ae'][r() * 4 | 0]; c.fillRect(x, y - h, w, h); c.fillStyle = kar ? '#f4f8fa' : gece ? '#0c141c' : '#a5533c'; c.beginPath(); c.moveTo(x - .4, y - h); c.lineTo(x + w / 2, y - h - 1.5); c.lineTo(x + w + .4, y - h); c.fill();
        for (let k = 0; k < 4; k++) { c.fillStyle = gece ? r() < .6 ? '#ffd98a' : '#0a1118' : '#5b7482'; c.fillRect(x + .7 + (k % 2) * (w / 2), y - h + .7 + (k > 1 ? 1.6 : 0), .8, .9); } }
      for (let i = 0; i < 22; i++) { const x = X0 + r() * WX, h = 2.5 + r() * 2; c.fillStyle = '#3d2c1e'; c.fillRect(x - .15, 15.5 - 1.2, .3, 2); c.fillStyle = gece ? '#0b2a1c' : kar ? '#c9d8d2' : ['#2f6b3b', '#3b7c45', '#28593a'][i % 3]; c.beginPath(); c.ellipse(x, 14.5 - h / 2, 1.3, h / 1.6, 0, 0, PI2); c.fill(); } }
    // zemin çevresi
    c.fillStyle = kar ? '#c6d3cd' : gece ? '#123f27' : '#1b5a35'; c.fillRect(X0, 15, WX, WY);
    // tribün gövdesi
    const T0 = g.trb = [[22, 83, 9.4, 4], [X0, 113, 5.2, 8], [X0, 113, 2.2, 10]][g.boy], [x1, x2, y1, sira] = T0, dy = (15 - y1) / sira; g.dy = dy;
    c.fillStyle = gece ? '#233240' : '#7d8b93'; c.fillRect(x1, y1 - .4, x2 - x1, 15.8 - y1); for (let i = 0; i < sira; i++) { c.fillStyle = i % 2 ? '#0000001c' : '#ffffff14'; c.fillRect(x1, y1 + i * dy, x2 - x1, dy); }
    if (g.boy === 2) { c.fillStyle = '#16222c'; c.fillRect(x1, y1 + 5 * dy - .15, x2 - x1, .55); }
    // boş koltuklar
    c.fillStyle = L.c[0].a; c.globalAlpha = .75; for (let s = 0; s < sira; s++) for (let x = x1 + .6; x < x2; x += 1.45) c.fillRect(x, y1 + s * dy + dy * .45, 1, dy * .4); c.globalAlpha = 1;
    if (g.boy) { // çatı
      const h = g.boy === 2 ? 1.9 : 1.5; c.fillStyle = gece ? '#0c1620' : '#33434e'; c.fillRect(X0, y1 - h - .3, WX, h); c.fillStyle = L.c[0].a; c.fillRect(X0, y1 - .75, WX, .45); if (kar) { c.fillStyle = '#fff'; c.fillRect(X0, y1 - h - .7, WX, .6); } const gl = c.createLinearGradient(0, y1 - .3, 0, y1 + 3); gl.addColorStop(0, '#0009'); gl.addColorStop(1, '#0000'); c.fillStyle = gl; c.fillRect(X0, y1 - .3, WX, 3.3);
      c.fillStyle = '#0003'; for (let x = 4; x < 110; x += 16) c.fillRect(x, y1, .5, 15 - y1); }
    else { c.strokeStyle = '#dfe5e8'; c.lineWidth = .22; c.beginPath(); c.moveTo(x1, 15); c.lineTo(x1, y1 - .9); c.lineTo(x2, y1 - .9); c.lineTo(x2, 15); c.stroke(); }
    // yan tribünler
    if (g.boy) for (const k of [0, 1]) { const X = x => k ? 105 - x : x, p = [[X(-6.5), 0], [X(-6.5), 68]].map(q => iz(...q)), dis = k ? 113 : X0; c.fillStyle = gece ? '#1f2d39' : '#6f7d85'; c.beginPath(); c.moveTo(dis, 15); c.lineTo(p[0][0], 17); c.lineTo(p[1][0], 73); c.lineTo(p[1][0], WY); c.lineTo(dis, WY); c.fill(); }
    // çim
    cizgi(c, [[-4, -3], [109, -3], [109, 72], [-4, 72]], 1); c.fillStyle = kar ? '#b9cdbf' : gece ? '#175a32' : '#237a43'; c.fill();
    for (let i = 0; i < 14; i++) { cizgi(c, [[i * 7.5, 0], [i * 7.5 + 7.5, 0], [i * 7.5 + 7.5, 68], [i * 7.5, 68]], 1); c.fillStyle = kar ? i % 2 ? '#cfddd3' : '#c2d3c8' : gece ? i % 2 ? '#25804a' : '#1d6d3e' : i % 2 ? '#38994f' : '#2f8a47'; c.fill(); }
    for (let i = 0; i < 1500; i++) { const [x, y] = iz(r() * 105, r() * 68); c.fillStyle = kar ? i % 3 ? '#ffffff88' : '#4f8a5f44' : i % 2 ? '#ffffff10' : '#0000001c'; c.fillRect(x, y, .5 + r() * .7, .14); }
    if (!kar) for (const x of [6, 99]) for (let i = 0; i < 26; i++) { const p = iz(x + (r() - .5) * 7, 34 + (r() - .5) * 14); c.fillStyle = '#8a744333'; c.beginPath(); c.ellipse(...p, .5 + r(), .2 + r() * .3, 0, 0, PI2); c.fill(); }
    if (g.hava === 'yagmur') for (let i = 0; i < 16; i++) { const p = iz(8 + r() * 90, 6 + r() * 58); c.fillStyle = '#d6ecff22'; c.beginPath(); c.ellipse(...p, 1.5 + r() * 3, .4 + r() * .6, 0, 0, PI2); c.fill(); }
    // çizgiler
    c.strokeStyle = kar ? '#e0483a' : '#ffffffdd'; c.lineWidth = .3; c.lineJoin = 'round'; const S = (p, k) => { cizgi(c, p, k); c.stroke(); };
    S([[0, 0], [105, 0], [105, 68], [0, 68]], 1); S([[52.5, 0], [52.5, 68]]); S(yay(52.5, 34, 9.15, 0, PI2), 1); c.fillStyle = c.strokeStyle; daire(c, ...iz(52.5, 34), .4);
    for (const k of [0, 1]) { const X = x => k ? 105 - x : x; S([[X(0), 13.85], [X(16.5), 13.85], [X(16.5), 54.15], [X(0), 54.15]]); S([[X(0), 24.85], [X(5.5), 24.85], [X(5.5), 43.15], [X(0), 43.15]]); S(yay(11, 34, 9.15, -.927, .927).map(([x, y]) => [X(x), y])); daire(c, ...iz(X(11), 34), .35); for (const y of [0, 68]) S(yay(0, y, 1.6, y ? -Math.PI / 2 : 0, y ? 0 : Math.PI / 2, 8).map(([x, w]) => [X(x), w])); }
    // reklam panoları; hepsi oyunun kendi adlarıdır
    const ad = ['DOKUYUCU', ev.ad.toLocaleUpperCase('tr'), 'KULÜBE', 'İLÇELER KUPASI'], rk = [['#1c1a05', '#ffd21f'], [L.c[0].a, L.c[0].b], ['#f4f1e6', '#12402a'], ['#12233f', '#ffffff']]; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0, x = X0; x < 113; i++, x += 15.2) { const [z, y] = rk[i % 4]; c.fillStyle = z; c.fillRect(x, 15, 15, 2); c.fillStyle = y; c.font = '700 1.7px "Barlow Condensed",sans-serif'; c.fillText(ad[i % 4], x + 7.5, 16.08, 14); }
    c.fillStyle = '#0004'; c.fillRect(X0, 17, WX, .35);
    // ışık ve gölge
    if (gece) { c.fillStyle = '#04101a55'; c.fillRect(X0, 15, WX, WY); c.globalCompositeOperation = 'lighter'; for (const [x, y] of [[20, 30], [85, 30], [15, 62], [90, 62], [52, 46]]) { const q = c.createRadialGradient(x, y, 0, x, y, 38); q.addColorStop(0, '#dff3ff20'); q.addColorStop(1, '#dff3ff00'); c.fillStyle = q; c.fillRect(X0, 15, WX, WY); } c.globalCompositeOperation = 'source-over'; }
    else if (g.hava === 'gunes' && g.boy) { cizgi(c, [[-4, -3], [109, -3], [109, 9], [-4, 15]], 1); c.fillStyle = '#04201238'; c.fill(); }
    // projektörler
    if (g.boy || gece) for (const x of [2, 103]) { const y = Math.max(1.6, y1 - 4.4); c.strokeStyle = gece ? '#4c5b66' : '#5d6b74'; c.lineWidth = .5; c.beginPath(); c.moveTo(x, 15); c.lineTo(x, y); c.stroke(); c.fillStyle = '#26333d'; c.fillRect(x - 3, y - 1.1, 6, 2.2); for (let i = 0; i < 8; i++) { const lx = x - 2.2 + (i % 4) * 1.46, ly = y - .5 + (i > 3 ? 1 : 0); if (gece) { const q = c.createRadialGradient(lx, ly, 0, lx, ly, 4); q.addColorStop(0, '#fffbe066'); q.addColorStop(1, '#fffbe000'); c.fillStyle = q; c.fillRect(lx - 4, ly - 4, 8, 8); } c.fillStyle = gece ? '#fffef0' : '#cdd8dd'; daire(c, lx, ly, .42); } }
    // kulübeler
    for (const [x, k] of [[37, 0], [68, 1]]) { const [X, Y] = [x, 18.6]; c.fillStyle = '#0005'; c.fillRect(X - 5.6, Y - .1, 11.2, .7); c.fillStyle = '#dce6ea'; c.fillRect(X - 5.5, Y - 2.6, 11, 2.6); const r2 = zar('yedek' + k); for (let i = 0; i < 6; i++) { c.fillStyle = L.c[k].a; c.fillRect(X - 4.9 + i * 1.7, Y - 1.3, 1.2, 1.3); c.fillStyle = TEN[r2() * 5 | 0]; daire(c, X - 4.3 + i * 1.7, Y - 1.65, .5); } c.fillStyle = L.c[k].a; c.fillRect(X - 5.8, Y - 3.1, 11.6, .7); c.fillStyle = L.c[k].b; c.fillRect(X - 5.8, Y - 2.5, 11.6, .18); }
    return t; }

  // Seyirciler iki katmandır; katmanlar sırayla zıplayınca tribün canlanır
  function halk(g, px, kat) { const M = L.M, r = zar('halk' + M.S[0].t + kat + G.gun), t = tuval(WX * px, WY * px), c = t.getContext('2d'); c.setTransform(px, 0, 0, px, -X0 * px, 0); const [x1, x2, y1, sira] = g.trb, notr = ['#e8e3d6', '#3b4652', '#8a3d35', '#4d6b80', '#c9b48a', '#20262c'], [e, d] = L.c, W = x2 - x1;
    const kisi = (x, y, b, dep) => { const z = r(), rk = dep ? d : e; c.fillStyle = z < .5 ? rk.a : z < .72 ? rk.b : notr[r() * 6 | 0]; c.fillRect(x - .5 * b, y - .85 * b, b, 1.1 * b); c.fillStyle = TEN[r() * 6 | 0]; daire(c, x, y - 1.2 * b, .42 * b); c.fillStyle = r() < .16 ? rk.a : '#1e1610'; c.fillRect(x - .42 * b, y - 1.65 * b, .84 * b, .4 * b); };
    for (let s = 0; s < sira; s++) for (let i = 0, x = x1 + .8; x < x2 - .4; i++, x += 1.45) { if ((i + s) % 2 !== kat) continue; const q = (x - x1) / W, dep = M.nt ? q > .5 : q > .84, bos = !M.nt && q > .81 && q <= .84; if (bos || r() > g.dol * (dep ? .85 : 1.05)) continue; kisi(x + (r() - .5) * .4, y1 + (s + .95) * g.dy, 1.02, dep); }
    if (!g.boy) for (let i = 0; i < 34 * g.dol + 8; i++) { const x = i % 2 ? X0 + 1 + r() * 27 : 85 + r() * 27; if (i % 2 === kat || i % 3 === kat) kisi(x, 14.8, 1.1, x > 98); }
    if (g.boy) for (const k of [0, 1]) for (let y = -2; y < 72; y += 2.6) { const [px0, py] = iz(k ? 111.5 : -6.5, y), n = Math.ceil(((k ? 113 - px0 : px0 - X0)) / 1.75); for (let i = 0; i < n; i++) if ((i + Math.round(y)) % 2 === kat && r() < g.dol) kisi(px0 + (k ? 1 : -1) * (.9 + i * 1.75), py, 1.1 * olc(y), k && y < 20 || M.nt && k); }
    return t; }

  // Bir futbolcu; ayaklarının bastığı nokta (0,0)
  function oyuncu(c, x, y, u, o) { c.save(); c.translate(x, y); c.scale(u, u); const f = Math.sin(o.f) * Math.min(1, o.v / 5), R = (a, b, w, h) => c.fillRect(a, b, w, h);
    if (o.yat) { c.translate(0, -1); c.rotate(o.yat); }
    c.lineCap = 'round'; for (const k of [-1, 1]) { const b = f * k; c.strokeStyle = o.ten; c.lineWidth = .62; c.beginPath(); c.moveTo(k * .5, -1.9); c.lineTo(k * .5 + b * .5, -.9); c.stroke(); c.strokeStyle = o.b; c.beginPath(); c.moveTo(k * .5 + b * .5, -.9); c.lineTo(k * .5 + b * .9, -.12 - Math.max(0, b) * .35); c.stroke(); }
    c.strokeStyle = o.ten; c.lineWidth = .6; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 1.35, -4.2); if (o.kol) c.lineTo(k * 2, -6.2 + Math.sin(o.f + k) * .4); else c.lineTo(k * 1.75 - f * k * .5, -2.9); c.stroke(); }
    c.fillStyle = o.b; R(-1.05, -2.5, 2.1, 1);
    c.fillStyle = o.a; c.beginPath(); c.moveTo(-1.1, -4.9); c.lineTo(1.1, -4.9); c.lineTo(1.75, -4); c.lineTo(1.3, -3.7); c.lineTo(1.2, -2.2); c.lineTo(-1.2, -2.2); c.lineTo(-1.3, -3.7); c.lineTo(-1.75, -4); c.closePath(); c.fill();
    if (o.d && o.d !== 'duz') { c.fillStyle = o.b; if (o.d === 'cubuk') { R(-.95, -4.9, .4, 2.7); R(.55, -4.9, .4, 2.7); } else if (o.d === 'yarim') R(0, -4.9, 1.2, 2.7); else if (o.d === 'halka') { R(-1.2, -4.5, 2.4, .4); R(-1.2, -2.9, 2.4, .4); } else { c.beginPath(); c.moveTo(-1.2, -4.9); c.lineTo(-.5, -4.9); c.lineTo(1.2, -2.7); c.lineTo(1.2, -2.2); c.lineTo(.8, -2.2); c.closePath(); c.fill(); } }
    c.strokeStyle = '#0006'; c.lineWidth = .14; c.strokeRect(-1.2, -4.9, 2.4, 2.7);
    if (o.no) { c.font = '700 2.1px "Barlow Condensed",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = .7; c.lineJoin = 'round'; c.strokeStyle = o.a; c.strokeText(o.no, 0, -3.45); c.fillStyle = o.b; c.fillText(o.no, 0, -3.45); }
    c.fillStyle = o.ten; daire(c, 0, -5.75, .95); if (o.sac) { c.fillStyle = o.sac; c.beginPath(); c.arc(0, -5.85, 1, Math.PI * .98, Math.PI * 2.02); c.quadraticCurveTo(0, -6.5, -1, -5.8); c.fill(); }
    c.restore(); }

  // Kale direkleri ve ağ. sal: gol sonrası ağın dalgalanması
  function kale(c, k, sal) { const X = x => k ? 105 + x : -x, y1 = 30.3, y2 = 37.7, H = 3.5, N = 9, V = 6, nok = (i, j) => { const u = i / N, v = j / V, s = Math.sin(u * Math.PI) * Math.sin(Math.min(1, v + .1) * Math.PI) * sal; return iz(X(.9 + v * 1.7 + s), y1 + (y2 - y1) * u, H * (1 - v)); };
    c.fillStyle = '#ffffff1c'; c.beginPath(); c.moveTo(...iz(X(0), y1, H)); c.lineTo(...nok(0, 0)); c.lineTo(...nok(0, V)); c.lineTo(...nok(N, V)); c.lineTo(...iz(X(0), y2, 0)); c.lineTo(...iz(X(0), y2, H)); c.fill();
    c.strokeStyle = '#ffffff80'; c.lineWidth = .1; c.beginPath(); for (let i = 0; i <= N; i++) for (let j = 0; j <= V; j++) c[j ? 'lineTo' : 'moveTo'](...nok(i, j)); for (let j = 0; j <= V; j++) for (let i = 0; i <= N; i++) c[i ? 'lineTo' : 'moveTo'](...nok(i, j)); for (const y of [y1, y2]) for (const h of [0, .33, .66, 1]) { c.moveTo(...iz(X(0), y, H * h)); c.lineTo(...iz(X(.9 + (1 - h) * 1.7), y, H * h)); } c.stroke();
    c.strokeStyle = '#0005'; c.lineWidth = .7; const D = () => { c.beginPath(); c.moveTo(...iz(X(0), y1)); c.lineTo(...iz(X(0), y1, H)); c.lineTo(...iz(X(0), y2, H)); c.lineTo(...iz(X(0), y2)); c.stroke(); }; D(); c.strokeStyle = '#fff'; c.lineWidth = .5; D(); }

  // Gol sevincinde tribünden saçılan konfeti ve renkli duman
  function kutla(k) { const g = L.g, ev = !k || L.M.nt, n = ev ? 90 : 26, [x1, x2] = g.trb, rk = [L.c[k].a, L.c[k].b, '#fff']; g.gol = { k, t: 0 }; if (!Ayar.an) return;
    for (let i = 0; i < n; i++) g.par.push({ x: ev ? x1 + Math.random() * (x2 - x1) * .84 : x2 - Math.random() * (x2 - x1) * .16, y: 3 + Math.random() * 8, vx: (Math.random() - .5) * 7, vy: -5 - Math.random() * 6, r: rk[i % 3], s: Math.random() * 6, o: 2.4 + Math.random() * 1.6 });
    for (let i = 0; i < (ev ? 14 : 5); i++) g.par.push({ duman: 1, x: ev ? 25 + (i % 3) * 20 + Math.random() * 5 : x2 - 6, y: 13, vx: (Math.random() - .5) * 2.4, vy: -1 - Math.random() * 1.6, r: L.c[k].a, s: 1 + Math.random() * 1.5, o: 3 }); }

  let eski = 0;
  function ciz() { const cv = $('#cv'), W = cv.clientWidth, D = Math.min(2, devicePixelRatio || 1); if (!W) return; const M = L.M, g = L.g, gw = Math.round(W * D); if (cv.width !== gw) { cv.width = gw; cv.height = Math.round(gw * WY / WX); }
    const s0 = cv.width / WX, px = Math.min(16, s0 * 1.5), dt = Math.min(.05, L.clk - (g.clk ?? L.clk)); g.clk = L.clk; if (!g.bg || Math.abs(g.px - px) > .5 || g.yazi !== eski) { g.px = px; g.yazi = eski; g.bg = zemin(g, px); g.halk = [halk(g, px, 0), halk(g, px, 1)]; }
    const c = cv.getContext('2d'), hareket = Ayar.an, kck = W < 520, U = kck ? 1.32 : 1.05, B = L.ball, cos = cosku(), don = L.run && !L.an && !dlg.open && !M.karar;
    if (g.gol) { g.gol.t += dt; if (g.gol.t > 4) g.gol = null; }
    const sev = L.ph === 'sans' && L.shot && !L.hide && L.cur.res === 'gol';
    // kamera
    { const C = g.cam; let hx = 52.5, hy = WY / 2, hz = 1; if (hareket && !L.an && L.ph !== 'son') { if (sev) { const p = L.pl[L.cur.k][L.i]; [hx, hy] = iz(p.x, p.y); hy -= 3; hz = 1.75; } else if (L.ph === 'sans') { [hx, hy] = iz(L.cur.k ? 13 : 92, 34); hz = kck ? 1.6 : 1.45; } else if (M.karar) { [hx, hy] = iz(B.x, B.y); hz = 1.2; } }
      const q = hareket ? 1 - Math.exp(-dt * 3.2 * Math.max(1, L.sp * .8)) : 1; C.x += (hx - C.x) * q; C.y += (hy - C.y) * q; C.z += (hz - C.z) * q; const gx = WX / C.z / 2, gy = WY / C.z / 2, x = clamp(C.x, X0 + gx, X0 + WX - gx), y = clamp(C.y, gy, WY - gy), s = s0 * C.z; c.setTransform(s, 0, 0, s, -(x - gx) * s, -(y - gy) * s); }
    c.drawImage(g.bg, X0, 0, WX, WY);
    g.halk.forEach((h, i) => { const t = L.clk * (g.gol ? 11 : 5 + cos * 3) + i * Math.PI, a = !hareket ? 0 : g.gol ? .75 : Math.max(0, cos - .3) * .55; c.drawImage(h, X0, -Math.abs(Math.sin(t)) * a, WX, WY); });
    // sallanan bayraklar
    if (g.dol > .2) { const [x1, x2, y1] = g.trb, n = [2, 4, 6][g.boy]; for (let i = 0; i < n; i++) { const dep = i === n - 1, x = dep ? x2 - 7 : x1 + 5 + i * ((x2 - x1) * .8 / n), y = 13.6 - (i % 2) * 2.4, t = hareket ? L.clk * (2 + cos * 4) + i * 2 : i, e = Math.sin(t) * .3, k = dep ? 1 : 0; c.save(); c.translate(x, y); c.rotate(e); c.strokeStyle = '#e9e2cf'; c.lineWidth = .18; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -5); c.stroke(); for (const [r, a, b] of [[L.c[k].a, 0, .5], [L.c[k].b, .5, 1]]) { c.fillStyle = r; c.beginPath(); for (let j = 0; j <= 6; j++) c.lineTo(j * .7, -5 + a * 2.6 + Math.sin(t * 1.7 - j * .9) * .06 * j); for (let j = 6; j >= 0; j--) c.lineTo(j * .7, -5 + b * 2.6 + Math.sin(t * 1.7 - j * .9) * .06 * j); c.fill(); } c.restore(); } }
    // fotoğraf makinesi ışıkları
    if (hareket && g.gece && Math.random() < (g.gol ? .7 : cos > .65 ? .12 : .01)) (g.fl ||= []).push({ x: g.trb[0] + Math.random() * (g.trb[1] - g.trb[0]), y: g.trb[2] + 1 + Math.random() * (13 - g.trb[2]), t: .12 }); g.fl = (g.fl || []).filter(f => { c.fillStyle = '#ffffffcc'; daire(c, f.x, f.y, .5); c.fillStyle = '#ffffff44'; daire(c, f.x, f.y, 1.4); return (f.t -= dt) > 0; });
    // korner bayrakları
    for (const x of [0, 105]) for (const y of [0, 68]) { const [a, b] = iz(x, y), [d, e] = iz(x, y, 2.4), t = hareket ? Math.sin(L.clk * 4 + x) * .25 : 0; c.strokeStyle = '#f7f3e4'; c.lineWidth = .2; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); c.fillStyle = '#ffd21f'; c.beginPath(); c.moveTo(d, e); c.lineTo(d + 1.5, e + .5 + t); c.lineTo(d, e + 1); c.fill(); }
    // arkadan öne sıralı çizim: iki takım, hakem, top
    const L0 = []; L.pl.forEach((pl, k) => pl.forEach((p, i) => { const id = M.S[k].xi[i]; if (!id) return; if (p.gx != null && dt) { const d = Math.hypot(p.x - p.gx, p.y - p.gy); p.gv = (p.gv || 0) * .8 + Math.min(12, d / dt) * .2; p.gf = (p.gf || i) + Math.min(d, 1.2) * 1.5; } p.gx = p.x; p.gy = p.y; L0.push({ y: p.y, p, k, i, id }); }));
    { const h = g.hk, hx = clamp(B.x + (B.x > 52 ? -9 : 9), 12, 93), hy = clamp(B.y + (B.y > 34 ? -8 : 8), 6, 62), dx = hx - h.x, dy = hy - h.y, d = Math.hypot(dx, dy); if (don && d > 1.5) { const v = Math.min(9 * L.sp, d * 1.4) * dt; h.x += dx / d * v; h.y += dy / d * v; h.gf = (h.gf || 0) + v * 1.5; h.gv = 5; } else h.gv = 0; L0.push({ y: h.y, p: h, hk: 1 }); }
    L0.push({ y: B.y + .3, top: 1 }); L0.sort((a, b) => a.y - b.y); const sahip = L.own, kac = L.save && L.shot && L.ph === 'sans' && L.fly;
    kale(c, 0, g.gol && g.gol.k === 1 ? Math.exp(-g.gol.t * 1.6) * (1.3 + Math.sin(g.gol.t * 16) * .8) : 0); kale(c, 1, g.gol && g.gol.k === 0 ? Math.exp(-g.gol.t * 1.6) * (1.3 + Math.sin(g.gol.t * 16) * .8) : 0);
    for (const o of L0) { if (o.top) { top(c, B, U, g, dt); continue; } const p = o.p, [x, y] = iz(p.x, p.y), u = U * olc(p.y);
      c.fillStyle = '#0000003a'; if (g.gece) for (const [a, b] of [[1.6, .5], [-1.6, .5], [1.4, -.6], [-1.4, -.6]]) { c.fillStyle = '#0000001f'; c.beginPath(); c.ellipse(x + a * u, y + b * u, 1.9 * u, .5 * u, Math.atan2(b, a), 0, PI2); c.fill(); } else if (g.hava === 'gunes') { c.beginPath(); c.ellipse(x + 1.9 * u, y + .5 * u, 2.6 * u, .62 * u, .22, 0, PI2); c.fill(); } c.beginPath(); c.ellipse(x, y, 1.25 * u, .42 * u, 0, 0, PI2); c.fill();
      if (o.hk) { oyuncu(c, x, y, u * .95, { a: '#151515', b: '#f2f2f2', ten: '#e5ac80', sac: '#2a1c13', f: p.gf || 0, v: p.gv || 0 }); continue; }
      const { k, i } = o, F = kisi(P(o.id)), sah = sahip && sahip[0] === k && sahip[1] === i; if (sah && !sev) { c.strokeStyle = '#ffd21f'; c.lineWidth = .32; c.beginPath(); c.ellipse(x, y, 2 * u, .8 * u, 0, 0, PI2); c.stroke(); }
      const sv = sev && k === L.cur.k, z = sv && hareket ? Math.abs(Math.sin(L.clk * 9 + i)) * 1.1 : 0, r = i ? L.c[k] : k ? { a: '#ff8ad1', b: '#111111' } : { a: '#c8f23c', b: '#111111' }, dal = kac && !i && k !== L.cur.k && Math.abs(L.save - 34) > .5 ? (L.save < 34 ? -1 : 1) * Math.min(1.15, L.t * 3.4) : 0;
      oyuncu(c, x, y - z, u, { a: r.a, b: r.b, d: i && L.c[k].a === CLUBS[M.S[k].t].c ? CLUBS[M.S[k].t].d : 0, no: i + 1, ten: F.ten, sac: F.st ? F.sac : 0, f: p.gf || 0, v: p.gv || 0, kol: sv || dal, yat: dal }); }
    if (sahip && !sev) { const id = M.S[sahip[0]].xi[sahip[1]], p = L.pl[sahip[0]][sahip[1]]; if (id) { const b = kck ? 3.5 : 2.5, n = nm(id).split(' ').pop(), [x, y] = iz(p.x, p.y), Y = y - 7.6 * U * olc(p.y); c.font = `600 ${b / Math.sqrt(g.cam.z)}px Barlow,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const w = c.measureText(n).width / 2 + 1, q = clamp(x, X0 + w, X0 + WX - w); c.lineWidth = .8; c.strokeStyle = '#0a2516'; c.strokeText(n, q, Y); c.fillStyle = '#fff'; c.fillText(n, q, Y); } }
    // parçacıklar
    g.par = g.par.filter(p => { p.o -= dt; if (p.o <= 0) return 0; if (p.duman) { p.x += p.vx * dt; p.y += p.vy * dt; p.s += dt * 1.8; c.globalAlpha = Math.min(.3, p.o * .14); c.fillStyle = p.r; daire(c, p.x, p.y, p.s); c.globalAlpha = 1; } else { p.vy += 9 * dt; p.vy *= .985; p.x += (p.vx + Math.sin(p.o * 6 + p.s) * 2) * dt; p.y += p.vy * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.o * 5 + p.s); c.scale(1, Math.cos(p.o * 9)); c.globalAlpha = Math.min(1, p.o); c.fillStyle = p.r; c.fillRect(-.35, -.6, .7, 1.2); c.restore(); } return 1; });
    // hava, ekrana sabit
    const s = cv.width / WX; c.setTransform(s, 0, 0, s, 0, 0); const t = hareket ? L.clk : 1;
    if (g.hava === 'yagmur') { c.strokeStyle = '#d9ecff70'; c.lineWidth = .16; c.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 37.3 + t * 9) % (WX + 8) - 4, y = (i * 53.7 + t * (95 + i % 7 * 6)) % (WY + 6) - 4; c.moveTo(x, y); c.lineTo(x + .35, y + 3); } c.stroke(); c.fillStyle = '#1c334014'; c.fillRect(0, 0, WX, WY); }
    if (g.hava === 'kar') { c.fillStyle = '#ffffffe0'; for (let i = 0; i < 80; i++) daire(c, (i * 37.3 + Math.sin(t * .8 + i) * 3 + t * 2) % WX, (i * 53.7 + t * (7 + i % 5 * 2)) % WY, .22 + i % 4 * .09); }
    { const v = c.createRadialGradient(WX / 2, WY / 2, 38, WX / 2, WY / 2, 74); v.addColorStop(0, '#0000'); v.addColorStop(1, g.gece ? '#000a' : '#0005'); c.fillStyle = v; c.fillRect(0, 0, WX, WY); }
    if (L.say && !L.say.startsWith('GOL!')) { const z = kck ? 5 : 3.6, y = T(L.say); c.font = `700 ${z}px "Barlow Condensed",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.min(WX - 4, c.measureText(y).width + 6); c.fillStyle = '#0a2516e8'; c.fillRect(WX / 2 - w / 2, 2, w, z * 1.5); c.fillStyle = '#ffd21f'; c.fillRect(WX / 2 - w / 2, 2, .8, z * 1.5); c.fillStyle = '#fff'; c.fillText(y, WX / 2 + .4, 2 + z * .8, w - 3); } }
  function top(c, B, U, g, dt) { const s = olc(B.y), z = (B.h || 0) * 7, [x, y] = iz(B.x, B.y), r = .72 * U * s, Y = y - r * .8 - z * s, sut = L.shot && L.ph === 'sans' && L.fly; g.iz_ ||= []; if (sut) g.iz_.push([x, Y]); else g.iz_.shift(); if (g.iz_.length > 9) g.iz_.shift(); g.iz_.forEach(([a, b], i) => { c.fillStyle = `rgba(255,255,255,${i * .05})`; daire(c, a, b, r * (.4 + i * .07)); });
    c.fillStyle = '#0006'; c.beginPath(); c.ellipse(x + z * .25, y + z * .08, r * (1 + z * .05), r * .45, 0, 0, PI2); c.fill(); g.don = (g.don || 0) + Math.hypot(x - (g.tx ?? x), y - (g.ty ?? y)) * 1.1; g.tx = x; g.ty = y;
    c.save(); c.translate(x, Y); c.fillStyle = g.hava === 'kar' ? '#ff8a2a' : '#fff'; daire(c, 0, 0, r); c.beginPath(); c.arc(0, 0, r, 0, PI2); c.clip(); c.rotate(g.don); c.fillStyle = '#1a1a1a'; daire(c, 0, 0, r * .36); for (let i = 0; i < 5; i++) daire(c, Math.cos(i * 1.257) * r, Math.sin(i * 1.257) * r, r * .26); c.restore(); c.strokeStyle = '#0007'; c.lineWidth = .1; c.beginPath(); c.arc(x, Y, r, 0, PI2); c.stroke(); }

  // Golden ve karttan sonra sahnenin altında beliren tanıtım bandı
  function bant(tip, e) { const b = $('#bnt'), me = L, p = P(e.a), k = e.k; if (!b || !p) return; const kart = tip === 'gol' ? '' : `<i class="krt ${tip}"></i>`;
    b.className = tip; b.innerHTML = `<div style="--r:${L.c[k].a};--r2:${L.c[k].b}">${yuz(p, 'yz')}<span class="bb"><b>${tip === 'gol' ? 'GOL!' : tip === 'sari' ? 'Sarı kart' : 'Kırmızı kart'}</b><span>${p.n}</span><small><span>${CLUBS[M_(k)].ad}</span>, ${dk(e.m)}’${tip === 'gol' && e.sk ? ', ' + e.sk.join('–') : ''}</small></span>${kart || `<span class="ba">${crest(CLUBS[M_(k)])}</span>`}</div>`; clearTimeout(L.bz); L.bz = setTimeout(() => { if (L === me) b.innerHTML = ''; }, tip === 'gol' ? 3600 : 2300); }
  const M_ = k => L.M.S[k].t, RK = k => k === L.k ? '#ffd21f' : '#6fb7ff';

  // Maç akışı: her dakikanın baskısı ve önemli anlar
  function akis(M, h) { const mo = h ? M.mo.slice(0, -1) : M.mo, N = Math.max(90, M.mo.length), mx = Math.max(3, ...mo.map(Math.abs)), yer = m => (Math.min(m, N) - .5) / N * 100, y2 = mo.map((v, i) => { const a = mo.slice(Math.max(0, i - 1), i + 2); return sum(a) / a.length; });
    const ol = M.ev.filter(e => e !== h && (e.res === 'gol' || e.tip === 'kirmizi' || e.tip === 'sari'));
    return `<div class="akb"><span><i style="background:${RK(0)}"></i>${CLUBS[M_(0)].ad}</span><b>Maç akışı</b><span>${CLUBS[M_(1)].ad}<i style="background:${RK(1)}"></i></span></div><div class="akg"><svg viewBox="0 0 ${N} 40" preserveAspectRatio="none" role="img" aria-label="Dakika dakika hangi takımın baskı kurduğu"><path d="M0 20H${N}" stroke="#ffffff55" stroke-width=".5" vector-effect="non-scaling-stroke"/><path d="M45 0V40" stroke="#ffffff44" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>${y2.map((v, i) => { const b = Math.min(18, Math.abs(v) / mx * 22); return b < .3 ? '' : `<rect x="${i + .1}" width=".8" y="${v > 0 ? 20 - b : 20}" height="${b}" fill="${RK(v > 0 ? 0 : 1)}"/>`; }).join('')}</svg>${ol.map(e => `<i class="im ${e.res === 'gol' ? 'gol' : e.tip}" style="left:${yer(e.m)}%;${e.k ? 'bottom' : 'top'}:-3px" title="${nm(e.a)}, ${dk(e.m)}’"></i>`).join('')}</div>`; }

  // İstatistik sekmesinin grafikleri: topla oynama halkası, şut haritası, gol beklentisinin gelişimi
  const SON = { gol: 'gol', kurtar: 'kaleci kurtardı', direk: 'direkten döndü', dis: 'auta gitti' };
  function ista(M, h, pa) { const S = M.ev.filter(e => e.tip === 'sut' && e !== h && e.sx != null), C = PI2 * 40, son = h ? M.min - 1 : M.min, N = Math.max(90, M.min), sec = S[L.sd] || [...S].sort((a, b) => b.g - a.g)[0];
    const xg = [0, 1].map(k => { let t = 0; const p = [[0, 0]]; M.ev.filter(e => e.tip === 'sut' && e !== h && e.k === k).forEach(e => { p.push([e.m, t]); t += e.g; p.push([e.m, t]); }); p.push([son, t]); return { p, t }; }), mx = Math.max(1, xg[0].t, xg[1].t) * 1.08, yol = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${(x / N * 300).toFixed(1)} ${(96 - y / mx * 90).toFixed(1)}`).join('');
    const ad = `<div class="akb"><span><i style="background:${RK(0)}"></i>${CLUBS[M_(0)].ad}</span><span>${CLUBS[M_(1)].ad}<i style="background:${RK(1)}"></i></span></div>`, sv = v => vir(v, 2);
    return `${ad}<div class="hlk"><svg viewBox="0 0 100 100" role="img" aria-label="Topla oynama"><g transform="rotate(-90 50 50)" fill="none" stroke-width="13"><circle cx="50" cy="50" r="40" stroke="${RK(1)}"/><circle cx="50" cy="50" r="40" stroke="#0a2516" stroke-width="15" stroke-dasharray="${C * pa / 100 + 3} ${C}" stroke-dashoffset="1.5"/><circle cx="50" cy="50" r="40" stroke="${RK(0)}" stroke-dasharray="${Math.max(0, C * pa / 100)} ${C}"/></g></svg><p><small>Topla oynama</small><b>%${pa}</b> <span class="soft">–</span> <b>%${100 - pa}</b></p></div>
    <h3>Şut haritası</h3><svg class="shr" viewBox="-3 -1 111 70" role="group" aria-label="Şut haritası"><g fill="none" stroke="#ffffff66" stroke-width=".4"><rect width="105" height="68" fill="#17502f"/><path d="M52.5 0V68M0 13.850H16.500V54.150H0M0 24.850H5.500V43.150H0M105 13.850H88.500V54.150H105M105 24.850H99.500V43.150H105M0 30.300H-2.200V37.700H0M105 30.300H107.200V37.700H105"/><circle cx="52.5" cy="34" r="9.15"/></g>${S.map((e, i) => { const r = 1.5 + Math.sqrt(e.g) * 3.4, is = e.res === 'gol' || e.res === 'kurtar'; return `<g data-a="sutd" data-v="${i}"><circle cx="${e.sx.toFixed(1)}" cy="${e.sy.toFixed(1)}" r="5" fill="#0000"/>${e === sec ? `<circle cx="${e.sx.toFixed(1)}" cy="${e.sy.toFixed(1)}" r="${(r + 1.3).toFixed(1)}" fill="none" stroke="#fff" stroke-width=".5"/>` : ''}<circle cx="${e.sx.toFixed(1)}" cy="${e.sy.toFixed(1)}" r="${r.toFixed(1)}" fill="${is ? RK(e.k) : '#17502f'}" stroke="${e.res === 'gol' ? '#fff' : RK(e.k)}" stroke-width="${e.res === 'gol' ? 1.1 : .7}"/>${e.res === 'gol' ? `<path d="M${(e.sx - 1.1).toFixed(1)} ${e.sy.toFixed(1)}l.8 .9 1.500-1.900" fill="none" stroke="#0a2516" stroke-width=".7"/>` : ''}</g>`; }).join('')}</svg>
    <p class="szn"><span><i style="background:#cfe0d6;box-shadow:0 0 0 2px #fff"></i>Gol</span><span><i style="background:#cfe0d6"></i>İsabetli</span><span><i style="border:2px solid #cfe0d6"></i>İsabetsiz</span></p><p class="soft shd">${sec ? `<b>${nm(sec.a)}</b>, ${dk(sec.m)}’, <span>${SON[sec.res]}</span>, xG ${sv(sec.g)}` : 'Henüz şut yok.'}</p>
    <h3>Gol beklentisi (xG)</h3><div class="xgg"><div class="xgy"><span>${sv(mx)}</span><span>0</span></div><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="Gol beklentisinin dakikalara göre artışı"><path d="M0 96H300M0 51H300M150 0V96" stroke="#ffffff2e" vector-effect="non-scaling-stroke"/>${[1 - L.k, L.k].map(k => `<path d="${yol(xg[k].p)}" fill="none" stroke="${RK(k)}" stroke-width="2.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg><div class="xgx"><span>0’</span><span>45’</span><span>90’</span></div></div>`; }
  document.fonts?.ready?.then(() => { eski++; });
  return { kur, ciz, bant, akis, ista, kutla, HAVA };
})();
