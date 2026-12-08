# -*- coding: utf-8 -*-
"""연결 보수 워크플로 결과 → pair_link.json.

· 문서에 적혀 있는데 빠져 있던 쌍을 채운다 (방향은 학년으로 정한다)
· 모든 쌍에 '어느 성취기준이 이어지는가' 코드를 붙인다
코드는 그 단원의 것인지 여기서 한 번 더 거른다.
"""
import json, os, sys, io

HERE = os.path.dirname(os.path.abspath(__file__))
out = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
WF = (r'C:\Users\user\.claude\projects'
      r'\C--Users-user-OneDrive-------------------------'
      r'\7700903d-002c-43ed-823f-919cc1749efc\subagents\workflows\wf_2d1dda6b-3e7\journal.jsonl')

cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
byId = {u['id']: u for u in cur['units']}
codesOf = {u['id']: {s['code'] for s in u['standards']} for u in cur['units']}
idx = json.load(open(os.path.join(HERE, 'pair_index.json'), encoding='utf-8'))
want = {(r['a'], r['b']): r for r in idx}

rows = [json.loads(l) for l in open(WF, encoding='utf-8')]
res = [o['result'] for o in rows if o.get('type') == 'result' and isinstance(o.get('result'), dict)]

link, nfix = {}, 0
for r in res:
    for x in r.get('rows', []):
        k = (x.get('a'), x.get('b'))
        if k in want:
            link[k] = dict(x)
for r in res:
    for x in r.get('fixes', []):
        k = (x.get('a'), x.get('b'))
        if k in want:
            link[k] = dict(x)
            nfix += 1

RANK = {'e34': 0, 'e56': 1, 'm13': 2, 'h1': 3.0, 'h2': 3.5}
def rank(uid):
    return RANK.get(byId[uid]['grade'], 4)

bad, out_rows = 0, {}
for (a, b), r in link.items():
    ca = [c for c in (r.get('codesA') or []) if c in codesOf[a]]
    cb = [c for c in (r.get('codesB') or []) if c in codesOf[b]]
    bad += len(r.get('codesA') or []) - len(ca)
    bad += len(r.get('codesB') or []) - len(cb)
    e = {'kind': 'related' if rank(a) == rank(b) else 'next',
         'codesA': ca, 'codesB': cb, 'new': want[(a, b)]['new']}
    if want[(a, b)]['new']:
        e['label'] = (r.get('label') or '').strip()
        e['why'] = (r.get('why') or '').strip()
    out_rows[f'{a}|{b}'] = e

miss = [f'{a}|{b}' for (a, b) in want if (a, b) not in link]
json.dump(out_rows, open(os.path.join(HERE, 'pair_link.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

nNew = sum(1 for v in out_rows.values() if v['new'])
nCode = sum(len(v['codesA']) + len(v['codesB']) for v in out_rows.values())
noCode = sum(1 for v in out_rows.values() if not v['codesA'] and not v['codesB'])
noLab = sum(1 for v in out_rows.values() if v['new'] and (not v.get('label') or not v.get('why')))
print(f'pair_link.json: {len(out_rows)}/{len(want)}쌍 · 새 연결 {nNew} · 코드 {nCode}개 '
      f'· 검증 수정 {nfix}쌍 · 그 단원 것이 아니어서 버린 코드 {bad}개', file=out)
print(f'  코드가 하나도 없는 쌍 {noCode} · 새 연결인데 이름/설명이 빈 것 {noLab}', file=out)
if miss:
    print(f'  !! 답이 없는 쌍 {len(miss)}개: {miss[:6]}', file=out)
out.flush()
