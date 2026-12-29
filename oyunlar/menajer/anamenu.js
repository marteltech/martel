// Ana menü ve kayıt yerleri. Oyuna giriş ve çıkış hep buradan geçer.
// Üç kariyer yan yana saklanır. İlk yerin anahtarı eski sürümlerinkiyle aynıdır, eski kariyer olduğu yerde durur. 'kulube-yuva': { a: son oynanan yer, z: { yer: son kayıt anı } }
const YERLER = [1, 2, 3], yerAnh = n => KEY + (n > 1 ? '-' + n : '');
let ekran = 'menu', yer = 1, hedef = 1, kayitHata = 0, menuKlp = null; // ekran: kariyer açık değilken görünen sayfa (menu, sec, kayit); hedef: yeni oyunun yazılacağı yer
const yuvaOku = () => { let x = null; try { x = JSON.parse(localStorage.getItem('kulube-yuva')); } catch (e) {} return { a: YERLER.includes(x?.a) ? x.a : 1, z: x && typeof x.z === 'object' && x.z || {} }; };
const yuvaYaz = x => { try { localStorage.setItem('kulube-yuva', JSON.stringify(x)); } catch (e) {} };
const GECERLI = [1, 2, 3, 4, 5];
const hamOku = n => { try { return localStorage.getItem(yerAnh(n)); } catch (e) { return null; } };
function save() { if (!G) return; try { localStorage.setItem(yerAnh(yer), JSON.stringify(G)); const y = yuvaOku(); y.a = yer; y.z[yer] = Date.now(); yuvaYaz(y); kayitHata = 0; } catch (e) { if (!kayitHata) say('Kariyer kaydedilemedi: cihazda yer yok'); kayitHata = 1; } }
// Bir kayıt yerinin özeti; boşsa null. Arması, menajerin seçtiği renklerle çizilir. Yalnızca kariyer kapalıyken çağrılır
function kayitOzet(n) { const h = hamOku(n); if (!h) return null; const o = { n, z: +yuvaOku().z[n] || 0 };
  try { const s = JSON.parse(h); if (!s || !GECERLI.includes(s.v)) throw 0; const g = s.v < 5 ? migrate(s) : s; applyOwn(g.own); G = g; Object.assign(o, { c: { ...CLUBS[g.me] }, me: g.me, ad: CLUBS[g.me].n, lig: g.son ? 'Oyun bitti' : kisa(g.tier, g.gi), an: g.week < HAFTA() ? `${g.year}. sezon, ${g.week + 1}. hafta` : `${g.year}. sezon sonu`, kasa: g.cash, son: g.son }); } catch (e) { o.bozuk = 1; }
  G = null; applyOwn(null); return o; }
const zamanYaz = z => { if (!z) return ''; const d = new Date(z), dil = Ayar.dil === 'en' ? 'en-GB' : 'tr-TR'; return `<small>Son oynanış: <span data-trok>${d.toLocaleDateString(dil, { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.toLocaleTimeString(dil, { hour: '2-digit', minute: '2-digit' })}</span></small>`; };
// Açık kariyere ait ekran seçimleri: başka kariyere geçince baştan başlar
function ekranSifir() { view = 'ana'; selId = null; ls = null; lv = 'lig'; kd = 'on'; tf = 'al'; hafta = null; ay = null; ilT = 0; sonEkran = ''; cn = 24; cq = cil = ''; }
function kariyerKapat() { if (L) { MacSes.bitir(); cancelAnimationFrame(L.raf); $('#live').hidden = true; L = null; Saha3.bitti(); } else if (G) save(); if (dlg.open) close(); G = null; applyOwn(null); }

function start() { G = null; anaMenu(); }
const mdg = (a, ad, alt = '', ek = '') => `<button data-a="${a}" ${ek}><b>${ad}</b>${alt ? `<small>${alt}</small>` : ''}</button>`;
function anaMenu() { ekran = 'menu'; jn = 0; const l = YERLER.map(kayitOzet), dolu = l.filter(Boolean), a = yuvaOku().a, d = l[a - 1] && !l[a - 1].bozuk ? l[a - 1] : dolu.filter(x => !x.bozuk).sort((x, y) => y.z - x.z)[0]; menuKlp = d || null;
  $('#app').innerHTML = `<div class="hero anm">${stadium()}<div class="wrap"><header><h1>Oblon Futbol</h1><p>973 ilçe, on lig, bir kupa</p></header>
  <div class="mnu" role="navigation" aria-label="Ana menü">${d ? `<button data-a="devam" data-v="${d.n}" class="main dvm">${crest(d.c)}<span><b>${d.son ? 'Kariyere bak' : 'Devam et'}</b><small><span data-trok>${d.ad}</span></small><small>${d.lig}</small><small>${d.an}</small></span></button>` : ''}
  ${mdg('yeni', 'Yeni oyun', d ? '' : 'İlçeni seç, PGL 5’ten başla', d ? '' : 'class="main"')}${mdg('kayitlar', 'Kayıtlı oyunlar', `${dolu.length} / ${YERLER.length} kayıt yeri dolu`)}
  <div class="iki">${mdg('ayar', 'Ayarlar')}${mdg('nasil', 'Nasıl oynanır')}${mdg('hakkinda', 'Hakkında')}${mdg('cik', 'Oyundan çık')}</div></div><footer>${IMZA}<small>Sürüm ${SURUM}</small></footer></div></div>`; scrollTo(0, 0); }
