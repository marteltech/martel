// Spikerin sesi. Kayıt yoktur: ekrandaki anlatım metni cihazın kendi konuşma sesiyle okunur (Android'de TextToSpeech, tarayıcıda speechSynthesis).
// Metin zaten maçta gerçekleşen olaydan üretilir (anlat, arayuz.js); burada yalnızca sıra, öncelik ve miksaj yönetilir.
const Spiker = (() => {
  const U = window.OblonUygulama && OblonUygulama.konus ? OblonUygulama : null, W = !U && window.speechSynthesis && window.SpeechSynthesisUtterance ? speechSynthesis : null;
  // Öncelik: büyük olay küçüğün sözünü keser. gec: sıraya girerse kaç saniye bekleyebileceği
  const ONC = { gol: 10, kirmizi: 9, penalti: 9, bitti: 9, direk: 8, basla: 8, ara: 8, ikinci: 7, uzat: 6, kurtar: 7, buyuk: 7, disA: 6, dis: 6, disU: 6, blok: 6, sari: 5, sakat: 5, ofs: 5, deg: 5, gol2: 5, asist: 5, bittiG: 5, bittiM: 5, bittiB: 5, aOrta: 5, aAra: 5, aKes: 5, aSag: 4, aSol: 4, aCal: 4, aHuc: 4, kor: 4, son: 4, faul: 3, ara2: 3, plan: 3, taktik: 3, tac: 2, basla2: 0, bastirI: 4, bastirK: 4, konusI: 4, konusK: 4 };
  const HIZ = { gol: [1.12, 1.22], penalti: [1, 1.08], direk: [1.18, 1.18], kurtar: [1.14, 1.12], buyuk: [1.2, 1.15], aOrta: [1.18, 1.1], aAra: [1.18, 1.1], son: [1.08, 1.08], kirmizi: [1.06, 1.08] };
  let su = null, sira = [], no = 0, bitT = 0, zam = 0, ses = {}, ilkS = 0, sonra = 0;
  const an = () => performance.now() / 1000, dil = () => Ayar.dil === 'en' ? 'en' : 'tr';
  // Cihazdaki ses: önce çevrimdışı olanlar
  function sec() { const d = dil(); if (ses[d] !== undefined && ses[d]) return ses[d]; const l = W.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(d)); return ses[d] = l.find(v => v.localService) || l[0] || null; }
  if (W) { W.getVoices(); W.addEventListener && W.addEventListener('voiceschanged', () => { ses = {}; }); }
  // 1 hazır, 0 henüz bilinmiyor, -1 bu dilde ses yok
  function durum() { if (U) { try { return U.konusHazir(dil()); } catch (e) { return -1; } } if (!W) return -1; if (sec()) return 1; ilkS ||= an(); return W.getVoices().length || an() - ilkS > 2 ? -1 : 0; }
  const acik = () => Ses.ay.ac && Ses.ay.spkAc && Ses.ay.spk > 0 && Ses.ay.ana > 0;
  // Konuşma motoru büyük harfli sözcüğü harf harf okuyabilir, tırnak ve ayraçları da seslendirebilir
  const temiz = x => x.replace(/<[^>]*>/g, '').replace(/G(O{2,})(A?)L/g, (_, o, a) => 'G' + 'o'.repeat(Math.min(5, o.length + 1)) + (a ? 'al' : 'l')).replace(/\(([^)]*)\)/g, '').replace(/[“”"]/g, '').replace(/(^|[^\p{L}])(\p{Lu}{2,})(?=[^\p{L}]|$)/gu, (_, a, s) => a + s[0] + s.slice(1).toLocaleLowerCase(dil())).replace(/\s+/g, ' ').trim();
  function bitti(n) { if (!su || n !== undefined && n !== su.no) return; clearTimeout(zam); su = null; bitT = an(); while (sira.length) { const s = sira.shift(); if (an() < s.son) return oku(s); } Ses.kis('spk', 0); }
  function oku(s) { if (durum() < 1) { Ses.kis('spk', 0); return; } su = s; s.no = ++no; const [h, p] = HIZ[s.tip] || [1.04, 1], hiz = Math.min(1.5, h * (L && L.sp > 1 ? L.sp > 2 ? 1.25 : 1.12 : 1)), perde = p * (s.y ? .82 : 1), sv = Math.min(1, Ses.ay.spk * Ses.ay.ana * 1.1), sn = s.no; Ses.kis('spk'); clearTimeout(zam); zam = setTimeout(() => bitti(sn), 2500 + s.m.length * 130); // motor bittiğini bildirmezse kilitlenmesin
    if (U) { try { U.konus(s.m, dil(), hiz, perde, sv, sn); } catch (e) { bitti(sn); } return; }
    const u = new SpeechSynthesisUtterance(s.m), v = sec(); u.voice = v; u.lang = v ? v.lang : dil(); u.rate = hiz; u.pitch = perde; u.volume = sv; u.onend = u.onerror = () => bitti(sn); s.u = u; W.speak(u); }
  function kesS() { clearTimeout(zam); su = null; if (U) { try { U.sus(); } catch (e) {} } else if (W) W.cancel(); }
  return { durum, bitti, ONC, temiz, konusan: () => su && su.tip,
    // l: laf() çıktısı {t: metin, y: yorumcu mu}
    soyle(tip, l, gecik = 0) { if (!acik() || document.hidden) return 0; const o = ONC[tip] ?? 1; if (!o) return 0; if (L && (L.sp > 2 && o < 6 || L.sp > 1 && o < 3)) return 0; const s = { tip, m: temiz(l.t), y: l.y, o, son: an() + (o > 7 ? 6 : o > 4 ? 4.5 : 2.5) }; if (!s.m) return 0;
      if (gecik) { clearTimeout(sonra); sonra = setTimeout(() => { if (L) { s.son = an() + 3; this.ver(s); } }, gecik); return 1; } return this.ver(s); },
    ver(s) { if (su) { if (s.o > su.o + 1) { kesS(); sira = sira.filter(x => x.o >= s.o); oku(s); return 1; } if (s.o < 4) return 0; sira = sira.filter(x => x.o >= s.o || x.o > 4); if (sira.length < 2) sira.push(s); return 1; } if (s.o < 3 && an() - bitT < 3.2) return 0; oku(s); return 1; },
    sus() { clearTimeout(sonra); sira = []; if (su || W && W.speaking) kesS(); Ses.kis('spk', 0); },
    dene() { const l = { t: dil() === 'en' ? 'GOOOAL! What a strike!' : 'GOOOL! Harika bir vuruş!', y: 0 }; this.sus(); Ses.uyan(); if (acik()) oku({ tip: 'gol', m: temiz(l.t), o: 10, y: 0, son: an() + 3 }); } }; })();
