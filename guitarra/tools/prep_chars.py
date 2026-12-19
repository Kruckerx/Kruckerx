# Converts Rocketbox avatars (FBX + TGA) into web-ready assets: FBX + 1024px JPG/PNG textures.
import sys, os, glob, shutil, colorsys
from PIL import Image
import numpy as np
SRC = sys.argv[1]; DST = sys.argv[2]
SIZE = 1024
os.makedirs(DST, exist_ok=True)

def moss_recolor(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); sat = (mx - mn) / np.maximum(mx, 1e-4)
    mask = (r > g * 1.6) & (r > b * 1.6) & (sat > 0.55)
    lum = 0.30 * r + 0.59 * g + 0.11 * b
    # moss green  #5b6b3a scaled by luminance detail
    base = np.array([0.36, 0.42, 0.23]); ref = 0.30 * .72 + 0.59 * .1 + .11 * .1
    out = a.copy()
    k = (lum / max(ref, 1e-3))[..., None] * base
    out[mask] = np.clip(k[mask], 0, 1)
    return Image.fromarray((out * 255).astype(np.uint8))

for d in sorted(glob.glob(os.path.join(SRC, '*', '*'))):
    name = os.path.basename(d)
    exp = os.path.join(d, 'Export')
    if not os.path.isdir(exp):
        continue
    od = os.path.join(DST, name); os.makedirs(od, exist_ok=True)
    fb = os.path.join(exp, name + '_facial.fbx')
    if not os.path.exists(fb): fb = os.path.join(exp, name + '.fbx')
    shutil.copy(fb, os.path.join(od, name + '.fbx'))
    for t in glob.glob(os.path.join(d, 'Textures', '*.tga')):
        tn = os.path.basename(t)[:-4]
        if tn.endswith('_specular'):
            continue
        im = Image.open(t)
        if 'opacity' in tn:
            im.convert('RGBA').resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(od, tn + '.png'), optimize=True)
        else:
            im = im.convert('RGB')
            if name == 'Male_Adult_06' and tn.endswith('body_color'):
                im = moss_recolor(im)
            im.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(od, tn + '.jpg'), quality=88)
    print(name, os.path.basename(fb))
