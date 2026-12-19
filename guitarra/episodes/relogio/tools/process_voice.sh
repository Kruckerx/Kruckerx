#!/bin/bash
# voz bruta -> voice/final (48k, compressão, loudnorm). Caio mais agudo, Dona Lúcia mais grave.
cd episodes/relogio/voice; mkdir -p final
for f in "$@"; do
  case $f in
    c01) pre="asetrate=24000*1.22,aresample=24000,atempo=0.86,";;
    l01) pre="asetrate=24000*0.93,aresample=24000,atempo=1.07,";;
    *) pre="";;
  esac
  ffmpeg -y -loglevel error -i $f.wav -af "${pre}acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000" -ac 1 final/$f.wav
  echo $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 final/$f.wav)
done
