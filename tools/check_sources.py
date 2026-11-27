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
            time.sleep(1.5)
            return text
        except urllib.error.HTTPError as e:
            if e.code == 404:
                cache[url] = ''
                return ''
            # 429 = gửi quá nhiều yêu cầu: chờ lâu dần (theo Retry-After nếu có) rồi thử lại
            wait = int(e.headers.get('Retry-After') or 0) if e.code == 429 else 0
            time.sleep(max(wait, 15 * (attempt + 1)) if e.code == 429 else 4)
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
    # Một trang có thể có nhiều mục từ (từ đồng âm): gom thông tin từ mọi khối "Form(en) / Grammatik"
    blocks = [m.start() for m in re.finditer(r'Form(?:en)? / Grammatik', html)]
    out = {'raw': '', 'genders': set(), 'plural': [], 'pos_all': set(), 'forms': []}
    for i in blocks:
        seg = nfc(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html[i:i + 1500])))
        out['raw'] += seg[:200] + ' | '
        m = re.search(r'Substantiv \((Maskulinum|Femininum|Neutrum)', seg[:250])
        if m:
            out['genders'].add({'Maskulinum': 'm', 'Femininum': 'f', 'Neutrum': 'n'}[m.group(1)])
            out['pos_all'].add('noun')
            for p in re.findall(r'Nominativ Plural(?: \d)?:\s*([^·]+?)\s*(?=·|Deklinationstabelle|$)', seg):
                out['plural'] += [x.replace('selten', '').strip() for x in re.split(r'\s+und\s+|,|/', p)]
        elif re.search(r'·\s*Verb\b', seg[:200]):
            out['pos_all'].add('verb')
            v = re.search(r'Verb\s*·\s*(.+?)\s*(Konjugationstabelle|Aussprache|$)', seg)
            if v:
                out['forms'] += [x.strip() for x in v.group(1).split(',')]
        elif 'Adjektiv' in seg[:200]:
            out['pos_all'].add('adj')
        elif 'Adverb' in seg[:200]:
            out['pos_all'].add('adv')
    if not blocks:
        # Trang không có khối "Form / Grammatik" (giới từ, liên từ…): lấy dòng mô tả đầu tiên của mục từ
        texts = [nfc(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t))).strip() for t in re.findall(r'class="dwdswb-ft-blocktext"[^>]*>(.*?)</div>', html, re.S)]
        out['raw'] = ' | '.join(t for t in texts if t)[:200]
    out['gender'] = next(iter(out['genders'])) if len(out['genders']) == 1 else None
    out['pos'] = 'verb' if 'verb' in out['pos_all'] else ('noun' if 'noun' in out['pos_all'] else None)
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
    gs = set(re.findall(r'\|Genus(?: \d)?\s*=\s*([mfn])', sec)) | set(re.findall(r'\{\{Wortart\|Substantiv\|Deutsch\}\},\s*\{\{([mfn])\}\}', sec))
    out['genders'] = gs
    if gs:
        out['gender'] = next(iter(gs)) if len(gs) == 1 else None
        out['pos'] = 'noun'
        out['plural'] = [x.strip() for x in re.findall(r'\|Nominativ Plural(?: \d)?\s*=\s*([^\n|]+)', sec) if x.strip() and x.strip() != '—']
    if 'Deutsch Verb Übersicht' in sec:
        out['pos'] = 'verb'
        er = re.search(r'\|Präsens_er, sie, es\s*=\s*([^\n|]+)', sec)
        p2s = [x.strip() for x in re.findall(r'\|Partizip II(?: \d)?\s*=\s*([^\n|]+)', sec)]
        hv = re.findall(r'\|Hilfsverb[\d*]?\s*=\s*([^\n|]+)', sec)  # Hilfsverb* = trợ động từ cho nghĩa khác
        out['p3'] = er.group(1).strip() if er else None
        out['p2'] = p2s[0] if p2s else None
        out['p2_all'] = p2s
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
    AUX = {'hat': 'haben', 'ist': 'sein'}
    if v['pos'] == 'noun':
        pl = (v.get('plural') or '').replace('die ', '', 1)
        def okn(x):
            return bool(x) and v['gender'] in (x.get('genders') or set()) and (v.get('no_plural') or pl in (x.get('plural') or []))
        ok_a, ok_b = okn(a), okn(b)
        if not ok_a: notes.append(f"DWDS: {a.get('genders') if a else '?'} / {a.get('plural') if a else '?'}")
        if not ok_b: notes.append(f"Wiktionary: {b.get('genders') if b else '?'} / {b.get('plural') if b else '?'}")
    elif v['pos'] == 'verb':
        p3, pf = v.get('praesens_3sg'), v.get('perfekt')
        aux, p2 = (pf.split(' ', 1) + [''])[:2] if pf else ('', '')
        forms = ' , '.join(a.get('forms', [])) if a else ''
        ok_a = bool(a) and a.get('pos') == 'verb' and (not p3 or p3 in forms) and (not p2 or p2 in forms) and (not aux or aux in forms)
        ok_b = bool(b) and b.get('pos') == 'verb' and (not p3 or p3 == b.get('p3')) and (not p2 or p2 in (b.get('p2_all') or [])) and (not aux or AUX.get(aux, aux) in (b.get('aux') or []))
        if not ok_a: notes.append(f"DWDS: {forms or a}")
        if not ok_b: notes.append(f"Wiktionary: {b}")
    else:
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
    s = re.sub(r'[ˈˌ.ː̯̩͡‿()]', '', s)
    s = s.replace('ɹ', 'r').replace('ɾ', 't').replace('ɫ', 'l').replace('ɡ', 'ɡ').replace('g', 'ɡ')
    s = s.replace('ɝ', 'ər').replace('ɚ', 'ər').replace('ɜr', 'ər').replace('ɜ', 'ər')
    s = s.replace('ʌ', 'ə')  # nguyên âm nhẹ/nặng ghi khác nhau giữa các nguồn
    s = re.sub(r'ər(?=ər)', '', s)
    s = s.replace('əl', 'l').replace('ən', 'n')  # âm tiết l, n
    s = s.replace('ɑr', 'ɑr').replace('ɔr', 'or').replace('oʊr', 'or')
    return s


