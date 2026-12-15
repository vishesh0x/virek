"""Build every Virek Studio logo file from one source.

Run from the repo root:  python3 brand/tools/build_brand.py
Needs Python fontTools and the sharp package from node_modules (for PNG files).
"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
import marks
from marks import L, D, svg, mark_svg, lockup, word_c_parts
import outline

ROOT = marks.ROOT
BRAND = os.path.join(ROOT, 'brand')
PUBLIC = os.path.join(ROOT, 'public')
FS = os.path.join(PUBLIC, 'fonts', 'funnel-sans-latin.woff2')

def r2(d):
    return re.sub(r'-?\d+\.\d+', lambda m: f'{float(m.group()):.2f}'.rstrip('0').rstrip('.'), d)

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w').write(text)

def png(src_svg, out, width, height=None, fmt='png'):
    js = ("const s=require('sharp');const [i,o,w,h,f]=process.argv.slice(1);"
          "let p=s(i,{density:300}).resize(+w,h?+h:undefined,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}});"
          "(f==='jpg'?p.flatten({background:'#f2f0ea'}).jpeg({quality:90,mozjpeg:true}):p.png({compressionLevel:9})).toFile(o).then(()=>{});")
    subprocess.run(['node', '-e', js, src_svg, out, str(width), str(height or ''), fmt],
                   check=True, cwd=ROOT)

# ---- chosen direction: C ("vi") ----
C = 'c'

def mark_body(p, s=32):
    return marks.MARKS[C](p)

# Brand source files
for name, p in (('light', L), ('dark', D)):
    write(f'{BRAND}/virek-studio-mark-{name}.svg', r2(mark_svg(C, p, 512)))
    s, _ = lockup(C, p, 80)
    write(f'{BRAND}/virek-studio-logo-{name}.svg', r2(s))
    s, _ = lockup(C, p, 80, with_mark=False)
    write(f'{BRAND}/virek-studio-wordmark-{name}.svg', r2(s))

# Instagram profile picture: full-bleed ink, mark content kept inside the circle crop.
ig = svg(1080, 1080,
         f'<rect width="1080" height="1080" fill="{L["ink"]}"/>'
         f'<g transform="translate(540 540) scale(24) translate(-16 -16)">'
         f'<path d="M7 12.5H12.6L16 21.8L19.4 12.5H25L19.2 26.5H12.8Z" fill="{L["on"]}"/>'
         f'<rect x="19.4" y="5.5" width="5.6" height="5.6" fill="#8b94ff"/></g>')
write(f'{BRAND}/virek-studio-instagram.svg', r2(ig))
png(f'{BRAND}/virek-studio-instagram.svg', f'{BRAND}/virek-studio-instagram-1080.png', 1080)

# Directions sheet for the report
sys.argv = ['x']
import sheet
sheet.sheet(['c', 'a', 'b'], f'{BRAND}/directions/directions.svg')
for k in 'abc':
    for name, p in (('light', L), ('dark', D)):
        s, _ = lockup(k, p, 80)
        write(f'{BRAND}/directions/{k}-logo-{name}.svg', r2(s))
png(f'{BRAND}/directions/directions.svg', f'{BRAND}/directions/directions.png', 1500)

# Site icons
# Small-size mark for favicons: a full tile, a heavier v on whole pixels at 16 px,
# and a clear 1 px gap at 16 px between the dot and the v.
FAV_V = 'M4 12H12L16 22L20 12H28L21 28H11Z'
FAV_DOT = 'x="22" y="4" width="6" height="6"'
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><style>'
       '.t{fill:#15140f}.v{fill:#f2f0ea}.d{fill:#8b94ff}'
       '@media (prefers-color-scheme: dark){.t{fill:#eeece5}.v{fill:#0f0f0d}.d{fill:#2b35e8}}</style>'
       '<rect class="t" width="32" height="32" rx="6"/>'
       f'<path class="v" d="{FAV_V}"/>'
       f'<rect class="d" {FAV_DOT}/></svg>\n')
write(f'{PUBLIC}/favicon.svg', fav)
logo = r2(mark_svg(C, L, 128))
write(f'{PUBLIC}/logo.svg', logo + '\n')

def full_bleed(size, scale):
    """Square and full bleed: the system rounds the corners or crops a circle."""
    return svg(size, size, f'<rect width="{size}" height="{size}" fill="{L["ink"]}"/>'
               f'<g transform="translate({size/2} {size/2}) scale({scale}) translate(-16 -16)">'
               f'<path d="M7 12.5H12.6L16 21.8L19.4 12.5H25L19.2 26.5H12.8Z" fill="{L["on"]}"/>'
               f'<rect x="19.4" y="5.5" width="5.6" height="5.6" fill="#8b94ff"/></g>')

write('/tmp/virek-touch.svg', full_bleed(180, 4.6))
png('/tmp/virek-touch.svg', f'{PUBLIC}/apple-touch-icon.png', 180)
# Web app manifest icons. The mark stays inside the 80% safe zone for maskable icons.
for sz in (192, 512):
    write(f'/tmp/virek-icon-{sz}.svg', full_bleed(sz, sz * 0.025))
    png(f'/tmp/virek-icon-{sz}.svg', f'{PUBLIC}/icon-{sz}.png', sz)

small = svg(32, 32, f'<rect width="32" height="32" rx="6" fill="{L["ink"]}"/>'
            f'<path d="{FAV_V}" fill="{L["on"]}"/><rect {FAV_DOT} fill="#8b94ff"/>')
write('/tmp/virek-ico.svg', small)
for sz in (16, 32, 48):
    png('/tmp/virek-ico.svg', f'/tmp/virek-ico-{sz}.png', sz)
from PIL import Image
# Each size is drawn on its own, so the 16 px icon is not a blurred copy of the 48 px one.
ico = [Image.open(f'/tmp/virek-ico-{sz}.png').convert('RGBA') for sz in (48, 32, 16)]
ico[0].save(f'{PUBLIC}/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[1:])
png('/tmp/virek-ico.svg', f'{PUBLIC}/favicon-32.png', 32)

# Open Graph image
lock, lw = lockup(C, L, 46)
lock = lock.replace('<svg ', '<svg x="80" y="72" ', 1)
h1a, _ = outline.text_path('Websites, Android apps and', marks.FD, 560, 76, 80, 300, tracking=-24)
h1b, _ = outline.text_path('the software your business', marks.FD, 560, 76, 80, 388, tracking=-24)
h1c, _ = outline.text_path('runs on.', marks.FD, 560, 76, 80, 476, tracking=-24)
foot, fw = outline.text_path('virek.in', FS, 400, 26, 80, 566)
ig_t, iw = outline.text_path('@virekstudio', FS, 400, 26, 0, 566)
og = svg(1200, 630,
         f'<rect width="1200" height="630" fill="{L["bg"]}"/>{lock}'
         f'<path d="{h1a} {h1b} {h1c}" fill="{L["ink"]}"/>'
         f'<rect x="80" y="522" width="1040" height="1" fill="#d9d5cb"/>'
         f'<path d="{foot}" fill="{L["ink3"]}"/>'
         f'<g transform="translate({1120 - iw:.1f} 0)"><path d="{ig_t}" fill="{L["ink3"]}"/></g>')
write(f'{BRAND}/og-image.svg', r2(og))
png(f'{BRAND}/og-image.svg', f'{PUBLIC}/og-image.jpg', 1200, 630, 'jpg')

# Wordmark paths for the React logo component
w = word_c_parts(40)
ts = ('// Generated by brand/tools/build_brand.py. Do not edit by hand.\n'
      '// Lowercase "virek studio" in Funnel Display, outlined. The i has a square dot.\n'
      f'export const WORDMARK = {json.dumps(dict(width=round(w["width"], 2), height=40, name=r2(w["name"]), studio=r2(w["studio"]), dot=list(w["dot"])), indent=2)} as const;\n'
      '\n/** The mark on a 32 x 32 grid: a lowercase v whose right arm carries the dot of an i. */\n'
      "export const MARK_V = 'M7 12.5H12.6L16 21.8L19.4 12.5H25L19.2 26.5H12.8Z';\n"
      'export const MARK_DOT = { x: 19.4, y: 5.5, size: 5.6 } as const;\n')
write(f'{ROOT}/src/components/brandPaths.ts', ts)
print('brand files written')
