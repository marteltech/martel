#!/usr/bin/env python3
"""Finans ve borsa komut satırı aracı (yalnızca Python standart kütüphanesi).

Veri kaynakları:
  - Yahoo Finance grafik API'si (hisse, endeks, döviz, emtia, kripto). BIST hisseleri için `.IS` eki: THYAO.IS
  - TCMB günlük kurlar (today.xml)
  - Yerel CSV (--csv): Tarih,Kapanis sütunları (veya Date,Close). Ağ yoksa bununla çalışır.

Komutlar:
  fiyat SEMBOL...                 Son fiyat ve dönem getirileri
  analiz SEMBOL [--sure 1y]       Teknik analiz: SMA, EMA, RSI, MACD, Bollinger, oynaklık, düşüş, sinyal özeti
  karsilastir S1 S2 ...           Getiri, oynaklık, Sharpe, korelasyon matrisi
  portfoy [--dosya F]             Portföy değeri, kâr/zarar, dağılım, risk
  kur                             TCMB döviz kurları
  hesap faiz|kredi|reel|mevduat|hedef ...   Finansal hesaplayıcılar

Uyarı: Çıktılar eğitim/bilgi amaçlıdır, yatırım tavsiyesi değildir.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import os
import statistics as st
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

KOK = os.path.dirname(os.path.abspath(__file__))
ONBELLEK = os.path.join(KOK, "veri")
UA = {"User-Agent": "Mozilla/5.0 (finans-cli)"}
ISLEM_GUNU = 252

TAKMA_ADLAR = {
    "BIST100": "XU100.IS", "XU100": "XU100.IS", "BIST30": "XU030.IS",
    "SP500": "^GSPC", "S&P500": "^GSPC", "NASDAQ": "^IXIC", "DOW": "^DJI", "DAX": "^GDAXI",
    "USDTRY": "TRY=X", "EURTRY": "EURTRY=X", "GBPTRY": "GBPTRY=X", "EURUSD": "EURUSD=X",
    "ALTIN": "GC=F", "ONS": "GC=F", "GUMUS": "SI=F", "PETROL": "BZ=F", "BRENT": "BZ=F",
    "BTC": "BTC-USD", "ETH": "ETH-USD",
}


# ---------------------------------------------------------------- veri

def sembol_coz(s: str) -> str:
    return TAKMA_ADLAR.get(s.upper(), s.upper() if not s.startswith("^") else s)


def _get(url: str, zaman_asimi=15) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=zaman_asimi) as r:
        return r.read()


def yahoo_gecmis(sembol: str, sure="1y", aralik="1d") -> dict:
    """{'tarih': [...], 'kapanis': [...], 'para': 'USD', 'ad': ...} döndürür; 1 saat önbellekler."""
    os.makedirs(ONBELLEK, exist_ok=True)
    anahtar = f"{sembol}_{sure}_{aralik}".replace("^", "_").replace("=", "_").replace("/", "_")
    yol = os.path.join(ONBELLEK, anahtar + ".json")
    if os.path.exists(yol) and time.time() - os.path.getmtime(yol) < 3600:
        with open(yol) as f:
            return json.load(f)
    url = (f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sembol)}"
           f"?range={sure}&interval={aralik}&includeAdjustedClose=true")
    try:
        ham = json.loads(_get(url))
    except Exception as e:  # noqa: BLE001
        raise SystemExit(
            f"HATA: {sembol} verisi alınamadı ({e}).\n"
            "  - Ağ izni: query1.finance.yahoo.com ortamda açık olmalı.\n"
            "  - Ya da --csv ile yerel veri verin (Tarih,Kapanis).")
    sonuc = ham.get("chart", {}).get("result")
    if not sonuc:
        hata = ham.get("chart", {}).get("error")
        raise SystemExit(f"HATA: {sembol} bulunamadı: {hata}")
    r = sonuc[0]
    meta = r.get("meta", {})
    zamanlar = r.get("timestamp") or []
    gost = r.get("indicators", {})
    kap = (gost.get("adjclose") or [{}])[0].get("adjclose") or gost["quote"][0]["close"]
    tarih, kapanis = [], []
    for t, c in zip(zamanlar, kap):
        if c is None:
            continue
        tarih.append(datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%d"))
        kapanis.append(float(c))
    veri = {"sembol": sembol, "ad": meta.get("longName") or meta.get("shortName") or sembol,
            "para": meta.get("currency", "?"), "borsa": meta.get("exchangeName", "?"),
            "anlik": meta.get("regularMarketPrice"), "tarih": tarih, "kapanis": kapanis}
    with open(yol, "w") as f:
        json.dump(veri, f)
    return veri


def csv_gecmis(yol: str) -> dict:
    tarih, kapanis = [], []
    with open(yol, newline="", encoding="utf-8-sig") as f:
        okuyucu = csv.DictReader(f)
        alanlar = {a.lower(): a for a in okuyucu.fieldnames or []}
        t_al = next((alanlar[k] for k in ("tarih", "date") if k in alanlar), None)
        k_al = next((alanlar[k] for k in ("kapanis", "kapanış", "adj close", "close", "fiyat") if k in alanlar), None)
        if not t_al or not k_al:
            raise SystemExit("HATA: CSV'de Tarih ve Kapanis (ya da Date, Close) sütunları olmalı.")
        for s in okuyucu:
            v = (s[k_al] or "").replace(",", ".").strip()
            if v:
                tarih.append(s[t_al])
                kapanis.append(float(v))
    ad = os.path.splitext(os.path.basename(yol))[0]
    return {"sembol": ad, "ad": ad, "para": "?", "borsa": "CSV", "anlik": kapanis[-1],
            "tarih": tarih, "kapanis": kapanis}


def veri_al(sembol: str, sure: str, csv_yol: str | None = None) -> dict:
    return csv_gecmis(csv_yol) if csv_yol else yahoo_gecmis(sembol_coz(sembol), sure)


def tcmb_kurlar() -> list[dict]:
    try:
        kok = ET.fromstring(_get("https://www.tcmb.gov.tr/kurlar/today.xml"))
    except Exception as e:  # noqa: BLE001
        raise SystemExit(f"HATA: TCMB kurları alınamadı ({e}). Ağ izni: www.tcmb.gov.tr")
    liste = []
    for c in kok.findall("Currency"):
        def al(etiket):
            v = (c.findtext(etiket) or "").strip()
            return float(v) if v else None
        liste.append({"kod": c.get("CurrencyCode"), "ad": c.findtext("Isim"), "birim": int(c.findtext("Unit") or 1),
                      "doviz_alis": al("ForexBuying"), "doviz_satis": al("ForexSelling"),
                      "efektif_alis": al("BanknoteBuying"), "efektif_satis": al("BanknoteSelling")})
    return [{"tarih": kok.get("Tarih")}] + liste


# ---------------------------------------------------------------- göstergeler

def getiriler(f: list[float]) -> list[float]:
    return [f[i] / f[i - 1] - 1 for i in range(1, len(f)) if f[i - 1]]


def sma(f, n):
    return sum(f[-n:]) / n if len(f) >= n else None


def ema_seri(f, n):
    if len(f) < n:
        return []
    k = 2 / (n + 1)
    e = [sum(f[:n]) / n]
    for x in f[n:]:
        e.append(x * k + e[-1] * (1 - k))
    return e


def rsi(f, n=14):
    if len(f) <= n:
        return None
    d = [f[i] - f[i - 1] for i in range(1, len(f))]
    kaz = sum(max(x, 0) for x in d[:n]) / n
    kay = sum(max(-x, 0) for x in d[:n]) / n
    for x in d[n:]:
        kaz = (kaz * (n - 1) + max(x, 0)) / n
        kay = (kay * (n - 1) + max(-x, 0)) / n
    return 100.0 if kay == 0 else 100 - 100 / (1 + kaz / kay)


def macd(f):
    e12, e26 = ema_seri(f, 12), ema_seri(f, 26)
    if not e26:
        return None
    m = [a - b for a, b in zip(e12[len(e12) - len(e26):], e26)]
    sinyal = ema_seri(m, 9)
    if not sinyal:
        return None
    return {"macd": m[-1], "sinyal": sinyal[-1], "histogram": m[-1] - sinyal[-1],
            "onceki_hist": (m[-2] - sinyal[-2]) if len(sinyal) > 1 else None}


def bollinger(f, n=20, k=2):
    if len(f) < n:
        return None
    o = sum(f[-n:]) / n
    s = st.pstdev(f[-n:])
    return {"alt": o - k * s, "orta": o, "ust": o + k * s, "yuzde_b": (f[-1] - (o - k * s)) / (2 * k * s) if s else 0.5}


def max_dusus(f):
    tepe, md = f[0], 0.0
    for x in f:
        tepe = max(tepe, x)
        md = min(md, x / tepe - 1)
    return md


def oynaklik(g):
    return st.stdev(g) * math.sqrt(ISLEM_GUNU) if len(g) > 2 else None


def yillik_getiri(f, gun_sayisi):
    if gun_sayisi < 2 or f[0] <= 0:
        return None
    return (f[-1] / f[0]) ** (ISLEM_GUNU / (gun_sayisi - 1)) - 1


def donem_getiri(f, gun):
    return f[-1] / f[-1 - gun] - 1 if len(f) > gun else None


def korelasyon(a, b):
    n = min(len(a), len(b))
    a, b = a[-n:], b[-n:]
    if n < 3 or st.pstdev(a) == 0 or st.pstdev(b) == 0:
        return None
    ma, mb = st.fmean(a), st.fmean(b)
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (n * st.pstdev(a) * st.pstdev(b))


# ---------------------------------------------------------------- biçim

def yz(x, isaret=True):
    if x is None:
        return "—"
    return f"{x * 100:+.2f}%" if isaret else f"{x * 100:.2f}%"


def sayi(x, ond=2):
    if x is None:
        return "—"
    return f"{x:,.{ond}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def tablo(basliklar, satirlar):
    gen = [max(len(str(h)), *(len(str(s[i])) for s in satirlar)) if satirlar else len(str(h))
           for i, h in enumerate(basliklar)]
    print(" | ".join(str(h).ljust(g) for h, g in zip(basliklar, gen)))
    print("-+-".join("-" * g for g in gen))
    for s in satirlar:
        print(" | ".join(str(v).rjust(g) if i else str(v).ljust(g) for i, (v, g) in enumerate(zip(s, gen))))


UYARI = "\nNot: Bilgi amaçlıdır, yatırım tavsiyesi değildir."


# ---------------------------------------------------------------- komutlar

def k_fiyat(a):
    satirlar = []
    for s in a.semboller:
        v = veri_al(s, "1y")
        f = v["kapanis"]
        son = v.get("anlik") or f[-1]
        ytd = None
        yil = v["tarih"][-1][:4]
        ilk = next((i for i, t in enumerate(v["tarih"]) if t[:4] == yil), None)
        if ilk:
            ytd = f[-1] / f[ilk - 1] - 1
        satirlar.append([v["sembol"], sayi(son), v["para"], yz(donem_getiri(f, 1)), yz(donem_getiri(f, 5)),
                         yz(donem_getiri(f, 21)), yz(ytd), yz(f[-1] / f[0] - 1)])
    tablo(["Sembol", "Son", "Para", "1G", "1H", "1A", "YBB", "1Y"], satirlar)
    print(UYARI)


def analiz_verisi(v):
    f = v["kapanis"]
    g = getiriler(f)
    s20, s50, s200 = sma(f, 20), sma(f, 50), sma(f, 200)
    r = rsi(f)
    m = macd(f)
    b = bollinger(f)
    son = f[-1]
    sinyaller = []
    if s50 and s200:
        sinyaller.append(("Trend (SMA50/200)", "yükseliş (altın kesişim bölgesi)" if s50 > s200 else "düşüş (ölüm kesişimi bölgesi)", 1 if s50 > s200 else -1))
    if s50:
        sinyaller.append(("Fiyat / SMA50", "üstünde" if son > s50 else "altında", 1 if son > s50 else -1))
    if r is not None:
        if r >= 70:
            sinyaller.append(("RSI(14)", f"{r:.1f} aşırı alım", -1))
        elif r <= 30:
            sinyaller.append(("RSI(14)", f"{r:.1f} aşırı satım", 1))
        else:
            sinyaller.append(("RSI(14)", f"{r:.1f} nötr", 0))
    if m:
        kesisim = ""
        if m["onceki_hist"] is not None and (m["onceki_hist"] < 0 <= m["histogram"]):
            kesisim = " (yeni AL kesişimi)"
        elif m["onceki_hist"] is not None and (m["onceki_hist"] > 0 >= m["histogram"]):
            kesisim = " (yeni SAT kesişimi)"
        sinyaller.append(("MACD", ("pozitif" if m["histogram"] > 0 else "negatif") + kesisim, 1 if m["histogram"] > 0 else -1))
    if b:
        durum = "üst bandın üstünde" if son > b["ust"] else "alt bandın altında" if son < b["alt"] else "bant içinde"
        sinyaller.append(("Bollinger(20,2)", f"{durum} (%B {b['yuzde_b']:.2f})", -1 if son > b["ust"] else 1 if son < b["alt"] else 0))
    puan = sum(x[2] for x in sinyaller)
    return {
        "sembol": v["sembol"], "ad": v["ad"], "para": v["para"], "borsa": v["borsa"],
        "baslangic": v["tarih"][0], "bitis": v["tarih"][-1], "gun": len(f), "son": son,
        "en_yuksek": max(f), "en_dusuk": min(f),
        "getiri": {"1G": donem_getiri(f, 1), "1H": donem_getiri(f, 5), "1A": donem_getiri(f, 21),
                   "3A": donem_getiri(f, 63), "6A": donem_getiri(f, 126), "donem": f[-1] / f[0] - 1},
        "yillik_getiri": yillik_getiri(f, len(f)), "yillik_oynaklik": oynaklik(g), "max_dusus": max_dusus(f),
        "sma20": s20, "sma50": s50, "sma200": s200, "rsi14": r, "macd": m, "bollinger": b,
        "sinyaller": [{"gosterge": x[0], "durum": x[1], "yon": x[2]} for x in sinyaller],
        "teknik_puan": puan, "teknik_gorunum": "olumlu" if puan >= 2 else "olumsuz" if puan <= -2 else "kararsız",
    }


def k_analiz(a):
    v = veri_al(a.sembol, a.sure, a.csv)
    d = analiz_verisi(v)
    if a.json:
        print(json.dumps(d, ensure_ascii=False, indent=2))
        return
    print(f"== {d['ad']} ({d['sembol']}, {d['borsa']}, {d['para']}) ==")
    print(f"Dönem: {d['baslangic']} → {d['bitis']} ({d['gun']} işlem günü)")
    print(f"Son: {sayi(d['son'])}   Aralık: {sayi(d['en_dusuk'])} – {sayi(d['en_yuksek'])}\n")
    print("Getiriler: " + "  ".join(f"{k} {yz(x)}" for k, x in d["getiri"].items()))
    print(f"Yıllık getiri {yz(d['yillik_getiri'])} | Yıllık oynaklık {yz(d['yillik_oynaklik'], False)} | "
          f"Maks. düşüş {yz(d['max_dusus'])}\n")
    print(f"SMA20 {sayi(d['sma20'])}  SMA50 {sayi(d['sma50'])}  SMA200 {sayi(d['sma200'])}")
    if d["macd"]:
        print(f"MACD {sayi(d['macd']['macd'], 3)}  Sinyal {sayi(d['macd']['sinyal'], 3)}  Hist {sayi(d['macd']['histogram'], 3)}")
    if d["bollinger"]:
        b = d["bollinger"]
        print(f"Bollinger alt {sayi(b['alt'])}  orta {sayi(b['orta'])}  üst {sayi(b['ust'])}")
    print()
    tablo(["Gösterge", "Durum", "Yön"], [[s["gosterge"], s["durum"], {1: "+", 0: "0", -1: "−"}[s["yon"]]] for s in d["sinyaller"]])
    print(f"\nTeknik görünüm: {d['teknik_gorunum']} (puan {d['teknik_puan']:+d})")
    print(UYARI)


def k_karsilastir(a):
    veriler = [veri_al(s, a.sure) for s in a.semboller]
    # ortak tarihlere hizala
    ortak = set(veriler[0]["tarih"])
    for v in veriler[1:]:
        ortak &= set(v["tarih"])
    ortak = sorted(ortak)
    seriler = {}
    for v in veriler:
        m = dict(zip(v["tarih"], v["kapanis"]))
        seriler[v["sembol"]] = [m[t] for t in ortak]
    rf = a.risksiz
    satirlar, getiri_seri = [], {}
    for s, f in seriler.items():
        g = getiriler(f)
        getiri_seri[s] = g
        yg, yo = yillik_getiri(f, len(f)), oynaklik(g)
        sharpe = (yg - rf) / yo if yg is not None and yo else None
        satirlar.append([s, yz(f[-1] / f[0] - 1), yz(yg), yz(yo, False), sayi(sharpe), yz(max_dusus(f))])
    print(f"Ortak dönem: {ortak[0]} → {ortak[-1]} ({len(ortak)} gün), risksiz oran {yz(rf, False)}\n")
    tablo(["Sembol", "Dönem", "Yıllık", "Oynaklık", "Sharpe", "Maks.Düşüş"], satirlar)
    if len(seriler) > 1:
        print("\nKorelasyon (günlük getiriler):")
        ad = list(seriler)
        tablo([""] + ad, [[x] + [sayi(korelasyon(getiri_seri[x], getiri_seri[y])) for y in ad] for x in ad])
    print(UYARI)


def k_portfoy(a):
    if not os.path.exists(a.dosya):
        raise SystemExit(f"HATA: {a.dosya} yok. Örnek: finans/portfoy.ornek.csv dosyasını kopyalayın.")
    with open(a.dosya, newline="", encoding="utf-8-sig") as f:
        kalemler = [s for s in csv.DictReader(f) if (s.get("sembol") or "").strip() and not s["sembol"].startswith("#")]
    hedef = a.para.upper()
    kur_onbellek = {hedef: 1.0}

    def kur(para):
        if para not in kur_onbellek:
            v = yahoo_gecmis(f"{para}{hedef}=X", "5d")
            kur_onbellek[para] = v.get("anlik") or v["kapanis"][-1]
        return kur_onbellek[para]

    satirlar, toplam_maliyet, toplam_deger, seriler, agirlik = [], 0.0, 0.0, {}, {}
    for k in kalemler:
        sembol = sembol_coz(k["sembol"].strip())
        adet = float(k["adet"].replace(",", "."))
        maliyet = float(k["maliyet"].replace(",", "."))
        v = yahoo_gecmis(sembol, "1y")
        para = (k.get("para") or v["para"] or hedef).upper()
        fiyat = v.get("anlik") or v["kapanis"][-1]
        c = kur(para)
        deger, mal = adet * fiyat * c, adet * maliyet * c
        toplam_deger += deger
        toplam_maliyet += mal
        seriler[sembol] = dict(zip(v["tarih"], v["kapanis"]))
        agirlik[sembol] = deger
        satirlar.append([sembol, sayi(adet, 4).rstrip("0").rstrip(","), sayi(maliyet), sayi(fiyat), para,
                         sayi(deger), sayi(deger - mal), yz(deger / mal - 1 if mal else None)])
    for s in satirlar:
        s.append(yz(agirlik[s[0]] / toplam_deger, False))
    tablo(["Sembol", "Adet", "Maliyet", "Fiyat", "Para", f"Değer({hedef})", "K/Z", "K/Z%", "Ağırlık"], satirlar)
    print(f"\nToplam değer: {sayi(toplam_deger)} {hedef}   Maliyet: {sayi(toplam_maliyet)}   "
          f"K/Z: {sayi(toplam_deger - toplam_maliyet)} ({yz(toplam_deger / toplam_maliyet - 1 if toplam_maliyet else None)})")
    # portföy riski (yerel para getirileri, ağırlıklı)
    ortak = sorted(set.intersection(*(set(m) for m in seriler.values()))) if seriler else []
    if len(ortak) > 30:
        w = {s: agirlik[s] / toplam_deger for s in seriler}
        f_port = [sum(w[s] * seriler[s][t] / seriler[s][ortak[0]] for s in seriler) for t in ortak]
        g = getiriler(f_port)
        print(f"Son 1 yıl (yerel para, mevcut ağırlıklarla): getiri {yz(f_port[-1] / f_port[0] - 1)}, "
              f"oynaklık {yz(oynaklik(g), False)}, maks. düşüş {yz(max_dusus(f_port))}")
        en_buyuk = max(w.values())
        if en_buyuk > 0.35:
            print(f"Yoğunlaşma uyarısı: tek varlık ağırlığı {yz(en_buyuk, False)} (> %35).")
    print(UYARI)


def k_kur(a):
    veri = tcmb_kurlar()
    print(f"TCMB gösterge kurları — {veri[0]['tarih']}\n")
    istenen = {x.upper() for x in a.kodlar} if a.kodlar else {"USD", "EUR", "GBP", "CHF", "JPY", "SAR", "RUB", "CNY"}
    tablo(["Kod", "Birim", "Döviz alış", "Döviz satış", "Efektif alış", "Efektif satış"],
          [[k["kod"], k["birim"], sayi(k["doviz_alis"], 4), sayi(k["doviz_satis"], 4),
            sayi(k["efektif_alis"], 4), sayi(k["efektif_satis"], 4)] for k in veri[1:] if k["kod"] in istenen])


# ---------------------------------------------------------------- hesaplayıcılar

def h_faiz(a):
    """Bileşik faiz + düzenli katkı."""
    r = a.oran / 100 / a.siklik
    n = int(a.yil * a.siklik)
    ana = a.anapara * (1 + r) ** n
    katki = a.katki * (((1 + r) ** n - 1) / r) if r else a.katki * n
    toplam_yatirim = a.anapara + a.katki * n
    print(f"Anapara {sayi(a.anapara)}, yıllık %{a.oran} ({a.siklik}x/yıl), {a.yil} yıl, dönem katkısı {sayi(a.katki)}")
    print(f"Gelecek değer: {sayi(ana + katki)}   Yatırılan: {sayi(toplam_yatirim)}   Kazanç: {sayi(ana + katki - toplam_yatirim)}")
    print(f"Efektif yıllık oran: %{((1 + r) ** a.siklik - 1) * 100:.2f}   72 kuralı ile ikiye katlanma: {72 / a.oran:.1f} yıl")


def h_kredi(a):
    """Eşit taksitli kredi; Türkiye için KKDF/BSMV ekli."""
    vergi = 1 + (a.kkdf + a.bsmv) / 100
    r = a.oran / 100 * vergi  # aylık akdi faiz + vergiler
    n = a.vade
    taksit = a.tutar * r / (1 - (1 + r) ** -n) if r else a.tutar / n
    print(f"Tutar {sayi(a.tutar)}, aylık akdi faiz %{a.oran}, vade {n} ay, KKDF %{a.kkdf}, BSMV %{a.bsmv}")
    print(f"Aylık taksit: {sayi(taksit)}   Toplam geri ödeme: {sayi(taksit * n)}   Toplam faiz+vergi: {sayi(taksit * n - a.tutar)}")
    print(f"Yıllık maliyet (bileşik): %{((1 + r) ** 12 - 1) * 100:.2f}")
    if a.tablo:
        kalan, satir = a.tutar, []
        for i in range(1, n + 1):
            faiz = kalan * a.oran / 100
            vergiler = faiz * (vergi - 1)
            anapara = taksit - faiz - vergiler
            kalan -= anapara
            satir.append([i, sayi(taksit), sayi(anapara), sayi(faiz), sayi(vergiler), sayi(max(kalan, 0))])
        print()
        tablo(["Ay", "Taksit", "Anapara", "Faiz", "Vergi", "Kalan"], satir)


def h_reel(a):
    """Fisher denklemi: reel getiri."""
    reel = (1 + a.nominal / 100) / (1 + a.enflasyon / 100) - 1
    print(f"Nominal %{a.nominal}, enflasyon %{a.enflasyon} → reel getiri {yz(reel)}")
    if a.tutar:
        print(f"{sayi(a.tutar)} bugünkü alım gücüyle dönem sonunda: {sayi(a.tutar * (1 + reel))}")


def h_mevduat(a):
    """Vadeli mevduat: brüt/net faiz (stopaj)."""
    brut = a.tutar * a.oran / 100 * a.gun / 365
    stopaj = brut * a.stopaj / 100
    net = brut - stopaj
    yillik_net = (1 + net / a.tutar) ** (365 / a.gun) - 1
    print(f"{sayi(a.tutar)} TL, yıllık brüt %{a.oran}, {a.gun} gün, stopaj %{a.stopaj}")
    print(f"Brüt faiz {sayi(brut)}  Stopaj {sayi(stopaj)}  Net faiz {sayi(net)}  Vade sonu {sayi(a.tutar + net)}")
    print(f"Aynı vadeyle yenilenirse net efektif yıllık: %{yillik_net * 100:.2f}")


def h_hedef(a):
    """Hedef birikim için gereken aylık katkı."""
    r = a.oran / 100 / 12
    n = int(a.yil * 12)
    kalan = a.hedef - a.mevcut * (1 + r) ** n
    aylik = kalan * r / ((1 + r) ** n - 1) if r else kalan / n
    print(f"Hedef {sayi(a.hedef)}, {a.yil} yıl, yıllık %{a.oran}, mevcut {sayi(a.mevcut)}")
    print(f"Gereken aylık birikim: {sayi(max(aylik, 0))}")


# ---------------------------------------------------------------- arayüz

def main(argv=None):
    p = argparse.ArgumentParser(prog="finans", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    alt = p.add_subparsers(dest="komut", required=True)

    x = alt.add_parser("fiyat", help="Son fiyat ve getiriler")
    x.add_argument("semboller", nargs="+")
    x.set_defaults(f=k_fiyat)

    x = alt.add_parser("analiz", help="Teknik analiz")
    x.add_argument("sembol")
    x.add_argument("--sure", default="1y", help="1mo 3mo 6mo 1y 2y 5y 10y max (vars. 1y)")
    x.add_argument("--csv", help="Yerel veri: Tarih,Kapanis")
    x.add_argument("--json", action="store_true")
    x.set_defaults(f=k_analiz)

    x = alt.add_parser("karsilastir", help="Birden çok varlığı karşılaştır")
    x.add_argument("semboller", nargs="+")
    x.add_argument("--sure", default="1y")
    x.add_argument("--risksiz", type=float, default=0.0, help="Yıllık risksiz oran, ondalık (ör. 0.04)")
    x.set_defaults(f=k_karsilastir)

    x = alt.add_parser("portfoy", help="Portföy değerlemesi")
    x.add_argument("--dosya", default=os.path.join(KOK, "portfoy.csv"))
    x.add_argument("--para", default="TRY", help="Raporlama para birimi (vars. TRY)")
    x.set_defaults(f=k_portfoy)

    x = alt.add_parser("kur", help="TCMB kurları")
    x.add_argument("kodlar", nargs="*")
    x.set_defaults(f=k_kur)

    h = alt.add_parser("hesap", help="Hesaplayıcılar").add_subparsers(dest="tur", required=True)
    y = h.add_parser("faiz", help="Bileşik faiz")
    y.add_argument("--anapara", type=float, required=True)
    y.add_argument("--oran", type=float, required=True, help="Yıllık %")
    y.add_argument("--yil", type=float, required=True)
    y.add_argument("--siklik", type=int, default=12, help="Yılda bileşim sayısı (vars. 12)")
    y.add_argument("--katki", type=float, default=0, help="Her dönem eklenen tutar")
    y.set_defaults(f=h_faiz)
    y = h.add_parser("kredi", help="Kredi taksiti")
    y.add_argument("--tutar", type=float, required=True)
    y.add_argument("--oran", type=float, required=True, help="Aylık akdi faiz %")
    y.add_argument("--vade", type=int, required=True, help="Ay")
    y.add_argument("--kkdf", type=float, default=15, help="% (ihtiyaç kredisi 15, konut 0)")
    y.add_argument("--bsmv", type=float, default=15, help="% (ihtiyaç kredisi 15, konut 0)")
    y.add_argument("--tablo", action="store_true", help="Ödeme planını göster")
    y.set_defaults(f=h_kredi)
    y = h.add_parser("reel", help="Enflasyondan arındırılmış getiri")
    y.add_argument("--nominal", type=float, required=True, help="%")
    y.add_argument("--enflasyon", type=float, required=True, help="%")
    y.add_argument("--tutar", type=float)
    y.set_defaults(f=h_reel)
    y = h.add_parser("mevduat", help="Vadeli mevduat getirisi")
    y.add_argument("--tutar", type=float, required=True)
    y.add_argument("--oran", type=float, required=True, help="Yıllık brüt %")
    y.add_argument("--gun", type=int, default=32)
    y.add_argument("--stopaj", type=float, default=15, help="% (güncel oranı kontrol edin)")
    y.set_defaults(f=h_mevduat)
    y = h.add_parser("hedef", help="Hedef birikim için aylık tutar")
    y.add_argument("--hedef", type=float, required=True)
    y.add_argument("--yil", type=float, required=True)
    y.add_argument("--oran", type=float, default=0, help="Beklenen yıllık getiri %")
    y.add_argument("--mevcut", type=float, default=0)
    y.set_defaults(f=h_hedef)

    a = p.parse_args(argv)
    a.f(a)


if __name__ == "__main__":
    main()
