#!/bin/sh
# Final: sh build.sh -> ../gyros-stalls-MASTER-HQ.mp4 (drawn at 4K, scaled down, CRF 8, the reference's own audio at -14 LUFS; exact-remake rule)
set -e; cd "$(dirname "$0")"; mkdir -p out
LIB=/root/lemo-opuscar node ../../tools/master-frames.mjs . --size 2160x3840 --fps 24 --workers 4 --out out/hu.mkv
ffmpeg -y -loglevel error -i out/hu.mkv -i ../refs/reference-audio.wav -filter_complex "[0:v]scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 8 -tune animation -c:a aac -b:a 320k -movflags +faststart -shortest ../gyros-stalls-MASTER-HQ.mp4
rm -f out/hu.mkv; ls -la ../gyros-stalls-MASTER-HQ.mp4
