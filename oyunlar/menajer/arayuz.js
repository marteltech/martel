// Arayüz: sekmeler, kadro sahası, transfer pencereleri ve canlı maç.
const $ = q => document.querySelector(q), KEY = 'kulube-menajer-1';
const eur = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1 ? s + a.toLocaleString('tr-TR', { maximumFractionDigits: a < 10 ? 2 : 1 }) + ' mn €' : s + (a * 1000).toLocaleString('tr-TR', { maximumFractionDigits: a < .1 ? 1 : 0 }) + ' bin €'; };
let view = 'ana', selId = null, tf = 'al', mpos = '', L = null, sayT = 0, hafta = null;
const say = x => { $('#say').textContent = x; clearTimeout(sayT); sayT = setTimeout(() => $('#say').textContent = '', 2800); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} };
const me = () => CLUBS[G.me], P = id => G.P[id];

let jn = 0;
function shirt(c, num = '', alt) { // c: kulüp; alt: deplasman forması
  const a = alt ? c.k : c.c, b = alt ? c.c : c.k, id = 'f' + (++jn), body = 'M30 10 L10 20 2 44 17 50 22 42 V92 H78 V42 L83 50 98 44 90 20 70 10 Q50 24 30 10Z';
  const pat = alt ? '' : { duz: '', cubuk: '<path d="M30 0h8v95h-8zM46 0h8v95h-8zM62 0h8v95h-8z"/>', kusak: '<path d="M10 28 26 12 92 80 78 96z"/>', yarim: '<path d="M50 0h50v95H50z"/>', halka: '<path d="M0 34h100v11H0zM0 56h100v11H0zM0 78h100v11H0z"/>' }[c.d];
  return `<svg viewBox="0 0 100 96" aria-hidden="true"><clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})"><path fill="${a}" d="M0 0h100v96H0z"/><g fill="${b}">${pat}</g><path fill="#0002" d="M64 0h40v96H70q8-50-6-96z"/><path fill="#fff3" d="M22 14 30 10q-6 40-3 82h-6z"/></g><path d="${body}" fill="none" stroke="#0005" stroke-width="2"/><path d="M30 10Q50 24 70 10" fill="none" stroke="${b}" stroke-width="5"/>${num === '' ? '' : `<text x="50" y="66" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="38" fill="${b === '#ffffff' || b === '#f0dfb8' || b === '#e8e8e8' ? '#fff' : b}" stroke="${a}" stroke-width="7" paint-order="stroke">${num}</text>`}</svg>`; }

function stadium() { // akşam ışıklarında stat
  let cr = ''; const col = ['#e8d9b8', '#c94b3b', '#dfe7ea', '#6f8fa3', '#3c5668'];
  for (let y = 0; y < 6; y++) for (let i = 0; i < 62; i++) cr += `<circle cx="${i * 13 + (y % 2) * 6}" cy="${146 + y * 13}" r="3.6" fill="${col[(i * 7 + y * 5 + i * y) % 5]}" opacity=".55"/>`;
  const mast = x => `<path d="M${x - 2} 40h4v110h-4z" fill="#0b2233"/><path d="M${x - 26} 22h52v24h-52z" fill="#0b2233"/>` + [0, 1, 2, 3].map(i => `<circle cx="${x - 19 + i * 12.6}" cy="34" r="5" fill="#fffbe0"/>`).join('') + `<path d="M${x - 24} 46 L${x - 170} 420 H${x + 170} L${x + 24} 46z" fill="#fff" opacity=".06"/>`;
  return `<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gk" x2="0" y2="1"><stop stop-color="#0f2b45"/><stop offset="1" stop-color="#3b7f97"/></linearGradient></defs><path fill="url(#gk)" d="M0 0h800v200H0z"/><path fill="#17394d" d="M0 118 Q400 86 800 118 V240H0z"/><path fill="#0b2233" d="M0 118Q400 86 800 118v12Q400 98 0 130z"/>${cr}<path fill="#0d3b23" d="M0 222h800v16H0z"/><path fill="#1c6b3c" d="M0 236h800v184H0z"/>${[0, 1, 2, 3, 4].map(i => `<path fill="#227645" d="M${400 + (i * 2 - 5) * 74} 236h74l${(i * 2 - 4) * 60 + 0} 184h-${134}z"/>`).join('')}<path d="M0 262H800M400 262V420" stroke="#fff9" stroke-width="3"/><ellipse cx="400" cy="350" rx="150" ry="44" fill="none" stroke="#fff9" stroke-width="3"/>${mast(90)}${mast(710)}</svg>`; }

// --- Başlangıç ---
function start() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (s && s.v === 1) { G = migrate(s); draw(); } else choose(); }
function choose(list) {
  const z = list || CLUBS.map((_, i) => i), lev = s => s > 72 ? 'Kolay: güçlü kadro, büyük bütçe' : s > 65 ? 'Orta: dengeli kadro' : 'Zor: dar bütçe, genç hedefler';
  $('#app').innerHTML = `<div class="hero">${stadium()}<div class="wrap" style="padding-block:44px"><h1>Kulübe</h1><p style="margin:8px auto 0;font-size:18px">${list ? 'Görevine son verildi. Bu kulüpler seninle çalışmak istiyor.' : 'Takımını seç, kadronu kur, maçı kenardan yönet.'}</p></div></div>
  <section class="wrap"><h2>${list ? 'Yeni kulübünü seç' : 'Hangi kulübü yöneteceksin?'}</h2><div class="clubs">${z.map(i => `<button data-a="${list ? 'move' : 'new'}" data-v="${i}">${shirt(CLUBS[i])}<span><b>${CLUBS[i].n}</b><small>Kadro gücü ${list ? Math.round(strength(i)) : CLUBS[i].s}</small><small class="soft">${lev(CLUBS[i].s)}</small></span></button>`).join('')}</div><p class="soft" style="margin-top:16px">Kulüpler ve oyuncular kurgusaldır. Kariyerin bu tarayıcıya kaydedilir.</p>${list ? '' : '<button data-a="load">Kayıt koduyla devam et</button>'}</section>`; scrollTo(0, 0); }

// --- Ana çerçeve ---
const TAB = { ana: 'Maç', kadro: 'Kadro', transfer: 'Transfer', lig: 'Lig', kulup: 'Kulüp' };
function draw(keep) {
  const y = scrollY; jn = 0;
  $('#app').innerHTML = `<header class="top"><div class="wrap">${shirt(me())}<div class="who"><b>${me().n}</b><small>${G.year}. sezon, ${Math.min(G.week + 1, HAFTA)}. hafta</small></div><div class="cash"><small>Kasa</small>${eur(G.cash)}</div></div></header>
  <nav aria-label="Bölümler">${Object.entries(TAB).map(([k, n]) => `<button data-a="tab" data-v="${k}" ${k === view ? 'aria-current="page"' : ''}>${n}${k === 'transfer' && G.offers.length ? ' (' + G.offers.length + ')' : ''}</button>`).join('')}</nav><main>${V[view]()}</main>`;
  scrollTo(0, keep ? y : 0); }
