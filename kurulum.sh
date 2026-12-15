#!/usr/bin/env bash
# Üretim ortamını hazırlar. Tekrar çalıştırmak güvenlidir.
set -euo pipefail
cd "$(dirname "$0")"
python3 -c "import numpy, scipy, mido" 2>/dev/null || pip install -q numpy scipy mido
# gerçek çalgı örnekleri (telifsiz FluidR3 GM ses bankası)
{ command -v fluidsynth >/dev/null && [ -f /usr/share/sounds/sf2/FluidR3_GM.sf2 ]; } || apt-get install -y -q fluidsynth fluid-soundfont-gm >/dev/null || echo "fluidsynth kurulamadı: müzik sentezle üretilecek"
node -e "require('playwright')" 2>/dev/null || { echo "Playwright bulunamadı (npm i -g playwright)"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg bulunamadı"; exit 1; }
python3 motor/yz.py bolumler durum 2>/dev/null | head -3 || true
echo "Kurulum tamam."
