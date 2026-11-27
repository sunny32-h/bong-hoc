"""Đối chiếu phát âm (IPA) tiếng Đức cho bài Luyện điểm yếu.
Nguồn 1: de.wiktionary ({{Lautschrift}}). Nguồn 2: DWDS (mục "Aussprache") hoặc, khi DWDS không ghi IPA, en.wiktionary (mục German, {{IPA|de|…}}).

Chạy:  python3 tools/check_ipa_de.py
Ghi vào courses/de/weak.json: ipa, refs, status ("verified" khi hai nguồn có chung ít nhất một cách đọc).
"""
import json, os, re, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_sources as c

PATH = os.path.join(c.ROOT, 'courses', 'de', 'weak.json')

def norm(s):
    s = c.nfc(s).strip().strip('[]/').replace('ˑ', '').replace('.', '')
    # Hai nguồn ký hiệu cùng một âm khác nhau: r lưỡi gà ʀ/ʁ, ach-Laut χ/x, g thường/ɡ IPA
    return s.replace('ʀ', 'ʁ').replace('χ', 'x').replace('g', 'ɡ').replace('ŋ̍', 'ŋ̩')

def dwds_ipa(w):
    html = c.fetch('https://www.dwds.de/wb/' + urllib.parse.quote(w)) or ''
    txt = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html))
    return {norm(x) for x in re.findall(r'Aussprache:.{0,80}?\[\s*([^\]]+?)\s*\]', txt)}

def wikt_ipa(w):
    data = c.fetch('https://de.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(w)) or ''
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return set()
    m = re.search(r'\{\{Sprache\|Deutsch\}\}(.*?)(?=\n== [^=]|\Z)', c.nfc(wt), re.S)
    sec = m.group(1) if m else ''
    line = re.search(r'\{\{IPA\}\}(.*)', sec)
    return {norm(x) for x in re.findall(r'\{\{Lautschrift\|([^}|]+)', line.group(1))} if line else set()

def enwikt_ipa(w):
    data = c.fetch('https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(w)) or ''
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return set()
    m = re.search(r'==German==(.*?)(?=\n==[^=]|\Z)', c.nfc(wt), re.S)
    if not m:
        return set()
    out = set()
    for args in re.findall(r'\{\{IPA\|de\|([^}]+)\}\}', m.group(1)):
        out |= {norm(x) for x in args.split('|') if x.startswith(('/', '['))}
    return out

def check(w):
    b = wikt_ipa(w)
    a = dwds_ipa(w)
    ref = 'DWDS'
    if not (a & b):
        a, ref = enwikt_ipa(w), 'en.wiktionary'
    common = sorted(a & b)
    return (common[0] if common else None), a, b, ref

def main():
    d = json.load(open(PATH, encoding='utf-8'))
    bad = []
    for it in d['minpairs']:
        res = [check(w) for w in it['pair']]
        ok = all(r[0] for r in res)
        it['ipa'] = [f'[{r[0]}]' if r[0] else None for r in res]
        it['refs'] = sorted({'de.wiktionary', *(r[3] for r in res)}) if ok else []
        it['status'] = 'verified' if ok else 'needs_check'
        if not ok: bad.append(f"{it['pair']}: " + ' | '.join(f'DWDS {sorted(r[1])} · Wikt {sorted(r[2])}' for r in res))
    for it in d['sz']:
        r = check(it['word'])
        it['ipa'] = f'[{r[0]}]' if r[0] else None
        it['refs'] = ['de.wiktionary', r[3]] if r[0] else []
        it['status'] = 'verified' if r[0] else 'needs_check'
        if not r[0]: bad.append(f"{it['word']}: DWDS {sorted(r[1])} · Wikt {sorted(r[2])}")
    json.dump(d, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(c.cache, open(c.CACHE_PATH, 'w', encoding='utf-8'), ensure_ascii=False)
    n = len(d['minpairs']) + len(d['sz'])
    print(f'Đã kiểm {n} mục, {n - len(bad)} khớp 2 nguồn.')
    for x in bad: print('  ✗', x)

if __name__ == '__main__':
    main()
