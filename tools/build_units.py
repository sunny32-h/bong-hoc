"""Dựng file unit đầy đủ (courses/…) từ file nguồn viết gọn (content/…).

Chạy:  python3 tools/build_units.py            (dựng mọi file trong content/)
Sau đó chạy tools/check_sources.py để đối chiếu 2 nguồn (ghi refs, status, IPA).

Cách viết từ vựng trong file nguồn (mỗi mục là một object):
  Tiếng Đức
    {"noun": "Name", "g": "m", "pl": "Namen", "vi": "tên", "ex": "…", "exvi": "…", "tip": "…", "rule": "e", "cog": "…"}
    {"noun": "Wetter", "g": "n", "nopl": true, …}                  danh từ không có số nhiều
    {"verb": "heißen", "p3": "heißt", "pf": "hat geheißen", "sep": false, …}
    {"word": "gut", "pos": "adj", …}                                 adj / adv / phrase / num / det / prep / conj / pron / interj
  Tiếng Anh
    {"noun": "book", "art": "a", "pl": "books", "ps": "s", "irr": false, "col": ["read a book"], …}
    {"verb": "watch", "s3": "watches", "past": "watched", …}
    {"word": "nice", "pos": "adj", …}
  "forms": ["…"] (tùy chọn) liệt kê thêm dạng từ xuất hiện trong câu ví dụ.
Các phần còn lại của unit (grammar, listening, reading, speaking, practice, test) viết y như file đầy đủ.
"""
import glob, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = {'m': 'der', 'f': 'die', 'n': 'das'}


def old_entries(path):
    """Giữ lại refs/status/ipa đã đối chiếu từ lần dựng trước (theo lemma + từ loại)."""
    if not os.path.exists(path):
        return {}
    try:
        u = json.load(open(path, encoding='utf-8'))
    except Exception:
        return {}
    return {(v['lemma'], v['pos']): v for v in u.get('vocab', [])}


def build_vocab(course, uid, items, old):
    out = []
    for i, s in enumerate(items, 1):
        v = {'id': f'{uid}-v{i:02d}'}
        if 'noun' in s:
            v.update(lemma=s['noun'], pos='noun')
            if course == 'de':
                v.update(gender=s['g'], article=ART[s['g']])
                if s.get('nopl'):
                    v['no_plural'] = True
                else:
                    v['plural'] = 'die ' + s['pl']
            else:
                v.update(article=s.get('art'), plural=s.get('pl'), plural_sound=s.get('ps'))
                if s.get('irr'):
                    v['irregular'] = True
                if s.get('nopl'):
                    v['no_plural'] = True
                    for k in ('plural', 'plural_sound', 'article'):
                        v.pop(k, None)
        elif 'verb' in s:
            v.update(lemma=s['verb'], pos='verb')
            if course == 'de':
                v.update(praesens_3sg=s.get('p3'), perfekt=s.get('pf'))
                if s.get('sep'):
                    v['separable'] = True
                if s.get('refl'):
                    v['reflexive'] = True
            else:
                v.update(s3=s.get('s3'), past=s.get('past'))
                if s.get('irr'):
                    v['irregular'] = True
        else:
            v.update(lemma=s['word'], pos=s['pos'])
        v['meaning_vi'] = s['vi']
        if s.get('col'):
            v['collocations'] = s['col']
        v['examples'] = [{course: s['ex'], 'vi': s['exvi']}]
        if s.get('tip'):
            v['tip_vi'] = s['tip']
        if s.get('rule'):
            v['rule'] = s['rule']
        if s.get('forms'):
            v['forms'] = s['forms']
        v['cognate_group'] = s.get('cog')
        prev = old.get((v['lemma'], v['pos']))
        if prev:
            for k in ('ipa', 'refs', 'status'):
                if k in prev:
                    v[k] = prev[k]
        v.setdefault('status', 'needs_check')
        v.setdefault('refs', [])
        out.append(v)
    return out


def main():
    srcs = sorted(glob.glob(os.path.join(ROOT, 'content', '*', '*', 'u*.json')))
    for src in srcs:
        s = json.load(open(src, encoding='utf-8'))
        course = s['id'].split('-')[0]
        rel = os.path.relpath(src, os.path.join(ROOT, 'content', course))
        dst = os.path.join(ROOT, 'courses', course, rel)
        old = old_entries(dst)
        unit = {'id': s['id'], 'course': course, 'level': s['level'], 'order': s['order'],
                'title': s['title'], 'title_vi': s['title_vi'], 'can_do_vi': s['can_do_vi'],
                'vocab': build_vocab(course, s['id'], s['vocab'], old)}
        if s.get('can_do'):
            unit['can_do'] = s['can_do']  # từ B1: mục tiêu bằng ngôn ngữ đích
        for k in ('grammar', 'listening', 'reading', 'speaking', 'practice', 'test', 'review_from'):
            if k in s:
                unit[k] = s[k]
        unit.setdefault('review_from', [])
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        json.dump(unit, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(dst, 'a', encoding='utf-8').write('\n')
        print('dựng', os.path.relpath(dst, ROOT), f"({len(unit['vocab'])} từ)")
    # Cập nhật course.json: gắn file cho unit đã có nội dung
    for course in ('de', 'en'):
        cpath = os.path.join(ROOT, 'courses', course, 'course.json')
        cj = json.load(open(cpath, encoding='utf-8'))
        for lv in cj['levels']:
            lt = os.path.join(ROOT, 'courses', course, lv['id'].lower(), 'level-test.json')
            if os.path.exists(lt):
                lv['levelTest'] = f"{lv['id'].lower()}/level-test.json"
            for u in lv['units']:
                f = os.path.join(ROOT, 'courses', course, lv['id'].lower(), f"u{u['order']:02d}.json")
                if os.path.exists(f):
                    u['file'] = f"{lv['id'].lower()}/u{u['order']:02d}.json"
        json.dump(cj, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
