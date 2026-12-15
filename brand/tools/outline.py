"""Outline text from a variable font into SVG path data. Usage as a module."""
import functools
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

@functools.lru_cache(None)
def font(path, wght):
    f = TTFont(path)
    if 'fvar' in f:
        f = instancer.instantiateVariableFont(f, {'wght': wght})
    return f

def kern_table(f):
    """Collect simple pair kerning (format 1 pair pos) from GPOS."""
    pairs = {}
    if 'GPOS' not in f: return pairs
    gpos = f['GPOS'].table
    for lookup in gpos.LookupList.Lookup:
        subs = lookup.SubTable
        for st in subs:
            if lookup.LookupType == 9: st = st.ExtSubTable
            if getattr(st, 'LookupType', 2) != 2 and lookup.LookupType not in (2, 9): continue
            if not hasattr(st, 'Format'): continue
            if st.Format == 1:
                firsts = st.Coverage.glyphs
                for i, ps in enumerate(st.PairSet):
                    for rec in ps.PairValueRecord:
                        v = rec.Value1.XAdvance if rec.Value1 and hasattr(rec.Value1, 'XAdvance') else 0
                        if v: pairs.setdefault((firsts[i], rec.SecondGlyph), v)
            elif st.Format == 2:
                firsts = st.Coverage.glyphs
                cd1 = st.ClassDef1.classDefs; cd2 = st.ClassDef2.classDefs
                for g1 in firsts:
                    c1 = cd1.get(g1, 0)
                    row = st.Class1Record[c1]
                    for g2, c2 in list(cd2.items()):
                        v1 = row.Class2Record[c2].Value1
                        v = getattr(v1, 'XAdvance', 0) if v1 else 0
                        if v: pairs.setdefault((g1, g2), v)
    return pairs

@functools.lru_cache(None)
def kerns(path, wght):
    return kern_table(font(path, wght))

def text_path(text, path, wght, size, x=0.0, y=0.0, tracking=0.0, extra=None):
    """Return (svg_d, width). y is the baseline. tracking in em units/1000."""
    f = font(path, wght)
    upm = f['head'].unitsPerEm
    cmap = f.getBestCmap(); gs = f.getGlyphSet(); hmtx = f['hmtx']
    kp = kerns(path, wght)
    scale = size / upm
    pen = SVGPathPen(gs)
    cx = 0.0
    names = [cmap[ord(ch)] for ch in text]
    for i, g in enumerate(names):
        tp = TransformPen(pen, (scale, 0, 0, -scale, x + cx * scale, y))
        gs[g].draw(tp)
        adv = hmtx[g][0]
        if i + 1 < len(names):
            adv += kp.get((g, names[i + 1]), 0)
            if extra: adv += extra.get(text[i] + text[i + 1], 0)
            adv += tracking
        cx += adv
    return pen.getCommands(), cx * scale

def cap_height(path, wght, size):
    f = font(path, wght)
    os2 = f['OS/2']
    return getattr(os2, 'sCapHeight', 700) * size / f['head'].unitsPerEm