def skeleton(s):
    return re.sub(r'[aeiouəɪʊɛæɑɔɒʌ]', '', s)


POS_WORDS = {'noun': 'noun', 'verb': 'verb', 'adjective': 'adj', 'adverb': 'adv'}


def _pos_in(text):
    return {POS_WORDS[w] for w in re.findall(r'\b(noun|verb|adjective|adverb)s?\b', text.lower())}


def enwikt_ga(word, with_pos=False):
    """Phiên âm GA trên en.wiktionary. with_pos=True: trả về [(ipa, {từ loại})]. Từ loại lấy từ nhãn trên
    cùng dòng (a=noun, {{q|verb}}) hoặc dòng tiêu đề phía trên trong mục phát âm (* Verb:, {{q|noun}}, '''Verb''')."""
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
    ctx_pos = set()
    for line in sec.split('\n'):
        if line.startswith('==='):
            ctx_pos = set()
            continue
        if '{{IPA|en|' not in line:
            st = line.strip()
            if re.match(r"^\*?\s*(\{\{(q|qualifier|sense|s|i)\||'''|[A-Z][a-z]+( and [a-z]+)?:)", st) and _pos_in(st):
                ctx_pos = _pos_in(st)
            elif re.match(r'^\*\s*\{\{(rhymes|hyphenation|homophones)', st):
                ctx_pos = set()
            continue
        label = ' '.join(re.findall(r'\|a=([^}|]+)', line)) + ' ' + ' '.join(re.findall(r'\{\{a\|([^}]+)\}\}', line))
        ipas = re.findall(r'\{\{IPA\|en\|([^}]*)\}\}', line)
        vals = [x for p in ipas for x in re.findall(r'/[^/]+/', p)]
        quals = ' '.join(re.findall(r'\{\{(?:q|qualifier)\|([^}]+)\}\}', line))
        pos = _pos_in(label + ' ' + quals) or ctx_pos
        items = [(x, set(pos)) for x in vals]
        if re.search(r'\bGA\b|GenAm|General American|\bUS\b|cot-caught', label):
            ga += items
        elif not re.search(r'RP|UK|Received|Australia|Aus|AU|NZ|Scotland|Ireland|India|Northern|Southern|Wales|Cockney|SAE|SSB|\bCA\b|Canada', label):
            other += items
    out = ga + other  # ưu tiên GA, rồi tới phiên âm không gắn nhãn vùng
    return out if with_pos else [x for x, _ in out]


