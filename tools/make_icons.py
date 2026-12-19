"""Draws the home-screen icons (a cat puzzle piece) into icons/. Run: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'icons'
SS = 4  # draw big, shrink for smooth edges
OL = (74, 58, 58)


def cat(d, cx, cy, k):
    """Cat face centred at (cx, cy); k = size factor (1 = face 400 px wide on a 1024 canvas)."""
    def e(x, y, rx, ry, fill, w=0):
        d.ellipse([cx + (x - rx) * k, cy + (y - ry) * k, cx + (x + rx) * k, cy + (y + ry) * k], fill=fill,
                  outline=OL if w else None, width=int(w * k))
    def poly(pts, fill, w=0):
        p = [(cx + x * k, cy + y * k) for x, y in pts]
        d.polygon(p, fill=fill)
        if w:
            d.line(p + [p[0]], fill=OL, width=int(w * k), joint='curve')
    poly([(-190, -60), (-170, -260), (-40, -150)], (246, 160, 77), 14)
    poly([(190, -60), (170, -260), (40, -150)], (246, 160, 77), 14)
    poly([(-160, -95), (-150, -205), (-75, -150)], (255, 179, 192))
    poly([(160, -95), (150, -205), (75, -150)], (255, 179, 192))
    e(0, 0, 230, 200, (246, 160, 77), 14)
    for x in (-32, 0, 32):
        d.line([cx + x * k, cy - 190 * k, cx + x * 0.8 * k, cy - 120 * k], fill=(217, 118, 42), width=int(18 * k))
    e(0, 85, 100, 68, (255, 227, 194))
    for s in (-1, 1):
        e(s * 85, -10, 30, 40, (43, 35, 48))
        e(s * 85 + 10, -25, 11, 11, (255, 255, 255))
        e(s * 150, 70, 38, 22, (255, 143, 163))
    poly([(-22, 45), (22, 45), (0, 70)], (255, 111, 145))
    d.arc([cx - 50 * k, cy + 40 * k, cx + 2 * k, cy + 100 * k], 20, 160, fill=OL, width=int(9 * k))
    d.arc([cx - 2 * k, cy + 40 * k, cx + 50 * k, cy + 100 * k], 20, 160, fill=OL, width=int(9 * k))


def icon(size, maskable=False):
    n = size * SS
    im = Image.new('RGB', (n, n), (189, 230, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([0, n * 0.74, n, n], fill=(142, 212, 107))
    d.ellipse([n * 0.06, n * 0.06, n * 0.24, n * 0.24], fill=(255, 216, 77))
    cat(d, n * 0.5, n * 0.57, n / 1024 * (1.0 if maskable else 1.3))
    return im.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
icon(192).save(OUT / 'icon-192.png')
icon(512).save(OUT / 'icon-512.png')
icon(180).save(OUT / 'apple-touch-icon.png')
icon(512, maskable=True).save(OUT / 'icon-maskable-512.png')
print('icons written to', OUT)
