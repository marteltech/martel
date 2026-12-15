#!/usr/bin/env bash
# Sessiz video + müzik + efektler -> cikti/video.mp4
# Kullanım: bash motor/birlestir.sh <bolum_klasoru>
set -euo pipefail
B="$(cd "$1" && pwd)"
ffmpeg -y -v error \
  -i "$B/cikti/video_sessiz.mp4" -i "$B/ses/muzik.wav" -i "$B/ses/efekt.wav" \
  -filter_complex "\
[2:a]lowpass=f=15000,asplit=2[e1][e2];\
[1:a]volume=0.8[m];\
[m][e1]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[md];\
[md][e2]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,lowpass=f=16000,alimiter=limit=0.8:level=false,aresample=44100[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 44100 -movflags +faststart -shortest \
  "$B/cikti/video.mp4"
rm -f "$B/cikti/video_sessiz.mp4"
echo "Hazır: $B/cikti/video.mp4"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$B/cikti/video.mp4"
