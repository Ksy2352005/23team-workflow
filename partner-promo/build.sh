#!/bin/sh
# Final: sh build.sh -> partner-promo-MASTER-HQ.mp4 (drawn at 4K, scaled to 1080x1920 with lanczos, 30 fps, CRF 8, -14 LUFS)
set -e; cd "$(dirname "$0")"; mkdir -p out
LIB=/root/lemo-opuscar node ../tools/master-frames.mjs ${WEB:-flat} --q "${QS:-lang=hu}" --size ${SIZE:-2160x3840} --fps ${FPS:-30} --workers 4 --out out/hq.mkv
ffmpeg -y -loglevel error -i out/hq.mkv -i ${MIX:-out/mix.wav} -filter_complex "[0:v]scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf ${CRF:-8} -tune animation -c:a aac -b:a 320k -movflags +faststart -shortest ${OUT:-partner-promo-MASTER-HQ.mp4}
rm -f out/hq.mkv; ls -la ${OUT:-partner-promo-MASTER-HQ.mp4}
