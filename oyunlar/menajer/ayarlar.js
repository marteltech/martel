// Ayarlar: kariyer kaydından ayrı tutulur, kariyer silinse de kalır
const SURUM = '4.3';
// Maç görünümleri: beş üç boyutlu kamera ve iki boyutlu sahne; kamera düğmesi bu sırayla gezer
const KAMERA = { tv: 'Yayın', kenar: 'Saha kenarı', kale: 'Kale arkası', tepe: 'Kuşbakışı', genis: 'Bütün saha', iki: '2 boyutlu' };
const Ayar = { dil: 'tr', tit: true, hiz: 1, gor: 'oto', an: true, jen: true, kam: 'tv', ilkTema: document.documentElement.dataset.theme };
try { const x = JSON.parse(localStorage.getItem('kulube-ayar')) || {}; for (const k of ['dil', 'tit', 'hiz', 'gor', 'an', 'jen', 'kam']) if (typeof x[k] === typeof Ayar[k]) Ayar[k] = x[k]; if (x.g3 === false || !KAMERA[Ayar.kam]) Ayar.kam = x.g3 === false ? 'iki' : 'tv'; } catch (e) {}
const TITRER = typeof navigator.vibrate === 'function' && matchMedia('(pointer:coarse)').matches;
const titre = d => { if (Ayar.tit && TITRER) try { navigator.vibrate(d); } catch (e) {} };
function ayarUygula() { const k = document.documentElement; if (Ayar.gor !== 'oto') k.dataset.theme = Ayar.gor; else if (Ayar.ilkTema) k.dataset.theme = Ayar.ilkTema; else delete k.dataset.theme; k.classList.toggle('dur', !Ayar.an); }
function ayarla(k, v) { Ayar[k] = v; const { dil, tit, hiz, gor, an, jen, kam } = Ayar; try { localStorage.setItem('kulube-ayar', JSON.stringify({ dil, tit, hiz, gor, an, jen, kam })); } catch (e) {} ayarUygula(); }
ayarUygula();
if (!Ayar.jen || !Ayar.an) { const j = document.getElementById('jen'); if (j) j.style.display = 'none'; }
const CARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" d="M10.300 3h3.400l.5 2.600 1.700.7 2.200-1.500 2.400 2.400-1.500 2.200.7 1.700 2.600.5v3.400l-2.600.5-.7 1.700 1.500 2.200-2.400 2.400-2.200-1.500-1.700.7-.5 2.600h-3.400l-.5-2.600-1.700-.7-2.200 1.500-2.400-2.400 1.500-2.200-.7-1.700L1.700 15v-3.400l2.600-.5.7-1.700-1.500-2.200 2.400-2.400 2.200 1.500 1.700-.7z" transform="translate(1.200 .3) scale(.9)"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.900"/></svg>';
const ayarBtn = () => `<button data-a="ayar" class="cark" aria-label="Ayarlar">${CARK}</button>`;
const anahtar = (k, ad, ac, alt = '', kapali) => `<button class="anh" role="switch" aria-checked="${!!ac}" data-a="ayarA" data-v="${k}" ${kapali ? 'disabled' : ''}><span>${ad}${alt ? `<small>${alt}</small>` : ''}</span><i></i></button>`;
function ayarDlg() { const y = dlg.querySelector('.ayr') ? dlg.scrollTop : 0, s = Ses.ay, sec = (k, o, ad) => `<div class="sat"><span>${ad}</span>${seg(o, Ayar[k], 'ayarS.' + k + ':').replace(/data-v="([^"]*)\./g, 'data-v="$1')}</div>`;
  open(`<div class="ayr"><h2>Ayarlar</h2>
  ${anahtar('ses', 'Ses', s.ac)}<div class="sesk">${[['t', 'Tribün'], ['e', 'Düdük ve top']].map(([k, n]) => `<label>${n}<input type="range" min="0" max="100" value="${Math.round(s[k] * 100)}" data-ses="${k}" ${s.ac ? '' : 'disabled'}></label>`).join('')}</div>
  ${anahtar('tit', 'Titreşim', Ayar.tit && TITRER, TITRER ? 'Golde, kartta, karar anında ve bitiş düdüğünde titrer.' : 'Bu cihaz ya da tarayıcı titreşimi desteklemiyor. iPhone’da kullanılamaz.', !TITRER)}
  <div class="sat"><span>Dil</span><div class="seg" data-trok>${[['tr', 'Türkçe'], ['en', 'English']].map(([k, n]) => `<button lang="${k}" data-a="ayarS" data-v="dil:${k}" aria-pressed="${Ayar.dil === k}">${n}</button>`).join('')}</div></div>
  ${sec('gor', { oto: 'Cihaza göre', light: 'Aydınlık', dark: 'Koyu' }, 'Görünüm')}${sec('hiz', { 1: '1x', 2: '2x', 4: '4x' }, 'Maç başlangıç hızı')}
  <div class="kamsec">${Saha3.durum() < 0 ? '<div class="sat"><span>Maç kamerası</span><small>Bu cihazda üç boyut açılamadı, maçlar iki boyutlu çiziliyor.</small></div>' : sec('kam', KAMERA, 'Maç kamerası') + '<small>Telefonun ısınır ya da yavaşlarsa 2 boyutluyu seç.</small>'}</div>
  ${anahtar('an', 'Hareketli geçişler', Ayar.an)}${anahtar('jen', 'Açılış jeneriği', Ayar.jen && Ayar.an, '', !Ayar.an)}
  ${L ? '' : `<h3>Kariyerin</h3><div class="row">${G ? '<button data-a="code">Kayıt kodunu al</button>' : ''}<button data-a="load">Kod yükle</button>${G ? '<button data-a="reset">Yeni kariyer</button>' : ''}</div>`}
  <div class="row alt2"><button class="main g" data-a="close">Kapat</button><button data-a="hakkinda">Hakkında</button></div></div>`); dlg.scrollTop = y; }
