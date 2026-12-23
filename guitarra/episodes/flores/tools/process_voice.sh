#!/bin/bash
# voz bruta (Gemini TTS) -> assets/voice: apara silêncio nas pontas, compressão leve, loudnorm, 48k. Sem alterar o timbre.
cd "$(dirname "$0")/.."
for f in "$@"; do
  ffmpeg -nostdin -y -loglevel error -i voice/$f.wav -af "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000" -ac 1 assets/voice/$f.wav
  echo $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 assets/voice/$f.wav)
done
