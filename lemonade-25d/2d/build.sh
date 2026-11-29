#!/bin/sh
# Renders the 2.5D lemonade story: sh build.sh (drawn at 4K and scaled down, CRF 10, -14 LUFS) -> ../lemonade-25d-MASTER-HQ.mp4
# Needs the plates (../3d/plate.py ALL) and the sound mix ../out/mix.wav (python3 ../mix.py).
set -e; cd "$(dirname "$0")"; mkdir -p out
LIB=/root/lemo-opuscar node ../../tools/master-frames.mjs . --size ${SIZE:-2160x3840} --fps 24 --workers 4 --out out/hu.mkv
ffmpeg -y -loglevel error -i out/hu.mkv -i ../out/mix.wav -filter_complex "[0:v]scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf ${CRF:-10} -tune animation -c:a aac -b:a 320k -movflags +faststart -shortest ../${OUT:-lemonade-25d-MASTER-HQ.mp4}
rm -f out/hu.mkv; ls -la ../${OUT:-lemonade-25d-MASTER-HQ.mp4}
