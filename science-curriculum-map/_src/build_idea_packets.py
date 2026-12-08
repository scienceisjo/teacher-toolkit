# -*- coding: utf-8 -*-
"""핵심 아이디어 연결용 묶음 파일 생성.
에이전트는 번호만 고른다. 문장은 빌드할 때 원문에서 꺼내 넣는다."""
import json, os, re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.join(HERE, 'idea_pkg')
os.makedirs(PKG, exist_ok=True)

cs = json.load(open(os.path.join(HERE, 'contentsystem.json'), encoding='utf-8'))
cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
GN = {'e34': '초3~4', 'e56': '초5~6', 'm13': '중1~3', 'h1': '통합과학1(고1)', 'h2': '통합과학2(고1)'}
for k, s in cur['subjects'].items():
    GN[k] = s['name'] + '(고2~3)'

def csKey(u):
    return u['grade'] if u['grade'] in cs else u['area']

def gradeCol(u):
    """공통 교육과정 갈래표의 학년군 열 번호"""
    return {'e34': 0, 'e56': 1, 'm13': 2}.get(u['grade'], -1)

units = cur['units']
N = 6
batches = [units[i::N] for i in range(N)]   # 영역이 골고루 섞이도록 번갈아 배분

for bi, b in enumerate(batches):
    out = []
    for u in b:
        k = csKey(u)
        v = cs[k]
        L = [f'### {u["id"]} · {u["title"]}  [{GN.get(u["grade"], u["grade"])} · {u["area"]}]']
        L.append('성취기준:')
        for s in u['standards']:
            L.append(f'  [{s["code"]}] {s["text"]}')
        if u.get('tamgu'):
            L.append('탐구 활동: ' + ' / '.join(u['tamgu']))
        L.append('')
        L.append(f'-- 핵심 아이디어 (출처: {k} 내용 체계) --')
        for i, t in enumerate(v['idea']):
            L.append(f'  K{i}. {t}')
        L.append('')
        col = gradeCol(u)
        L.append('-- 갈래(지식·이해 범주) --')
        for i, st in enumerate(v['strands']):
            if v['scope'] == 'common':
                items = st['cols'][col] if 0 <= col < len(st['cols']) else []
                other = []
                for ci, cn in enumerate(['초3~4', '초5~6', '중1~3']):
                    if ci != col and ci < len(st['cols']) and st['cols'][ci]:
                        other.append(f'{cn}: ' + ', '.join(st['cols'][ci]))
                L.append(f'  S{i}. {st["name"]}')
                L.append(f'      이 학년군 내용 요소: ' + (', '.join(items) if items else '(없음)'))
                for o in other:
                    L.append(f'      (참고) {o}')
            else:
                L.append(f'  S{i}. {st["name"]} — ' + ', '.join(st['cols'][0] if st['cols'] else []))
        out.append('\n'.join(L))
    p = os.path.join(PKG, f'batch{bi}.txt')
    open(p, 'w', encoding='utf-8').write('\n\n' + ('\n\n' + '=' * 70 + '\n\n').join(out) + '\n')
    print(f'batch{bi}.txt  {len(b)}단원  {os.path.getsize(p)//1024}KB')
