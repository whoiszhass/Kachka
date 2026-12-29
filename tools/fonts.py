#!/usr/bin/env python3
"""Downloads the fonts and only the icons we use into assets/fonts, so pages load fast and
nothing is requested from Google or a CDN. Needs: pip install fonttools brotli
    python3 tools/fonts.py          icons only (run it after adding a new "ti ti-..." icon)
    python3 tools/fonts.py fonts    also the text fonts listed in FONTS
"""
import glob, os, re, subprocess, sys, urllib.request
OUT = 'assets/fonts'
os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA)).read()
FONTS = {
    'base': 'family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600;700;900',
    'buomo': 'family=EB+Garamond:wght@500&family=Quicksand:wght@500',
    'dot-com': 'family=JetBrains+Mono:wght@500;700',
    'feirm': 'family=Inter+Tight:wght@400;500;600',
    'maria-dwyer': 'family=Cormorant+Garamond:ital,wght@1,500&family=Manrope:wght@400;700',
    'rapid-response-glove': 'family=Archivo:ital,wght@0,400;0,600;0,700;1,900',
    'sknn': 'family=Instrument+Serif:ital@0;1&family=Inter:ital,wght@1,900',
    'hidden-homes': 'family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Bebas+Neue&family=Oswald:wght@500',
    'cdcfe': 'family=Roboto+Slab:wght@400;700&family=Arvo:wght@400;700',
    'did-electrical': 'family=Onest:wght@400;500;700;800',
    'odi-maison': 'family=Jost:wght@400;500',
}
KEEP = {'latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'}

def fonts():
    seen = {}
    for name, q in FONTS.items():
        css = get(f'https://fonts.googleapis.com/css2?{q}&display=swap').decode()
        faces = []
        for subset, body in re.findall(r'/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}', css, re.S):
            if subset not in KEEP: continue
            u = re.search(r'url\((https:[^)]+)\)', body)[1]
            if u not in seen:
                fam = re.search(r"font-family: '([^']+)'", body)[1].lower().replace(' ', '-')
                st = 'i' if 'font-style: italic' in body else ''
                base = f'{fam}{st}-{subset}'; n = base; k = 2
                while n in seen.values(): n = f'{base}-{k}'; k += 1
                seen[u] = n
                open(f'{OUT}/{n}.woff2', 'wb').write(get(u))
            body = re.sub(r'url\([^)]*\)', f'url({seen[u]}.woff2)', body)
            faces.append((re.search(r"font-family: '([^']+)'", body)[1], re.search('font-style: (.*?);', body)[1], re.search('font-weight: (.*?);', body)[1], body))
        # one variable file holds many weights: write it once with the whole weight range
        groups = {}
        for fam, style, w, body in faces:
            u = re.search(r'url\(([^)]+)\)', body)[1]
            groups.setdefault((fam, style, u), ([], body))[0].append(int(w.split()[0]))
        out = []
        for (fam, style, u), (ws, body) in groups.items():
            w = f'{min(ws)} {max(ws)}' if len(ws) > 1 else str(ws[0])
            rng = re.search(r'unicode-range: (.*?);', body)[1].replace(', ', ',')
            out.append(f'@font-face{{font-family:"{fam}";font-style:{style};font-weight:{w};font-display:swap;src:url({u}) format("woff2");unicode-range:{rng}}}')
        open(f'{OUT}/{name}.css', 'w').write('\n'.join(out) + '\n')

def icons():
    v = 'https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.19.0/dist/'
    css = get(v + 'tabler-icons.min.css').decode()
    codes = dict(re.findall(r'\.ti-([a-z0-9-]+):before\{content:"\\([0-9a-f]+)"', css))
    text = ''.join(open(f).read() for f in glob.glob('*.html') + glob.glob('*.js') if f != 'i18n-data.js')
    used = sorted({n for n in re.findall(r'\bti-([a-z0-9][a-z0-9-]*)', text) if n in codes})
    open('/tmp/ti.woff2', 'wb').write(get(v + 'fonts/tabler-icons.woff2'))
    subprocess.run([sys.executable, '-m', 'fontTools.subset', '/tmp/ti.woff2', '--unicodes=' + ','.join(codes[n] for n in used), '--flavor=woff2', '--layout-features=', f'--output-file={OUT}/icons.woff2'], check=True)
    c = '@font-face{font-family:"tabler-icons";font-style:normal;font-weight:400;font-display:block;src:url(icons.woff2) format("woff2")}\n'
    c += '.ti{font-family:"tabler-icons"!important;speak:none;font-style:normal;font-weight:normal;font-variant:normal;text-transform:none;line-height:1;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}\n'
    c += ''.join(f'.ti-{n}:before{{content:"\\{codes[n]}"}}' for n in used) + '\n'
    open(f'{OUT}/icons.css', 'w').write(c)
    print(len(used), 'icons')

def into_site_css():
    """Puts the base fonts and the icons at the top of site.css: one file less to load."""
    css = (open(f'{OUT}/base.css').read() + open(f'{OUT}/icons.css').read()).replace('url(', f'url({OUT}/')
    s = re.sub(r'/\* fonts start.*?fonts end \*/\n', '', open('site.css').read(), flags=re.S)
    open('site.css', 'w').write('/* fonts start: made by tools/fonts.py */\n' + css + '/* fonts end */\n' + s)

if 'fonts' in sys.argv: fonts()
icons()
into_site_css()
