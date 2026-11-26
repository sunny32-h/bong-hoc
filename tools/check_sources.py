"""Đối chiếu từ vựng trong courses/ với 2 nguồn độc lập, rồi ghi kết quả vào từng mục (refs, status).

Tiếng Đức:  DWDS (dwds.de)  +  de.wiktionary.org  → giống, số nhiều (danh từ); ngôi 3 số ít, Perfekt (động từ); từ loại.
Tiếng Anh:  en.wiktionary.org (IPA General American)  +  CMU Pronouncing Dictionary (cmudict.dict) → phát âm Mỹ.

Chạy:   python3 tools/check_sources.py <đường-dẫn-cmudict.dict> [file unit ...]
Kết quả tải về được lưu tạm ở tools/.cache_sources.json để chạy lại không phải tải lại.
Mục nào KHÔNG khớp đủ 2 nguồn: status = "needs_check", và in ra để người viết sửa tay.
"""
import json, os, re, sys, time, unicodedata, urllib.parse, urllib.request, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_PATH = os.path.join(ROOT, 'tools', '.cache_sources.json')
UA = {'User-Agent': 'bong-hoc-content-checker/1.0 (personal study app)'}

cache = json.load(open(CACHE_PATH)) if os.path.exists(CACHE_PATH) else {}


def fetch(url):
    if url in cache:
        return cache[url]
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                text = r.read().decode('utf-8', 'replace')
            cache[url] = text
            time.sleep(0.6)
            return text
        except urllib.error.HTTPError as e:
            if e.code == 404:
                cache[url] = ''
                return ''
            time.sleep(4)
        except Exception:
            time.sleep(4)
    return None


def nfc(s):
    return unicodedata.normalize('NFC', s or '')


# ---------------------------------------------------------------- Tiếng Đức
def dwds(word):
    html = fetch('https://www.dwds.de/wb/' + urllib.parse.quote(word))
    if not html:
        return None
    i = html.find('Form / Grammatik')
    if i < 0:
        return {'raw': ''}
    seg = re.sub(r'<[^>]+>', ' ', html[i:i + 1500])
    seg = nfc(re.sub(r'\s+', ' ', seg))
    out = {'raw': seg[:300]}
    m = re.search(r'Substantiv \((Maskulinum|Femininum|Neutrum)', seg)
    if m:
        out['gender'] = {'Maskulinum': 'm', 'Femininum': 'f', 'Neutrum': 'n'}[m.group(1)]
        ps = re.findall(r'Nominativ Plural(?: \d)?:\s*([^·]+?)\s*(?=·|Deklinationstabelle|$)', seg)
        out['plural'] = [x.replace('selten', '').strip() for p in ps for x in re.split(r'\s+und\s+|,', p)]
        out['pos'] = 'noun'
    elif re.search(r'\bVerb\b', seg[:200]):
        out['pos'] = 'verb'
        v = re.search(r'Verb\s*·\s*([^·]+?)\s*·\s*Konjugationstabelle', seg) or re.search(r'Verb\s*·\s*(.+?)(Konjugation|$)', seg)
        if v:
            parts = [x.strip() for x in v.group(1).split(',')]
            out['forms'] = parts
    elif 'Adjektiv' in seg[:200]:
        out['pos'] = 'adj'
    elif 'Adverb' in seg[:200]:
        out['pos'] = 'adv'
    return out


