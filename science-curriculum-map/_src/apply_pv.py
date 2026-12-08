# -*- coding: utf-8 -*-
"""과정·기능/가치·태도 워크플로 결과 → pv_link.json.

원문 항목은 번호로만 받는다(문장은 build.py 가 원문에서 꺼낸다).
observe(관찰 문장)만 새로 쓴 것이라 그대로 싣되, 화면에 AI 초안임을 밝힌다.
"""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
WF = (r'C:\Users\user\.claude\projects'
      r'\C--Users-user-OneDrive-------------------------'
      r'\7700903d-002c-43ed-823f-919cc1749efc\subagents\workflows\wf_a46a1697-e7f\journal.jsonl')

cs = json.load(open(os.path.join(HERE, 'contentsystem.json'), encoding='utf-8'))
cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
byId = {u['id']: u for u in cur['units']}


def csKey(u):
    return u['grade'] if u['grade'] in cs else u['area']


def procCol(u):
    v = cs[csKey(u)]
    if v['scope'] != 'common':
        return v['process'][0] if v['process'] else []
    i = 1 if u['grade'] == 'm13' else 0
    return v['process'][i] if i < len(v['process']) else (v['process'][0] if v['process'] else [])


rows = [json.loads(l) for l in open(WF, encoding='utf-8')]
res = [o['result'] for o in rows if o.get('type') == 'result' and isinstance(o.get('result'), dict)]

link, nfix = {}, 0
for r in res:                       # 원안
    for x in r.get('rows', []):
        if x['id'] in byId:
            link[x['id']] = {'pf': x.get('pf') or [], 'vt': x.get('vt') or [],
                             'observe': x.get('observe') or []}
for r in res:                       # 검증이 고친 것
    for x in r.get('fixes', []):
        if x['id'] in byId:
            link[x['id']] = {'pf': x.get('pf') or [], 'vt': x.get('vt') or [],
                             'observe': x.get('observe') or [],
                             'fixed': (x.get('reason') or '')[:160]}
            nfix += 1

# 범위 밖 번호는 버린다
drop = 0
for uid, a in link.items():
    u = byId[uid]
    np_, nv = len(procCol(u)), len(cs[csKey(u)]['value'])
    b1 = [i for i in a['pf'] if not (0 <= i < np_)]
    b2 = [i for i in a['vt'] if not (0 <= i < nv)]
    if b1 or b2:
        drop += len(b1) + len(b2)
        print(f'  범위 밖 {uid}: pf{b1} vt{b2}')
    a['pf'] = [i for i in a['pf'] if 0 <= i < np_]
    a['vt'] = [i for i in a['vt'] if 0 <= i < nv]
    a['observe'] = [o for o in a['observe'] if o.get('text') and o.get('when')]

json.dump(link, open(os.path.join(HERE, 'pv_link.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
nObs = sum(len(a['observe']) for a in link.values())
print(f'pv_link.json: {len(link)}단원 · 과정기능 {sum(len(a["pf"]) for a in link.values())} '
      f'· 가치태도 {sum(len(a["vt"]) for a in link.values())} · 관찰 문장 {nObs} '
      f'· 검증 수정 {nfix}단원 · 버린 번호 {drop}')
miss = sorted(set(byId) - set(link))
if miss:
    print(f'  !! 빠진 단원 {len(miss)}개: {miss[:8]}')
