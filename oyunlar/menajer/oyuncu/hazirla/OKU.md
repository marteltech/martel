# Oyuncu verisini yeniden üretmek

Gerekenler: Python 3.13, `bpy` 5.3, `numpy`, `scipy`, `pillow`; `microsoft-rocketbox` deposunun `Assets/` klasörü (R) ve CMU kayıtlarının BVH dosyaları (`10_06.bvh`, `11_01.bvh`). O: ara dosyalar için boş klasör.

```bash
python -I govde.py R O Professions/Sports_Male_02 Adults/Male_Adult_01 ... # paket.py YUZ listesindeki 24 model
python hareket.py R O . 10_06.bvh 11_01.bvh
python harita.py O R/Avatars/Professions/Sports_Male_02/Textures/m301_body_color.tga
python paket.py O R ..
```

- `govde.py`: modellerin başını ve saçını (Sports_Male_02'nin gövdesini de) ortak 22 kemiğe indirir, parmakları gevşek kapatır, üç ayrıntı düzeyi çıkarır.
- `hareket.py`: yürüme, koşma, sevinç kayıtlarını ve CMU şutlarını aynı iskelete çevirir. Döngüler sol ayağın en önde olduğu ana göre hizalanır.
- `harita.py`: gövde dokusundaki her noktanın vücutta nereye düştüğünü bulur.
- `paket.py`: özgün dokudaki uydurma reklam, yazı, numara ve armayı siler; kumaş gölgesini kırışık haritasından yeniden kurar, forma bölgelerini ayırır, yakanın içini kapatan boyun halkasını ekler, `oyuncu.json` ve `.webp` dosyalarını yazar.
