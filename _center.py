import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import remove, new_session

CANVAS = 640
FILL = 0.72          # figure max dim as fraction of the square crop
ATHRESH = 40
SESSION = new_session("u2net")

def figure_bbox(im):
    """Return (cx, cy, w, h) of the main subject using rembg; fallback to image center."""
    cut = remove(im, session=SESSION)
    a = np.asarray(cut.split()[3])
    m = a > ATHRESH
    m = ndimage.binary_fill_holes(m)
    lbl, n = ndimage.label(m)
    if n == 0:
        return im.width/2, im.height/2, im.width*0.5, im.height*0.5
    H, W = m.shape
    central = np.zeros_like(m); central[int(H*0.15):int(H*0.97), int(W*0.20):int(W*0.80)] = True
    best, bs = 1, -1
    for i in range(1, n+1):
        s = np.count_nonzero((lbl == i) & central)
        if s > bs: bs, best = s, i
    ys, xs = np.where(lbl == best)
    x0, x1, y0, y1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1
    return (x0+x1)/2, (y0+y1)/2, (x1-x0), (y1-y0)

def process(src, dst, fill=FILL):
    im = Image.open(src).convert("RGB")
    cx, cy, w, h = figure_bbox(im)
    side = min(im.width, im.height, max(w, h)/fill)
    side = int(max(1, side))
    x0 = int(min(max(cx - side/2, 0), im.width - side))
    y0 = int(min(max(cy - side/2, 0), im.height - side))
    crop = im.crop((x0, y0, x0+side, y0+side)).resize((CANVAS, CANVAS), Image.LANCZOS)
    crop.save(dst, "WEBP", quality=92, method=6)
    return "ok"

if __name__ == "__main__":
    src_dir, dst_dir = sys.argv[1], sys.argv[2]
    os.makedirs(dst_dir, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src_dir, "*.webp"))):
        name = os.path.basename(f)
        print(name, process(f, os.path.join(dst_dir, name)), flush=True)
