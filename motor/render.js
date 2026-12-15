#!/usr/bin/env node
/*
 * Kullanım:
 *   node motor/render.js <bolum> onizleme [--kareler "0:0.5,3:0.2,baslik:0.5,son:0.5"]  -> onizleme/*.png + onizleme/kontak.png
 *   node motor/render.js <bolum> video [--isci 4] [--fps 24] [--4k]                     -> cikti/video_sessiz.mp4 (zamanlama.json gerekir; --4k: 3840x2160)
 *   node motor/render.js <bolum> kapak                                                  -> cikti/kapak.png (1280x720)
 *
 * zamanlama.json segment tipleri: baslik, sahne (i), son, klip (dosya: yapay zekâ videosu, bölüm klasörüne göre)
 */
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const MOTOR = __dirname;
const [, , bolumArg, mod = 'onizleme', ...rest] = process.argv;
if (!bolumArg) { console.error('Bölüm klasörü verilmedi.'); process.exit(1); }
const BOLUM = path.resolve(bolumArg);
const secenek = (ad, vars) => { const i = rest.indexOf('--' + ad); return i >= 0 ? rest[i + 1] : vars; };

const senaryo = JSON.parse(fs.readFileSync(path.join(BOLUM, 'senaryo.json'), 'utf8'));
senaryo._kok = 'file://' + BOLUM + '/';
const FPS = +secenek('fps', 24);
// --4k: 3840x2160 çıktı (sahne 1920x1080 koordinatında çizilir, 2 kat piksel yoğunluğuyla yakalanır)
const OLCEK = rest.includes('--4k') ? 2 : 1;
const GEN = 1920 * OLCEK, YUK = 1080 * OLCEK;
const X264 = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS)];

function zamanlamaOku() {
  const p = path.join(BOLUM, 'zamanlama.json');
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  // müzik henüz üretilmediyse: senaryodaki sürelerle tahmini zamanlama (önizleme için)
  const segler = [{ tip: 'baslik', sure: 4 }];
  (senaryo.sahneler || []).forEach((s, i) => segler.push({ tip: 'sahne', i, sure: s.sure || 8 }));
  segler.push({ tip: 'son', sure: 6 });
  let bas = 0; for (const s of segler) { s.bas = bas; bas += s.sure; }
  return { segmentler: segler, toplam: bas, tahmini: true };
}

async function sayfaAc(tarayici) {
  const sayfa = await tarayici.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: mod === 'video' ? OLCEK : 1 });
  const hatalar = [];
  sayfa.on('pageerror', (e) => hatalar.push(String(e)));
  sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await sayfa.goto('file://' + path.join(MOTOR, 'sahne.html'));
  await sayfa.evaluate(async () => { await document.fonts.load('800 40px "Baloo 2"'); await document.fonts.ready; });
  await sayfa.evaluate((s) => window.yukle(s), senaryo);
  sayfa._hatalar = hatalar;
  return sayfa;
}

const segAdi = (s) => (s.tip === 'sahne' ? 'sahne' + String(s.i + 1).padStart(2, '0') : s.tip === 'klip' ? 'klip_' + path.basename(s.dosya, '.mp4') : s.tip);

async function kareYaz(sayfa, seg, p, dosya) {
  if (seg.tip === 'klip') {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(seg.sure * p + (seg.kirp || 0)), '-i', path.join(BOLUM, seg.dosya), '-frames:v', '1', '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080', dosya]);
    return;
  }
  await sayfa.evaluate(([seg, t]) => window.ciz(seg, t), [seg, seg.sure * p]);
  await sayfa.screenshot({ path: dosya });
}

