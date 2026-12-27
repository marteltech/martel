# Burnum Nerede? / Where's My Nose?

**Bölüm:** 3 · **Süre:** 5 dk · **Teknik:** 3B kukla animasyonu (Blender Cycles), orkestra müziği · **Tür:** komedi
**Ders:** Paylaşınca yarım havuç da yeter; en güzeli birlikte gülmek. (paylaşmak, dostluk)
**Anlatım:** Konuşmasız ve yazısız. Her biri öncekinden saçma altı yeni burun (muz, buz, trompet, çan, kuş, balon); arada tavşanın bir türlü yiyemediği havuç. Barışınca birlikte oyun; son şaka başa döner.
**Fikir:** Kanal sahibinden: "burnu düşen kardan adam, mizah olsun."

## Karakterler

| Ad (TR / EN) | Görünüş | Kişilik | Çalgısı |
|---|---|---|---|
| Kartopu / Snowy | Mavi bereli, çizgili atkılı, kırmızı eldivenli kardan adam | Neşeli, telaşlı, saf | Klarnet |
| Fıstık / Peanut | Kahverengi, iri dişli tavşan | Obur ama iyi kalpli | Obua |
| Cik / Chip | Kızılgerdan kuşu | Meraklı, şakacı; muzu şapka yapar | Pikolo |

## Sahneler (1 ölçü = 2 sn)

1. **acilis** (12 sn): Kartopu dans eder; Cik burnuna konar.
2. **dusus** (12): Burun her zıplayışta biraz sarkar, "pop" diye düşer. Kartopu yüzünü yoklar, çığlık atar.
3. **yuvar** (10): Havuç yokuşta yuvarlanır, kartopu olur, ağaca çarpar, tavşan yuvasına saplanır; Fıstık kapıp kaçar.
4. **ara** (12): Sandığı karıştırır, şapkasını kaldırır: altında minik bir şapka daha var. Cik izi gösterir.
5. **iz** (20): "Arkanda!" oyunu: Kartopu her döndüğünde Fıstık saklanır; sonunda kar yığını kılığına girer.
6. **muz** (8): Muz burun sarkar, Cik'in başına şapka olur.
7. **buz** (12): Buz sarkıtı burun güneşte damla damla erir.
8. **boru** (10): Trompet burun nefes aldıkça öter; son öttürüşte üstüne kar yığılır.
9. **kovuk** (12): Fıstık havucu üç kez ısıracak olur: ses, kar topağı, sonra havuç deliğe kaçar.
10. **can** (16): Çan burun hiç susmaz; silkeleyince uçar, Cik'e miğfer olur.
11. **kusburun** (20): Cik "burun ben olayım" der, düet yaparlar; tüyü gıdıklar, büyük hapşırık onu kara saplar.
12. **balon** (16): Balon burun şişer, kafasını uçurur; Cik patlatır, kafa ters düşer.
13. **ters** (10): Kafasını çevire çevire düzeltir, başı döner, burunsuz kalınca üzülür.
14. **tavsan** (16): Fıstık üzgün Kartopu'yu görür; bir ısırık alır, sonra utanıp havucu götürür.
15. **takma** (10): Yarım havuç burun takılır; kucaklaşma.
16. **yedek** (16): Fıstık acıkır; Kartopu sandıktan kocaman bir havuç çıkarır. Demek baştan beri oradaymış! Cik düşüp bayılır (şaka), havuç Fıstık'ın olur.
17. **kizak** (22): Üçü birlikte kızakla kayar, kar yığınına dalar; şapka Fıstık'ta çıkar.
18. **kartopu** (16): Her kartopunda şişen Kartopu sonunda "puf" diye patlar, herkes kar olur.
19. **kartavsan** (20): Kardan tavşan yaparlar; arkaları dönükken göz kırpar.
20. **son** (18): Dans; Kartopu o kadar güler ki burnu fırlayıp Fıstık'ın yüzüne konar.
21. **bis** (12): Kartopu uyurken Fıstık burnuna yaklaşır... ısırmaz, öper.

## Yeniden üretim (ücretsiz)

```bash
python3 -m venv /opt/b3d && /opt/b3d/bin/pip install bpy scipy pillow
apt-get install -y fluidsynth musescore-general-soundfont-lossless
bash motor/b3d/cek_hepsi.sh bolumler/003-burnum-nerede 1280 4
/opt/b3d/bin/python bolumler/003-burnum-nerede/ses.py
python3 motor/b3d/kurgu.py bolumler/003-burnum-nerede --kapak son:148
```
