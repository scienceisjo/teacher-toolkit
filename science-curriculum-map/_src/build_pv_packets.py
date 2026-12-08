# -*- coding: utf-8 -*-
"""과정·기능 / 가치·태도 연결용 묶음 파일.
원문 항목은 번호로만 고르게 하고, 관찰 문장만 새로 쓰게 한다."""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
from predicates import predicate, GROUPS

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.join(HERE, 'pv_pkg')
os.makedirs(PKG, exist_ok=True)

cs = json.load(open(os.path.join(HERE, 'contentsystem.json'), encoding='utf-8'))
cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
try:
    lv = json.load(open(os.path.join(HERE, 'standards.json'), encoding='utf-8'))
except FileNotFoundError:
    lv = {}
GN = {'e34': '초3~4', 'e56': '초5~6', 'm13': '중1~3', 'h1': '통합과학1(고1)', 'h2': '통합과학2(고1)'}
for k, s in cur['subjects'].items():
    GN[k] = s['name'] + '(고2~3)'


def csKey(u):
    return u['grade'] if u['grade'] in cs else u['area']


def procCol(u, v):
    """과정·기능은 공통 교육과정에서 초등/중학교 두 칸으로 나뉜다."""
    if v['scope'] != 'common':
        return v['process'][0] if v['process'] else []
    i = 1 if u['grade'] == 'm13' else 0
    return v['process'][i] if i < len(v['process']) else (v['process'][0] if v['process'] else [])


units = cur['units']
N = 6
batches = [units[i::N] for i in range(N)]
for bi, b in enumerate(batches):
    out = []
    for u in b:
        v = cs[csKey(u)]
        L = [f'### {u["id"]} · {u["title"]}  [{GN.get(u["grade"], u["grade"])}]']
        L.append('성취기준 (끝의 서술어가 곧 도착점이다):')
        for s in u['standards']:
            vb, g = predicate(s['text'])
            tag = f'  ← 서술어 「{vb}」 / {GROUPS[g][0]}' if vb else ''
            L.append(f'  [{s["code"]}] {s["text"]}{tag}')
        if u.get('tamgu'):
            L.append('교육과정이 제시한 탐구 활동:')
            for t in u['tamgu']:
                L.append(f'  · {t}')
        if u.get('goryeo'):
            L.append('교수·학습 고려사항 (수업 장면의 단서):')
            for t in u['goryeo'][:5]:
                L.append(f'  · {t}')
        L.append('')
        L.append('-- 과정·기능 (내용 체계 원문, 이 학년군 칸) --')
        for i, t in enumerate(procCol(u, v)):
            L.append(f'  P{i}. {t}')
        L.append('')
        L.append('-- 가치·태도 (내용 체계 원문) --')
        for i, t in enumerate(v['value']):
            L.append(f'  V{i}. {t}')
        a = (lv.get(u['id']) or {}).get('area', {}).get('A', {})
        if a:
            L.append('')
            L.append('-- (참고) 이 영역 성취수준 A 원문 --')
            if a.get('과정·기능'):
                L.append(f'  과정·기능: {a["과정·기능"]}')
            if a.get('가치·태도'):
                L.append(f'  가치·태도: {a["가치·태도"]}')
        out.append('\n'.join(L))
    p = os.path.join(PKG, f'pv{bi}.txt')
    open(p, 'w', encoding='utf-8').write('\n\n' + ('\n\n' + '=' * 70 + '\n\n').join(out) + '\n')
    print(f'pv{bi}.txt  {len(b)}단원  {os.path.getsize(p)//1024}KB')
