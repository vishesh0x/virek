import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import outline
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FD = os.path.join(ROOT, 'public', 'fonts', 'funnel-display-latin.woff2')
L = dict(bg='#f2f0ea', ink='#15140f', ink3='#6e6a60', acc='#2b35e8', on='#f2f0ea', dot='#8b94ff')
D = dict(bg='#0f0f0d', ink='#eeece5', ink3='#8c887e', acc='#9aa3ff', on='#0f0f0d', dot='#2b35e8')

# ---------- marks on a 32 x 32 grid; each returns inner svg given palette ----------
MARK_INK = '#15140f'
MARK_PAPER = '#f2f0ea'
MARK_ACCENT = '#8b94ff'

def mark_a(p):
    # Split V: two slabs that fit together at the base. Fixed colours in both themes.
    return (f'<rect width="32" height="32" rx="8" fill="{MARK_INK}"/>'
            f'<path d="M5.5 7H12L16.6 25H11.6Z" fill="{MARK_PAPER}"/>'
            f'<path d="M20 7H26.5L20.4 25H15.4L17.9 15.2Z" fill="{MARK_ACCENT}"/>')

def mark_b(p):
    # Notch: a solid block with a V cut out of the top edge. One shape, no inner parts.
    return (f'<path d="M3 3H11L16 18.5L21 3H29V25A4 4 0 0 1 25 29H7A4 4 0 0 1 3 25Z" fill="{p["ink"]}"/>')

def mark_c(p):
    # A lowercase v whose right arm carries the square dot of an i, so the mark reads as 'vi'.
    return (f'<rect width="32" height="32" rx="8" fill="{p["ink"]}"/>'
            f'<path d="M7 12.5H12.6L16 21.8L19.4 12.5H25L19.2 26.5H12.8Z" fill="{p["on"]}"/>'
            f'<rect x="19.4" y="5.5" width="5.6" height="5.6" fill="{p["dot"]}"/>')

MARKS = {'a': mark_a, 'b': mark_b, 'c': mark_c}

def svg(w, h, body, vb=None):
    vb = vb or f'0 0 {w} {h}'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}" fill="none">{body}</svg>'

def mark_svg(k, p, size=32):
    return svg(size, size, MARKS[k](p), '0 0 32 32')

# ---------- wordmarks ----------
def word_a(p, h=40):
    # "Virek" semibold, "Studio" regular in ink 3.
    d1, w1 = outline.text_path('Virek', FD, 620, h, 0, h * 0.8, tracking=-18)
    gap = h * 0.26
    d2, w2 = outline.text_path('Studio', FD, 380, h, w1 + gap, h * 0.8, tracking=-10)
    return f'<path d="{d1}" fill="{p["ink"]}"/><path d="{d2}" fill="{p["ink3"]}"/>', w1 + gap + w2

def word_b(p, h=40):
    # One weight, one colour, tight: "Virek Studio" medium.
    d, w = outline.text_path('Virek Studio', FD, 540, h, 0, h * 0.8, tracking=-22)
    return f'<path d="{d}" fill="{p["ink"]}"/>', w

def word_c_parts(h=40):
    """Lowercase "virek studio". The dot of the i is a square, drawn in the accent colour."""
    size = h * 1.08
    base = h * 0.8
    f = outline.font(FD, 560)
    upm = f['head'].unitsPerEm
    tr = -14 * size / upm
    d1, w1 = outline.text_path('v', FD, 560, size, 0, base, tracking=-14)
    xi = w1 + tr
    di, wi = outline.text_path('\u0131', FD, 560, size, xi, base)
    d3, w3 = outline.text_path('rek', FD, 560, size, xi + wi + tr, base, tracking=-14)
    end1 = xi + wi + tr + w3
    gap = size * 0.24
    d4, w4 = outline.text_path('studio', FD, 380, size, end1 + gap, base, tracking=-8)
    from fontTools.pens.boundsPen import BoundsPen
    gs = f.getGlyphSet(); bp = BoundsPen(gs); gs['dotlessi'].draw(bp)
    x0, _, x1, _ = bp.bounds
    s_ = size / upm
    dot = (x1 - x0) * s_ * 1.25
    cx = xi + (x0 + x1) / 2 * s_
    xh = f['OS/2'].sxHeight * s_
    dy = base - xh - dot - size * 0.075
    return dict(name=f'{d1} {di} {d3}', dot=(round(cx - dot / 2, 2), round(dy, 2), round(dot, 2)),
                studio=d4, width=end1 + gap + w4, height=h)

def word_c(p, h=40):
    w = word_c_parts(h)
    x, y, d = w['dot']
    body = (f'<path d="{w["name"]}" fill="{p["ink"]}"/>'
            f'<rect x="{x}" y="{y}" width="{d}" height="{d}" fill="{p["acc"]}"/>'
            f'<path d="{w["studio"]}" fill="{p["ink3"]}"/>')
    return body, w['width']

WORDS = {'a': word_a, 'b': word_b, 'c': word_c}

def lockup(k, p, h=40, with_mark=True):
    body, w = WORDS[k](p, h)
    if not with_mark:
        return svg(round(w + 2), h, body), w
    m = h * 1.1
    gap = h * 0.34
    my = (h - m) / 2 + h * 0.0
    inner = f'<g transform="translate(0 {my:.2f}) scale({m/32:.4f})">{MARKS[k](p)}</g>'
    inner += f'<g transform="translate({m + gap:.2f} 0)">{body}</g>'
    W = m + gap + w
    return svg(round(W + 2), h, inner), W
