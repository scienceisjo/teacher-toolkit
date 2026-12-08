# -*- coding: utf-8 -*-
"""워크플로 결과(번호) → idea_link.json.

에이전트가 고른 것은 번호뿐이다. 문장은 build.py 가 원문에서 꺼내 넣는다.
journal.jsonl 에서 원안(picks)을, 검증 결과에서 수정안(fixes)을 읽어 병합한다.
"""
import json, os, sys, io, glob
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
WF = (r'C:\Users\user\.claude\projects'
      r'\C--Users-user-OneDrive-------------------------'
      r'\7700903d-002c-43ed-823f-919cc1749efc\subagents\workflows\wf_f6ab87d3-199\journal.jsonl')

cs = json.load(open(os.path.join(HERE, 'contentsystem.json'), encoding='utf-8'))
cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
byId = {u['id']: u for u in cur['units']}


def csKey(u):
    return u['grade'] if u['grade'] in cs else u['area']


rows = [json.loads(l) for l in open(WF, encoding='utf-8')]
res = [o['result'] for o in rows if o.get('type') == 'result' and isinstance(o.get('result'), dict)]

link, nfix, drop = {}, 0, []
for r in res:                       # 1단계: 원안
    for p in r.get('picks', []):
        if p['id'] in byId:
            link[p['id']] = {'idea': p.get('idea') or [], 'strand': p.get('strand', -1)}
for r in res:                       # 2단계: 검증이 고친 것만 덮어쓴다
    for f in r.get('fixes', []):
        if f['id'] in byId:
            link[f['id']] = {'idea': f.get('idea') or [], 'strand': f.get('strand', -1),
                             'fixed': f.get('reason', '')[:120]}
            nfix += 1

# 범위 밖 번호는 버린다 (환각 방지의 마지막 그물)
for uid, a in link.items():
    v = cs[csKey(byId[uid])]
    bad = [i for i in a['idea'] if not (0 <= i < len(v['idea']))]
    if bad:
        drop.append((uid, bad))
        a['idea'] = [i for i in a['idea'] if 0 <= i < len(v['idea'])]
    if not (0 <= a['strand'] < len(v['strands'])):
        if a['strand'] != -1:
            drop.append((uid, f"strand {a['strand']}"))
        a['strand'] = -1

json.dump(link, open(os.path.join(HERE, 'idea_link.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
nIdea = sum(1 for a in link.values() if a['idea'])
nStr = sum(1 for a in link.values() if a['strand'] >= 0)
print(f'idea_link.json: {len(link)}단원 (아이디어 {nIdea} / 갈래 {nStr}) · 검증 수정 {nfix}건')
if drop:
    print('  범위 밖 번호 버림:', drop[:8])
