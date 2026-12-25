#!/usr/bin/env python3
"""Parity fixes from the 2026-12-25 page-by-page comparison with the live site.

Brings back the contact form (it opens the visitor's email app), the search
(public/search/, built from the live site's own result cards) and the live
not-found wording, and repairs small capture faults. Safe to run twice.

  python3 scripts/hc-parity-2026-12-25.py <folder with the saved live pages>
"""
import glob
import html
import json
import os
import re
import sys

GRAB = sys.argv[1]
LIVE = 'https://harmonycenterfoundation.org'
EMAIL = 'info@harmonymusictherapy.com'


def read(p):
    with open(p, encoding='utf-8', newline='') as fh:
        return fh.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8', newline='') as fh:
        fh.write(s)


# Saved twice by the capture under WordPress's short addresses, or saved error pages; nothing links here.
for p in (
    glob.glob('public/index????.html')
    + glob.glob('public/2025/04/15/hello-world/index????.html')
    + glob.glob('public/wp-content/**/owl.video.play.html', recursive=True)
):
    os.remove(p)

PAGES = sorted(
    p for p in glob.glob('public/**/index.html', recursive=True) if not p.startswith(('public/wp-', 'public/search/'))
)

MATCH_OLD = '#colophon,#main-footer,.site-footer,#footer,footer:not(#ffc-standard-footer)")||document.body'
# A post's own small <footer> comes earlier in the page than the site footer.
MATCH_NEW = (
    '#colophon,#main-footer,.site-footer,#footer")||document.querySelector("footer:not(#ffc-standard-footer)")'
    '||document.body'
)
CSS_ADD = [
    '#ffc-standard-footer nav a{display:inline-block;white-space:nowrap}',
    '.comment-reply-link{display:none!important}',
]
SEARCH_FORM = re.compile(r'(<form [^>]*?)action="[^"]*"(?=[^>]*(?:class="wp-block-search|wp-block-search__button))|'
                         r'(<form [^>]*class="search-from" )action="[^"]*"')

for p in PAGES:
    s = read(p)
    up = '../' * (p.count('/') - 1)
    s = s.replace('.wp-block-search,.widget_search,form[role=search]{', '.wp-block-search__none{')
    s = s.replace(MATCH_OLD, MATCH_NEW)
    for rule in CSS_ADD:
        if rule not in s:
            s = s.replace('<style id="ffc-static-site">', '<style id="ffc-static-site">' + rule, 1)
    s = SEARCH_FORM.sub(lambda m: (m.group(1) or m.group(2)) + 'action="%ssearch/"' % up, s)
    s = re.sub(r'(class="comment-reply-link" )href="[^"]*"', r'\1href="#comment-1"', s)
    if 'id="AboutUs"' not in s:
        # The menu's section links only worked on the home page.
        s = re.sub(r'href="#(AboutUs|OurEvents|ContactUs)"', r'href="%s#\1"' % up, s)
    if p == 'public/index.html':
        if 'ffc-old-search' not in s:
            s = s.replace(
                '</title>',
                '</title>\n<script id="ffc-old-search">if(/[?&]s=/.test(location.search))'
                'location.replace("search/"+location.search);</script>',
                1,
            )
        if 'data-ffc-to' not in s:
            live = read(os.path.join(GRAB, 'hc-home.html'))
            form = re.search(r'<form class="pagelayer-contact-form".*?</form>', live, re.S).group(0)
            form = re.sub(
                r'^<form[^>]*>',
                '<form class="pagelayer-contact-form" id="contact-form" name="Contact Form" method="post" '
                f'action="mailto:{EMAIL}" enctype="text/plain" data-ffc-to="{EMAIL}" '
                'data-ffc-subject="Message from the website" data-ffc-thing="message">',
                form,
            )
            form = re.sub(r'\s*<input type="hidden"[^>]*>', '', form)
            form = re.sub(r'\s*<div class="g-recaptcha.*?</div>', '', form)
            form = re.sub(r'\s*<i class="fa fa-circle-o-notch.*?</i>', '', form)
            form = form.replace(' {{icon_position}}', '').replace(' name="mail"', ' name="email"')
            for name in ('name', 'email', 'phone', 'subject', 'message'):
                form, n = re.subn(
                    r'(<(?:input|textarea)[^>]*?) name="%s"|(<textarea) name="%s"' % (name, name),
                    lambda m: (m.group(1) or m.group(2))
                    + f' id="ffc-contact-{name}" name="{name}" aria-label="{name.title()}" data-ffc-label="{name.title()}"',
                    form,
                    count=1,
                )
                assert n == 1, name
            s, n = re.subn(r'<div class="ffc-email-us">.*?</div>', lambda _: form, s, count=1, flags=re.S)
            assert n == 1, 'email line not found'
            s = s.replace('</body>', '<script defer src="ffc-mail-forms.js"></script></body>', 1)
    write(p, s)