const altBas = ad => `<header class="top"><div class="wrap"><button data-a="menu" class="cark" aria-label="Ana menüye dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 12H5M11 6l-6 6 6 6"/></svg></button><div class="who"><b>${ad}</b></div><div class="ikon">${ayarBtn()}</div></div></header>`;
// uz: boş yer kalmadığında, yeni oyunun hangi kaydın yerine başlayacağını sordurur
function kayitEkran(uz) { ekran = uz ? 'kayitUz' : 'kayit'; jn = 0; const l = YERLER.map(kayitOzet);
  $('#app').innerHTML = `${altBas(uz ? 'Yeni oyun' : 'Kayıtlı oyunlar')}<section class="wrap kyt"><p class="soft">${uz ? 'Kayıt yerlerinin hepsi dolu. Yeni oyun hangisinin yerine başlasın? Eski kariyer, yeni ilçende göreve başlayınca silinir.' : 'Aynı anda üç kariyer saklayabilirsin. Kariyerin sen oynadıkça kendiliğinden kaydedilir.'}</p>
  ${l.map((d, i) => { const n = i + 1; if (!d) return `<article class="bos"><div class="kyb"><span><b>${n}. kayıt yeri</b><small>Boş</small></span></div><div class="row"><button class="main" data-a="yeniY" data-v="${n}">Yeni oyun</button><button data-a="load" data-v="${n}">Kod yükle</button></div></article>`;
    if (d.bozuk) return `<article><div class="kyb"><span><b>${n}. kayıt yeri</b><small>Bu kayıt açılamadı.</small>${zamanYaz(d.z)}</span></div><div class="row">${uz ? `<button class="main" data-a="uzY" data-v="${n}">Bunun yerine başla</button>` : `<button data-a="silY" data-v="${n}">Sil</button>`}</div></article>`;
    return `<article><div class="kyb">${crest(d.c)}<span><b data-trok>${d.ad}</b><small>${d.lig}</small><small>${d.an}</small>${zamanYaz(d.z)}</span></div><div class="row">${uz ? `<button class="main" data-a="uzY" data-v="${n}">Bunun yerine başla</button>` : `<button class="main" data-a="devam" data-v="${n}">${d.son ? 'Kariyere bak' : 'Devam et'}</button><button data-a="code" data-v="${n}">Kayıt kodu</button><button data-a="silY" data-v="${n}">Sil</button>`}</div></article>`; }).join('')}</section>`; scrollTo(0, 0); }
// Kariyer kapalıyken görünen sayfayı yeniden çizer (dil değişince)
const ekranCiz = () => ({ menu: anaMenu, sec: choose, kayit: kayitEkran, kayitUz: () => kayitEkran(1) })[ekran]();
const kayitAd = n => { const d = kayitOzet(n); return d && d.ad || n + '. kayıt yeri'; };

