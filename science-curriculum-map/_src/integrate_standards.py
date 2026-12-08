# -*- coding: utf-8 -*-
"""standards_raw.json + curriculum.json → standards.json (단원 id 기준)"""
import re, json, io, sys, os
from collections import Counter
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
LEVELS = ['A', 'B', 'C', 'D', 'E']

cur = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
raw = json.load(open(os.path.join(HERE, 'standards_raw.json'), encoding='utf-8'))
units = {u['id']: u for u in cur['units']}
SUBJ = set(cur['subjects'])

def norm(t):
    return re.sub(r'[\s⋅·∙‧･・]', '', t)

def grade_of_prefix(p):
    if not p: return None
    if p.startswith('9과'): return 'm13'
    if p.startswith('10통과1'): return 'h1'
    if p.startswith('10통과2'): return 'h2'
    if p.startswith('10과탐'): return None
    m = re.match(r'12([가-힣]+)', p)
    if m and m.group(1) in SUBJ: return m.group(1)
    return None

# ---------- 1) 성취기준별 ----------
code2unit = {s['code']: uid for uid, u in units.items() for s in u['standards']}
out = {}
miss = []
for code, lv in raw['byCode'].items():
    uid = code2unit.get(code)
    if uid is None:
        miss.append(code); continue
    out.setdefault(uid, {}).setdefault('codes', {})[code] = lv

# ---------- 2) 영역별 ----------
# 영역은 문서에서 (1)(2)(3)… 순서가 단원 번호와 일치하므로 번호로 정확히 매핑한다.
num_idx = {(u['grade'], u['num']): uid for uid, u in units.items()}
area_miss = []
for a in raw['byArea']:
    g = grade_of_prefix(a['subj'])
    if g is None:
        continue
    uid = num_idx.get((g, a.get('num')))
    if uid is None:
        area_miss.append((a['subj'], g, a.get('num'), a['title'])); continue
    if norm(units[uid]['title']) != norm(a['title']):
        print(f"  (제목 표기 차이) {uid} 앱='{units[uid]['title']}' vs 문서='{a['title']}'")
    out.setdefault(uid, {})['area'] = a['levels']

# ---------- 리포트 ----------
print(f"성취수준이 붙은 단원: {len(out)} / 전체 {len(units)}")
ncode = sum(len(v.get('codes', {})) for v in out.values())
narea = sum(1 for v in out.values() if 'area' in v)
print(f"  성취기준별: {ncode}개 코드   영역별: {narea}개 단원")
PRE = re.compile(r'\d+[가-힣]+\d*')
miss_pref = sorted({(PRE.match(c).group() if PRE.match(c) else c) for c in miss})
print(f"\n앱에 없는 코드(과탐실 등 제외 대상): {len(miss)}개 -> {miss_pref}")
if area_miss:
    print(f"\n영역 제목 매칭 실패 {len(area_miss)}건:")
    for s, g, n, t in area_miss: print(f"   [{s}] ({g}) ({n}) {t}")

# 커버리지: 앱 성취기준 중 성취수준 있는 비율
tot = Counter(); cov = Counter()
for uid, u in units.items():
    g = u['grade']
    for s in u['standards']:
        tot[g] += 1
        if code in ():
            pass
        if s['code'] in raw['byCode']: cov[g] += 1
print('\n[학년/과목별 성취기준 커버리지]')
for g in sorted(tot, key=lambda x: (-tot[x], x)):
    mark = '' if cov[g] == tot[g] else '   <-- 미커버'
    print(f'  {g:6s} {cov[g]:3d}/{tot[g]:3d}{mark}')

# ---------- 품질 감사 ----------
print('\n[품질 감사]')
probs = []
CATS = {'지식·이해', '과정·기능', '가치·태도'}
for uid, v in out.items():
    for code, lv in v.get('codes', {}).items():
        for L, t in lv.items():
            if len(t) < 12: probs.append(f'{code} {L}: 너무 짧음 ({len(t)}자) "{t}"')
            if re.search(r'^[A-E]\s', t): probs.append(f'{code} {L}: 수준 라벨 잔존 "{t[:30]}"')
            if '===== PAGE' in t: probs.append(f'{code} {L}: 페이지 표지 혼입')
            if re.search(r'[A-E]$', t) and not t.endswith(('DNA', 'RNA', 'ATP', 'PCR')):
                probs.append(f'{code} {L}: 끝에 라벨 의심 "{t[-30:]}"')
    if 'area' in v:
        for L, cats in v['area'].items():
            for c, t in cats.items():
                if c not in CATS: probs.append(f'{uid} area {L}: 범주명 이상 "{c}"')
                if len(t) < 12: probs.append(f'{uid} area {L}/{c}: 너무 짧음 "{t}"')
print(f'  이상 징후 {len(probs)}건')
for p in probs[:25]: print('   -', p)

# 길이 통계 (A가 E보다 길다는 경향 확인)
import statistics
for L in LEVELS:
    ls = [len(t) for v in out.values() for lv in v.get('codes', {}).values() if L in lv for t in [lv[L]]]
    if ls: print(f'  {L}수준 평균 {statistics.mean(ls):.0f}자 (n={len(ls)})')

json.dump(out, open(os.path.join(HERE, 'standards.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\nstandards.json 저장:', os.path.getsize(os.path.join(HERE, 'standards.json')) // 1024, 'KB')
