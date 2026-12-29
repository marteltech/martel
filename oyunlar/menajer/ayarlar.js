// Ayarlar: kariyer kaydından ayrı tutulur, kariyer silinse de kalır
const SURUM = '1.10';
// Maç kameraları; kamera düğmesi bu sırayla gezer
const KAMERA = { tv: 'Yayın', kenar: 'Saha kenarı', kale: 'Kale arkası', tepe: 'Kuşbakışı', genis: 'Bütün saha' };
const Ayar = { dil: 'tr', tit: true, hiz: 1, gor: 'oto', an: true, jen: true, kam: 'tv', grf: 'oto', fps: 'oto', ilkTema: document.documentElement.dataset.theme };
try { const x = JSON.parse(localStorage.getItem('kulube-ayar')) || {}; for (const k of ['dil', 'tit', 'hiz', 'gor', 'an', 'jen', 'kam', 'grf', 'fps']) if (typeof x[k] === typeof Ayar[k]) Ayar[k] = x[k]; if (!KAMERA[Ayar.kam]) Ayar.kam = 'tv'; if (!['oto', 'dusuk', 'orta', 'yuksek'].includes(Ayar.grf)) Ayar.grf = 'oto'; if (!['oto', 'k30', 'k60', 'en'].includes(Ayar.fps)) Ayar.fps = 'oto'; } catch (e) {}
// Oyun açıkken ekran kararmaz. Android uygulamasında bunu Oyun.java yapar; tarayıcı kilidi sekme arkaya gidince bırakır, dönünce yeniden istenir
let ekranK = null;
async function ekranAcik() { if (window.OblonUygulama || !navigator.wakeLock || document.hidden || ekranK && !ekranK.released) return; try { ekranK = await navigator.wakeLock.request('screen'); } catch (e) {} }
ekranAcik(); document.addEventListener('visibilitychange', ekranAcik); document.addEventListener('pointerup', ekranAcik);
const TITRER = typeof navigator.vibrate === 'function' && matchMedia('(pointer:coarse)').matches;
const titre = d => { if (Ayar.tit && TITRER) try { navigator.vibrate(d); } catch (e) {} };
function ayarUygula() { const k = document.documentElement; if (Ayar.gor !== 'oto') k.dataset.theme = Ayar.gor; else if (Ayar.ilkTema) k.dataset.theme = Ayar.ilkTema; else delete k.dataset.theme; k.classList.toggle('dur', !Ayar.an); }
function ayarla(k, v) { Ayar[k] = v; const { dil, tit, hiz, gor, an, jen, kam, grf, fps } = Ayar; try { localStorage.setItem('kulube-ayar', JSON.stringify({ dil, tit, hiz, gor, an, jen, kam, grf, fps })); } catch (e) {} ayarUygula(); }
ayarUygula();
if (!Ayar.jen || !Ayar.an) { const j = document.getElementById('jen'); if (j) j.style.display = 'none'; }
const CARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" d="M10.300 3h3.400l.5 2.600 1.700.7 2.200-1.500 2.400 2.400-1.500 2.200.7 1.700 2.600.5v3.400l-2.600.5-.7 1.700 1.500 2.200-2.400 2.400-2.200-1.500-1.700.7-.5 2.600h-3.400l-.5-2.600-1.700-.7-2.200 1.500-2.400-2.400 1.500-2.200-.7-1.700L1.700 15v-3.400l2.600-.5.7-1.700-1.500-2.200 2.400-2.400 2.200 1.500 1.700-.7z" transform="translate(1.200 .3) scale(.9)"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.900"/></svg>';
const ayarBtn = () => `<button data-a="ayar" class="cark" aria-label="Ayarlar">${CARK}</button>`;
const cikBtn = () => '<button data-a="cik" class="cark" aria-label="Oyundan çık"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M13 4H5v16h8M10 12h10M16.500 8l4 4-4 4"/></svg></button>';
const anahtar = (k, ad, ac, alt = '', kapali) => `<button class="anh" role="switch" aria-checked="${!!ac}" data-a="ayarA" data-v="${k}" ${kapali ? 'disabled' : ''}><span>${ad}${alt ? `<small>${alt}</small>` : ''}</span><i></i></button>`;
// Ses ayarları: yedi kaydırıcı ve dinleme biçimi
const SES_K = [['ana', 'Ana ses'], ['stad', 'Stadyum atmosferi'], ['sey', 'Seyirci tepkileri'], ['sah', 'Saha içi'], ['hak', 'Hakem'], ['men', 'Menü sesleri'], ['muz', 'Arka plan müziği']];
function sesDlg() { const y = dlg.querySelector('.ssd') ? dlg.scrollTop : 0, s = Ses.ay; open(`<div class="ayr ssd"><h2>Ses ayarları</h2>${anahtar('ses', 'Bütün sesler', s.ac)}
  <div class="sesk ses8">${SES_K.map(([k, n]) => `<label><span>${n}</span><b>%${Math.round(s[k] * 100)}</b><input type="range" min="0" max="100" value="${Math.round(s[k] * 100)}" data-ses="${k}" ${s.ac ? '' : 'disabled'}></label>`).join('')}</div>
  <div class="sat"><span>Nereden dinliyorsun?</span><div class="seg">${[['hop', 'Hoparlör'], ['kul', 'Kulaklık']].map(([k, n]) => `<button data-a="cikis" data-v="${k}" aria-pressed="${s.cik === k}">${n}</button>`).join('')}</div><small>Kulaklıkta sahne genişler ve derin baslar açılır. Hoparlörde sesler ortaya toplanır.</small></div>
  <div class="row alt2"><button class="main g" data-a="ayar">Ayarlara dön</button><button data-a="sesvar">Varsayılana dön</button></div></div>`); dlg.scrollTop = y; }
