"""Rebuilds src/fonts/*.json: the outlines of every character the toys can write. Needs fonttools and brotli."""
import glob, json, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root = sys.argv[1]  # a node_modules folder holding the @fontsource packages
src = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/**/*.mjs', recursive=True))
jp = {c for c in src if ord(c) > 0x2e7f}
latin = {chr(c) for c in range(32, 127)} | set('…·×–—‘’“”éèüöäñçåøß')
kana = set('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん')
allkana = {chr(c) for c in list(range(0x3041, 0x3097)) + list(range(0x30a1, 0x30fd))} | set('、。「」（）！？ー・　年月日')
FONTS = {'sans': ('zen-kaku-gothic-new', '700', latin | jp | allkana), 'bold': ('dela-gothic-one', '400', latin | jp), 'dot': ('dotgothic16', '400', latin | jp), 'serif': ('shippori-mincho', '700', latin | jp | kana), 'mono': ('ibm-plex-mono', '600', latin), 'brush': ('yuji-syuku', '400', set('問なんと読む？')), 'old': ('yuji-hentaigana-akebono', '400', kana), 'round': ('zen-maru-gothic', '700', latin | {c for c in open('src/cards.mjs', encoding='utf8').read() if ord(c) > 0x2e7f} | allkana), 'tech': ('chakra-petch', '600', latin)}
def used(font):
    """Only the Japanese that is really set in this font."""
    out = set()
    if font == 'dot':  # the receipt and the pet set everything in this one
        text = open('src/toys/pictures.mjs', encoding='utf8').read()
        for a, b in (("id: 'receipt'", "id: 'pet'"), ("id: 'pet'", "id: 'lighthouse'")): out |= {c for c in text[text.index(a):text.index(b)] if ord(c) > 0x2e7f}
    if font == 'bold': out |= set('左中右運行路線図')
    for f in glob.glob('src/toys/*.mjs'):
        for line in open(f, encoding='utf8'):
            if f"'{font}'" in line or (font == 'bold' and 'const TYPE' in line) or (font == 'serif' and ('drawWreath' in line or 'EPI' in line or 'TYPE' in line or 'font: \'serif\'' in line)): out |= {c for c in line if ord(c) > 0x2e7f}
    return out
for key, (pkg, weight, want) in FONTS.items():
    if key in ('bold', 'dot', 'serif'): want = {c for c in want if ord(c) < 0x2e80} | used(key) | (kana if key == 'serif' else set())
    out = {}
    for f in sorted(glob.glob(f'{root}/@fontsource/{pkg}/files/*-{weight}-normal.woff2')):
        t = TTFont(f); cm = t.getBestCmap(); k = 1000 / t['head'].unitsPerEm; gs = t.getGlyphSet()
        for ch in want - set(out):
            if ord(ch) in cm:
                g = gs[cm[ord(ch)]]; p = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); g.draw(TransformPen(p, (k, 0, 0, -k, 0, 0))); out[ch] = [round(g.width * k), p.getCommands()]
    json.dump(dict(sorted(out.items())), open(f'src/fonts/{key}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(key, len(out), 'missing', ''.join(sorted(want - set(out))))
