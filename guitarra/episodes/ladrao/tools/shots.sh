#!/bin/bash
# usage: tools/shots.sh e1 0.5,2,4  -> contact sheet in scratchpad (times absolute)
S=/tmp/claude-0/s/564765472894/scratchpad/ep15
mkdir -p $S
node tools/shoot.mjs "tools/scene.html?s=$1" $S/$1 $2 && python3 - "$1" "$2" <<'P'
import sys;from PIL import Image
S='/tmp/claude-0/s/564765472894/scratchpad/ep15';ts=sys.argv[2].split(',');n=len(ts);cols=min(n,4);rows=(n+cols-1)//cols
sh=Image.new('RGB',(cols*360,rows*640),'white')
for i,t in enumerate(ts): sh.paste(Image.open(f'{S}/{sys.argv[1]}_{t}.png').resize((356,633)),((i%cols)*360,(i//cols)*640))
sh.save(f'{S}/{sys.argv[1]}_sheet.png')
P
