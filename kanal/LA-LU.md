# La & Lu – Little Explorers (dizi kılavuzu)

2-6 yaş için, **sesli anlatımı, konuşması ve yazısı olmayan**, müzikle anlatılan eğitici eğlence dizisi.
Her bölüm yeni bir macera ve **tek bir öğretici kavram** (şekiller, renkler, sayma, eşleştirme, büyük-küçük, basit problem çözme).
Önce eğlence gelir, eğitim maceranın içine doğal biçimde yerleşir.

## Biçim

| | |
|---|---|
| Süre | ~7 dk (`"hedef_dk": 7`), 20-24 sahne |
| Görüntü | 16:9, 4K (`node motor/render.js B video --4k`) |
| Ses | İnsan sesi **yok**: konuşma, anlatıcı, şarkı, sözler, mırıltı yok (`"mirilti": false`). Altyazı/yazı yok. |
| Müzik | Özgün enstrümantal çocuk orkestrası: marimba/ksilofon, piyano, flüt, hafif perküsyon, çanlar. Dizinin motifi `"seri": "lalu"` ile her bölümde aynıdır. |
| Açılış | Sabit dizi açılışı: gökkuşağı belirir, La ve Lu pırıltıyla çıkar, Lu zıplar, ikisi el sallar. |
| Kapanış | Son sahnenin hâli; ikisi el sallar, kalpler ve pırıltılar. |

## Karakterler (hiçbir bölümde değişmez)

Karakterler programla çizilir (`motor/cizim.js` → `zurafaGovde`, `flamingoGovde`); renk, yüz, oran ve göz tasarımı koddadır,
bu yüzden her sahnede birebir aynıdır. Senaryoya **aynen** kopyalayın, renk/aksesuar değiştirmeyin:

```json
"karakterler": {
  "la": { "tur": "zurafa",   "ad": "La", "ad_en": "La", "aksesuar": ["atki", "canta"], "aksesuar_renk": "#e53935", "canta_renk": "#2f78c4" },
  "lu": { "tur": "flamingo", "ad": "Lu", "ad_en": "Lu", "aksesuar": ["sapka"], "aksesuar_renk": "#8e44c9" }
}
```

### La – zürafa
- Sarı (#f7c234), kahverengi benekli, krem ağız ve karın, uzun zarif boyun, kahverengi yeleli; iki boynuzcuk, pembe içli kulaklar.
- Kirpikli, iri, parlak kahverengi gözler; sıcak gülümseme. Kırmızı atkı, sarı yıldızlı mavi sırt çantası.
- **Kişilik:** meraklı, düşünceli, nazik, maceracı. Keşfederek öğrenir.
- **Beden dili:** düşünürken `balon: soru` / `ampul`, bulduğunu `isaret_et`, sakin `evet`.
- **Yeteneği:** uzun boynu ve boyu; yüksekteki şeylere uzanır (ağaç dalı, yüksek raf).

### Lu – flamingo
- Pembe (#f77fae) yumuşak tüylü, kıvrık S boyunlu, uzun pembe bacaklı; ucu siyah kıvrık gaga.
- Kirpikli, iri, parlak gözler. Mor bantlı, mor çiçekli hasır şapka. Dururken tek ayak üstünde durur.
- **Kişilik:** enerjik, komik, neşeli, maceracı. Dans etmeyi, zıplamayı, oyunu sever.
- **Beden dili:** `dans`, `zipla`, `kollar_yukari` (kanat açar), `gul`; aceleci olduğu için sık sık komik hatalar yapar.

### Birlikte
Lu hızlı dener ve yanılır, La düşünür ve yol gösterir; sonunda **birlikte** çözer ve dans ederek kutlarlar.
Hiçbir zaman kavga, korku, tehlike yok.

## Eğitim yaklaşımı (sözsüz)

- **Tek kavram**, üç kez tekrarlanan yapı: *keşif → deneme/hata → doğru çözüm → kutlama*.
  Her tekrarda aynı müzik ipucu ve aynı jest (ör. doğru eşleşmede `sihir` + `zipla` + `kutlama`).
- **Hata gösterimi:** yanlış parça → `hayir` (inen tahta sesi), komik `boing`, kısa şaşkınlık; asla üzücü uzun sahne değil.
- **Görsel ipucu:** balonlarda aranan şekil/nesne; kamera yakınlaşması; ışıldayan hedef (`parla`).
- **Tekrar/eşleştirme oyunu:** bölüm sonuna doğru kavram, günlük nesnelerle yeniden gösterilir (güneş = daire, pencere = kare, çatı = üçgen).
- Yavaş kurgu: her yeni fikir için en az 5-6 sn, önemli balon en az 2 sn ekranda. Hızlı ve karışık kesme yok.

## Müzik duyguları

`gizemli` keşif · `komik` hata ve şakalar · `heyecanli` arama/koşma · `kutlama` başarı ve dans · `neseli` yolculuk · `sakin` mutlu son.
Efektler: `sihir` (dönüşüm), `parilti`, `zil`, `su`, `kanat`, `boing`, `pop`, ayak sesleri (otomatik). Ses efektleri görüntüyü bastırmaz.

## Bölümler

| No | Başlık | Kavram |
|---|---|---|
| 002 | La & Lu ve Sihirli Şekil Kapısı / La & Lu and the Magic Shape Gate | Daire, kare, üçgen |
