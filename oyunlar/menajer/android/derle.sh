#!/bin/bash
# Android uygulamasını derler: SDK=<android sdk> ANAHTAR=<imza.jks> SIFRE=<parola> bash derle.sh cikti.apk [debug]
# Gerekenler: SDK içinde android-35 (platform) ve android-15 (derleme araçları). İmza anahtarı depoya konmaz.
set -e
cd "$(dirname "$0")"; C=$(realpath -m "$1"); P=$SDK/android-35/android.jar; BT=$SDK/android-15; T=$(mktemp -d)
# İç sürüm kodu hep artmalı, yoksa telefon güncellemeyi reddeder. Deneme sürümleri 601'e kadar gitti; yayın sürümü 1.0 = 700, 1.1 = 701.
SUR=$(grep -o "SURUM = '[0-9.]*" ../ayarlar.js | grep -o '[0-9.]*$'); KOD=$(echo "$SUR" | awk -F. '{print 600+$1*100+$2}')
mkdir -p $T/{assets,sinif,dex,r}; (cd .. && python3 tek-dosya.py $T/assets/oyun.html)
# Yüksek çözünürlüklü varlıklar ayrı dosyalar olarak pakete girer; dizindeki her dosya bulunmalı ve boyu tutmalı, toplam 200 MB'ı geçmemeli
mkdir $T/assets/{varlik,oyuncu}; cp ../varlik/*.webp $T/assets/varlik/; cp ../oyuncu/{oyuncu.json,*.webp,KAYNAKLAR.md} $T/assets/oyuncu/; [ $(ls $T/assets/oyuncu/bas*_renk.webp | wc -l) = 24 ]
python3 - ../varlik-liste.js $T/assets/varlik <<'P'
import sys, json, os
D = json.loads(open(sys.argv[1], encoding='utf-8').read().split('VARLIK = ', 1)[1].rstrip().rstrip(';')); F = {f[:-5]: os.path.getsize(sys.argv[2] + '/' + f) for f in os.listdir(sys.argv[2])}
kot = [a for a in D if F.get(a) != D[a]['b']] + [a for a in F if a not in D]; top = sum(F.values()) + sum(os.path.getsize('../oyuncu/' + f) for f in os.listdir('../oyuncu') if os.path.isfile('../oyuncu/' + f))
print(f'{len(F)} varlık, {top / 1e6:.1f} MB'); sys.exit('Eksik, fazla ya da farklı varlık: ' + ', '.join(kot) if kot else 'Varlıklar 200 MB sınırını aşıyor' if top > 200e6 else 0)
P
$BT/aapt2 compile --dir res -o $T/res.zip
$BT/aapt2 link -o $T/a.apk -I $P --manifest AndroidManifest.xml --java $T/r -A $T/assets -0 webp --min-sdk-version 26 --target-sdk-version 34 --version-code $KOD --version-name $SUR ${2:+--debug-mode} $T/res.zip
javac -nowarn --release 11 -cp $P -d $T/sinif $(find java $T/r -name '*.java')
$BT/d8 --release --min-api 26 --lib $P --output $T/dex $(find $T/sinif -name '*.class')
(cd $T/dex && zip -q ../a.apk classes.dex); $BT/zipalign -f 4 $T/a.apk $T/b.apk
SIFRE=$SIFRE $BT/apksigner sign --ks "$ANAHTAR" --ks-pass env:SIFRE --out "$C" $T/b.apk
rm -rf "$T"; echo "$C sürüm $SUR ($KOD)"
