#!/bin/bash
# voz bruta -> assets/voice (48k, compressão, loudnorm). Davi (criança) mais agudo, dona Cida levemente grave.
cd "$(dirname "$0")/.."
for f in "$@"; do
  case $f in
    d0*) pre="asetrate=24000*1.2,aresample=24000,atempo=0.92,";;
    c0*) pre="asetrate=24000*0.93,aresample=24000,atempo=1.04,";;
    *) pre="";;
  esac
  ffmpeg -y -loglevel error -i voice/$f.wav -af "${pre}acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000" -ac 1 assets/voice/$f.wav
  echo $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 assets/voice/$f.wav)
done
