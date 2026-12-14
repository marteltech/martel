#!/usr/bin/env python3
"""Bölümü YouTube'a yükler (YALNIZCA kanal sahibi açıkça isterse çalıştırılır).

Kullanım: python3 motor/yukle.py bolumler/NNN-ad [--gizlilik private|unlisted|public] [--kuru]

Erişim: www.googleapis.com için 'Authorization: Bearer <OAuth erişim belirteci>' ağ sırrı
(kapsam: https://www.googleapis.com/auth/youtube.upload ve youtube). Belirteç ağ vekilinden eklenir;
betik kendi içinde anahtar tutmaz. youtube.md'den başlık, açıklama, etiketler ve çevirileri okur.
"""
import json, os, re, sys, urllib.request, urllib.error

DIL = {'Türkçe': 'tr', 'Español': 'es', 'العربية': 'ar', 'Português': 'pt', 'Français': 'fr',
       'Deutsch': 'de', 'हिन्दी': 'hi', 'Bahasa Indonesia': 'id'}


def ayristir(md):
    baslik = re.search(r'^# (.+)$', md, re.M).group(1).strip()
    acik = re.search(r'## Açıklama[^\n]*\n(.*?)\n## ', md, re.S).group(1).strip()
    etiket = [e.strip() for e in re.search(r'## Etiketler\n(.*?)\n\n', md, re.S).group(1).split(',') if e.strip()]
    yerel = {}
    for blok in re.split(r'\n### ', md.split('## Çeviriler', 1)[1].split('\n## Etiketler')[0])[1:]:
        ad, govde = blok.split('\n', 1)
        kod = DIL.get(ad.strip())
        if not kod:
            continue
        b = re.search(r'^[^\n:：]+ ?[:：] ?(.+)$', govde.strip(), re.M).group(1).strip()
        a = re.split(r'\n[^\n:：]+ ?[:：] ?\n', govde, maxsplit=1)[1].strip()
        yerel[kod] = {'title': b[:100], 'description': a[:5000]}
    return baslik, acik, etiket, yerel


def iste(yontem, url, veri=None, tur='application/json', basliklar=None):
    h = {'Authorization': 'Bearer vekil-ekler'}
    if veri is not None:
        h['Content-Type'] = tur
    h.update(basliklar or {})
    r = urllib.request.Request(url, data=veri, method=yontem, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=600) as y:
            return y.status, dict(y.headers), y.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


def main():
    a = sys.argv[1:]
    bolum = os.path.abspath(a[0])
    gizlilik = a[a.index('--gizlilik') + 1] if '--gizlilik' in a else 'private'
    baslik, acik, etiket, yerel = ayristir(open(os.path.join(bolum, 'youtube.md'), encoding='utf-8').read())
    ek = ['kids cartoon', 'animated story', 'cartoon for kids', 'autumn story', 'çizgi film', 'çocuk hikayeleri',
          'dibujos animados', 'kinder geschichten', 'dessin animé', 'desenho animado']
    etiket += [e for e in ek if e not in etiket]
    while sum(len(e) + (2 if ' ' in e else 0) for e in etiket) + len(etiket) - 1 > 490:
        etiket.pop()
    govde = {
        'snippet': {'title': baslik[:100], 'description': acik, 'tags': etiket, 'categoryId': '1',
                    'defaultLanguage': 'en'},
        'status': {'privacyStatus': gizlilik, 'selfDeclaredMadeForKids': True, 'embeddable': True,
                   'license': 'youtube', 'containsSyntheticMedia': False},
        'localizations': yerel,
    }
    if '--kuru' in a:
        print(json.dumps(govde, ensure_ascii=False, indent=2)); return
    video = os.path.join(bolum, 'cikti', 'video.mp4')
    boyut = os.path.getsize(video)
    q = 'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status,localizations'
    k, h, g = iste('POST', q, json.dumps(govde).encode(), 'application/json; charset=UTF-8',
                   {'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(boyut)})
    yer = {x.lower(): y for x, y in h.items()}.get('location')
    if k != 200 or not yer:
        sys.exit(f'Yükleme başlatılamadı (HTTP {k}): {g[:800].decode(errors="replace")}')
    with open(video, 'rb') as f:
        k, h, g = iste('PUT', yer, f.read(), 'video/mp4')
    if k not in (200, 201):
        sys.exit(f'Video gönderilemedi (HTTP {k}): {g[:800].decode(errors="replace")}')
    v = json.loads(g)
    vid = v['id']
    print('Video yüklendi:', f'https://youtu.be/{vid}', '| gizlilik:', v.get('status', {}).get('privacyStatus'),
          '| durum:', v.get('status', {}).get('uploadStatus'))
    kapak = os.path.join(bolum, 'cikti', 'kapak.png')
    if os.path.exists(kapak):
        k, h, g = iste('POST', f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}',
                       open(kapak, 'rb').read(), 'image/png')
        print('Kapak:', 'ayarlandı' if k == 200 else f'ayarlanamadı (HTTP {k}): {g[:300].decode(errors="replace")}')
    with open(os.path.join(bolum, 'youtube_yukleme.json'), 'w') as f:
        json.dump({'id': vid, 'url': f'https://youtu.be/{vid}', 'gizlilik': gizlilik}, f, indent=2)


if __name__ == '__main__':
    main()
