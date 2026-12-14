#!/usr/bin/env bash
# Üretim ortamını hazırlar: Piper (Türkçe seslendirme) ve ses modeli. Tekrar çalıştırmak güvenlidir.
set -euo pipefail
cd "$(dirname "$0")"
python3 -c "import piper, numpy" 2>/dev/null || pip install -q piper-tts numpy
mkdir -p sesler
URL=https://huggingface.co/rhasspy/piper-voices/resolve/main/tr/tr_TR/dfki/medium
for f in tr_TR-dfki-medium.onnx tr_TR-dfki-medium.onnx.json; do
  [ -s "sesler/$f" ] || curl -sSfL -o "sesler/$f" "$URL/$f"
done
node -e "require('playwright')" 2>/dev/null || { echo "Playwright bulunamadı (npm i -g playwright)"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg bulunamadı"; exit 1; }
echo "Kurulum tamam."
