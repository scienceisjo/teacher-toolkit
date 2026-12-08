# -*- coding: utf-8 -*-
"""연결 쌍 묶음 파일.

두 가지를 받는다.
  · 새로 찾은 쌍(문서에 적혀 있는데 빠져 있던 것) → 연결 이름과 설명
  · 모든 쌍 → 이 연결이 실제로 잇는 성취기준 코드
코드는 목록에서 고르게만 하고, 문장은 빌드가 원문에서 꺼낸다.
"""
import json, os, sys, io

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.join(HERE, 'pair_pkg')
os.makedirs(PKG, exist_ok=True)
out = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
U = cur['units']
byId = {u['id']: u for u in U}
LINKS = json.load(open(os.path.join(HERE, 'links.json'), encoding='utf-8'))
SUBJ = cur['subjects']

RANK = {'e34': 0, 'e56': 1, 'm13': 2, 'h1': 3.0, 'h2': 3.5}
GN = {'e34': '초3~4', 'e56': '초5~6', 'm13': '중1~3', 'h1': '통합과학1(고1)', 'h2': '통합과학2(고1)'}
for k, s in SUBJ.items():
    GN[k] = s['name'] + '(고2~3)'


def rank(u):
    return RANK.get(u['grade'], 4)


# 추출기 재사용
src = io.open(os.path.join(HERE, 'audit_links.py'), encoding='utf-8').read().split('rows, nSent = [], 0')[0]
src = '\n'.join(l for l in src.split('\n') if 'sys.stdout' not in l)
ns = {'__file__': os.path.join(HERE, 'audit_links.py')}
exec(compile(src, 'al', 'exec'), ns)
parse = ns['parse']

# 모든 쌍 + 근거 문장
pairs = {}
for u in U:
    for t in u.get('goryeo', []):
        if '연계' not in t:
            continue
        for i in parse(t):
            if i == u['id']:
                continue
            k = tuple(sorted((u['id'], i)))
            pairs.setdefault(k, {'ev': []})
            if t not in pairs[k]['ev']:
                pairs[k]['ev'].append(t)
for u in U:
    for i in u['prev'] + u['next'] + u['related']:
        pairs.setdefault(tuple(sorted((u['id'], i))), {'ev': []})

have = set()
for uid, v in LINKS.items():
    for other in (v.get('links') or {}):
        have.add(tuple(sorted((uid, other))))

rows = []
for (x, y), v in sorted(pairs.items()):
    a, b = byId[x], byId[y]
    if rank(a) > rank(b):
        a, b = b, a
    rows.append({'a': a['id'], 'b': b['id'], 'new': tuple(sorted((x, y))) not in have, 'ev': v['ev']})

nNew = sum(1 for r in rows if r['new'])
print(f'연결 쌍 {len(rows)}개 (그중 새로 찾은 것 {nNew}개)', file=out)

N = 8
batches = [rows[i::N] for i in range(N)]
for bi, b in enumerate(batches):
    L = []
    for r in b:
        a, z = byId[r['a']], byId[r['b']]
        L.append(f'### PAIR {r["a"]} -> {r["b"]}   [{"새 연결 — 이름과 설명도 써야 함" if r["new"] else "기존 연결 — 코드만"}]')
        L.append(f'앞: {a["title"]} [{GN.get(a["grade"], a["grade"])}]')
        for s in a['standards']:
            L.append(f'   A|{s["code"]}| {s["text"]}')
        L.append(f'뒤: {z["title"]} [{GN.get(z["grade"], z["grade"])}]')
        for s in z['standards']:
            L.append(f'   B|{s["code"]}| {s["text"]}')
        if r['ev']:
            L.append('교육과정 문서의 연계 문장:')
            for e in r['ev'][:2]:
                L.append(f'   · {e}')
        old = ((LINKS.get(r['a']) or {}).get('links') or {}).get(r['b']) \
            or ((LINKS.get(r['b']) or {}).get('links') or {}).get(r['a'])
        if old:
            L.append(f'기존 이름: {old.get("label", "")}')
            L.append(f'기존 설명: {old.get("why", "")}')
        L.append('')
        L.append('=' * 68)
        L.append('')
    p = os.path.join(PKG, f'pair{bi}.txt')
    open(p, 'w', encoding='utf-8').write('\n'.join(L))
    print(f'  pair{bi}.txt  {len(b)}쌍  {os.path.getsize(p)//1024}KB', file=out)

json.dump(rows, open(os.path.join(HERE, 'pair_index.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
out.flush()
