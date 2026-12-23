# -*- coding: utf-8 -*-
"""영역별 흐름 페이지를 만든다.

  flow/energy.json, matter.json, life.json, earth.json  +  flow_template.html  ->  ../flow/index.html

사용: python build_flow.py            (science-curriculum-map/flow/index.html 에 쓴다)
      python build_flow.py <경로>      (다른 곳에 써서 견줄 때)

자료를 먼저 검사한다. 틀에 맞지 않으면 무엇이 틀렸는지 찍고 멈춘다.
"""
import io
import json
import os
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
AREAS = ['energy', 'matter', 'life', 'earth']
BANDS = ['e34', 'e56', 'm1', 'm2', 'm3', 'h', 's1', 's2']
BASIS = {'교과서', '참고서', '성취기준'}
LEVELS = {
    'energy': ['현상 관찰', '말로 설명', '모형으로 설명', '양 사이의 관계', '식으로 계산', '식 유도와 종합'],
    'matter': ['현상 관찰', '말로 설명', '모형으로 설명', '양 사이의 관계', '식으로 계산', '식 유도와 종합'],
    'life': ['겉모습과 현상 관찰', '기관과 개체 수준', '세포 수준', '분자 수준', '분자 과정의 단계와 조절', '실험 자료 해석과 계산'],
    'earth': ['현상 관찰', '말로 설명', '모형과 모식도', '관측 자료 해석', '식으로 계산', '힘의 평형과 식 유도'],
}
COURSE = {'e34': '초3~4', 'e56': '초5~6', 'h1': '통합과학1', 'h2': '통합과학2',
          '물리': '물리학', '화학': '화학', '생과': '생명과학', '지구': '지구과학',
          '역학': '역학과 에너지', '전자': '전자기와 양자', '물에': '물질과 에너지', '반응': '화학 반응의 세계',
          '세포': '세포와 물질대사', '유전': '생물의 유전', '지시': '지구시스템과학', '행우': '행성우주과학'}
S1 = {'물리', '화학', '생과', '지구'}


def band_of(u):
    g = u['grade']
    if g in ('e34', 'e56'):
        return g
    if g == 'm13':
        n = int(u['id'].split('-')[1])
        return 'm1' if n <= 7 else ('m2' if n <= 15 else 'm3')
    if g in ('h1', 'h2'):
        return 'h'
    return 's1' if g in S1 else 's2'


def course_of(u):
    g = u['grade']
    if g == 'm13':
        return {'m1': '중1', 'm2': '중2', 'm3': '중3'}[band_of(u)]
    return COURSE.get(g, g)


def main():
    cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
    units = cur['units'] if isinstance(cur, dict) else cur
    by_id = {u['id']: u for u in units}
    errs, used, areas = [], set(), []

    def check_unit(where, uid, band):
        if uid not in by_id:
            errs.append(f'{where}: 없는 단원 id {uid!r}')
            return
        used.add(uid)
        real = band_of(by_id[uid])
        if band != real:
            errs.append(f'{where}: {uid} 의 학년 띠는 {real} 인데 {band!r} 로 적힘')

    for a in AREAS:
        d = json.load(open(os.path.join(HERE, 'flow', a + '.json'), encoding='utf-8'))
        if d.get('area') != a:
            errs.append(f'{a}.json: area 가 {d.get("area")!r}')
        for k in ('name', 'overview', 'strands'):
            if not d.get(k):
                errs.append(f'{a}: {k} 없음')
        ids = set()
        for s in d.get('strands', []):
            w = f"{a}/{s.get('id')}"
            if s.get('id') in ids:
                errs.append(f'{w}: 갈래 id 겹침')
            ids.add(s.get('id'))
            for k in ('id', 'name', 'lead', 'wider', 'deeper', 'stages', 'threads'):
                if not s.get(k):
                    errs.append(f'{w}: {k} 없음')
            order = [BANDS.index(st['band']) for st in s.get('stages', []) if st.get('band') in BANDS]
            if order != sorted(order):
                errs.append(f'{w}: stages 가 학년 순서가 아님')
            for i, st in enumerate(s.get('stages', [])):
                ww = f'{w} stage {i + 1}'
                if st.get('band') not in BANDS:
                    errs.append(f'{ww}: band {st.get("band")!r}')
                    continue
                check_unit(ww, st.get('unit'), st['band'])
                if not isinstance(st.get('level'), int) or not 1 <= st['level'] <= 6:
                    errs.append(f'{ww}: level {st.get("level")!r}')
                if st.get('basis') not in BASIS:
                    errs.append(f'{ww}: basis {st.get("basis")!r}')
                if not st.get('how') or not isinstance(st.get('scope'), list) or not st['scope']:
                    errs.append(f'{ww}: how 또는 scope 없음')
                if not isinstance(st.get('formulas', []), list):
                    errs.append(f'{ww}: formulas 가 목록이 아님')
            for t in s.get('threads', []):
                wt = f"{w} 「{t.get('concept')}」"
                steps = t.get('steps', [])
                if not t.get('concept') or len(steps) < 2:
                    errs.append(f'{wt}: concept 없음 또는 단계 2개 미만')
                order = [BANDS.index(x['band']) for x in steps if x.get('band') in BANDS]
                if order != sorted(order):
                    errs.append(f'{wt}: 단계가 학년 순서가 아님')
                for i, x in enumerate(steps):
                    wx = f'{wt} 단계 {i + 1}'
                    if x.get('band') not in BANDS:
                        errs.append(f'{wx}: band {x.get("band")!r}')
                        continue
                    check_unit(wx, x.get('unit'), x['band'])
                    if not isinstance(x.get('level'), int) or not 0 <= x['level'] <= 6:
                        errs.append(f'{wx}: level {x.get("level")!r}')
                    if not x.get('text'):
                        errs.append(f'{wx}: text 없음')
        areas.append(d)

    if errs:
        print('자료 검사 실패', len(errs), '건')
        for e in errs:
            print(' -', e)
        sys.exit(1)

    data = {
        'areas': areas,
        'levels': LEVELS,
        'units': {uid: {'t': by_id[uid]['title'], 'c': course_of(by_id[uid])} for uid in sorted(used)},
    }
    tpl = open(os.path.join(HERE, 'flow_template.html'), encoding='utf-8', newline='').read().replace('\r\n', '\n')
    assert tpl.count('/*__DATA__*/null') == 1
    js = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html = tpl.replace('/*__DATA__*/null', js)
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'flow', 'index.html')
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, 'w', encoding='utf-8', newline='') as f:
        f.write(html.replace('\n', '\r\n'))
    n_st = sum(len(s['stages']) for a in areas for s in a['strands'])
    n_th = sum(len(s['threads']) for a in areas for s in a['strands'])
    print(f'flow/index.html 만듦: 영역 {len(areas)}, 갈래 {sum(len(a["strands"]) for a in areas)}, '
          f'단원 카드 {n_st}, 개념별 흐름 {n_th}, 단원 {len(used)}종, {len(html) // 1024} KB')


if __name__ == '__main__':
    main()
