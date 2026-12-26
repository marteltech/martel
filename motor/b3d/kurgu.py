#!/usr/bin/env python3
"""Kareleri kurgular: renk, ışıma, köşe karartma, geçişler, 1080p24 + müzik/efekt -> cikti/video.mp4 ve cikti/kapak.png
  python3 motor/b3d/kurgu.py <bolum> [--kapak plan:kare]"""
import sys, ast, re, subprocess, os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
B = Path(sys.argv[1]).resolve(); K = B / 'cikti'; KP = sys.argv[sys.argv.index('--kapak') + 1] if '--kapak' in sys.argv else None
PL = ast.literal_eval(re.search(r'PLANLAR = (\[.*?\)\])', (B / 'film.py').read_text(encoding='utf-8'), re.S).group(1))
RENK = ('scale=1920:1080:flags=lanczos,format=yuv444p,eq=contrast=1.07:saturation=1.12:brightness=0.02:gamma=1.07,unsharp=5:5:0.45:3:3:0.0,format=gbrp,split[a][b];'   # ışıma RGB'de karışmalı, YUV'da renk mora kayar
        '[b]curves=all=\'0/0 0.62/0 0.85/0.55 1/1\',format=gbrp,scale=480:270,gblur=sigma=11,scale=1920:1080:flags=bicubic,format=gbrp[g];[a][g]blend=all_mode=screen:all_opacity=0.42,format=yuv444p,vignette=PI/9')
def ff(*a): subprocess.run(['ffmpeg', '-y', '-v', 'error', *map(str, a)], check=True)
def plan(q):
    ad, s, ac, kap = q; N = len(list((K / 'kareler' / ad).glob('[0-9]*.png'))); assert N == s * 12, f'{ad}: {N}/{s * 12} kare'
    f = RENK + ',fps=24,tpad=stop_mode=clone:stop_duration=1,noise=alls=3:allf=t' + (f',fade=t=in:st=0:d={ac}' if ac else '') + (f',fade=t=out:st={s - kap}:d={kap}' if kap else '') + ',scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p'
    ff('-framerate', 12, '-i', K / 'kareler' / ad / '%04d.png', '-filter_complex', f, '-frames:v', s * 24, '-c:v', 'libx264', '-preset', 'medium', '-crf', 17, '-threads', 2, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', K / f'p_{ad}.mp4')
with ThreadPoolExecutor(2) as h: list(h.map(plan, PL))
(K / 'liste.txt').write_text(''.join(f"file 'p_{p[0]}.mp4'\n" for p in PL))
ff('-f', 'concat', '-safe', 0, '-i', K / 'liste.txt', '-i', B / 'ses/muzik.wav', '-i', B / 'ses/efekt.wav', '-filter_complex',
   '[2:a]asplit=2[e1][e2];[1:a]volume=0.85[m];[m][e1]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=350[d];[d][e2]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]',
   '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', 44100, '-movflags', '+faststart', '-shortest', K / 'video.mp4')
for p in PL: (K / f'p_{p[0]}.mp4').unlink()
(K / 'liste.txt').unlink()
if KP: a, n = KP.split(':'); ff('-i', K / 'kareler' / a / f'{int(n):04d}.png', '-filter_complex', RENK + ',scale=1280:720', '-frames:v', 1, K / 'kapak.png')
print('Hazır:', K / 'video.mp4')