def dewikt(word):
    data = fetch('https://de.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(word))
    if not data:
        return None
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return None
    wt = nfc(wt)
    # chỉ lấy phần tiếng Đức
    m = re.search(r'\{\{Sprache\|Deutsch\}\}(.*?)(?=\n== [^=]|\Z)', wt, re.S)
    sec = m.group(1) if m else wt
    out = {}
    g = re.search(r'\|Genus\s*=\s*([mfn])', sec)
    if g:
        out['gender'] = g.group(1)
        out['pos'] = 'noun'
        out['plural'] = [x.strip() for x in re.findall(r'\|Nominativ Plural(?: \d)?\s*=\s*([^\n|]+)', sec) if x.strip() and x.strip() != '—']
    if 'Deutsch Verb Übersicht' in sec:
        out['pos'] = 'verb'
        er = re.search(r'\|Präsens_er, sie, es\s*=\s*([^\n|]+)', sec)
        p2 = re.search(r'\|Partizip II\s*=\s*([^\n|]+)', sec)
        hv = re.findall(r'\|Hilfsverb\d?\s*=\s*([^\n|]+)', sec)
        out['p3'] = er.group(1).strip() if er else None
        out['p2'] = p2.group(1).strip() if p2 else None
        out['aux'] = [h.strip() for h in hv]
    if 'Deutsch Adjektiv Übersicht' in sec or '{{Wortart|Adjektiv|Deutsch}}' in sec:
        out.setdefault('pos', 'adj')
    if '{{Wortart|Adverb|Deutsch}}' in sec:
        out.setdefault('pos', 'adv')
    out['found'] = bool(m)
    return out


def check_de(v):
    """Trả về (ok, refs, ghi_chú)."""
    lemma = v['lemma']
    a, b = dwds(lemma), dewikt(lemma)
    notes, refs = [], []
    if v['pos'] == 'noun':
        if v.get('no_plural'):
            ok_a = a and a.get('gender') == v['gender']
            ok_b = b and b.get('gender') == v['gender']
        else:
            pl = v['plural'].replace('die ', '', 1)
            ok_a = a and a.get('gender') == v['gender'] and pl in (a.get('plural') or [])
            ok_b = b and b.get('gender') == v['gender'] and pl in (b.get('plural') or [])
        if not ok_a: notes.append(f"DWDS: {a.get('gender') if a else '?'} / {a.get('plural') if a else '?'}")
        if not ok_b: notes.append(f"Wiktionary: {b.get('gender') if b else '?'} / {b.get('plural') if b else '?'}")
    elif v['pos'] == 'verb':
        p3, pf = v.get('praesens_3sg'), v.get('perfekt')
        aux, p2 = (pf.split(' ', 1) + [''])[:2] if pf else ('', '')
        forms = ' , '.join(a.get('forms', [])) if a else ''
        ok_a = bool(a) and a.get('pos') == 'verb' and (not p3 or p3 in forms) and (not p2 or p2 in forms) and (not aux or aux in forms)
        ok_b = bool(b) and b.get('pos') == 'verb' and (not p3 or p3 == b.get('p3')) and (not p2 or p2 == b.get('p2')) and (not aux or aux in (b.get('aux') or []))
        if not ok_a: notes.append(f"DWDS: {forms or a}")
        if not ok_b: notes.append(f"Wiktionary: {b}")
    else:
        # từ loại khác: chỉ cần cả hai nguồn có mục từ tiếng Đức
        ok_a = bool(a) and bool(a.get('raw'))
        ok_b = bool(b) and b.get('found')
        if not ok_a: notes.append('DWDS: không thấy mục từ')
        if not ok_b: notes.append('Wiktionary: không thấy mục tiếng Đức')
    if ok_a: refs.append('DWDS')
    if ok_b: refs.append('de.wiktionary')
    return len(refs) == 2, refs, notes


# ---------------------------------------------------------------- Tiếng Anh
ARPA = {'AA': 'ɑ', 'AE': 'æ', 'AH': 'ʌ', 'AO': 'ɔ', 'AW': 'aʊ', 'AY': 'aɪ', 'EH': 'ɛ', 'ER': 'ɝ', 'EY': 'eɪ', 'IH': 'ɪ',
        'IY': 'i', 'OW': 'oʊ', 'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'u', 'B': 'b', 'CH': 'tʃ', 'D': 'd', 'DH': 'ð', 'F': 'f', 'G': 'ɡ',
        'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l', 'M': 'm', 'N': 'n', 'NG': 'ŋ', 'P': 'p', 'R': 'r', 'S': 's', 'SH': 'ʃ',
        'T': 't', 'TH': 'θ', 'V': 'v', 'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ'}
CMU = {}


def load_cmu(path):
    for line in open(path, encoding='utf-8', errors='replace'):
        line = line.split('#')[0].strip()
        if not line:
            continue
        w, *ph = line.split()
        base = re.sub(r'\(\d+\)$', '', w)
        CMU.setdefault(base, []).append(ph)


def arpa_to_ipa(ph):
    out = []
    for p in ph:
        m = re.match(r'([A-Z]+)(\d)?', p)
        sym, st = m.group(1), m.group(2)
        if sym == 'AH' and st == '0': out.append('ə')
        elif sym == 'ER' and st == '0': out.append('ɚ')
        else: out.append(ARPA[sym])
    return ''.join(out)


def norm_ipa(s):
    s = nfc(s).strip('/[] ')
    s = re.sub(r'[ˈˌ.ː̯͡‿()]', '', s)
    s = s.replace('ɹ', 'r').replace('ɾ', 't').replace('ɫ', 'l').replace('ɡ', 'ɡ').replace('g', 'ɡ')
    s = s.replace('ɝ', 'ər').replace('ɚ', 'ər').replace('ɜr', 'ər').replace('ɜ', 'ər')
    s = s.replace('ʌ', 'ə')  # nguyên âm nhẹ/nặng ghi khác nhau giữa các nguồn
    s = re.sub(r'ər(?=ər)', '', s)
    s = s.replace('əl', 'l').replace('ən', 'n')  # âm tiết l, n
    s = s.replace('ɑr', 'ɑr').replace('ɔr', 'or').replace('oʊr', 'or')
    return s


def skeleton(s):
    return re.sub(r'[aeiouəɪʊɛæɑɔɒʌ]', '', s)


def enwikt_ga(word):
    data = fetch('https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(word))
    if not data:
        return []
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return []
    m = re.search(r'==English==(.*?)(?=\n==[^=]|\Z)', wt, re.S)
    sec = m.group(1) if m else ''
    ga, other = [], []
    for line in sec.split('\n'):
        if '{{IPA|en|' not in line:
            continue
        label = ' '.join(re.findall(r'\|a=([^}|]+)', line)) + ' ' + ' '.join(re.findall(r'\{\{a\|([^}]+)\}\}', line))
        ipas = re.findall(r'\{\{IPA\|en\|([^}]*)\}\}', line)
        vals = [x for p in ipas for x in re.findall(r'/[^/]+/', p)]
        if re.search(r'\bGA\b|GenAm|General American|\bUS\b|cot-caught', label):
            ga += vals
        elif not re.search(r'RP|UK|Received|Australia|Aus|AU|NZ|Scotland|Ireland|India|Northern|Southern|Wales|Cockney|SAE|SSB|\bCA\b|Canada', label):
            other += vals
    return ga or other


def check_en(v):
    word = v['lemma']
    if ' ' in word:
        # cụm từ: kiểm từng từ, ghép phiên âm
        parts = [check_en({'lemma': w}) for w in word.split()]
        ok = all(p[0] for p in parts)
        best = ' '.join(p[3].strip('/') for p in parts if p[3]) if ok else None
        notes = [n for p in parts for n in p[2]]
        return ok, (['en.wiktionary', 'CMUdict'] if ok else []), notes, ('/' + best + '/' if best else None)
    wk = enwikt_ga(word)
    cmu = [arpa_to_ipa(p) for p in CMU.get(word.lower(), [])]
    notes = []
    best = None
    # lượt 1: khớp hoàn toàn sau chuẩn hóa; lượt 2: khớp khung phụ âm (khác nguyên âm nhẹ)
    for exact in (True, False):
        for w in wk:
            if any((norm_ipa(w) == norm_ipa(c)) if exact else (skeleton(norm_ipa(w)) == skeleton(norm_ipa(c))) for c in cmu):
                best = w
                break
        if best: break
    refs = []
    if wk: refs.append('en.wiktionary')
    if cmu: refs.append('CMUdict')
    ok = bool(best)
    if not ok:
        notes.append(f'Wiktionary GA: {wk} · CMU: {cmu}')
    return ok, (refs if ok else refs[:1]), notes, best


# ---------------------------------------------------------------- Chạy
def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    load_cmu(sys.argv[1])
    files = sys.argv[2:] or sorted(glob.glob(os.path.join(ROOT, 'courses', '*', '*', 'u*.json')))
    total = bad = 0
    report = []
    for f in files:
        unit = json.load(open(f, encoding='utf-8'))
        changed = False
        for v in unit['vocab']:
            total += 1
            if unit['course'] == 'de':
                ok, refs, notes = check_de(v)
            else:
                ok, refs, notes, best = check_en(v)
                if ok and best:
                    ipa = '/' + nfc(best).strip('/').replace('ɹ', 'r').replace('̯', '').replace('.', '').replace('͡', '') + '/'
                    if v.get('ipa', {}).get('us') != ipa:
                        v.setdefault('ipa', {})['us'] = ipa
                        changed = True
                    # IPA số nhiều bất quy tắc
                    if v.get('irregular') and v.get('plural'):
                        okp, _, _, bp = check_en({'lemma': v['plural']})
                        if okp and bp:
                            changed = True
                            v['ipa']['us_plural'] = '/' + nfc(bp).strip('/').replace('ɹ', 'r').replace('̯', '').replace('.', '').replace('͡', '') + '/'
                        else:
                            ok = False
                            notes.append(f"số nhiều {v['plural']}: chưa khớp 2 nguồn")
            new_status = 'verified' if ok else 'needs_check'
            if v.get('refs') != refs or v.get('status') != new_status:
                v['refs'], v['status'] = refs, new_status
                changed = True
            if not ok:
                bad += 1
                report.append(f"{v['id']} {v['lemma']}: " + ' | '.join(notes))
        if changed:
            json.dump(unit, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            open(f, 'a', encoding='utf-8').write('\n')
        json.dump(cache, open(CACHE_PATH, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'Đã kiểm {total} mục, {total - bad} khớp 2 nguồn, {bad} cần xem lại.')
    for r in report:
        print('  ✗', r)


if __name__ == '__main__':
    main()
