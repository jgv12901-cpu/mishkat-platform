# -*- coding: utf-8 -*-
"""يسحب صفحات من ويكي مصدر ويحوّلها نصًا نظيفًا + يبني دفعة بصيغة المكتبة."""
import json, re, time, urllib.request, urllib.parse
from html.parser import HTMLParser

UA = {'user-agent': 'mishkat-bot/1.0 (educational platform)'}


def api(params):
    q = urllib.parse.urlencode(params)
    r = urllib.request.Request('https://ar.wikisource.org/w/api.php?' + q, headers=UA)
    last = None
    for i in range(6):
        try:
            return json.load(urllib.request.urlopen(r, timeout=60))
        except Exception as e:
            last = e
            time.sleep(8 + i * 8)
    raise last


class Text(HTMLParser):
    SKIP = {'style', 'script', 'sup'}

    def __init__(self):
        super().__init__()
        self.out = []
        self.skip = 0
        self.heads = []

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self.skip += 1
        if tag in ('p', 'div', 'br', 'li', 'tr', 'td'):
            self.out.append('\n')
        if tag in ('h2', 'h3'):
            self.out.append('\n\n## ')

    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip:
            self.skip -= 1
        if tag in ('p', 'div', 'li', 'h2', 'h3'):
            self.out.append('\n')

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


def page_text(title):
    d = api({'action': 'parse', 'page': title, 'prop': 'text', 'format': 'json', 'formatversion': '2', 'disableeditsection': 1, 'disablelimitreport': 1, 'redirects': 1})
    if 'parse' not in d:
        return None
    html = d['parse']['text']
    p = Text()
    p.feed(html)
    t = ''.join(p.out)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    return t.strip()


def split_chapters(t):
    """يقسم على عناوين '## ' اللي جاية من h2/h3."""
    parts = re.split(r'\n##\s*', t)
    out = []
    if parts and parts[0].strip() and not parts[0].strip().startswith('##'):
        head = parts[0].strip().split('\n')[0][:60]
        out.append({'title': '', 'text': parts[0].strip()})
    for p in parts[1:]:
        lines = p.split('\n', 1)
        out.append({'title': lines[0].strip(), 'text': (lines[1] if len(lines) > 1 else '').strip()})
    return out
