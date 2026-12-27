#!/usr/bin/env python3
"""3B kare üretimi (Blender Cycles, işlemci).
  cek.py <bolum> dene "oda:3,hapsu:6.7" --klasor <çıktı> [--en 640] [--ornek 8]
  cek.py <bolum> kare "oda,hapsu" [--en 1280] [--ornek 16] [--parca 0/2] [--cekirdek 2]   -> cikti/kareler/<plan>/NNNN.png (var olanı atlar)
"""
import sys, os, time, argparse, importlib.util
p = argparse.ArgumentParser(); p.add_argument('bolum'); p.add_argument('mod', choices=['dene', 'kare']); p.add_argument('liste'); p.add_argument('--en', type=int, default=0)
p.add_argument('--ornek', type=int, default=16); p.add_argument('--parca', default='0/1'); p.add_argument('--cekirdek', type=int, default=0); p.add_argument('--klasor', default=''); p.add_argument('--atla', type=int, default=1, help='deneme çekimi: her N karede bir'); a = p.parse_args()
B = os.path.abspath(a.bolum); s = importlib.util.spec_from_file_location('film', B + '/film.py'); F = importlib.util.module_from_spec(s); s.loader.exec_module(F)
import atolye, bpy
FPS = 12   # kukla animasyonu: saniyede 12 poz

def ac(plan):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for d in (atolye._m, atolye._top, atolye._yb, atolye._bl): d.clear()
    poz = F.KUR[plan](); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles
    c.samples = a.ornek; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.sample_clamp_indirect = 3; c.caustics_reflective = c.caustics_refractive = False; c.seed = 0; c.denoising_prefilter = 'FAST'; c.denoising_quality = 'BALANCED'
    en = a.en or (640 if a.mod == 'dene' else 1280); r = S.render; r.use_persistent_data = True; r.resolution_x = en; r.resolution_y = en * 9 // 16; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 20
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = getattr(F, 'POZLAMA', {'oda': .7, 'fikir': .75, 'kutu': .7, 'donus': .6}).get(plan, getattr(F, 'POZ', .95))
    if a.cekirdek: r.threads_mode = 'FIXED'; r.threads = a.cekirdek
    return poz, S

def yaz(S, yol): S.render.filepath = yol; bpy.ops.render.render(write_still=True)

if a.mod == 'dene':
    os.makedirs(a.klasor, exist_ok=True); onceki = None
    for x in a.liste.split(','):
        ad, t = x.split(':'); t0 = time.time()
        if ad != onceki: poz, S = ac(ad); onceki = ad; print('KUR', ad, round(time.time() - t0, 1), 'sn', flush=True); t0 = time.time()
        poz(float(t)); yaz(S, f'{a.klasor}/{[q[0] for q in F.PLANLAR].index(ad) + 1:02d}{ad}_{float(t):05.2f}.png'); print('KARE', x, round(time.time() - t0, 1), 'sn', flush=True)
else:
    i, n = map(int, a.parca.split('/')); sure = {q[0]: q[1] for q in F.PLANLAR}
    for ad in a.liste.split(','):
        K = f"{a.klasor or B + '/cikti/kareler'}/{ad}"; os.makedirs(K, exist_ok=True); N = [f for f in range(0, sure[ad] * FPS, a.atla) if (f // a.atla) % n == i and not os.path.exists(f'{K}/{f:04d}.png')]
        if not N: continue
        poz, S = ac(ad); t0 = time.time()
        for f in N: poz(f / FPS); yaz(S, f'{K}/g{i}.png'); os.replace(f'{K}/g{i}.png', f'{K}/{f:04d}.png')
        print('PLAN', ad, a.parca, len(N), 'kare', round((time.time() - t0) / len(N), 2), 'sn/kare', flush=True)
