"""Oyunu tek HTML dosyasında toplar: python3 tek-dosya.py cikti.html (yazı tipleri için internet gerekir)"""
import re, sys, base64, urllib.request
oku = lambda f: open(f, encoding='utf-8').read()
def al(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'})).read()
h = oku('index.html')
m = re.search(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', h)
css = al(m[1].replace('&amp;', '&')).decode()
css = ''.join(b for ad, b in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', css, re.S) if ad in ('latin', 'latin-ext'))
css = re.sub(r'url\((https:[^)]+)\)', lambda u: 'url(data:font/woff2;base64,' + base64.b64encode(al(u[1])).decode() + ')', css)
h = h.replace(m[0], '<style>' + css + '</style>')
def js(m):
    s = oku(m[1])
    if m[1] == 'saha3.js':
        a = "s.src = 'three.min.js';"; b = 'document.head.append(s); }'
        assert s.count(a) == 1 and s.count(b) == 1
        s = s.replace(a, "s.textContent = document.getElementById('uc-kod').textContent;").replace(b, "document.head.append(s); durum = typeof THREE === 'object' ? 2 : -1; }")
    assert '</script' not in s
    return '<script>' + s + '</script>'
h = re.sub(r'<script src="([\w-]+\.js)"></script>', js, h)
uc = oku('three.min.js'); assert '</script' not in uc
paket = ''.join('<script type="text/plain" id="sp-' + p + '">' + oku('ses-' + p + '-paket.js') + '</script>\n' for p in ('mac', 'menu'))
i = h.index('<script>'); h = h[:i] + paket + '<script type="text/plain" id="uc-kod">' + uc + '</script>\n' + h[i:]
assert 'src="' not in h.split('id="uc-kod"')[0]
open(sys.argv[1], 'w', encoding='utf-8').write(h)