const dots = f => f.length ? f.slice(-5).map(r => `<b class="${r > 0 ? 'ok' : r < 0 ? 'bad' : 'soft'}">${r > 0 ? 'G' : r < 0 ? 'M' : 'B'}</b>`).join(' ') : 'Henüz maç yok';
const teamForm = t => G.res.map(w => w.find(m => m[0] === t || m[1] === t)).map(m => Math.sign(m[0] === t ? m[2] - m[3] : m[3] - m[2]));
const ltable = (rows, all) => `<table><thead><tr><th class="l">Takım</th><th>O</th>${all ? '<th>G</th><th>B</th><th>M</th>' : ''}<th>Av</th><th>P</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.t === G.me ? 'me' : ''}"><td class="l">${r.i}. <span class="dot" style="background:${CLUBS[r.t].c}"></span>${CLUBS[r.t].n}</td><td>${r.o}</td>${all ? `<td>${r.g}</td><td>${r.b}</td><td>${r.m}</td>` : ''}<td>${r.a - r.y > 0 ? '+' : ''}${r.a - r.y}</td><td><b>${r.p}</b></td></tr>`).join('')}</tbody></table>`;
const ranked = () => table().map((r, i) => ({ ...r, i: i + 1 }));
const next = () => G.fix[G.week] && G.fix[G.week].find(m => m.includes(G.me));

const V = {
  ana() {
    const m = next(), tb = ranked(), my = tb.findIndex(r => r.t === G.me), from = clamp(my - 2, 0, 7), side = t => `<div>${shirt(CLUBS[t], '', m && t === m[1] && clash(m[0], m[1]))}<h3>${CLUBS[t].n}</h3><small>Güç ${Math.round(strength(t))}, ${tb.find(r => r.t === t).i}. sırada</small></div>`;
    const bad = G.T[G.me].xi.filter(i => !usable(P(i))).length;
    return `<div class="hero">${stadium()}<div class="wrap">${m ? `<div>${m[0] === G.me ? 'İç saha' : 'Deplasman'}, ${G.week + 1}. hafta</div><div class="duel">${side(m[0])}<span class="v">–</span>${side(m[1])}</div><button class="main" data-a="play">Maça çık</button>` : `<h1 style="padding:40px 0 16px">Sezon bitti</h1><button class="main" data-a="season">Sezonu kapat</button>`}</div></div>
    <div class="wrap cols"><section><h2>Yönetimin beklentisi</h2><div class="row"><span class="g">Hedef: <b>${goalText()}</b></span><span>Güven %${Math.round(G.conf)}</span></div><div class="bar ${G.conf < 30 ? 'lo' : ''}" style="margin:8px 0"><i style="width:${G.conf}%"></i></div><p class="soft">Son maçların: ${dots(G.form)}. ${m ? 'Rakibin son maçları: ' + dots(teamForm(m[0] === G.me ? m[1] : m[0])) + '.' : ''}</p>${bad ? '<p class="bad">İlk 11’de oynayamayacak oyuncu var, maçta yeri otomatik dolar.</p>' : ''}
    <h2 style="margin-top:26px">Haberler</h2>${G.offers.length ? `<div class="item row"><span class="g"><b>${G.offers.length} oyuncun için teklif var.</b></span><button data-a="offers">Teklifleri gör</button></div>` : ''}${expiring().length ? `<div class="item row"><span class="g"><b>${expiring().length} oyuncunun sözleşmesi bu sezon sonunda bitiyor.</b></span><button data-a="deals">Sözleşmelere bak</button></div>` : ''}${G.news.slice(0, 7).map(n => `<div class="item ${n.bad ? 'bad' : ''}">${n.x} <span class="soft">${n.w}. hafta</span></div>`).join('') || `<p>Göreve hoş geldin. Önce Kadro sekmesinden dizilişini kontrol et, sonra maça çık.</p>`}</section>
    <section><h2>Puan durumu</h2>${ltable(tb.slice(from, from + 5))}<button style="margin-top:12px" data-a="tab" data-v="lig">Tüm tablo</button></section></div>`; },
  kadro() {
    const T = G.T[G.me], sl = slots(T.f), all = squad(G.me), sel = P(selId), ord = 'KDOF', rest = all.filter(p => !T.xi.includes(p.id)).sort((a, b) => ord.indexOf(a.pos) - ord.indexOf(b.pos) || b.p - a.p), xp = T.xi.map(P);
    const pt = sl.map((s, i) => { const p = xp[i]; return p ? `<button class="pl ${selId === p.id ? 'sel' : ''}" data-a="sel" data-v="${p.id}" style="left:${s.y * 100}%;top:${91 - (s.x - .06) * 105}%">${shirt(me(), Math.round(p.p))}<span>${p.n.split(' ').pop()}</span><b class="${fit(p, s.pos) < 1 || !usable(p) || p.c < 65 ? 'w' : ''}">${!usable(p) ? (p.inj ? 'Sakat' : 'Cezalı') : fit(p, s.pos) < 1 ? 'Yeri ' + PK[p.pos] : 'Kond. ' + Math.round(p.c)}</b></button>` : ''; }).join('');
    const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${Array.isArray(n) ? n[0] : n}</option>`).join('');
    return `<div class="wrap cols"><section><div class="tac"><label class="f">Diziliş<select id="f" data-c="f">${opt(Object.fromEntries(Object.keys(FORM).map(k => [k, k])), T.f)}</select></label><label class="f">Oyun<select id="stil" data-c="stil">${opt(STIL, T.stil)}</select></label><label class="f">Pres<select id="pres" data-c="pres">${opt(PRES, T.pres)}</select></label></div>
    <div class="pitch"><svg viewBox="0 0 68 82" fill="none" stroke="#fffb" stroke-width=".35"><path d="M2 2h64v78H2zM2 41h64M14 2v13h40V2M14 80V67h40v13M25 2v5h18V2M25 80v-5h18v5"/><circle cx="34" cy="41" r="8"/></svg>${pt}</div>
    <div class="row" style="margin-top:12px"><span class="g">Takım gücü <b>${Math.round(avg(sl.map((s, i) => xp[i] ? eff(xp[i], s.pos) : 0)))}</b></span><button data-a="auto">En iyi 11’i kur</button></div></section>
    <section><h2>Yedekler</h2><p class="soft">${sel ? `<b>${sel.n}</b> seçili. Değiştirmek için başka bir oyuncuya dokun.` : 'Bir oyuncuya, sonra yerine geçecek oyuncuya dokun.'}</p>${sel ? `<div class="row" style="margin-bottom:10px"><button data-a="card" data-v="${sel.id}">Oyuncu kartını aç</button><button data-a="sel" data-v="${sel.id}">Seçimi bırak</button></div>` : ''}${rest.map(p => prow(p, 'sel', selId === p.id)).join('')}</section></div>`; },
  transfer() {
    const seg = `<div class="seg" style="margin-bottom:16px;max-width:460px">${[['al', 'Al'], ['teklif', 'Teklif (' + G.offers.length + ')'], ['sat', 'Sat'], ['soz', 'Sözleşme']].map(([k, n]) => `<button data-a="tf" data-v="${k}" aria-pressed="${tf === k}">${n}</button>`).join('')}</div>`; let b;
    if (tf === 'al') b = `<label class="f" style="max-width:220px;margin-bottom:12px">Mevki<select id="mpos" data-c="mpos"><option value="">Hepsi</option>${Object.entries(PN).map(([k, n]) => `<option value="${k}" ${mpos === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` + G.market.filter(m => !mpos || P(m.id).pos === mpos).sort((a, b) => P(b.id).p - P(a.id).p).map(m => { const p = P(m.id); return prow(p, 'bid', 0, `${p.t < 0 ? 'Serbest' : CLUBS[p.t].n}`, m.fee ? '<b class="ok">Anlaşıldı</b>' : `<b class="${m.ask > G.cash ? 'bad' : ''}">${eur(m.ask)}</b>`); }).join('') + '<p class="soft" style="margin-top:14px">Liste her hafta yenilenir. İlk rakam oyuncunun gücü, sağdaki istenen bedeldir.</p>';
    else if (tf === 'teklif') b = G.offers.map((o, i) => { const p = P(o.id); return `<div class="item"><div class="row"><span class="pos" style="width:34px">${PK[p.pos]}</span><span class="g"><b>${p.n}</b><br><span class="soft">Güç ${Math.round(p.p)}, ${p.a} yaş, değeri ${eur(value(p))}</span></span><span style="text-align:right">${CLUBS[o.t].n}<br><b>${eur(o.v)}</b></span></div><div class="row" style="margin-top:8px"><button class="go" data-a="osell" data-v="${o.id}">Sat</button><button data-a="ohag" data-v="${o.id}" ${o.h ? 'disabled' : ''}>Daha fazla iste</button><button data-a="onay" data-v="${o.id}">Reddet</button></div></div>`; }).join('') || '<p>Şu an teklif yok. Oyuncu kartından birini satış listesine koyarsan teklifler hızlanır.</p>';
    else if (tf === 'soz') b = `<p>Haftalık maaş toplamı <b>${eur(sum(squad(G.me).map(wage)))}</b>. Sözleşmesi biten oyuncu sezon sonunda bedelsiz ayrılır.</p>` + squad(G.me).sort((a, b) => a.until - b.until || b.p - a.p).map(p => prow(p, 'talk', 0, unhappy(p) ? 'maaşından mutsuz' : '', `<b>${eur(p.w)}</b><br><span class="${p.until <= G.year ? 'bad' : 'soft'}" style="font-size:14px">${p.until <= G.year ? 'Bu sezon' : p.until + '. sezon'}</span>`)).join('');
    else b = squad(G.me).sort((a, b) => value(b) - value(a)).map(p => prow(p, 'card', 0, p.lst ? 'Satış listesinde' : '', `<b>${eur(value(p))}</b>`)).join('');
    return `<section class="wrap" style="max-width:800px"><h2>Transfer</h2>${seg}${b}</section>`; },
  lig() {
    const w = clamp(hafta ?? (G.res.length ? G.res.length - 1 : 0), 0, HAFTA - 1), r = G.res[w], g = Object.values(G.P).filter(p => p.g && p.t >= 0).sort((a, b) => b.g - a.g || a.gp - b.gp).slice(0, 8);
    return `<div class="wrap cols"><section><h2>Puan durumu</h2>${ltable(ranked(), 1)}</section><section><div class="row" style="margin-bottom:8px"><h2 class="g" style="margin:0">${w + 1}. hafta</h2><button data-a="hf" data-v="${w - 1}" ${w ? '' : 'disabled'}>Önceki</button><button data-a="hf" data-v="${w + 1}" ${w < HAFTA - 1 ? '' : 'disabled'}>Sonraki</button></div>
    <table><tbody>${(r || G.fix[w]).map(m => `<tr class="${m[0] === G.me || m[1] === G.me ? 'me' : ''}"><td style="width:42%">${CLUBS[m[0]].n}</td><td style="text-align:center"><b>${r ? m[2] + '–' + m[3] : '–'}</b></td><td class="l" style="width:42%">${CLUBS[m[1]].n}</td></tr>`).join('')}</tbody></table>
    <h2 style="margin-top:28px">Gol krallığı</h2>${g.length ? `<table><thead><tr><th class="l">Oyuncu</th><th>Maç</th><th>Gol</th></tr></thead><tbody>${g.map(p => `<tr class="${p.t === G.me ? 'me' : ''}"><td class="l">${p.n}, ${CLUBS[p.t].n}</td><td>${p.gp}</td><td><b>${p.g}</b></td></tr>`).join('')}</tbody></table>` : '<p class="soft">İlk maçlardan sonra burada golcüler sıralanır.</p>'}</section></div>`; },
  kulup() {
    const w = sum(squad(G.me).map(wage));
    return `<div class="wrap cols"><section><h2>Tesisler ve para</h2><div class="bigs"><div><b>${eur(G.cash)}</b>Kasa</div><div><b>${eur(w)}</b>Haftalık maaş</div><div><b>${eur(G.spons)}</b>Haftalık sponsor</div></div>
    <div class="item row"><span class="g"><b>Stat: ${G.cap.toLocaleString('tr-TR')} koltuk</b><br><span class="soft">2.500 koltuk ekle, bilet geliri artsın</span></span><button class="go" data-a="cap" ${G.cash < capCost() || G.cap >= 80000 ? 'disabled' : ''}>${eur(capCost())}</button></div>
    <div class="item row"><span class="g"><b>Altyapı: seviye ${G.acad} / 6</b><br><span class="soft">Daha yetenekli gençler yetişsin</span></span><button class="go" data-a="acad" ${G.acad > 5 || G.cash < acadCost() ? 'disabled' : ''}>${G.acad > 5 ? 'En üst' : eur(acadCost())}</button></div>
    <div class="item"><label class="f">Haftalık antrenman ağırlığı<select id="ant" data-c="ant">${Object.entries(ANT).map(([k, n]) => `<option value="${k}" ${G.ant === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <h2 style="margin-top:26px">Kariyer</h2>${G.hist.map(h => `<div class="item"><b>${h.y}. sezon: ${CLUBS[h.t].n}, ${h.pos}. sıra</b><br><span class="soft">Şampiyon ${CLUBS[h.ch].n}, gol kralı ${h.kral} (${h.kg})</span></div>`).join('') || '<p class="soft">İlk sezonun sürüyor.</p>'}<div class="row" style="margin-top:14px"><button data-a="code">Kayıt kodunu al</button><button data-a="load">Kod yükle</button><button data-a="reset">Yeni kariyer</button></div></section>
    <section><h2>Hesap hareketleri</h2>${G.log.length ? `<table><tbody>${G.log.slice(0, 18).map(l => `<tr><td class="l">${l.x}<br><span class="soft">${l.w + 1}. hafta</span></td><td class="${l.v < 0 ? 'bad' : 'ok'}"><b>${l.v > 0 ? '+' : ''}${eur(l.v)}</b></td></tr>`).join('')}</tbody></table>` : '<p class="soft">Bu sezon henüz hareket yok.</p>'}</section></div>`; } };
function prow(p, a, sel, note, right) {
  const st = p.inj ? `Sakat, ${p.inj} hafta` : p.sus ? 'Cezalı' : '';
  return `<button class="p ${sel ? 'sel' : ''}" data-a="${a}" data-v="${p.id}"><span class="pos">${PK[p.pos]}</span><span>${p.n}<small class="soft">${p.a} yaş${note ? ', ' + note : ''}${st ? `, <span class="${sel ? '' : 'bad'}">${st}</span>` : ''}</small></span><span class="pw">${Math.round(p.p)}</span><span style="text-align:right;font-size:14px;line-height:1.2">${right || `Kond. ${Math.round(p.c)}<span class="bar ${p.c < 65 ? 'lo' : ''}" style="display:block;margin-top:4px"><i style="width:${p.c}%"></i></span>`}</span></button>`; }

// --- Pencereler ---
const dlg = $('#dlg'), open = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }, close = () => dlg.open && dlg.close();
const ask = (t, x, a, l) => open(`<h2>${t}</h2><p>${x}</p><div class="row"><button class="main" data-a="${a}">${l}</button><button data-a="close">Vazgeç</button></div>`);
function facts(p) { const mor = p.m > 75 ? 'Çok iyi' : p.m > 55 ? 'İyi' : p.m > 38 ? 'Düşük' : 'Kötü', pot = p.pot - p.p; return `<div class="row"><div style="width:84px">${shirt(p.t < 0 ? { c: '#8a958f', k: '#fff', d: 'duz' } : CLUBS[p.t], Math.round(p.p))}</div><div class="g"><h2 style="margin:0">${p.n}</h2><div class="soft">${PN[p.pos]}, ${p.a} yaş, ${p.t < 0 ? 'serbest oyuncu' : CLUBS[p.t].n}</div></div></div>
  <table style="margin:12px 0"><tbody>${[['Güç', Math.round(p.p)], ['Gelişim', p.a > 31 ? 'Düşüşte' : pot > 9 ? 'Çok yüksek' : pot > 4 ? 'Yüksek' : pot > 1 ? 'Sınırlı' : 'Zirvesinde'], ['Kondisyon', Math.round(p.c)], ['Moral', mor], ['Bu sezon', `${p.gp} maç, ${p.g} gol, ${p.as} asist`], ['Değer', eur(value(p))], ['Haftalık maaş', p.t < 0 ? 'Sözleşmesiz' : eur(wage(p)) + (unhappy(p) ? ', az buluyor' : '')], ...(p.t < 0 ? [] : [['Sözleşme', p.until <= G.year ? 'Bu sezon sonunda bitiyor' : p.until + '. sezon sonuna kadar']])].map(([a, b]) => `<tr><td class="l">${a}</td><td><b>${b}</b></td></tr>`).join('')}</tbody></table>`; }
function bidDlg(id, msg) { const m = G.market.find(m => m.id === id); if (!m) return; const p = P(id), v = x => Math.max(.01, Math.round(m.ask * x) / 100);
  open(facts(p) + (msg ? `<p class="bad" role="alert">${msg}</p>` : '') + `<label class="f" for="bid">İstenen bedel ${eur(m.ask)}, kasan ${eur(G.cash)}</label><input type="range" id="bid" min="60" max="110" value="95"><div class="row"><button class="main" data-a="dobid" data-v="${id}" id="bb">${eur(v(95))} teklif et</button><button data-a="close">Vazgeç</button></div>`);
  $('#bid').oninput = e => $('#bb').textContent = eur(v(+e.target.value)) + ' teklif et'; }

let ty = 2; const offerW = (d, x) => Math.max(.0005, Math.round(d * x * 100) / 1e4); // yüz avroya yuvarlar
function talkDlg(id, msg) { const p = P(id), m = G.market.find(m => m.id === id && m.fee), b = blocked(p);
  if (b) return open(facts(p) + `<p class="bad">${p.n} ${b} hafta daha görüşmek istemiyor.</p><button class="main" data-a="close">Kapat</button>`);
  const d = demand(p, ty), v = x => offerW(d, x); talk(p);
  open(facts(p) + (msg ? `<p class="${m && !p.tk.said ? 'ok' : 'bad'}" role="alert">${msg}</p>` : '') + `<span class="soft">Sözleşme hangi sezonun sonuna kadar olsun?</span>${seg({ 1: G.year + 1 + '.', 2: G.year + 2 + '.', 3: G.year + 3 + '.', 4: G.year + 4 + '.' }, ty, 'ty')}<label class="f" for="wg">İstediği haftalık maaş ${eur(d)}${m ? ', bonservis ' + eur(m.fee) : ', şu an ' + eur(p.w)}</label><input type="range" id="wg" min="65" max="110" value="95"><div class="row"><button class="main" id="wb" data-a="dotalk" data-v="${id}">${eur(v(95))} teklif et</button><button data-a="close">Vazgeç</button></div>`);
  p.tk.said = 1; dlg.dataset.id = id; $('#wg').oninput = e => $('#wb').textContent = eur(v(+e.target.value)) + ' teklif et'; }

// --- Eylemler ---
const A = {
  tab(v) { view = v; selId = null; hafta = null; draw(); }, close, tf(v) { tf = v; draw(); }, hf(v) { hafta = +v; draw(1); },
  new(v) { newGame(+v); view = 'ana'; save(); draw(); }, move(v) { takeOver(+v); setTarget(); fixXI(G.me); fillMarket(); G.form = []; news('Yeni kulübüne hoş geldin.'); view = 'ana'; save(); draw(); },
  auto() { autoXI(G.me); selId = null; save(); draw(1); say('En iyi 11 kuruldu'); },
  sel(v) { v = +v; const T = G.T[G.me]; if (selId === v) selId = null; else if (!selId) selId = v; else { const a = T.xi.indexOf(selId), b = T.xi.indexOf(v);
      if (a < 0 && b < 0) selId = v; else { const inn = a < 0 ? selId : b < 0 ? v : null; if (inn && !usable(P(inn))) { say('Bu oyuncu şu an oynayamaz'); return; } if (a >= 0) T.xi[a] = v; if (b >= 0) T.xi[b] = selId; selId = null; save(); } } draw(1); },
  card(v) { const p = P(+v), mine = p.t === G.me; open(facts(p) + `<div class="row">${mine ? `<button class="go" data-a="talk" data-v="${p.id}">Sözleşme görüş</button><button data-a="list" data-v="${p.id}">${p.lst ? 'Satış listesinden çıkar' : 'Satış listesine koy'}</button><button data-a="rel" data-v="${p.id}">Serbest bırak</button>` : ''}<button class="main" data-a="close">Kapat</button></div>`); },
  list(v) { const p = P(+v); p.lst = p.lst ? 0 : 1; save(); close(); draw(1); say(p.lst ? 'Satış listesine kondu' : 'Listeden çıkarıldı'); },
  talk(v) { ty = 2; talkDlg(+v); }, ty(v) { const x = $('#wg').value; ty = +v; talkDlg(+dlg.dataset.id); $('#wg').value = x; $('#wg').oninput({ target: $('#wg') }); },
  dotalk(v) { const d = demand(P(+v), ty), r = propose(+v, ty, offerW(d, +$('#wg').value)); save(); if (r[0] === 'ret') return talkDlg(+v, r[1]); draw(1); open(`<h2>${r[0] === 'ok' ? 'İmzalar atıldı' : 'Anlaşma olmadı'}</h2><p>${r[1]}</p><button class="main" data-a="close">Tamam</button>`); },
  deals() { tf = 'soz'; view = 'transfer'; draw(); },
  rel(v) { const p = P(+v); A.rel2 = () => { close(); const l = squad(G.me).filter(x => x !== p); if (l.length < 15 || p.pos === 'K' && !l.some(x => x.pos === 'K')) return say('Kadron bu ayrılık için çok dar'); money('Tazminat: ' + p.n, -severance(p)); p.t = -1; p.until = 0; p.lst = 0; delete p.tk; delete p.no; G.offers = G.offers.filter(o => o.id !== p.id); fixXI(G.me); selId = null; save(); draw(1); }; ask('Serbest bırakılsın mı?', p.n + ' ayrılır, kalan sözleşmesi için ' + eur(severance(p)) + ' tazminat ödersin.', 'rel2', 'Serbest bırak'); },
  bid(v) { if (G.market.find(m => m.id === +v).fee) A.talk(v); else bidDlg(+v); }, dobid(v) { const m = G.market.find(m => m.id === +v), r = bid(+v, Math.max(.01, Math.round(m.ask * +$('#bid').value) / 100)); save(); if (r[0] === 'ret') return bidDlg(+v, r[1]); if (r[0] === 'anlasti') { ty = 2; draw(1); return talkDlg(+v, r[1]); } close(); draw(1); open(`<h2>Transfer olmadı</h2><p>${r[1]}</p><button class="main" data-a="close">Tamam</button>`); },
  offers() { tf = 'teklif'; view = 'transfer'; draw(); },
  osell(v) { const o = G.offers.find(o => o.id === +v), n = P(+v).n, e = sell(o); save(); draw(1); say(e || n + ' satıldı'); },
  ohag(v) { const ok = haggle(G.offers.find(o => o.id === +v)); save(); draw(1); say(ok ? 'Teklifi yükselttiler' : 'Kulüp teklifini geri çekti'); },
  onay(v) { G.offers = G.offers.filter(o => o.id !== +v); save(); draw(1); },
  cap() { money('Stat büyütme', -capCost()); G.cap += 2500; save(); draw(1); say('Yeni tribün açıldı'); }, acad() { money('Altyapı yatırımı', -acadCost()); G.acad++; save(); draw(1); say('Altyapı güçlendi'); },
  code() { open(`<h2>Kayıt kodu</h2><p>Bu kodu başka bir cihazda “Kod yükle” ile kullanabilirsin.</p><textarea id="cd" rows="4" readonly></textarea><div class="row" style="margin-top:10px"><button class="main" data-a="copy">Kopyala</button><button data-a="close">Kapat</button></div>`); $('#cd').value = btoa(unescape(encodeURIComponent(JSON.stringify(G)))); },
  async copy() { try { await navigator.clipboard.writeText($('#cd').value); say('Kopyalandı'); } catch (e) { $('#cd').select(); say('Kodu elle kopyala'); } },
  load() { open(`<h2>Kod yükle</h2><p>Kayıt kodunu yapıştır. Bu cihazdaki kariyerin yerine geçer.</p><textarea id="cd" rows="4" aria-label="Kayıt kodu"></textarea><div class="row" style="margin-top:10px"><button class="main" data-a="doload">Yükle</button><button data-a="close">Vazgeç</button></div>`); },
  doload() { try { const s = JSON.parse(decodeURIComponent(escape(atob($('#cd').value.trim()))), (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '') : v); if (s.v !== 1 || !s.P || !CLUBS[s.me] || s.T.length !== 12 || !s.fix) throw 0; const o = G; G = migrate(s); try { for (const f of Object.values(V)) f(); } catch (e) { G = o; throw e; } save(); close(); view = 'ana'; draw(); say('Kariyer yüklendi'); } catch (e) { say('Bu kod geçerli değil'); } },
  reset() { ask('Yeni kariyer başlasın mı?', 'Şu anki kariyerin silinir. Saklamak istersen önce kayıt kodunu al.', 'reset2', 'Sil ve başla'); }, reset2() { close(); try { localStorage.removeItem(KEY); } catch (e) {} choose(); },
  season() { const h = endSeason(); save(); view = 'ana'; draw(); const f = h.fired ? 'fired' : 'close';
    open(`<h2>${h.pos === 1 ? 'Şampiyon oldun!' : h.y + '. sezonu ' + h.pos + '. bitirdin'}</h2><div style="width:120px;margin:10px auto">${shirt(CLUBS[h.ch], 1)}</div><p>${h.pos === 1 ? '' : 'Şampiyon ' + CLUBS[h.ch].n + '. '}Yönetimin hedefine ${h.ok ? 'ulaştın' : 'ulaşamadın'}. Kasaya ${eur(h.prize)} lig ödülü girdi.</p><p>Gol kralı: ${h.kral}, ${h.kg} gol.</p>${h.left.length ? `<p>Futbolu bırakanlar: ${h.left.join(', ')}.</p>` : ''}${h.gone.length ? `<p>Sözleşmesi bitip ayrılanlar: ${h.gone.join(', ')}.</p>` : ''}${h.y1.length ? `<p>Altyapıdan gelenler: ${h.y1.join(', ')}.</p>` : ''}<button class="main" data-a="${f}">${h.fired ? 'Devam' : 'Yeni sezona başla'}</button>`); },
  fired() { close(); choose(CLUBS.map((_, i) => i).filter(i => i !== G.me).sort((a, b) => strength(a) - strength(b)).slice(0, 4)); },
  play() { const m = next(); fixXI(G.me); live(newMatch(m[0], m[1])); },
  // canlı maç
  spd(v) { L.sp = +v; ctl(); }, pause() { L.run = !L.run; ctl(); }, mstil(v) { L.me.stil = v; ctl(); }, mpres(v) { L.me.pres = v; ctl(); },
  skip() { L.run = false; while (L.M.min < 90) minute(L.M, true); L.M.need = false; L.ph = 'son'; L.sh = L.M.S.map(s => s.gol); feed(); done(); },
  sub(v) { L.run = false; L.out = v ? +v : null; subDlg(); }, subin(v) { if (doSub(L.M, L.k, L.out, +v)) { if (L.M.need === L.out) L.M.need = false; L.out = null; feed(); L.me.subs < 5 && L.me.bench.length ? subDlg() : A.subx(); } },
  subx() { if (L.M.need) { const i = L.me.xi.indexOf(L.M.need); if (i >= 0) L.me.xi[i] = null; L.M.need = false; } close(); L.run = true; ctl(); },
  fin() { const M = L.M; cancelAnimationFrame(L.raf); $('#live').hidden = true; L = null; const r = endWeek(M); view = 'ana'; selId = null; if (r.fired) G.conf = 0; save(); draw();
    if (r.fired) open(`<h2>Görevine son verildi</h2><p>Yönetim sonuçlardan memnun değil. Kariyerin başka bir kulüpte sürebilir.</p><button class="main" data-a="fired">Teklifleri gör</button>`);
    else { const my = r.res.find(m => m.includes(G.me) && (m[0] === G.me || m[1] === G.me)); open(`<h2>${G.week}. hafta sonuçları</h2><table><tbody>${r.res.map(m => `<tr class="${m[0] === G.me || m[1] === G.me ? 'me' : ''}"><td style="width:42%">${CLUBS[m[0]].n}</td><td style="text-align:center"><b>${m[2]}–${m[3]}</b></td><td class="l" style="width:42%">${CLUBS[m[1]].n}</td></tr>`).join('')}</tbody></table><p style="margin-top:12px">Ligde ${table().findIndex(x => x.t === G.me) + 1}. sıradasın. Yönetim güveni ${r.dc > 0 ? r.dc + ' puan arttı' : r.dc < 0 ? -r.dc + ' puan azaldı' : 'değişmedi'}.</p><button class="main" data-a="close">Devam</button>`); } } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
document.addEventListener('change', e => { const c = e.target.dataset.c, v = e.target.value; if (!c) return; if (c === 'f') { setForm(G.me, v); selId = null; } else if (c === 'mpos') mpos = v; else if (c === 'ant') G.ant = v; else G.T[G.me][c] = v; save(); draw(1); });
dlg.addEventListener('cancel', e => { if (L || dlg.querySelector('[data-a=fired]')) e.preventDefault(); });

// --- Canlı maç ---
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => Math.hypot(...rgb(a).map((x, i) => x - rgb(b)[i]));
const clash = (h, a) => far(CLUBS[h].c, CLUBS[a].c) < 150 && far(CLUBS[h].c, CLUBS[a].k) > far(CLUBS[h].c, CLUBS[a].c);
function live(M) {
  const k = M.S[0].t === G.me ? 0 : 1, c = M.S.map((s, i) => i && clash(M.S[0].t, s.t) ? { a: CLUBS[s.t].k, b: CLUBS[s.t].c } : { a: CLUBS[s.t].c, b: CLUBS[s.t].k });
  L = { M, k, me: M.S[k], c, sp: 1, run: true, ph: 'oyun', t: 0, acc: 0, pass: .3, sh: [0, 0], poss: 0, seen: 0, half: false, ball: { x: 52.5, y: 34 }, own: [0, 6], fly: null, say: 'Maç başladı', last: 0, ov: {} };
  L.pl = M.S.map((s, i) => s.sl.map(z => base(i, z)));
  const n = CLUBS[M.S[0].t].n, m = CLUBS[M.S[1].t].n, box = $('#live'); box.hidden = false; box.scrollTop = 0;
  box.innerHTML = `<div class="wrap"><div class="sb"><span>${n}</span><span class="sc" aria-live="polite"><span id="sk"></span><small id="mn"></small></span><span>${m}</span></div><div class="lv"><div><canvas id="cv" role="img" aria-label="Maçın kuşbakışı görünümü"></canvas><div class="row" id="ct1" style="margin-top:10px"></div></div><div><div id="ct2"></div><div id="stt" style="margin:14px 0"></div><ul class="ev" id="ev"></ul></div></div></div>`;
  ctl(); feed(); L.raf = requestAnimationFrame(tick); }
const base = (k, z) => { const x = 3 + z.x * 88, y = z.y * 68; return k ? { x: 105 - x, y: 68 - y } : { x, y }; };
const seg = (o, v, a) => `<div class="seg" style="margin-bottom:8px">${Object.entries(o).map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${String(v) === k}">${Array.isArray(n) ? n[0] : n}</button>`).join('')}</div>`;
function ctl() { if (!L) return; const end = L.ph === 'son';
  $('#ct1').innerHTML = end ? `<button class="main g" data-a="fin">Haftayı tamamla</button>` : `<button class="main" data-a="pause">${L.run ? 'Duraklat' : L.M.min === 45 && L.half ? 'İkinci yarı' : 'Devam et'}</button><div class="g">${seg({ 1: '1x', 2: '2x', 4: '4x' }, L.sp, 'spd').replace('margin-bottom:8px', '')}</div><button data-a="skip">Sonuca git</button>`;
  $('#ct2').innerHTML = end ? '' : `<span class="soft">Oyun anlayışı</span>${seg(STIL, L.me.stil, 'mstil')}<span class="soft">Pres</span>${seg(PRES, L.me.pres, 'mpres')}<button data-a="sub" style="width:100%" ${L.me.subs > 4 ? 'disabled' : ''}>Oyuncu değiştir (${5 - L.me.subs} hak)</button>`; }
const nm = id => G.P[id].n;
const evText = e => e.tip === 'sut' ? ({ gol: `GOL! ${nm(e.a)}${e.b ? `, asist ${nm(e.b)}` : ''} (${e.sk.join('–')})`, kurtar: `${nm(e.a)} vurdu, kaleci kurtardı`, direk: `${nm(e.a)} vurdu, top direkten döndü`, dis: `${nm(e.a)} vurdu, top auta çıktı` })[e.res] : e.tip === 'sari' ? `Sarı kart: ${nm(e.a)}` : e.tip === 'kirmizi' ? `Kırmızı kart: ${nm(e.a)}` : e.tip === 'sakat' ? `${nm(e.a)} sakatlandı` : `Değişiklik: ${nm(e.a)} girdi, ${nm(e.b)} çıktı`;
function feed() { const M = L.M, [a, b] = M.S, ev = M.ev.filter(e => e !== L.hide), tot = a.top + b.top || 1, pa = Math.round(a.top / tot * 100), h = L.hide, d = (s, k, f) => s[f] - (h && h.k === k && (f === 'sut' || h.res === 'gol' || h.res === 'kurtar') ? 1 : 0);
  $('#sk').textContent = L.sh.join(' – '); $('#mn').textContent = L.ph === 'son' ? 'Maç sonu' : L.half && M.min === 45 && !L.run ? 'Devre' : M.min + '’';
  $('#stt').innerHTML = [['Topla oynama', '%' + pa, '%' + (100 - pa)], ['Şut', d(a, 0, 'sut'), d(b, 1, 'sut')], ['İsabet', d(a, 0, 'isa'), d(b, 1, 'isa')]].map(([n, x, y]) => `<div class="st"><b>${x}</b><span class="soft">${n}</span><b>${y}</b></div>`).join('');
  $('#ev').innerHTML = ev.slice().reverse().map(e => `<li class="${e.res === 'gol' ? 'gol' : ''}"><span>${e.m}’</span><span><span class="dot" style="display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;border:1px solid #fff8;background:${L.c[e.k].a}"></span>${evText(e)}</span></li>`).join(''); }
function subDlg() { const s = L.me, forced = L.M.need; if (forced) L.out = forced;
  open(L.out ? `<h2>${nm(L.out)} yerine kim girsin?</h2>${forced ? '<p class="bad">Sakatlandı, devam edemiyor.</p>' : ''}${s.bench.map(id => prow(P(id), 'subin')).join('')}<div class="row" style="margin-top:12px">${forced ? '' : '<button data-a="sub">Geri</button>'}<button data-a="subx">${forced ? 'Eksik devam et' : 'Maça dön'}</button></div>`
    : `<h2>Kim çıksın?</h2>${s.xi.filter(Boolean).map(id => prow(P(id), 'sub')).join('')}<button style="margin-top:12px" data-a="subx">Maça dön</button>`); ctl(); }
function done() { L.ph = 'son'; L.run = false; L.hide = null; L.say = 'Maç bitti'; ctl(); feed(); }

const act = k => L.M.S[k].xi.map((id, i) => id ? i : -1).filter(i => i >= 0);
function kick(k, i, d) { L.own = null; L.fly = { x: L.ball.x, y: L.ball.y, k, i, t: 0, d }; }
function shoot(e) { const s = L.M.S[e.k], gx = e.k ? 0 : 105, i = Math.max(0, s.xi.indexOf(e.a)); L.hide = e; L.cur = e; L.ph = 'sans'; L.t = 0; L.i = i; L.shot = false;
  L.ov = { [e.k + '-' + i]: { x: gx + (e.k ? 1 : -1) * (9 + rnd() * 11), y: 22 + rnd() * 24 } }; if (!(L.own && L.own[0] === e.k && L.own[1] === i)) kick(e.k, i, .6); }
function step(dt) {
  const M = L.M, B = L.ball;
  // toplu ve topsuz oyuncu hareketi
  L.pl.forEach((pl, k) => { let near = -1, nd = 1e9; const opp = L.poss !== k; if (opp) act(k).forEach(i => { const d = Math.hypot(pl[i].x - B.x, pl[i].y - B.y); if (i && d < nd) { nd = d; near = i; } });
    pl.forEach((p, i) => { const z = M.S[k].sl[i], b = base(k, z); let x, y;
      if (!i) { x = k ? 102 - (105 - B.x) * .07 : 3 + B.x * .07; y = 34 + (B.y - 34) * .22; if (L.save && k !== L.cur.k) y = L.save; }
      else { const dir = k ? -1 : 1; x = b.x + (B.x - 52.5) * .5 + dir * ((opp ? -3 : 5) + { hucum: 4, dengeli: 0, savunma: -5 }[M.S[k].stil]); y = b.y + (B.y - b.y) * .22; if (i === near) { x = B.x - dir * 1.8; y = B.y + 1; }
        x += Math.sin(L.clk * .9 + i * 2 + k) * 1.4; y += Math.cos(L.clk * .7 + i * 3) * 1.4; }
      const o = L.ov[k + '-' + i]; if (o) { x = o.x; y = o.y; } x = clamp(x, 1, 104); y = clamp(y, 1, 67);
      const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), v = Math.min(d, (o ? 26 : 13) * dt * Math.min(1, d / 3 + .2)); if (d > .05) { p.x += dx / d * v; p.y += dy / d * v; } }); });
  if (L.fly) { const f = L.fly; f.t += dt; const q = Math.min(1, f.t / f.d), T = f.k == null ? f : L.pl[f.k][f.i], tx = f.k == null ? f.tx : T.x, ty = f.k == null ? f.ty : T.y; B.x = f.x + (tx - f.x) * q; B.y = f.y + (ty - f.y) * q; B.h = Math.sin(q * Math.PI) * f.d; if (q === 1) { L.fly = null; if (f.k != null) L.own = [f.k, f.i]; } }
  else if (L.own) { const p = L.pl[L.own[0]][L.own[1]]; B.x = p.x + (L.own[0] ? -1.1 : 1.1); B.y = p.y + .6; B.h = 0; }
  L.t += dt;
  if (L.ph === 'oyun') {
    if ((L.pass -= dt) <= 0 && !L.fly) { L.pass = .45 + rnd() * .5; const k = L.poss, cur = L.own && L.own[0] === k ? L.own[1] : -1, l = act(k).filter(i => i !== cur && (i || rnd() < .15)), dir = k ? -1 : 1;
      const w = l.map(i => { const p = L.pl[k][i], d = Math.hypot(p.x - B.x, p.y - B.y); return [i, d / 14 + (cur < 0 ? 0 : -dir * (p.x - B.x) / 40) + rnd() * 1.6]; }).sort((a, b) => a[1] - b[1]); if (w[0]) kick(k, w[0][0], .25 + Math.min(.6, Math.hypot(L.pl[k][w[0][0]].x - B.x, L.pl[k][w[0][0]].y - B.y) / 60)); }
    if ((L.acc += dt) > .55) { L.acc = 0;
      if (M.min >= 90) return done();
      if (M.min === 45 && !L.half) { L.half = true; L.run = false; L.say = 'Devre arası'; feed(); ctl(); return; }
      const r = minute(M); L.poss = r.poss; L.say = ''; if (r.ev) { if (r.ev.tip === 'sut') shoot(r.ev); else { L.say = evText(r.ev); L.hold = 1.2; } }
      feed(); if (M.need) { L.run = false; subDlg(); } } }
  else if (L.ph === 'sans') { const e = L.cur, gx = e.k ? 0 : 105, out = e.k ? -1 : 1;
    if (!L.shot && L.t > 1.1 && !L.fly) { L.shot = true; L.t = 0; L.own = null; const y = e.res === 'gol' ? 34 + (rnd() < .5 ? -1 : 1) * (1.5 + rnd() * 1.4) : e.res === 'kurtar' ? 34 + (rnd() - .5) * 5 : e.res === 'direk' ? 34 + (rnd() < .5 ? -3.7 : 3.7) : 34 + (rnd() < .5 ? -1 : 1) * (5 + rnd() * 6);
      L.save = e.res === 'gol' ? 34 - (y - 34) * .6 : clamp(y, 30, 38); L.fly = { x: B.x, y: B.y, tx: e.res === 'gol' ? gx + out * 1.6 : e.res === 'kurtar' ? gx - out * 2.4 : e.res === 'direk' ? gx : gx + out * 3, ty: y, t: 0, d: .45 }; }
    else if (L.shot && !L.fly && L.hide) { L.hide = null; if (e.res === 'gol') L.sh = [...e.sk]; L.say = e.res === 'gol' ? 'GOL! ' + nm(e.a) : { kurtar: 'Kaleci kurtardı', direk: 'Direk!', dis: 'Az farkla aut' }[e.res]; L.t = 0; feed(); }
    else if (L.shot && !L.hide && L.t > (e.res === 'gol' ? 1.9 : .8)) { L.ph = 'oyun'; L.ov = {}; L.save = 0; L.acc = 0; L.pass = .6; L.poss = 1 - e.k;
      if (e.res === 'gol') { L.pl = M.S.map((s, k) => s.sl.map(z => { const b = base(k, z); return { x: 52.5 + (b.x - 52.5) * .92 + (k ? 6 : -6), y: b.y }; })); B.x = 52.5; B.y = 34; L.own = null; } else { L.own = [1 - e.k, 0]; } } } }
function tick(now) { if (!L) return; const dt = Math.min(.05, (now - (L.last || now)) / 1000); L.last = now; L.clk = (L.clk || 0) + dt;
  if (L.run && !dlg.open) for (let i = 0; i < L.sp && L.run && L.ph !== 'son'; i++) step(dt);
  if (L) { paint(); L.raf = requestAnimationFrame(tick); } }
function paint() {
  const cv = $('#cv'), W = cv.clientWidth, D = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * D)) { cv.width = W * D; cv.height = W * D * 76 / 113; }
  const c = cv.getContext('2d'), s = cv.width / 113; c.setTransform(s, 0, 0, s, 4 * s, 4 * s);
  c.fillStyle = '#175a32'; c.fillRect(-4, -4, 113, 76); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#227645' : '#1c6b3c'; c.fillRect(i * 7.5, 0, 7.55, 68); }
  c.strokeStyle = '#ffffffcc'; c.lineWidth = .28; c.strokeRect(0, 0, 105, 68); c.beginPath(); c.moveTo(52.5, 0); c.lineTo(52.5, 68); c.moveTo(61.6, 34); c.arc(52.5, 34, 9.15, 0, 7); c.stroke();
  for (const f of [0, 1]) { const x = (a, w) => f ? 105 - a - w : a; c.strokeRect(x(0, 16.5), 13.85, 16.5, 40.3); c.strokeRect(x(0, 5.5), 24.85, 5.5, 18.3); c.fillStyle = '#ffffff40'; c.fillRect(x(-2.4, 2.4), 30.34, 2.4, 7.32); c.strokeRect(x(-2.4, 2.4), 30.34, 2.4, 7.32); c.beginPath(); f ? c.arc(94, 34, 9.15, 2.214, 4.069) : c.arc(11, 34, 9.15, -.927, .927); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; const R = W < 520 ? 2.1 : 1.65;
  L.pl.forEach((pl, k) => pl.forEach((p, i) => { if (!L.M.S[k].xi[i]) return; c.fillStyle = '#0005'; c.beginPath(); c.ellipse(p.x + .7, p.y + .8, R, R * .8, 0, 0, 7); c.fill();
    c.fillStyle = i ? L.c[k].a : k ? '#ff8ad1' : '#c8f23c'; c.beginPath(); c.arc(p.x, p.y, R, 0, 7); c.fill(); c.strokeStyle = i ? L.c[k].b : '#111'; c.lineWidth = .5; c.stroke();
    c.fillStyle = i ? L.c[k].b : '#111'; c.font = '700 ' + R * 1.25 + 'px Barlow,sans-serif'; c.fillText(i + 1, p.x, p.y + .1); }));
  const o = L.own; if (o) { const id = L.M.S[o[0]].xi[o[1]], p = L.pl[o[0]][o[1]]; if (id) { c.font = '600 ' + (W < 520 ? 3.3 : 2.4) + 'px Barlow,sans-serif'; c.lineWidth = .7; c.strokeStyle = '#0a2516'; const n = nm(id).split(' ').pop(), x = clamp(p.x, 6, 99); c.strokeText(n, x, p.y - R - 1.9); c.fillStyle = '#fff'; c.fillText(n, x, p.y - R - 1.9); } }
  const B = L.ball, h = (B.h || 0) * 3; c.fillStyle = '#0006'; c.beginPath(); c.arc(B.x + .5 + h * .4, B.y + .6 + h * .4, .9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(B.x, B.y - h * .3, .95 + h * .15, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = .2; c.stroke();
  if (L.say) { const g = L.say.startsWith('GOL!'), z = g ? 7 : 4.2; c.font = `700 ${z}px "Barlow Condensed",sans-serif`; const w = c.measureText(L.say).width + 6, y = g ? 34 : 7; c.fillStyle = g ? '#ffd21f' : '#0a2516e0'; c.fillRect(52.5 - w / 2, y - z * .75, w, z * 1.5); c.fillStyle = g ? '#1c1a05' : '#fff'; c.fillText(L.say, 52.5, y + .2); } }
start();