function ayarDlg() { const y = dlg.querySelector('.ayr') ? dlg.scrollTop : 0, s = Ses.ay, sec = (k, o, ad) => `<div class="sat"><span>${ad}</span>${seg(o, Ayar[k], 'ayarS.' + k + ':').replace(/data-v="([^"]*)\./g, 'data-v="$1')}</div>`;
  open(`<div class="ayr"><h2>Ayarlar</h2>
  ${anahtar('ses', 'Ses', s.ac)}<div class="sesk ses8"><label><span>Ana ses</span><b>%${Math.round(s.ana * 100)}</b><input type="range" min="0" max="100" value="${Math.round(s.ana * 100)}" data-ses="ana" ${s.ac ? '' : 'disabled'}></label></div><div class="row" style="margin:0 0 18px"><button data-a="sesayar">Ses ayarları: tribün, saha, müzik</button></div>
  ${anahtar('tit', 'Titreşim', Ayar.tit && TITRER, TITRER ? 'Golde, kartta, karar anında ve bitiş düdüğünde titrer.' : 'Bu cihaz ya da tarayıcı titreşimi desteklemiyor. iPhone’da kullanılamaz.', !TITRER)}
  <div class="sat"><span>Dil</span><div class="seg" data-trok>${[['tr', 'Türkçe'], ['en', 'English']].map(([k, n]) => `<button lang="${k}" data-a="ayarS" data-v="dil:${k}" aria-pressed="${Ayar.dil === k}">${n}</button>`).join('')}</div></div>
  ${sec('gor', { oto: 'Cihaza göre', light: 'Aydınlık', dark: 'Koyu' }, 'Görünüm')}${sec('hiz', { 1: '1x', 2: '2x', 4: '4x' }, 'Maç başlangıç hızı')}
  <div class="kamsec">${Saha3.durum() < 0 ? '<div class="sat"><span>Maç kamerası</span><small>Bu cihazda üç boyut açılamadı, maçlar iki boyutlu çiziliyor.</small></div>' : sec('kam', KAMERA, 'Maç kamerası') + sec('grf', { oto: 'Otomatik', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' }, 'Görüntü kalitesi') + sec('fps', { oto: 'Otomatik', k30: '30', k60: '60', en: 'En yüksek' }, 'Saniyedeki kare') + `<small class="gkn">${L && Kalite.D.fps ? `Şu an ${Kalite.P[Kalite.D.ad].ad.toLowerCase()} kalitede, saniyede ${Math.round(Kalite.D.fps)} kare çiziliyor.` : 'Otomatik seçiliyken oyun, maçta ölçtüğü hıza göre kaliteyi ayarlar. 30 kare pili daha az harcar.'}</small>`}</div>
  ${anahtar('an', 'Hareketli geçişler', Ayar.an)}${anahtar('jen', 'Açılış jeneriği', Ayar.jen && Ayar.an, '', !Ayar.an)}
  ${L ? '' : `<h3>Kariyerin</h3><div class="row">${G ? '<button data-a="code">Kayıt kodunu al</button>' : ''}<button data-a="load">Kod yükle</button>${G ? '<button data-a="reset">Yeni kariyer</button>' : ''}</div>`}
  <div class="row alt2"><button class="main g" data-a="close">Kapat</button><button data-a="hakkinda">Hakkında</button><button data-a="cik">Oyundan çık</button></div></div>`); dlg.scrollTop = y; }
