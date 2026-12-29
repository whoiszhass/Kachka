"""Copies the pages to another folder with full .html links, for previews that need file names.
    python3 tools/preview.py /path/to/folder
"""
import glob, os, re, sys
OUT = sys.argv[1]
PAGES = {f[:-5] for f in glob.glob('*.html')}
LINK = re.compile(r'''(href=\\?["'])([^"'\\#?]+)((?:[#?][^"'\\]*)?)(?=\\?["'])''')

def full(m):
    path = m[2]
    if path in ('./', '../') or re.fullmatch(r'(\.\./)?(ua|ru)/', path):
        return m[1] + ('' if path == './' else path) + 'index.html' + m[3]
    if re.fullmatch(r'(\.\./)?((ua|ru)/)?[a-z0-9-]+', path) and path.split('/')[-1] in PAGES:
        return m[1] + path + '.html' + m[3]
    return m[0]

for f in glob.glob('*.html') + glob.glob('ua/*.html') + glob.glob('ru/*.html') + ['site.js', 'consent.js', 'i18n.js', 'i18n-data.uk.js', 'i18n-data.ru.js', 'site.css', 'service.css']:
    os.makedirs(os.path.dirname(os.path.join(OUT, f)) or OUT, exist_ok=True)
    open(os.path.join(OUT, f), 'w').write(LINK.sub(full, open(f).read()))