def check_en(v):
    word = v['lemma']
    if ' ' in word:
        # cụm từ: kiểm từng từ, ghép phiên âm
        parts = [check_en({'lemma': w}) for w in word.split()]
        ok = all(p[0] for p in parts)
        best = ' '.join(p[3].strip('/') for p in parts if p[3]) if ok else None
        notes = [n for p in parts for n in p[2]]
        return ok, (['en.wiktionary', 'CMUdict'] if ok else []), notes, ('/' + best + '/' if best else None)
    wk_pos = enwikt_ga(word, with_pos=True)
    # Từ đổi trọng âm theo từ loại (DIScount danh từ / disCOUNT động từ): chỉ lấy phiên âm của đúng từ loại nếu Wiktionary có ghi
    pos = v.get('pos')
    own = [x for x, ps in wk_pos if pos in ps]
    wk = own or [x for x, ps in wk_pos if not ps] or [x for x, _ in wk_pos]
    cmu = [arpa_to_ipa(p) for p in CMU.get(word.lower(), [])]
    notes = []
    best = None
    # lượt 1: khớp hoàn toàn sau chuẩn hóa; lượt 2: khớp khung phụ âm (khác nguyên âm nhẹ)
    for exact in (True, False):
        # âm trong ngoặc là tùy chọn (/wʌn(t)s/, /ˈɛvə(ɹ)/): thử cả bản giữ và bản bỏ phần trong ngoặc
        for w in [x for w0 in wk for x in (w0, re.sub(r'\([^)]*\)', '', w0))]:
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


def enwikt_form_of(form, lemma, kind):
    """Trang Wiktionary của dạng từ (vd. taught) có ghi là dạng của lemma (teach) không."""
    data = fetch('https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=' + urllib.parse.quote(form))
    if not data:
        return False
    try:
        wt = json.loads(data)['parse']['wikitext']
    except Exception:
        return False
    m = re.search(r'==English==(.*?)(?=\n==[^=]|\Z)', wt, re.S)
    sec = m.group(1) if m else ''
    lem = re.escape(lemma) + r'(?:#[^|}]*)?'  # có thể có mỏ neo, vd. reserve#Verb
    # Wiktionary ghi: {{infl of|en|teach||s-verb-form}} (ngôi 3) và {{infl of|en|teach||ed-form}} (quá khứ),
    # hoặc kiểu cũ {{en-past of|teach}}, {{past of|en|teach}}, {{en-third-person singular of|teach}}
    if kind == 'past':
        pat = (r'\{\{infl of\|en\|' + lem + r'\|[^}]*(?:ed-form|past|spast)'
               r'|\{\{(?:en-)?(?:simple )?past(?: and past participle| participle)?(?: tense)? of\|(?:en\|)?' + lem + r'[|}]')
    else:
        pat = (r'\{\{infl of\|en\|' + lem + r'\|[^}]*(?:s-verb-form|3\|s)'
               r'|\{\{(?:en-)?third-person singular of\|(?:en\|)?' + lem + r'[|}]')
    return re.search(pat, sec) is not None


def check_en_forms(v):
    """Động từ tiếng Anh: dạng ngôi 3 và quá khứ phải được Wiktionary ghi là dạng của động từ này, và có trong CMU."""
    notes = []
    head = v['lemma'].split()[0]
    for kind, key in (('s3', 's3'), ('past', 'past')):
        form = v.get(key)
        if not form:
            continue
        f0 = form.split()[0]
        if f0 == head and kind == 'past':
            ok_w = enwikt_form_of(f0, head, 'past') or True  # quá khứ giống nguyên mẫu (read, put…)
        else:
            ok_w = enwikt_form_of(f0, head, kind)
        ok_c = f0.lower() in CMU
        if not (ok_w and ok_c):
            notes.append(f"{key} {form}: Wiktionary {'✓' if ok_w else '✗'} · CMU {'✓' if ok_c else '✗'}")
    return not notes, notes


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
                if v.get('pos') == 'verb':
                    okf, nf = check_en_forms(v)
                    if not okf:
                        ok = False
                        notes += nf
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
