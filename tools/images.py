#!/usr/bin/env python3
"""Makes a small .webp next to every .jpg/.png in assets (skips the ones already made).
Pages use the .webp; the original stays as the source.
    python3 tools/images.py [sizes.json]     sizes.json: {"assets/x.jpg": [w, h, biggest share shown]}
"""
import glob, io, json, os, sys
from PIL import Image, ImageCms, ImageOps
SKIP = {'assets/share.jpg', 'assets/icon-96.png', 'assets/apple-touch-icon.png', 'assets/logo-square.png'}
SIZES = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
a = b = 0
for f in sorted(glob.glob('assets/**/*.jpg', recursive=True) + glob.glob('assets/**/*.png', recursive=True)):
    out = f[:-4] + '.webp'
    if f in SKIP or os.path.exists(out): continue
    im = ImageOps.exif_transpose(Image.open(f)); icc = im.info.get('icc_profile')
    alpha = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 255
    im = im.convert('RGBA' if alpha else 'RGB')
    if icc:
        try: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode=im.mode)
        except Exception as e: print('profile', f, e)
    share = SIZES.get(f, [0, 0, 0])[2]
    # twice the biggest size it is shown at (sharp on phones and Macs), never bigger than the original
    k = min(1, share * 2 if share else 1, 1800 / im.width if im.width > im.height * .6 else 1)
    if k < .95: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im.save(out, quality=82, method=6)
    if f.endswith('.png'):
        t = io.BytesIO(); im.save(t, 'WEBP', lossless=True, method=6)
        if t.tell() < os.path.getsize(out) * 1.15: open(out, 'wb').write(t.getvalue())
    a += os.path.getsize(f); b += os.path.getsize(out)
    if os.path.getsize(out) > os.path.getsize(f): print('bigger', f, os.path.getsize(f), os.path.getsize(out))
print(f'{a/1e6:.1f} MB -> {b/1e6:.1f} MB')
