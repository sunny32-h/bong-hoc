"""Kiểm chứng các cặp từ đồng gốc Đức–Anh trong bridge/bridge.json bằng 2 nguồn độc lập:

  1. DWDS: phần Etymologie (theo Pfeifer) của từ tiếng Đức có nhắc "engl. <từ tiếng Anh>".
  2. en.wiktionary: phần Etymology của từ tiếng Anh nhắc từ tiếng Đức ({{cog|de|…}}, "German …"),
     hoặc phần Etymology mục ==German== của từ tiếng Đức nhắc từ tiếng Anh.

Cặp nào khớp đủ 2 nguồn: ghi refs và "status": "verified". Chưa đủ thì "needs_check" và app không hiện.
Chạy:  python3 tools/check_bridge.py
"""
import json, os, re, sys, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_sources as cs  # dùng chung hàm tải có cache và giới hạn tốc độ

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, 'bridge', 'bridge.json')


def dwds_etym(de):
    html = cs.fetch('https://www.dwds.de/wb/' + urllib.parse.quote(de)) or ''
    i = html.find('Pfeifer')
    if i < 0:
        return ''
    return cs.nfc(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html[i:i + 20000])))


def enwikt_section(word, lang_heading):
    data = cs.fetch('https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(word))
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return ''
    m = re.search(r'==' + lang_heading + r'==(.*?)(?=\n==[^=]|\Z)', wt, re.S)
    sec = m.group(1) if m else ''
    return cs.nfc(' '.join(re.findall(r'===\s*Etymology[^=]*===(.*?)(?=\n===)', sec, re.S)))


def enwikt_etym(en):
    return enwikt_section(en, 'English')


def check_pair(de, en):
    deb = re.sub(r'^(der|die|das) ', '', de)
    a = dwds_etym(deb)
    # DWDS ghi "engl. arm", "engl. schwed. arm" (nhiều ngôn ngữ cùng dạng) hoặc "engl. to eat" (động từ)
    ok_a = re.search(r'\bengl\.(?: [a-zäöü]+\.)* (?:to )?' + re.escape(en) + r'\b', a) is not None
    # en.wiktionary: mục tiếng Anh nhắc từ tiếng Đức, hoặc mục tiếng Đức (cùng trang web en.wiktionary) nhắc từ tiếng Anh
    b = enwikt_etym(en)
    g = enwikt_section(deb, 'German')
    ok_b = (re.search(r'\|de\|' + re.escape(deb) + r'[|}]', b) is not None or re.search(r'German\s+\[*' + re.escape(deb) + r'\b', b) is not None
            or re.search(r'\|en\|' + re.escape(en) + r'[|}]', g) is not None or re.search(r'English\s+\[*' + re.escape(en) + r'\b', g) is not None)
    refs = (['DWDS (Etymologie)'] if ok_a else []) + (['en.wiktionary (Etymology)'] if ok_b else [])
    return ok_a and ok_b, refs


def main():
    data = json.load(open(PATH, encoding='utf-8'))
    bad = []
    n = 0
    for group in data['cognates']['groups']:
        for p in group['pairs']:
            n += 1
            ok, refs = check_pair(p['de'], p['en'])
            p['refs'] = refs
            p['status'] = 'verified' if ok else 'needs_check'
            if not ok:
                bad.append(f"{p['de']} / {p['en']}: chỉ có {refs or 'không nguồn nào'}")
        json.dump(cs.cache, open(cs.CACHE_PATH, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(data, open(PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(PATH, 'a', encoding='utf-8').write('\n')
    print(f'Đã kiểm {n} cặp, {n - len(bad)} khớp 2 nguồn, {len(bad)} cần xem lại.')
    for b in bad:
        print('  ✗', b)


if __name__ == '__main__':
    main()
