#!/usr/bin/env python3
"""Makes /ua and /ru from the English pages, and the sitemap.
Run it from the website folder after changing an English page or i18n-data.js:
    python3 tools/build_languages.py
"""
import datetime, glob, html, json, os, re
URL = 'https://kachka.ie/'
LANGS = {'uk': ('ua', 'uk_UA'), 'ru': ('ru', 'ru_RU')}
raw = open('i18n-data.js').read()
WORDS = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
for _l in LANGS:  # one small file per language for text that scripts add
    open(f'i18n-data.{_l}.js', 'w').write('window.KACHKA_I18N=' + json.dumps({_l: WORDS[_l]}, ensure_ascii=False, separators=(',', ':')) + ';')
DESC = json.load(open('tools/descriptions.json'))
TOKEN = re.compile(r'''<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<(?:[^>"']|"[^"]*"|'[^']*')+>''', re.S | re.I)
VOID = {'img', 'br', 'input', 'meta', 'link', 'hr', 'source', 'path', 'wbr', 'area', 'col', 'track'}
norm = lambda s: re.sub(r'\s+', ' ', html.unescape(s)).strip()

def build(page, lang):
    folder, locale = LANGS[lang]
    words = WORDS[lang]
    src = open(page).read()
    out, stack, pos = [], [], 0

    def text(t):
        if any(skip for _, skip in stack) or not t.strip():
            return t
        new = words.get(norm(t))
        if new is None:
            return t
        return re.match(r'\s*', t)[0] + html.escape(new, quote=False) + re.search(r'\s*$', t)[0]

    def attrs(tag):
        def one(m):
            new = words.get(norm(m[3]))
            return m[0] if new is None else f'{m[1]}{m[2]}"{html.escape(new)}"'
        return re.sub(r'''(\s)((?:alt|aria-label|placeholder|title)=)"([^"]*)"''', one, tag)

    tokens = list(TOKEN.finditer(src))
    i = 0
    while i < len(tokens):
        m = tokens[i]
        out.append(text(src[pos:m.start()]))
        tag = m[0]; pos = m.end(); i += 1
        name = re.match(r'</?([a-zA-Z0-9]+)', tag)
        if not name or re.match(r'<(script|style)\b', tag, re.I):
            out.append(tag); continue
        name = name[1].lower()
        if tag.startswith('</'):
            while stack:
                if stack.pop()[0] == name: break
            out.append(tag); continue
        key = re.search(r'data-i18n-html="([^"]+)"', tag)
        if key and 'html:' + key[1] in words:
            depth = 1; j = i
            while depth:
                t = tokens[j][0]
                if re.match(rf'<{name}\b', t, re.I): depth += 1
                elif re.match(rf'</{name}\b', t, re.I): depth -= 1
                j += 1
            end = tokens[j - 1]
            out += [tag, words['html:' + key[1]], end[0]]
            pos = end.end(); i = j; continue
        skip = 'data-noi18n' in tag
        out.append(tag if skip or any(s for _, s in stack) else attrs(tag))
        if name not in VOID and not tag.endswith('/>'):
            stack.append((name, skip))
    out.append(src[pos:])
    h = ''.join(out)

    slug = '' if page == 'index.html' else page[:-5]
    title = html.unescape(re.search(r'<title>(.*?)</title>', h)[1])
    desc = DESC[page][lang]
    h = h.replace('<html lang="en">', f'<html lang="{lang}">', 1)
    h = re.sub(r'<script>try\{var l=new URLSearchParams.*?</script>', '', h, count=1, flags=re.S)
    h = h.replace(f'rel="canonical" href="{URL}{slug}"', f'rel="canonical" href="{URL}{folder}/{slug}"', 1)
    def meta(attr, name, value):
        nonlocal h
        h, n = re.subn(rf'(<meta {attr}="{name}" content=")[^"]*"', lambda m: m[1] + html.escape(value) + '"', h)
        assert n == 1, (page, name)
    meta('name', 'description', desc)
    meta('property', 'og:title', title)
    meta('property', 'og:description', desc)
    meta('property', 'og:url', f'{URL}{folder}/{slug}')
    h = h.replace('<meta property="og:site_name"', f'<meta property="og:locale" content="{locale}">\n<meta property="og:site_name"', 1)
    if page == 'index.html':  # the first word of the rotating headline
        h = h.replace('id="rot" data-noi18n><span>think<', f'id="rot" data-noi18n><span>{dict(uk="мислимо", ru="продумываем")[lang]}<')
    h = h.replace('assets/fonts/inter-latin.woff2', 'assets/fonts/inter-cyrillic.woff2', 1)
    # files live one folder up
    h = re.sub(r'(?<![\w/.\-])assets/', '../assets/', h)
    h = h.replace('menu/long-en.webp', f'menu/long-{lang}.webp')
    h = h.replace('href="buomo-menu/', 'href="../buomo-menu/')
    h = re.sub(r'((?:src|href)=")((?:site|i18n|consent|service)\.(?:js|css)|favicon\.ico)"', r'\1../\2"', h)
    for l, d in (('en', ''), ('uk', 'ua/'), ('ru', 'ru/')):
        h = h.replace(f'<a href="{(d + slug) or "./"}" hreflang="{l}"', f'<a href="{(slug or "./") if l == lang else "../" + d + slug}" hreflang="{l}"')
    for a, b in (('uk', 'UA'), ('ru', 'RU')):
        if a == lang:
            h = h.replace('<button class="on">EN</button>', '<button>EN</button>').replace(f'<button>{b}</button>', f'<button class="on">{b}</button>')
    os.makedirs(folder, exist_ok=True)
    open(f'{folder}/{page}', 'w').write(h)

pages = ['index.html'] + sorted(p for p in glob.glob('*.html') if p != 'index.html')
for p in pages:
    for l in LANGS: build(p, l)
today = datetime.date.today().isoformat()
x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for p in pages:
    slug = '' if p == 'index.html' else p[:-5]
    urls = {'en': URL + slug, 'uk': f'{URL}ua/{slug}', 'ru': f'{URL}ru/{slug}'}
    links = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{u}"/>' for l, u in [*urls.items(), ('x-default', urls['en'])])
    x += [f'<url><loc>{u}</loc><lastmod>{today}</lastmod>{links}</url>' for u in urls.values()]
open('sitemap.xml', 'w').write('\n'.join(x + ['</urlset>', '']))
print(len(pages), 'pages x 3 languages')