const ANA_A = {
  menu() { if (L) { ask('Ana menüye dönmek istediğine emin misin?', 'Bu maç yarıda kalır ve kaydedilmez. Döndüğünde maçı baştan oynarsın.', 'menu2', 'Ana menüye dön'); return dlg.firstElementChild.classList.add('cikis'); } A.menu2(); },
  menu2() { if (dlg.open) close(); kariyerKapat(); anaMenu(); },
  devam(v) { const n = +v; let g = null; try { const s = JSON.parse(hamOku(n)); if (!GECERLI.includes(s.v)) throw 0; g = migrate(s); } catch (e) { applyOwn(null); return say('Bu kayıt açılamadı'); }
    G = g; yer = n; ekranSifir(); if (G.market.length && G.market.length < 30) fillMarket(1); save(); draw(); },
  yeni() { if (G) kariyerKapat(); const n = YERLER.find(x => !hamOku(x)); if (n) A.yeniY(n); else kayitEkran(1); },
  yeniY(v) { hedef = +v; ekranSifir(); choose(); },
  uzY(v) { ask('Bu kaydın yerine başlansın mı?', `Yeni ilçende göreve başladığında bu kariyer silinir: ${kayitAd(+v)}. Saklamak istersen önce Kayıtlı oyunlar sayfasından kayıt kodunu al.`, 'yeniUz', 'Yeni ilçe seç'); hedef = +v; },
  yeniUz() { close(); A.yeniY(hedef); },
  kayitlar() { if (G) kariyerKapat(); kayitEkran(); },
  silY(v) { ask('Bu kariyer silinsin mi?', `Silinecek kariyer: ${kayitAd(+v)}. Bu işlem geri alınamaz. Saklamak istersen önce kayıt kodunu al.`, 'sil2', 'Kariyeri sil'); hedef = +v; },
  sil2() { close(); try { localStorage.removeItem(yerAnh(hedef)); } catch (e) {} const y = yuvaOku(); delete y.z[hedef]; yuvaYaz(y); kayitEkran(); say('Kariyer silindi'); },
  code(v) { let s = G; if (!s) try { s = JSON.parse(hamOku(+v)); } catch (e) {} if (!s) return say('Bu kayıt açılamadı'); open(`<h2>Kayıt kodu</h2><p>Bu kodu başka bir cihazda Kayıtlı oyunlar sayfasındaki “Kod yükle” ile kullanabilirsin.</p><textarea id="cd" rows="4" readonly aria-label="Kayıt kodu"></textarea><div class="row" style="margin-top:10px"><button class="main" data-a="copy">Kopyala</button><button data-a="close">Kapat</button></div>`); $('#cd').value = btoa(unescape(encodeURIComponent(JSON.stringify(s)))); },
  load(v) { hedef = +v; open(`<h2>Kod yükle</h2><p>Kayıt kodunu yapıştır. Kariyer bu boş kayıt yerine yazılır.</p><textarea id="cd" rows="4" aria-label="Kayıt kodu"></textarea><div class="row" style="margin-top:10px"><button class="main" data-a="doload">Yükle</button><button data-a="close">Vazgeç</button></div>`); },
  doload() { try { const s = JSON.parse(decodeURIComponent(escape(atob($('#cd').value.trim()))), (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '') : v); if (!GECERLI.includes(s.v) || !s.P || !CLUBS[s.me] || !s.T || !s.fix) throw 0; G = migrate(s); ekranSifir(); for (const f of Object.values(V)) f(); yer = hedef; save(); close(); draw(); say('Kariyer yüklendi'); } catch (e) { G = null; applyOwn(null); say('Bu kod geçerli değil'); } },
  nasil() { open(`<div class="hak"><h2>Nasıl oynanır</h2>
  <h3>Amaç</h3><p>Bir ilçe kulübünün menajerisin. Kariyerin en alt lig olan PGL 5’te başlar, hedef Süper Lig şampiyonluğu ve Türkiye Kupası.</p>
  <h3>Maçtan önce</h3><p>Kadro sayfasında dizilişini kur, ilk 11’ini ve taktiğini seç. Yorgun ve sakat oyuncuları dinlendir.</p>
  <h3>Maçta</h3><p>Hızı 1x, 2x, 4x düğmeleriyle değiştir. Sayfaları parmağınla kaydırarak taktiğe, istatistiğe ve oyunculara bak; maç sürerken değişiklik yapabilirsin.</p>
  <h3>Kulüp</h3><p>Transferler yalnızca transfer döneminde yapılır. Kasanı, maaşları ve sözleşme bitiş tarihlerini izle; çalışanların işini kolaylaştırır.</p>
  <h3>Altyapı ve hazırlık</h3><p>Kulüp sayfasındaki Altyapı sekmesinde gençleri A takıma çıkarır, kiralar ya da bekletirsin. Sezon başında en çok üç hazırlık maçı oynayabilirsin. Kaptanı ve duran topları Kadro sayfasında, Taktik sekmesinde seç.</p>
  <h3>Kayıt</h3><p>Kariyerin kendiliğinden kaydedilir. Yarıda bırakılan maç kaydedilmez, baştan oynanır.</p>
  <h3>Oyun ne zaman biter?</h3><p>Kovulmazsın. Kariyer, takımın en alt ligden de düşerse biter.</p>
  <div class="row alt2"><button class="main g" data-a="close">Kapat</button></div></div>`); dlg.scrollTop = 0; } };
