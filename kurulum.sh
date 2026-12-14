#!/usr/bin/env bash
# Üretim ortamını hazırlar. Tekrar çalıştırmak güvenlidir.
set -euo pipefail
cd "$(dirname "$0")"
python3 -c "import numpy, scipy" 2>/dev/null || pip install -q numpy scipy
node -e "require('playwright')" 2>/dev/null || { echo "Playwright bulunamadı (npm i -g playwright)"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg bulunamadı"; exit 1; }
python3 motor/yz.py bolumler durum 2>/dev/null | head -3 || true
echo "Kurulum tamam."
