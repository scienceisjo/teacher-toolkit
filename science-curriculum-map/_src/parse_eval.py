# -*- coding: utf-8 -*-
"""별책9 '나. 평가' 절 → evaluation.json (과목 단위).

구조: (1) 평가의 방향 / (2) 평가 방법 아래에 (가)(나)(다)… 항목,
각 항목 밑에 • 하위 불릿이 붙는다.
"""
import json, os, re, sys, io

HERE = os.path.dirname(os.path.abspath(__file__))
out = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SEC = json.load(open(os.path.join(HERE, 'source_sections.json'), encoding='utf-8'))
CUR = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))

# 문서의 과목 이름 → 앱의 grade 키
MAP = {
    '과학': ['e34', 'e56', 'm13'],
    '통합과학1, 통합과학2': ['h1', 'h2'],
}
for k, s in CUR['subjects'].items():
    MAP[s['name']] = [k]

SUB = re.compile(r'^\((\d)\)\s*(.+?)\s*$')
ITEM = re.compile(r'^\(([가나다라마바사아자차])\)\s*(.+)$')
BULLET = re.compile(r'^[•·⋅]\s*(.+)$')


def norm(t):
    return re.sub(r'\s+', ' ', t).strip()


def parse(text):
    groups, cur_g, cur_i = [], None, None
    for raw in text.split('\n'):
        t = raw.strip()
        if not t or t.startswith('!['):
            continue
        m = SUB.match(t)
        if m:
            cur_g = {'name': norm(m.group(2)), 'items': []}
            groups.append(cur_g)
            cur_i = None
            continue
        m = ITEM.match(t)
        if m and cur_g:
            cur_i = {'mark': m.group(1), 'text': norm(m.group(2)), 'subs': []}
            cur_g['items'].append(cur_i)
            continue
        m = BULLET.match(t)
        if m and cur_i:
            cur_i['subs'].append(norm(m.group(1)))
            continue
        # 앞 문장이 이어지는 줄
        if cur_i:
            if cur_i['subs']:
                cur_i['subs'][-1] += ' ' + norm(t)
            else:
                cur_i['text'] += ' ' + norm(t)
    return groups


# ── 평가 계획을 쓸 때 바로 필요한 다섯 가지 ──────────────
# 자리가 과목마다 같은지 확인했다(17/17). 그래도 자리로 찾지 않고 문구로 찾는다.
KEY = {
    'balance': r'지식[⋅·]이해\s*중심의?\s*평가를\s*지양',
    'special': r'학습\s*부진.*특수교육\s*대상',
    'process': r'수집[⋅·]분석\s*및\s*해석.*의사소통과\s*협업',
    'value':   r'흥미와\s*가치\s*인식.*창의성',
    'methods': r'지필\s*평가.*동료\s*평가',
}
# 가운뎃점 목록을 쉼표로 끊되 괄호 안의 쉼표는 건드리지 않는다
def splitList(seg):
    out2, depth, cur = [], 0, ''
    for ch in seg:
        if ch in '(（':
            depth += 1
        elif ch in ')）':
            depth -= 1
        if ch == ',' and depth == 0:
            out2.append(cur.strip()); cur = ''
        else:
            cur += ch
    if cur.strip():
        out2.append(cur.strip())
    return [x for x in out2 if x]


def pickList(text, kind):
    """문장 가운데의 열거 부분만 떼어낸다."""
    if kind == 'process':
        m = re.search(r'(문제\s*인식[^.]*?|수집[⋅·]분석[^.]*?)\s*등과\s*관련된', text)
    elif kind == 'value':
        m = re.search(r'(흥미와\s*가치\s*인식[^.]*?)\s*등을\s*평가', text)
    elif kind == 'methods':
        m = re.search(r'(지필\s*평가[^.]*?)\s*등의\s*다양한', text)
    else:
        return []
    return splitList(m.group(1)) if m else []


def findKey(groups):
    flat = []
    for g in groups:
        for it in g['items']:
            flat.append(it['text'])
            flat += it['subs']
    res = {}
    for k, pat in KEY.items():
        hit = next((t for t in flat if re.search(pat, t)), None)
        if not hit:
            continue
        res[k] = {'text': hit}
        lst = pickList(hit, k)
        if lst:
            res[k]['list'] = lst
    return res


data, warn = {}, []
for subject, secs in SEC.items():
    if '평가' not in secs:
        continue
    for grade in MAP.get(subject, []):
        g = parse('\n'.join(secs['평가']))
        if len(g) != 2:
            warn.append(f'{subject}: 하위 묶음이 {len(g)}개 (2개여야 함)')
        _k = findKey(g)
        # 별책9 원문(고시문·PDF 모두)에 이 문장의 앞부분이 빠져 있다.
        # 원문 그대로 싣되 화면에 그렇게 밝힌다.
        if subject == '행성우주과학' and 'process' in _k:
            _k['process']['docNote'] = (
                '원문에 이렇게 적혀 있습니다. 다른 과목에는 '
                '"과학적 탐구에 필요한 문제 인식 및 가설 설정, 탐구 설계 및 수행, 자료 "'
                '가 앞에 붙어 있어, 고시문의 탈락으로 보입니다.')
        data[grade] = {'subject': subject, 'groups': g, 'key': _k}

json.dump(data, open(os.path.join(HERE, 'evaluation.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

nI = sum(len(g['items']) for v in data.values() for g in v['groups'])
nS = sum(len(i['subs']) for v in data.values() for g in v['groups'] for i in g['items'])
print(f'evaluation.json: {len(data)}개 학년/과목 키 · 항목 {nI}개 · 하위 불릿 {nS}개', file=out)
for w in warn:
    print('  !!', w, file=out)

print('\n=== 과목마다 몇 개씩 ===', file=out)
seen = set()
for k, v in data.items():
    if v['subject'] in seen:
        continue
    seen.add(v['subject'])
    d = ' / '.join(f"{g['name']} {len(g['items'])}항목·불릿 {sum(len(i['subs']) for i in g['items'])}"
                   for g in v['groups'])
    print(f"  {v['subject'][:16]:18s} {d}", file=out)
out.flush()
