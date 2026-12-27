// Takım bilgisi penceresi: ilçe künyesi (bilgi.js) ve ilçenin gerçek futbol tarihi (futbol.js). İkisi de oyunun kurgusundan ayrıdır.
const KUNYE = {}, KULUPLER = {};
ILCE_BILGI.trim().split('#').slice(1).forEach((b, g) => b.trim().split('\n').slice(1).forEach((l, j) => KUNYE[ILLER[g].il + '/' + ILLER[g].ic[j]] = l.split('|')));
FUTBOL.trim().split('\n').forEach(l => { const [k, ad, renk, olay] = l.split('|'); (KULUPLER[k] ??= []).push({ ad, renk, olay: olay.split(';').map(o => { const [, y, kod, e] = /^(\S+) (\w+)(?::(.*))?$/.exec(o); return { y, kod, e }; }) }); });
const OLAY = { K: 'Kuruldu', B: 'Yerel kulüplerin birleşmesiyle kuruldu', B2: 'Başka kulüplerle birleşti', N: 'Bugünkü adını aldı', S: 'İlk kez en üst ligde', 1: 'İlk kez ikinci kademede', 2: 'İlk kez 2. Lig’de', 3: 'İlk kez 3. Lig’de', L: 'İlk kez Bölgesel Amatör Lig’de', G1: 'En üst lige döndü',
  C: 'En üst ligde şampiyon oldu', T: 'Türkiye Kupası’nı kazandı', P: 'Süper Kupa’yı kazandı', E: 'UEFA Kupası’nı kazandı', M: 'Türkiye Futbol Şampiyonası’nı kazandı', W: 'Kadın takımı lig şampiyonu oldu', F: 'Türkiye Kupası finali oynadı', D: 'En üst ligden düştü', A: 'Amatör lige düştü', PR: 'Profesyonel lige katıldı', G: 'Bu ilçeye taşındı', X: 'Kapandı', Y: 'Yerine yeni kulüp kuruldu', U: 'Amatör liglerde ilçeyi temsil etti' };
const OLAYAD = { K: 'İlk adı:', B: 'İlk adı:', N: 'Yeni adı:', Y: 'Yeni kulüp:' };
const ozel = x => `<span data-trok>${esc(x)}</span>`; // özel ad: çevrilmez
const kulupTarih = k => `<div class="item kt"><b data-trok>${esc(k.ad)}</b>${k.renk ? ` <span class="soft">${k.renk.split('-').join(', ')}</span>` : ''}<ol>${k.olay.map(o => `<li><b>${o.y === '-' ? '–' : o.y}</b><span>${OLAY[o.kod]}${o.e ? `<br><span class="soft">${OLAYAD[o.kod] || 'Kulüp:'} ${ozel(o.e)}</span>` : ''}</span></li>`).join('')}</ol></div>`;
function takimBilgi(t) {
  const b = BASE[t], c = CLUBS[t], mer = b.p === 'Merkez', [alan, yil, rak, urun, yer, komsu] = KUNYE[b.il + '/' + (mer ? 'Merkez' : b.ad)] || [], sat = (a, x) => x ? `<div><dt>${a}</dt><dd>${x}</dd></div>` : '';
  const kendi = KULUPLER[b.il + '/' + (mer ? 'Merkez' : b.ad)] || [], il = (KULUPLER[b.il + '/*'] || []).filter(k => !kendi.some(x => x.ad === k.ad)), ana = mer ? kendi.concat(il) : kendi, r = ranked(...where(t)).find(x => x.t === t);
  return `<div class="tbil"><h2>Takım bilgisi</h2><div class="tbas"><div class="af">${crest(c)}</div><div><h3>${N(t)}</h3><span class="soft">${c.l}</span></div></div>
  <dl>${sat('Lig', kisa(...where(t)) + (r ? ', ' + r.i + '. sırada' : ''))}${sat('Takım gücü', Math.round(strength(t)))}${sat('Ezeli rakip', b.rakip != null ? N(b.rakip) : '')}</dl>
  ${sezonKart(t)}
  <h3 class="tb2">İlçe bilgisi</h3><dl>${sat('İl', ozel(b.il) + (mer ? ', merkez ilçe' : ''))}${sat('Nüfus', 'yaklaşık ' + sayi(b.nuf))}${sat('Yüzölçümü', alan && sayi(+alan) + ' km²')}${sat('Rakım', rak && sayi(+rak) + ' m')}${sat('İlçe olduğu yıl', yil)}${sat('Öne çıkanlar', urun && urun.split(',').join(', '))}${sat('Görülecek yerler', yer && ozel(yer.split(',').join(', ')))}${sat('Yakın ilçeler', komsu && ozel(komsu.split(',').join(', ')))}</dl>
  <h3 class="tb2">Gerçek hayatta futbol</h3>${ana.map(kulupTarih).join('') || '<p class="soft">Kaynağımızda bu ilçenin kendi kulübü için ayrı bir kayıt yok.</p>'}
  ${!mer && il.length ? `<h3 class="tb2">Şehrin kulüpleri</h3>${il.map(kulupTarih).join('')}` : ''}
  <p class="soft not">Öne çıkan yıllar yazıldı, liste eksiksiz değildir. Gerçek kulüplerin oyundaki takımlarla bağı yoktur. Kaynak: Türkçe Vikipedi, Nisan 2026, CC BY-SA 4.0.</p><div class="row alt2"><button class="main g" data-a="close">Kapat</button></div></div>`; }