async function onizleme() {
  const z = zamanlamaOku();
  const klasor = path.join(BOLUM, 'onizleme');
  fs.mkdirSync(klasor, { recursive: true });
  for (const f of fs.readdirSync(klasor)) if (f.endsWith('.png')) fs.unlinkSync(path.join(klasor, f));
  const tarayici = await chromium.launch();
  const sayfa = await sayfaAc(tarayici);
  const istek = secenek('kareler', null);
  const liste = [];
  if (istek) {
    for (const parca of istek.split(',')) {
      const [a, b] = parca.split(':');
      const seg = /^\d+$/.test(a) ? z.segmentler.find((s) => s.tip === 'sahne' && s.i === +a) : z.segmentler.find((s) => s.tip === a || segAdi(s) === a);
      liste.push({ seg, p: parseFloat(b || '0.5'), ad: seg ? segAdi(seg) : a });
    }
  } else {
    for (const s of z.segmentler) {
      if (s.tip === 'sahne') { liste.push({ seg: s, p: 0.15, ad: segAdi(s) }); liste.push({ seg: s, p: 0.85, ad: segAdi(s) }); }
      else liste.push({ seg: s, p: 0.5, ad: segAdi(s) });
    }
  }
  const dosyalar = [];
  for (const k of liste) {
    if (!k.seg) { console.error('Bulunamadı:', k.ad); continue; }
    const dosya = path.join(klasor, `${k.ad}_p${String(Math.round(k.p * 100)).padStart(3, '0')}.png`);
    await kareYaz(sayfa, k.seg, k.p, dosya);
    dosyalar.push(dosya);
  }
  if (sayfa._hatalar.length) console.error('Tarayıcı hataları:\n' + [...new Set(sayfa._hatalar)].join('\n'));
  await tarayici.close();
  // kontak sayfası (4 sütun)
  const sutun = 4, satir = Math.ceil(dosyalar.length / sutun);
  const girdi = []; dosyalar.forEach((d) => girdi.push('-i', d));
  const font = path.join(MOTOR, 'fontlar/Baloo2.ttf');
  let filtre = dosyalar.map((d, i) => `[${i}:v]scale=480:270,drawtext=fontfile=${font}:text='${path.basename(d, '.png')}':x=8:y=4:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.5[v${i}]`).join(';');
  let yigin = dosyalar.map((_, i) => `[v${i}]`).join('');
  for (let i = dosyalar.length; i < sutun * satir; i++) { filtre += `;color=c=black:s=480x270:d=1[b${i}]`; yigin += `[b${i}]`; }
  const xs = []; for (let i = 0; i < sutun * satir; i++) xs.push(`${(i % sutun) * 480}_${Math.floor(i / sutun) * 270}`);
  filtre += sutun * satir > 1 ? `;${yigin}xstack=inputs=${sutun * satir}:layout=${xs.join('|')}[out]` : `;${yigin}null[out]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...girdi, '-filter_complex', filtre, '-map', '[out]', '-frames:v', '1', path.join(klasor, 'kontak.png')]);
  console.log(`${dosyalar.length} kare yazıldı -> ${klasor}\nKontak sayfası: ${path.join(klasor, 'kontak.png')}${z.tahmini ? '\n(Not: zamanlama.json yok, süreler senaryodan tahmini)' : ''}`);
}

async function video() {
  const z = zamanlamaOku();
  if (z.tahmini) { console.error('zamanlama.json yok. Önce: python3 motor/muzik.py ' + bolumArg); process.exit(1); }
  const isci = +secenek('isci', 4);
  const cikti = path.join(BOLUM, 'cikti');
  const gecici = path.join(cikti, 'parcalar');
  fs.rmSync(gecici, { recursive: true, force: true });
  fs.mkdirSync(gecici, { recursive: true });
  const basla = Date.now();

  // 1) İşleri çıkar: klip segmentleri ffmpeg ile, diğerleri tarayıcıda kare kare (ardışık aralıklar ~parça boyunda)
  const isler = [];
  let aralik = null;
  const kareSayisi = Math.round(z.toplam * FPS);
  const segKare = z.segmentler.map((s) => ({ s, ilk: Math.round(s.bas * FPS), son: Math.round((s.bas + s.sure) * FPS) }));
  for (const { s, ilk, son } of segKare) {
    if (s.tip === 'klip') {
      if (aralik) { isler.push(aralik); aralik = null; }
      isler.push({ tip: 'klip', seg: s, kare: son - ilk });
    } else {
      if (!aralik) aralik = { tip: 'tarayici', ilk, son };
      aralik.son = son;
    }
  }
  if (aralik) isler.push(aralik);
  const parcaBoy = Math.max(48, Math.ceil(kareSayisi / (isci * 3)));
  const kuyruk = [];
  for (const is of isler) {
    if (is.tip === 'klip') { kuyruk.push(is); continue; }
    for (let a = is.ilk; a < is.son; a += parcaBoy) kuyruk.push({ tip: 'tarayici', ilk: a, son: Math.min(is.son, a + parcaBoy) });
  }
  kuyruk.forEach((is, k) => (is.dosya = path.join(gecici, `p${String(k).padStart(4, '0')}.mp4`)));

  let bitenKare = 0;
  const ilerleme = setInterval(() => {
    const sn = (Date.now() - basla) / 1000;
    console.log(`  ${bitenKare}/${kareSayisi} kare (${(bitenKare / sn).toFixed(1)} kare/sn)`);
  }, 20000);

  const hatalar = [];
  let sira = 0;
  async function isci_calis() {
    let tarayici = null, sayfa = null;
    while (sira < kuyruk.length) {
      const is = kuyruk[sira++];
      if (is.tip === 'klip') {
        const s = is.seg;
        const sure = is.kare / FPS;
        execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(s.kirp || 0), '-i', path.join(BOLUM, s.dosya), '-t', String(sure), '-an',
          '-vf', `scale=${GEN}:${YUK}:force_original_aspect_ratio=increase,crop=${GEN}:${YUK},fps=${FPS},tpad=stop_mode=clone:stop_duration=2,fade=t=in:st=0:d=0.5,fade=t=out:st=${Math.max(0, sure - 0.6)}:d=0.6`,
          '-frames:v', String(is.kare), ...X264, is.dosya]);
        bitenKare += is.kare;
        continue;
      }
      if (!tarayici) { tarayici = await chromium.launch(); sayfa = await sayfaAc(tarayici); }
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...X264, is.dosya], { stdio: ['pipe', 'inherit', 'inherit'] });
      const bitti = new Promise((ok, red) => ff.on('close', (c) => (c === 0 ? ok() : red(new Error('ffmpeg çıkış kodu ' + c)))));
      for (let f = is.ilk; f < is.son; f++) {
        const t = f / FPS;
        let seg = z.segmentler.find((s) => t >= s.bas && t < s.bas + s.sure) || z.segmentler[z.segmentler.length - 1];
        let buf = null;
        for (let deneme = 0; !buf; deneme++) {
          try {
            await sayfa.evaluate(([seg, t]) => window.ciz(seg, t), [seg, Math.min(seg.sure, t - seg.bas)]);
            buf = await sayfa.screenshot({ type: 'jpeg', quality: 93 });
          } catch (e) {
            if (deneme >= 3) throw e;
            console.error(`  kare ${f} yakalanamadı (deneme ${deneme + 1}), yeniden deneniyor: ${e.message.split('\n')[0]}`);
            if (deneme >= 1) { try { await tarayici.close(); } catch {} tarayici = await chromium.launch(); sayfa = await sayfaAc(tarayici); }
          }
        }
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        bitenKare++;
      }
      ff.stdin.end();
      await bitti;
    }
    if (sayfa) hatalar.push(...sayfa._hatalar);
    if (tarayici) await tarayici.close();
  }
  await Promise.all(Array.from({ length: isci }, () => isci_calis()));
  clearInterval(ilerleme);
  const liste = path.join(gecici, 'liste.txt');
  fs.writeFileSync(liste, kuyruk.map((is) => `file '${is.dosya}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', path.join(cikti, 'video_sessiz.mp4')]);
  fs.rmSync(gecici, { recursive: true, force: true });
  if (hatalar.length) console.error('Tarayıcı hataları:\n' + [...new Set(hatalar)].join('\n'));
  console.log(`Video hazır: ${path.join(cikti, 'video_sessiz.mp4')} (${kareSayisi} kare, ${((Date.now() - basla) / 1000).toFixed(0)} sn)`);
}