const AYAR_A = {
  ayar() { ayarDlg(); },
  ayarA(k) { if (k === 'ses') { Ses.ac(!Ses.ay.ac); if (L && Ses.ay.ac && !Ses.aktif()) Ses.basla(L.M); } else { ayarla(k, !Ayar[k]); if (k === 'tit') titre(80); } if (L) feed(); ayarDlg(); dlg.querySelector(`[data-a=ayarA][data-v=${k}]`)?.focus(); },
  ayarS(v) { const [k, x] = v.split(':'); ayarla(k, k === 'hiz' ? +x : x); if (k === 'dil') dilDegis(); ayarDlg(); dlg.querySelector(`[data-v="${v}"]`)?.focus(); },
  hakkinda() { open(`<div class="hak">${IMZA}<h2>Oblon Futbol</h2><p class="soft">Sürüm ${SURUM}</p><p>İlçelerin futbol ligini anlatan bir menajerlik oyunu. 973 ilçe, on lig, bir kupa.</p><p><b>Yapımcı: Dokuyucu</b></p>
  <h3>Neler gerçek, neler kurgu?</h3><p>İlçe ve il adları gerçektir. Kulüpler, armalar, lakaplar, oyuncular, yüzler ve spikerler kurgusaldır; gerçek kişilerle ilgileri yoktur. Armalar belediyelerin resmî amblemleri değildir.</p>
  <h3>Kaydın ve gizlilik</h3><p>Kariyerin ve ayarların yalnızca bu tarayıcıda durur, oyun bunları başka yere göndermez. Tarayıcı verilerini silersen kariyerin de silinir; saklamak için kayıt kodunu al.</p>
  <h3>Sesler ve veriler</h3><p>Bütün sesler oyun içinde programla üretilir, kayıt kullanılmaz. İlçe nüfusları yaklaşıktır: Countries States Cities Database (ODbL 1.0).</p><p>Üç boyutlu maç, açık kaynaklı three.js kitaplığıyla çizilir (MIT lisansı).</p>
  <div class="row alt2"><button class="main g" data-a="ayar">Ayarlara dön</button></div></div>`); dlg.scrollTop = 0; } };
// Dil değişince ekran Türkçe kaynaktan yeniden çizilir, sonra gerekiyorsa çevrilir
function dilDegis() { Dil.uygula(); if (L) { document.querySelectorAll('#live *').forEach(e => { delete e._h; }); yaz(laf('taktik', { t: CLUBS[L.me.t].ad })); const x = L.an; ctl(); feed(); L.an = x; } if (G) draw(1); else choose(); }
