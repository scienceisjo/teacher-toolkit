# -*- coding: utf-8 -*-
"""고려사항의 '~와 연계된다' 문장에서 상대 단원을 전수 추출해 현재 연결과 대조한다.

문장 꼴이 두 가지다.
  ① 학년군 '단원명'과 '단원명'      → 그 학년군의 단원
  ② '과목명'의 단원명, 단원명 및 단원명 → 그 과목의 단원 (따옴표 없이 이어 적는다)
지금 파서는 ②를 놓쳐서 통합과학↔선택과목 연결이 통째로 빠졌다.
"""
import json, os, re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
U = cur['units']
byId = {u['id']: u for u in U}
SUBJ = cur['subjects']


QUOTES = '‘’\'"·⋅‧'


def norm(t):
    return ''.join(ch for ch in t if not ch.isspace() and ch not in QUOTES)


# 과목/학년군 이름 → 그 안의 단원을 찾을 때 쓸 grade 키
CTX = {'통합과학1': ['h1'], '통합과학2': ['h2'], '통합과학1,2': ['h1', 'h2'],
       '통합과학1, 2': ['h1', 'h2'], '통합과학 1': ['h1'], '통합과학 2': ['h2'],
       '통합과학': ['h1', 'h2']}
for k, s in SUBJ.items():
    CTX[s['name']] = [k]
GRADEWORD = [
    (r'초등학교\s*3\s*[∼~-]\s*4\s*학년군', ['e34']),
    (r'초등학교\s*5\s*[∼~-]\s*6\s*학년군', ['e56']),
    (r'중학교\s*1\s*[∼~-]\s*3\s*학년군?', ['m13']),
    (r'3\s*[∼~-]\s*4\s*학년군', ['e34']),
    (r'5\s*[∼~-]\s*6\s*학년군', ['e56']),
    (r'1\s*[∼~-]\s*3\s*학년군?', ['m13']),
]
# 단원명 → id (같은 이름이 여러 학년에 있으므로 grade 로 좁힌다)
TITLE = {}
for u in U:
    TITLE.setdefault(norm(u['title']), []).append(u)


def resolve(name, grades):
    hits = TITLE.get(norm(name), [])
    if grades:
        g = [h for h in hits if h['grade'] in grades]
        if g:
            return g
    return hits if not grades else []


QUOTE = re.compile(r'[‘\'"]([^’\'"]{2,24})[’\'"]')


def parse(sent):
    """문장 → 상대 단원 id 목록"""
    out, ctx = [], []
    pos = 0
    for m in QUOTE.finditer(sent):
        head = sent[pos:m.start()]
        # 따옴표 앞의 학년군 표시가 있으면 문맥을 바꾼다
        for pat, g in GRADEWORD:
            if re.search(pat + r'[^’‘\'"]{0,6}$', head):
                ctx = g
                break
        name = m.group(1).strip()
        key = norm(name)
        # 이 따옴표가 과목명이면 문맥이 되고, 뒤에 따옴표 없이 이어지는 단원명을 받는다
        sub = next((v for k, v in CTX.items() if norm(k) == key), None)
        if sub:
            ctx = sub
            tail = sent[m.end():]
            mm = re.match(r'\s*의\s*([^’‘\'"]+)', tail)
            if mm:
                seg = mm.group(1)
                seg = re.split(r'과\s*연계된다|와\s*연계된다|연계된다', seg)[0]
                for part in re.split(r'[,、]|\s및\s', seg):
                    part = part.strip(' .·,’‘')
                    part = re.sub(r'(과|와)$', '', part).strip()
                    if not part:
                        continue
                    for h in resolve(part, ctx):
                        out.append(h['id'])
        else:
            for h in resolve(name, ctx):
                out.append(h['id'])
        pos = m.end()
    return out


# 빌드가 이미 채워 넣은 것(pair_link.json)도 '있는 것'으로 친다.
# 이 파일이 곧 복구 결과이므로, 여기까지 반영하고도 남는 것이 진짜 누락이다.
APPLIED = {}
_pl = os.path.join(HERE, 'pair_link.json')
if os.path.exists(_pl):
    for _k in json.load(open(_pl, encoding='utf-8')):
        _a, _b = _k.split('|')
        APPLIED.setdefault(_a, set()).add(_b)
        APPLIED.setdefault(_b, set()).add(_a)

rows, nSent = [], 0
for u in U:
    found = set()
    for t in u.get('goryeo', []):
        if '연계' not in t:
            continue
        nSent += 1
        for i in parse(t):
            if i != u['id']:
                found.add(i)
    have = set(u['prev']) | set(u['next']) | set(u['related']) | APPLIED.get(u['id'], set())
    miss = found - have
    if miss:
        rows.append((u['id'], u['title'], sorted(miss)))

print(f'연계 문장 {nSent}개 검사 · 현재 연결에 없는 상대가 있는 단원 {len(rows)}개')
tot = sum(len(m) for _, _, m in rows)
print(f'놓친 연결 총 {tot}쌍')
print()
by = {}
for uid, t, miss in rows:
    for m in miss:
        a, b = byId[uid], byId[m]
        k = (a['grade'] in ('h1', 'h2')) + (b['grade'] in ('h1', 'h2'))
        by.setdefault('통합과학 포함' if k else '그 외', []).append((uid, m))
for k, v in by.items():
    print(f'  {k}: {len(v)}쌍')
print()
print('=== 놓친 것 (앞 30단원) ===')
for uid, t, miss in rows[:30]:
    print(f'  {uid:8s} {t[:18]:20s} → ' + ', '.join(f'{m}({byId[m]["title"][:12]})' for m in miss))

json.dump({uid: miss for uid, _, miss in rows},
          open(os.path.join(HERE, 'link_missing.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
print('\n→ link_missing.json 저장')