async function kapak() {
  const cikti = path.join(BOLUM, 'cikti');
  fs.mkdirSync(cikti, { recursive: true });
  const tarayici = await chromium.launch();
  const sayfa = await sayfaAc(tarayici);
  await sayfa.evaluate(() => window.kapak());
  const tam = path.join(cikti, 'kapak_1080.png');
  await sayfa.screenshot({ path: tam });
  if (sayfa._hatalar.length) console.error('Tarayıcı hataları:\n' + sayfa._hatalar.join('\n'));
  await tarayici.close();
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tam, '-vf', 'scale=1280:720:flags=lanczos', path.join(cikti, 'kapak.png')]);
  fs.unlinkSync(tam);
  console.log('Kapak hazır: ' + path.join(cikti, 'kapak.png'));
}

// Boyalı arka planlar (klasik stil): her mekân+zaman için bir kez 3840x2160 çizilir, gorseller/boya_*.jpg,
// sahnelerin "arkaplan_gorsel" alanına yazılır (yapay zekâ görseli olan sahnelere dokunulmaz)
async function boya() {
  const klasor = path.join(BOLUM, 'gorseller'); fs.mkdirSync(klasor, { recursive: true });
  const tarayici = await chromium.launch();
  const sayfa = await tarayici.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  await sayfa.goto('file://' + path.join(MOTOR, 'sahne.html'));
  await sayfa.evaluate((s) => window.yukle(s), senaryo);
  const ham = JSON.parse(fs.readFileSync(path.join(BOLUM, 'senaryo.json'), 'utf8'));
  const yapilan = {};
  for (let i = 0; i < ham.sahneler.length; i++) {
    const sh = ham.sahneler[i];
    if (sh.arkaplan_gorsel && !sh.arkaplan_gorsel.startsWith('gorseller/boya_')) continue;
    const ad = `boya_${sh.arkaplan || 'cayir'}_${sh.zaman || 'gunduz'}.jpg`;
    if (!yapilan[ad]) {
      // ağır filtreler döşemeli (tile) çizimde bozuluyor: SVG'yi tek parça hâlinde tuvale çizip JPEG al
      const veri = await sayfa.evaluate(async (i) => {
        const svg = Cizim.boyaliArkaplan(SENARYO_AL(), SENARYO_AL().sahneler[i], i).replace('width="1920" height="1080"', 'width="3840" height="2160"');
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        await img.decode();
        const c = document.createElement('canvas'); c.width = 3840; c.height = 2160;
        c.getContext('2d').drawImage(img, 0, 0, 3840, 2160);
        return c.toDataURL('image/jpeg', 0.92);
      }, i);
      fs.writeFileSync(path.join(klasor, ad), Buffer.from(veri.split(',')[1], 'base64'));
      yapilan[ad] = true; console.log('Boyandı:', ad);
    }
    sh.arkaplan_gorsel = 'gorseller/' + ad;
  }
  await tarayici.close();
  fs.writeFileSync(path.join(BOLUM, 'senaryo.json'), JSON.stringify(ham, null, 2) + '\n');
  console.log(`${Object.keys(yapilan).length} boyalı arka plan; senaryo güncellendi.`);
}

({ onizleme, video, kapak, boya }[mod] || (() => { console.error('Bilinmeyen mod: ' + mod); process.exit(1); }))().catch((e) => { console.error(e); process.exit(1); });
