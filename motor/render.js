#!/usr/bin/env node
/*
 * Kullanım:
 *   node motor/render.js <bolum_klasoru> onizleme [--kareler "0:0.5,3:0.2"]   -> onizleme/*.png + onizleme/kontak.png
 *   node motor/render.js <bolum_klasoru> video [--isci 4] [--fps 24]           -> cikti/video_sessiz.mp4 (zamanlama.json gerekir)
 *   node motor/render.js <bolum_klasoru> kapak                                 -> cikti/kapak.png (1280x720)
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

function zamanlamaOku() {
  const p = path.join(BOLUM, 'zamanlama.json');
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  // seslendirme yoksa: tahmini süreler (önizleme için)
  const segler = [{ tip: 'baslik', sure: 5 }];
  (senaryo.sahneler || []).forEach((s, i) => segler.push({ tip: 'sahne', i, sure: 10 }));
  segler.push({ tip: 'son', sure: 8 });
  let bas = 0; for (const s of segler) { s.bas = bas; bas += s.sure; }
  return { segmentler: segler, toplam: bas, tahmini: true };
}

async function sayfaAc(tarayici, w = 1920, h = 1080) {
  const sayfa = await tarayici.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const hatalar = [];
  sayfa.on('pageerror', (e) => hatalar.push(String(e)));
  sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await sayfa.goto('file://' + path.join(MOTOR, 'sahne.html'));
  await sayfa.evaluate(async () => { await document.fonts.load('800 40px "Baloo 2"'); await document.fonts.ready; });
  await sayfa.evaluate((s) => window.yukle(s), senaryo);
  sayfa._hatalar = hatalar;
  return sayfa;
}

function segmentBul(segler, t) {
  for (const s of segler) if (t >= s.bas && t < s.bas + s.sure) return s;
  return segler[segler.length - 1];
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
      if (a === 'baslik' || a === 'son') liste.push({ seg: z.segmentler.find((s) => s.tip === a), p: parseFloat(b || '0.5'), ad: a });
      else liste.push({ seg: z.segmentler.find((s) => s.tip === 'sahne' && s.i === +a), p: parseFloat(b || '0.5'), ad: 'sahne' + String(+a + 1).padStart(2, '0') });
    }
  } else {
    // her sahne için başı ve sonu, ayrıca başlık ve son kartı
    for (const s of z.segmentler) {
      const ad = s.tip === 'sahne' ? 'sahne' + String(s.i + 1).padStart(2, '0') : s.tip;
      if (s.tip === 'sahne') { liste.push({ seg: s, p: 0.15, ad }); liste.push({ seg: s, p: 0.85, ad }); }
      else liste.push({ seg: s, p: 0.6, ad });
    }
  }
  const dosyalar = [];
  for (const k of liste) {
    if (!k.seg) { console.error('Bulunamadı:', k.ad); continue; }
    const t = k.seg.sure * k.p;
    await sayfa.evaluate(([seg, t]) => window.ciz(seg, t), [k.seg, t]);
    const dosya = path.join(klasor, `${k.ad}_p${String(Math.round(k.p * 100)).padStart(3, '0')}.png`);
    await sayfa.screenshot({ path: dosya });
    dosyalar.push(dosya);
  }
  if (sayfa._hatalar.length) console.error('Tarayıcı hataları:\n' + sayfa._hatalar.join('\n'));
  await tarayici.close();
  // kontak sayfası (küçük resimler, 4 sütun)
  const sutun = 4, satir = Math.ceil(dosyalar.length / sutun);
  const girdi = []; dosyalar.forEach((d) => girdi.push('-i', d));
  const filtre = dosyalar.map((_, i) => `[${i}:v]scale=480:270,drawtext=fontfile=${path.join(MOTOR, 'fontlar/Baloo2.ttf')}:text='${path.basename(dosyalar[i], '.png')}':x=8:y=4:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.5[v${i}]`).join(';');
  const bos = sutun * satir - dosyalar.length;
  let yigin = dosyalar.map((_, i) => `[v${i}]`).join('');
  let ek = '';
  for (let i = 0; i < bos; i++) { ek += `;color=c=black:s=480x270:d=1[b${i}]`; yigin += `[b${i}]`; }
  const xs = [];
  for (let i = 0; i < sutun * satir; i++) xs.push(`${(i % sutun) * 480}_${Math.floor(i / sutun) * 270}`);
  const tamFiltre = filtre + ek + `;${yigin}xstack=inputs=${sutun * satir}:layout=${xs.join('|')}[out]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...girdi, '-filter_complex', tamFiltre, '-map', '[out]', '-frames:v', '1', path.join(klasor, 'kontak.png')]);
  console.log(`${dosyalar.length} kare yazıldı -> ${klasor}\nKontak sayfası: ${path.join(klasor, 'kontak.png')}${z.tahmini ? '\n(Not: zamanlama.json yok, süreler tahmini)' : ''}`);
}

async function video() {
  const z = zamanlamaOku();
  if (z.tahmini) { console.error('zamanlama.json yok. Önce: python3 motor/seslendir.py ' + bolumArg); process.exit(1); }
  const fps = +secenek('fps', 24);
  const isci = +secenek('isci', 4);
  const kareSayisi = Math.ceil(z.toplam * fps);
  const cikti = path.join(BOLUM, 'cikti');
  fs.mkdirSync(cikti, { recursive: true });
  const parcaBoy = Math.ceil(kareSayisi / isci);
  const basla = Date.now();
  let bitenKare = 0;
  const ilerleme = setInterval(() => {
    const sn = (Date.now() - basla) / 1000;
    console.log(`  ${bitenKare}/${kareSayisi} kare (${(bitenKare / sn).toFixed(1)} kare/sn)`);
  }, 15000);
  const hatalar = [];
  async function parca(k) {
    const ilk = k * parcaBoy, son = Math.min(kareSayisi, ilk + parcaBoy);
    if (ilk >= son) return null;
    const dosya = path.join(cikti, `parca_${k}.mp4`);
    const tarayici = await chromium.launch();
    const sayfa = await sayfaAc(tarayici);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(fps), dosya], { stdio: ['pipe', 'inherit', 'inherit'] });
    const bitti = new Promise((ok, red) => ff.on('close', (c) => (c === 0 ? ok() : red(new Error('ffmpeg çıkış kodu ' + c)))));
    for (let f = ilk; f < son; f++) {
      const t = f / fps;
      const seg = segmentBul(z.segmentler, t);
      await sayfa.evaluate(([seg, t]) => window.ciz(seg, t), [seg, t - seg.bas]);
      const buf = await sayfa.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      bitenKare++;
    }
    ff.stdin.end();
    await bitti;
    hatalar.push(...sayfa._hatalar);
    await tarayici.close();
    return dosya;
  }
  const parcalar = (await Promise.all(Array.from({ length: isci }, (_, k) => parca(k)))).filter(Boolean);
  clearInterval(ilerleme);
  const liste = path.join(cikti, 'parcalar.txt');
  fs.writeFileSync(liste, parcalar.map((p) => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', path.join(cikti, 'video_sessiz.mp4')]);
  for (const p of parcalar) fs.unlinkSync(p);
  fs.unlinkSync(liste);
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
  await tarayici.close();
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tam, '-vf', 'scale=1280:720:flags=lanczos', path.join(cikti, 'kapak.png')]);
  fs.unlinkSync(tam);
  console.log('Kapak hazır: ' + path.join(cikti, 'kapak.png'));
}

({ onizleme, video, kapak }[mod] || (() => { console.error('Bilinmeyen mod: ' + mod); process.exit(1); }))().catch((e) => { console.error(e); process.exit(1); });
