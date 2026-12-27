# Burnum Nerede? / Where's My Nose?

**Bölüm:** 3 · **Süre:** 2 dk 2 sn · **Teknik:** 3B kukla animasyonu (Blender Cycles), orkestra müziği · **Tür:** komedi
**Ders:** Paylaşınca yarım havuç da yeter; en güzeli birlikte gülmek. (paylaşmak, dostluk)
**Anlatım:** Konuşmasız ve yazısız. Üç başarısız deneme (muz, trompet, balon) giderek büyür; son şaka başa döner.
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
4. **muz** (8): Muz burun sarkar, Cik'in başına şapka olur.
5. **boru** (10): Trompet burun nefes aldıkça öter; son öttürüşte üstüne kar yığılır.
6. **balon** (16): Balon burun şişer, kafasını uçurur; gövdesi yakalamaya çalışır. Cik patlatır, kafa ters düşer.
7. **ters** (10): Kafasını çevire çevire düzeltir, başı döner, burunsuz kalınca üzülür.
8. **tavsan** (16): Fıstık havucu ısıracakken üzgün Kartopu'yu görür; bir ısırık alır, sonra utanıp havucu götürür.
9. **takma** (10): Yarım havuç burun takılır; kucaklaşma.
10. **son** (18): Hep birlikte dans; Kartopu o kadar güler ki burnu fırlayıp Fıstık'ın yüzüne konar. Hepsi kahkahaya boğulur.

## Yeniden üretim (ücretsiz)

```bash
python3 -m venv /opt/b3d && /opt/b3d/bin/pip install bpy scipy pillow
apt-get install -y fluidsynth musescore-general-soundfont-lossless
bash motor/b3d/cek_hepsi.sh bolumler/003-burnum-nerede 1280 4
/opt/b3d/bin/python bolumler/003-burnum-nerede/ses.py
python3 motor/b3d/kurgu.py bolumler/003-burnum-nerede --kapak son:148
```