# ---- search ----
IMG = {}
for p in PAGES:
    for tag in re.findall(r'<img [^>]*wp-post-image[^>]*>', read(p)):
        src = re.search(r'src="(?:\.\./)*(wp-content/[^"]+)"', tag).group(1)
        IMG.setdefault(src, re.sub(r'(?:\.\./)+', '../', tag))

cards = []
for n in ('hc-empty.html', 'hc-empty2.html'):
    t = read(os.path.join(GRAB, n))
    cards += re.findall(r'<div class="col-lg-6 col-md-6">\s*<article.*?</article>\s*</div>', t, re.S)
assert len(cards) == 19, len(cards)


def page_text(rel):
    if rel == 'oldhome/':
        return ''  # Shows other posts; WordPress searches a page's own text only.
    s = read('public/' + rel + 'index.html')
    m = re.search(r'<main[^>]*>(.*?)</main>', s, re.S)
    t = re.sub(r'<(script|style)\b.*?</\1>', ' ', m.group(1), flags=re.S)
    t = re.sub(r'<div class="entry-meta">.*?</div>', ' ', t, flags=re.S)
    # WordPress also finds words in a page's link addresses.
    t += ' '.join(re.findall(r'href="(https?://[^"]*)"', t))
    t = re.sub(r'<(?:div id="comments"|nav class="navigation).*', ' ', t, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()


def picture(m):
    src = re.search(r'src="%s/([^"]+)"' % re.escape(LIVE), m.group(0)).group(1)
    if src.endswith('/slider.png'):
        return ''  # The theme's stand-in picture is missing on the live site too.
    return IMG[src]


items = []
for c in cards:
    m = re.search(r'rel="bookmark">(.*?)</a></h3>', c, re.S)
    title = html.unescape(m.group(1)) if m else ''
    link = re.search(r'<h3 class="entry-title"><a href="%s/([^"]*)"' % re.escape(LIVE), c)
    c = re.sub(r'<img [^>]*>', picture, c)
    c = c.replace(LIVE + '/', '../')
    c = re.sub(r'\n\s*', '\n', c)
    items.append({'t': title, 'x': page_text(link.group(1) if link else ''), 'h': c})

shell = read('public/category/services/index.html')
# The shell's own neighbours are written from inside category/services/.
shell = shell.replace('href="../uncategorized/', 'href="../../category/uncategorized/')
shell = shell.replace('href="index.html"', 'href="../../category/services/index.html"')
shell = shell.replace('../../', '../')
shell = re.sub(r'<title>.*?</title>', '<title>Search - Harmony Center Foundation</title>', shell, count=1, flags=re.S)
shell = re.sub(r'<body class="archive category category-services category-3 ', '<body class="search search-results ', shell, count=1)
shell = re.sub(r'<link [^>]*rel=["\'](?:next|prev|canonical)["\'][^>]*>\n?', '', shell)
shell = re.sub(r'<link rel=["\'](?:next|prev|canonical)["\'][^>]*>\n?', '', shell)
shell = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', shell, flags=re.S)
shell = re.sub(r'<meta (?:property|name)="(?:og|twitter|article):[^>]*>\n?', '', shell)
shell = shell.replace('</title>', '</title>\n<link rel="canonical" href="%s/search/">' % LIVE, 1)
shell = re.sub(r"<meta name='robots'[^>]*>", "<meta name='robots' content='noindex, follow' />", shell, count=1)
main = (
    '<div id="primary" class="content-area col-md-12 col-lg-9">\n'
    '                <main id="main" class="site-main module-border-wrap mb-4">\n'
    '                    <div class="row" id="ffc-search-results"><p>Search needs JavaScript. '
    'Please use the menu to find a page.</p></div>\n                </main>\n            </div>\n'
)
shell, n = re.subn(r'<div id="primary".*?</main>\s*</div>\s*', lambda _: main, shell, count=1, flags=re.S)
assert n == 1
data = json.dumps(items, ensure_ascii=False).replace('</', '<\\/')
script = '<script>var ffcSearchItems = %s;</script>\n<script src="../ffc-search.js"></script>\n' % data
shell = shell.replace('<footer id="ffc-standard-footer"', script + '<footer id="ffc-standard-footer"', 1)
write('public/search/index.html', shell)

# ---- not found ----
nf = read(os.path.join(GRAB, 'hc-404.html'))
frag = re.search(r'<div id="primary" class="content-area">.*?</main>\s*</div>', nf, re.S).group(0)
frag = SEARCH_FORM.sub(lambda m: (m.group(1) or m.group(2)) + 'action="search/"', frag)
frag = frag.replace('action="%s/"' % LIVE, 'action="search/"').replace('title=""', 'aria-label="Search"')
assert LIVE not in frag
write('scripts/not-found-main.html', frag + '\n')
print(len(PAGES), 'pages,', len(items), 'search entries')
