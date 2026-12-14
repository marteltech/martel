# senaryo.json biçimi

Her bölüm `bolumler/NNN-kisa-ad/senaryo.json` dosyasıyla tanımlanır. Motor yalnızca burada listelenen
değerleri bilir; `node motor/dogrula.js <bolum>` bilinmeyen her değeri hata olarak bildirir.

## Üst düzey alanlar

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `baslik` | evet | Hikâyenin adı (≤ 30 karakter önerilir). Başlık kartında ve kapakta görünür. |
| `bolum_no` | evet | Bölüm numarası (sayı). |
| `ders` | evet | Tek cümlelik ders. Son kartta yazılır ve okunur. |
| `karakterler` | evet | `{ "kimlik": { ... } }` sözlüğü (aşağıda). |
| `sahneler` | evet | 8-14 sahne önerilir. |
| `muzik` | hayır | `neseli` (varsayılan), `sakin` (uyku/masal), `gizemli` (merak). |
| `anlatim_hizi` | hayır | Seslendirme hızı çarpanı. 1.12 varsayılan; büyüdükçe yavaşlar. |
| `kapak_sahne` / `kapak_an` | hayır | Kapak resminde kullanılacak sahne indeksi (0'dan) ve o sahnedeki an (0-1). |
| `kapak_yazisi` | hayır | Kapakta başlık yerine yazılacak kısa metin. |
| `baslik_anlatimi` / `son_anlatimi` | hayır | Açılış ve kapanış cümlelerini özelleştirir. |

## Karakterler

```json
"karakterler": {
  "pamuk": { "tur": "tavsan", "ad": "Pamuk", "aksesuar": "fiyonk", "aksesuar_renk": "#ec407a" },
  "bora":  { "tur": "ayi", "ad": "Bora", "renk": "#7b4a2e", "olcek": 1.0 },
  "ela":   { "tur": "cocuk", "ad": "Ela", "sac_tipi": "atkuyrugu", "sac": "#5d4037", "kiyafet": "#ab47bc", "renk": "#f1c27d" }
}
```

- **tur**: `tavsan, ayi, tilki, kedi, kopek, kirpi, sincap, kaplumbaga, kurbaga, kus, civciv, baykus, fil, cocuk`
- **renk** (gövde), **gobek**: `#rrggbb`. Aynı türden iki karakter varsa renkleriyle ayırın.
- **aksesuar**: `fiyonk, sapka, atki, gozluk, canta` (tek değer ya da liste), **aksesuar_renk**.
- **cocuk** için: `sac_tipi` (`kisa, uzun, atkuyrugu`), `sac`, `kiyafet`, `pantolon`, `renk` (ten).
- **olcek**: karaktere özel boyut çarpanı (varsayılan 1).

## Sahne

```json
{
  "anlatim": "Pamuk sabah erkenden uyandı. Güneş parlıyordu!",
  "arkaplan": "cayir",
  "zaman": "sabah",
  "hava": "",
  "kamera": { "zoom_bas": 1.0, "zoom_bit": 1.12, "odak_x": 0.4, "odak_y": 0.65 },
  "nesneler": [ { "tur": "agac", "x": 0.12, "derinlik": 0.5 }, { "tur": "cicek", "x": 0.8, "derinlik": 0.1, "renk": "#f06292" } ],
  "oyuncular": [
    { "karakter": "pamuk", "x": -0.1, "ifade": "mutlu",
      "hareketler": [ { "tip": "yuru", "x": 0.4, "bas": 0.0, "bit": 0.45 }, { "tip": "zipla", "bas": 0.55, "bit": 0.75, "kez": 2 } ] }
  ]
}
```

- **anlatim**: Anlatıcının bu sahnede okuyacağı metin. Sahne süresi seslendirmeye göre otomatik belirlenir.
  En fazla ~60 kelime. Sayıları yazıyla yazın ("üç elma").
- **arkaplan**: `cayir, orman, bahce, koy, dag, deniz, kar, ev_ici`
- **zaman**: `sabah, gunduz, aksam, gece` (gece ormanda/çayırda ateş böcekleri çıkar)
- **hava**: `""`, `yagmur`, `kar`, `yaprak` (`kar` arka planında kar kendiliğinden yağar)
- **kamera** (isteğe bağlı): sahne boyunca `zoom_bas`'tan `zoom_bit`'e yumuşak yakınlaşma; odak noktası 0-1.
- **tohum** (isteğe bağlı): aynı arka planı farklı yerleşimle görmek için sayı.

### Konumlar

- `x`: 0 = sol kenar, 1 = sağ kenar. Ekran dışından girmek için `-0.15` ya da `1.15`.
- `derinlik`: 0 = ön plan (büyük), 1 = en arka (küçük, yukarıda). Karakterler genelde 0-0.3, ağaçlar 0.3-0.7.
- Aynı derinlikteki karakterler arasında en az **0.15** x farkı bırakın (fil/ayı için 0.2).
- `yukseklik` (oyuncu): yerden yükseklik 0-0.6 (kuşlar için, ör. 0.3 ağaç dalı hizası).
- Nesnelerde `y`: yerden yükseltme (0-1), `olcek`, `katman: "on"` (karakterlerin önünde çizilir).
- Nesnelerde `gorun` (isteğe bağlı, 0-1): nesne sahnenin o anında belirir (ör. ağaçtan düşen ya da sonradan ortaya çıkan bir elma). Verilmezse nesne baştan görünür.

### Nesneler

`agac, elma_agaci, cam, ev, cicek, mantar, kaya, cali, cit, havuc, elma, sepet, bal, fener, kardan_adam, gol, yatak, masa, top, kelebek, yildiz, gokkusagi, kopru`

İpuçları: `gokkusagi` için `derinlik: 1, olcek: 1.4`; `ev_ici` sahnelerinde `yatak, masa, top, sepet` iyi durur;
`kelebek` kendi kendine uçar; `fener` akşam/gece yanar; `yildiz` parlayan sihirli bir yıldızdır.

### Oyuncu alanları

| Alan | Açıklama |
|---|---|
| `karakter` | `karakterler` içindeki kimlik |
| `x`, `derinlik`, `yukseklik`, `olcek` | konum ve boyut |
| `yon` | `sag` / `sol` — başlangıçta baktığı yön. Yürürken yön kendiliğinden döner. |
| `ifade` | `normal, mutlu, uzgun, saskin, korkmus, kizgin, uyuyor` |
| `konusuyor` | `true` ise ağzı sahne boyunca oynar. Bölüm bölüm için `konus` hareketini kullanın. |
| `ucuyor` | kuşlar için kanat çırpma |
| `hareketler` | zaman çizelgesi (aşağıda) |

### Hareketler

`bas` ve `bit` sahne süresinin oranıdır (0 = sahne başı, 1 = sahne sonu).

| tip | Alanlar | Etki |
|---|---|---|
| `yuru` | `x`, (`y`) | hedef x'e yürür |
| `kos` | `x` | koşar (daha hızlı adım) |
| `uc` | `x`, `y` | uçarak gider (`y` = hedef yükseklik) |
| `zipla` | `kez`, `yukseklik` | zıplar |
| `el_salla` | | el/kanat sallar |
| `dans` | | kollarını sallayıp sallanır |
| `kollar_yukari` | | sevinçle kollarını kaldırır |
| `titre` | | korkuyla titrer |
| `gozyasi` | | (ifade `uzgun` iken) gözyaşı |
| `konus` | | bu aralıkta ağzı oynar |
| `ifade` | `ifade` | `bas` anından itibaren ifade değişir |
| `don` | `yon` | `bas` anında döner |
| `gorun` / `kaybol` | | belirerek gelir / silinerek gider |

## Araçlar

```bash
node motor/dogrula.js bolumler/001-ornek                                  # biçim ve süre kontrolü
node motor/render.js  bolumler/001-ornek onizleme                         # her sahnenin başı+sonu, onizleme/kontak.png
node motor/render.js  bolumler/001-ornek onizleme --kareler "2:0.5,son:0.5"
python3 motor/seslendir.py bolumler/001-ornek                             # ses, müzik, zamanlama.json, altyazı
node motor/render.js  bolumler/001-ornek video                            # cikti/video_sessiz.mp4
bash  motor/birlestir.sh bolumler/001-ornek                               # cikti/video.mp4
node motor/render.js  bolumler/001-ornek kapak                            # cikti/kapak.png
```
