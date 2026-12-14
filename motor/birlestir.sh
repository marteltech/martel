#!/usr/bin/env bash
# Sessiz video + anlatım + müzik -> cikti/video.mp4
# Kullanım: bash motor/birlestir.sh <bolum_klasoru>
set -euo pipefail
B="$(cd "$1" && pwd)"
ffmpeg -y -v error \
  -i "$B/cikti/video_sessiz.mp4" -i "$B/ses/anlatim.wav" -i "$B/ses/muzik.wav" \
  -filter_complex "\
[1:a]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[n1][n2];\
[2:a]volume=0.55[m];\
[m][n1]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=600[md];\
[n2][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 44100 -movflags +faststart -shortest \
  "$B/cikti/video.mp4"
rm -f "$B/cikti/video_sessiz.mp4"
echo "Hazır: $B/cikti/video.mp4"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$B/cikti/video.mp4"