// Android uygulamasında pencereyi uygulama kapatır; tarayıcı sekmeyi kapatmaya izin vermezse veda ekranı kalır
const AYAR_A = {
  cik() { ask('Oyundan çıkmak istediğine emin misin?', L ? 'Bu maç yarıda kalır ve kaydedilmez. Döndüğünde maçı baştan oynarsın.' : G ? 'Kariyerin kayıtlı. Döndüğünde kaldığın yerden devam edersin.' : 'Henüz bir kariyer başlatmadın.', 'cik2', 'Oyundan çık'); dlg.firstElementChild.classList.add('cikis'); },
  cik2() { const kayit = !!G; if (L) { MacSes.bitir(); cancelAnimationFrame(L.raf); $('#live').hidden = true; L = null; Saha3.bitti(); } else if (G) save(); close(); G = null;
    if (window.OblonUygulama) return OblonUygulama.cik(); jn = 0;
    $('#app').innerHTML = `<div class="hero veda">${stadium()}<div class="wrap"><h1>Görüşmek üzere</h1><p>${kayit ? 'Kariyerin kayıtlı. ' : ''}Bu sekmeyi kapatabilirsin.</p><button class="main" data-a="geldim">Oyuna dön</button></div></div>`; scrollTo(0, 0); window.close(); },
  geldim() { view = 'ana'; start(); },
  ayar() { ayarDlg(); }, sesayar() { sesDlg(); }, cikis(v) { Ses.sec('cik', v); sesDlg(); }, sesvar() { Ses.varsay(); sesDlg(); },
  ayarA(k) { const ssd = !!dlg.querySelector('.ssd'); if (k === 'ses') { Ses.ac(!Ses.ay.ac); if (L && Ses.ay.ac && !MacSes.aktif()) MacSes.basla(L.M); if (ssd) { if (L) feed(); return sesDlg(); } } else { ayarla(k, !Ayar[k]); if (k === 'tit') titre(80); } if (L) feed(); ayarDlg(); dlg.querySelector(`[data-a=ayarA][data-v=${k}]`)?.focus(); },
  ayarS(v) { const [k, x] = v.split(':'); ayarla(k, k === 'hiz' ? +x : x); if (k === 'grf' || k === 'fps') Kalite.ayarDegisti(); if (k === 'dil') dilDegis(); ayarDlg(); dlg.querySelector(`[data-v="${v}"]`)?.focus(); },
  hakkinda() { open(`<div class="hak">${IMZA}<h2>Oblon Futbol</h2><p class="soft">Sürüm ${SURUM}</p><p>İlçelerin futbol ligini anlatan bir menajerlik oyunu. 973 ilçe, on lig, bir kupa.</p><p><b>Yapımcı: Dokuyucu</b></p><p class="soft">Oyuncu modelleri: Microsoft Rocketbox (MIT). Hareket kayıtları: Rocketbox ve mocap.cs.cmu.edu (NSF EIA-0196217).</p>
  <h3>Neler gerçek, neler kurgu?</h3><p>İlçe ve il adları gerçektir. Kulüpler, armalar, lakaplar, oyuncular, yüzler ve spikerler kurgusaldır; gerçek kişilerle ilgileri yoktur. Armalar belediyelerin resmî amblemleri değildir.</p>
  <h3>Kaydın ve gizlilik</h3><p>Kariyerin ve ayarların yalnızca bu tarayıcıda durur, oyun bunları başka yere göndermez. Tarayıcı verilerini silersen kariyerin de silinir; saklamak için kayıt kodunu al.</p>
  <h3>Sesler ve veriler</h3><p>Tribün, top ve oyuncu sesleri kamu malı (CC0) gerçek kayıtlardan kurulmuştur. Hakem düdüğü, müzik ve arayüz sesleri bu oyun için üretilmiştir.</p><p>İlçe nüfusları yaklaşıktır: Countries States Cities Database (ODbL 1.0).</p><p>Üç boyutlu maç, açık kaynaklı three.js kitaplığıyla çizilir (MIT lisansı).</p>
  <div class="row alt2"><button class="main g" data-a="ayar">Ayarlara dön</button></div></div>`); dlg.scrollTop = 0; } };
// Dil değişince ekran Türkçe kaynaktan yeniden çizilir, sonra gerekiyorsa çevrilir
function dilDegis() { Dil.uygula(); if (L) { document.querySelectorAll('#live *').forEach(e => { delete e._h; }); yaz(laf('taktik', { t: CLUBS[L.me.t].ad })); const x = L.an; ctl(); feed(); L.an = x; } if (G) draw(1); else choose(); }
// Android geri tuşu: açık pencereyi kapatır, ana sekmeye döner, ana sekmede ya da maçta çıkışı sorar. 0 dönerse uygulama arka plana geçer
function geriTus() { const k = $('#ktl'), iptal = d => { if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); }; if (document.getElementById('jen')) return 0; if (k.open) iptal(k); else if (dlg.open) dlg.querySelector('.cikis') ? close() : iptal(dlg); else if (G && !L && !G.son && view !== 'ana') A.tab('ana'); else if ($('.veda')) return 0; else A.cik(); return 1; }
