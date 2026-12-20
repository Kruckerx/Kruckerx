#!/bin/bash
# voz bruta -> assets/voice (48k, compressão, loudnorm). Lia (criança) mais aguda, avó mais grave.
cd "$(dirname "$0")/.."
for f in "$@"; do
  case $f in
    d0*) pre="asetrate=24000*1.16,aresample=24000,atempo=0.9,";;
    a0*) pre="asetrate=24000*0.9,aresample=24000,atempo=1.04,";;
    v0*) pre="asetrate=24000*1.02,aresample=24000,";;
    *) pre="";;
  esac
  ffmpeg -y -loglevel error -i voice/$f.wav -af "${pre}acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000" -ac 1 assets/voice/$f.wav
  echo $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 assets/voice/$f.wav)
done
