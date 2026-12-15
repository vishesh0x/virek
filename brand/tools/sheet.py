import sys, os, re
sys.path.insert(0, os.path.dirname(__file__))
from marks import *

def nest(s, x, y, w=None, h=None):
    s = s.replace('<svg ', f'<svg x="{x}" y="{y}" ' + (f'' if w is None else ''), 1)
    if w is not None:
        s = re.sub(r'width="[^"]+" height="[^"]+"', f'width="{w}" height="{h}"', s, count=1)
    return s

def sheet(keys, path, scale=1):
    W, rowH = 1500, 300
    H = rowH * len(keys) + 20
    parts = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    for r, k in enumerate(keys):
        y0 = 10 + r * rowH
        parts.append(f'<rect x="10" y="{y0}" width="700" height="{rowH-10}" fill="{L["bg"]}"/>')
        parts.append(f'<rect x="720" y="{y0}" width="770" height="{rowH-10}" fill="{D["bg"]}"/>')
        s, w = lockup(k, L, 44)
        parts.append(nest(s, 40, y0 + 40))
        s, w = lockup(k, D, 44)
        parts.append(nest(s, 750, y0 + 40))
        x = 40
        for sz in (16, 24, 32, 64, 128):
            parts.append(nest(mark_svg(k, L), x, y0 + 130, sz, sz)); x += sz + 24
        x = 750
        for sz in (16, 24, 32, 64, 128):
            parts.append(nest(mark_svg(k, D), x, y0 + 130, sz, sz)); x += sz + 24
        parts.append(f'<text x="20" y="{y0+24}" font-family="sans-serif" font-size="16" fill="#555">{k.upper()}</text>')
    open(path, 'w').write(svg(W, H, ''.join(parts)))

if __name__ == '__main__':
    sheet(list(sys.argv[1]), sys.argv[2])
