# -*- coding: utf-8 -*-
"""별책9 과학과 교육과정 텍스트 → 나선형 지도용 JSON 파서"""
import json, re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SRC = r"C:\Users\user\AppData\Local\Temp\claude\C--Users-user-OneDrive-------------------------\7700903d-002c-43ed-823f-919cc1749efc\scratchpad\curriculum_text.txt"
OUT = r"C:\Users\user\AppData\Local\Temp\claude\C--Users-user-OneDrive-------------------------\7700903d-002c-43ed-823f-919cc1749efc\scratchpad\curriculum.json"

lines = open(SRC, encoding='utf-8').read().split('\n')  # index 0 = line 1

# ---------- 블록 범위 (1-indexed, inclusive) ----------
# 고교 선택과목: key -> (표시명, 영역, 과목유형)
SUBJECTS = {
    '물리': ('물리학', 'energy', '일반선택'),
    '화학': ('화학', 'matter', '일반선택'),
    '생과': ('생명과학', 'life', '일반선택'),
    '지구': ('지구과학', 'earth', '일반선택'),
    '역학': ('역학과 에너지', 'energy', '진로선택'),
    '전자': ('전자기와 양자', 'energy', '진로선택'),
    '물에': ('물질과 에너지', 'matter', '진로선택'),
    '반응': ('화학 반응의 세계', 'matter', '진로선택'),
    '세포': ('세포와 물질대사', 'life', '진로선택'),
    '유전': ('생물의 유전', 'life', '진로선택'),
    '지시': ('지구시스템과학', 'earth', '진로선택'),
    '행우': ('행성우주과학', 'earth', '진로선택'),
    '과사': ('과학의 역사와 문화', 'society', '융합선택'),
    '기환': ('기후변화와 환경생태', 'society', '융합선택'),
    '융탐': ('융합과학 탐구', 'society', '융합선택'),
}

BLOCKS = [
    ('e34', 617, 1004),
    ('e56', 1006, 1426),
    ('m13', 1428, 2082),
    ('h1', 2391, 2612),
    ('h2', 2615, 2740),
    ('물리', 3412, 3696), ('화학', 3786, 4057), ('생과', 4149, 4430), ('지구', 4534, 4847),
    ('역학', 4933, 5208), ('전자', 5300, 5563), ('물에', 5658, 5926), ('반응', 6013, 6264),
    ('세포', 6349, 6621), ('유전', 6712, 6969), ('지시', 7065, 7346), ('행우', 7440, 7740),
    ('과사', 7844, 8096), ('기환', 8198, 8416), ('융탐', 8517, 8760),
]
GRADE_NAME = {'e34': '초등 3~4학년', 'e56': '초등 5~6학년', 'm13': '중학교 1~3학년', 'h1': '통합과학1 (고1)', 'h2': '통합과학2 (고1)'}
GRADE_RANK = {'e34': 0, 'e56': 1, 'm13': 2, 'h1': 3, 'h2': 3}
for _k, (_nm, _a, _t) in SUBJECTS.items():
    GRADE_NAME[_k] = f'{_nm} (고2~3)'
    GRADE_RANK[_k] = 4

SKIP_RE = [
    re.compile(r'^===== PAGE \d+ =====\s*$'),
    re.compile(r'^공통 교육과정\s*$'),
    re.compile(r'^과학과 교육과정\s*$'),
    re.compile(r'^선택 중심 교육과정.*$'),
    re.compile(r'^\d{1,3}\s*$'),
]
UNIT_RE = re.compile(r'^\((\d+)\)\s*([가-힣A-Za-z0-9⋅·\s]{2,22}?)\s*$')
CODE_RE = re.compile(r'^\[(\d+[가-힣]+\d*-\d+(?:-\d+)?)\]\s*')
# 본문 중간에 끼어든 성취기준 선언(앞에 글머리표 없음)을 찾기 위한 패턴
DECL_IN_TEXT = re.compile(r'\[\d+[가-힣]+\d*-\d+(?:-\d+)?\]')

# 학년/과목별 성취기준 코드 패턴 (영역번호를 정확히 뽑기 위해 접두어를 고정)
def code_pattern(grade):
    if grade in ('e34', 'e56', 'm13'):
        return re.compile(r'^\[((?:4|6|9)과(\d{2})-(\d{2}))\]\s*')
    if grade in ('h1', 'h2'):
        n = grade[-1]
        return re.compile(r'^\[(10통과' + n + r'-(\d{2})-(\d{2}))\]\s*')
    return re.compile(r'^\[(12' + grade + r'(\d{2})-(\d{2}))\]\s*')
BULLET_RE = re.compile(r'^[•‧∙·]\s*')
STOP_RE = re.compile(r'^(3\.\s*교수|교육과정 설계의 개요|1\.\s*성격 및 목표|통합과학[12]\s*$)')

def clean_spaced(text):
    """'자 연 을  시 간 과' 형태 복원: 2칸 이상 공백으로 나눈 조각 안이 전부 한 글자 토큰이면 붙임"""
    parts = re.split(r'( {2,})', text)
    out = []
    for p in parts:
        if re.fullmatch(r' {2,}', p):
            out.append(' ')
            continue
        toks = p.split(' ')
        core = [t for t in toks if t]
        if len(core) >= 2 and all(re.fullmatch(r'[가-힣][,.⋅)]?', t) for t in core):
            out.append(''.join(core))
        else:
            out.append(p)
    s = ''.join(out)
    # '알 고,' '있 다.' 같은 잔여 낱글자 띄어쓰기(구두점 직전) 복원
    s = re.sub(r'(?<![가-힣])((?:[가-힣] )+[가-힣])(?=[,.])', lambda m: m.group(1).replace(' ', ''), s)
    s = re.sub(r' {2,}', ' ', s)
    s = re.sub(r' ([,.):])', r'\1', s)
    s = re.sub(r'\( ', '(', s)
    return s.strip()

def is_skip(l):
    return any(r.match(l) for r in SKIP_RE)

units = []
for grade, start, end in BLOCKS:
    block = lines[start - 1:end]
    # 단원 헤더 위치 찾기 (헤더 후 15줄 내에 성취기준 코드가 있어야 유효)
    heads = []
    for i, l in enumerate(block):
        m = UNIT_RE.match(l)
        if not m:
            continue
        lookahead = '\n'.join(block[i + 1:i + 16])
        if re.search(r'^\[\d+[가-힣]+\d*-\d+', lookahead, re.M):
            heads.append((i, int(m.group(1)), m.group(2).strip()))
    for hi, (i, num, title) in enumerate(heads):
        j_end = heads[hi + 1][0] if hi + 1 < len(heads) else len(block)
        seg = block[i + 1:j_end]
        # STOP 마커 이후 잘라내기
        for k, l in enumerate(seg):
            if STOP_RE.match(l):
                seg = seg[:k]
                break
        state = 'std'
        standards, tamgu, haeseol, goryeo = [], [], [], []
        cur = None  # (listref, dict|str container)
        def flush():
            pass
        for l in seg:
            if is_skip(l):
                continue
            if re.match(r'^\(가\)\s*성취기준 해설', l):
                state = 'hae'; cur = None; continue
            if re.match(r'^\(나\)\s*성취기준 적용', l):
                state = 'gor'; cur = None; continue
            if re.match(r'^<\s*탐구\s*활동\s*>', l):
                state = 'tam'; cur = None; continue
            cm = CODE_RE.match(l)
            if state == 'tam' and cm and not standards:
                # PDF 추출 순서 꼬임: 앞 단원의 탐구활동이 헤더 뒤에 끼어든 경우 →
                # 지금까지 모은 탐구활동은 직전 단원 소속, 코드부터는 이 단원 성취기준
                if units:
                    units[-1]['tamgu'].extend(clean_spaced(t) for t in tamgu)
                tamgu = []
                state = 'std'
            if state == 'std':
                if cm:
                    standards.append({'code': cm.group(1), 'text': l[cm.end():]})
                    cur = standards[-1]
                elif cur is not None:
                    cur['text'] += l
            elif state == 'tam':
                bm = BULLET_RE.match(l)
                if bm:
                    tamgu.append(l[bm.end():])
                elif tamgu:
                    tamgu[-1] += l
            elif state == 'hae':
                bm = BULLET_RE.match(l)
                if bm:
                    rest = l[bm.end():]
                    cm2 = CODE_RE.match(rest)
                    if cm2:
                        haeseol.append({'code': cm2.group(1), 'text': rest[cm2.end():]})
                    else:
                        haeseol.append({'code': None, 'text': rest})
                elif haeseol:
                    haeseol[-1]['text'] += l
            elif state == 'gor':
                bm = BULLET_RE.match(l)
                if bm:
                    goryeo.append(l[bm.end():])
                elif goryeo:
                    goryeo[-1] += l
        # PDF 단 순서 꼬임 대비: 해설/고려 본문에 성취기준 선언이 섞여 들어오면 그 앞에서 끊음
        for h in haeseol:
            h['text'] = DECL_IN_TEXT.split(h['text'])[0].rstrip()
        goryeo = [DECL_IN_TEXT.split(g)[0].rstrip() for g in goryeo]
        tamgu = [DECL_IN_TEXT.split(t)[0].rstrip() for t in tamgu]
        for s in standards:
            s['text'] = clean_spaced(s['text'])
        tamgu = [clean_spaced(t) for t in tamgu]
        for h in haeseol:
            h['text'] = clean_spaced(h['text'])
        goryeo = [clean_spaced(g) for g in goryeo]
        units.append({
            'id': f'{grade}-{num:02d}', 'grade': grade, 'num': num, 'title': clean_spaced(title),
            'standards': standards, 'tamgu': tamgu, 'haeseol': haeseol, 'goryeo': goryeo,
        })

# ---------- 코드 기반 성취기준 정합성 보정 ----------
# PDF 단(column) 추출 순서가 꼬이면 일부 성취기준 선언이 다른 단원 구역으로 밀려 누락된다.
# 블록 전체에서 선언을 다시 수집해 '영역 번호' 기준으로 각 단원에 재배치한다.
MARKER = re.compile(r'^(<\s*탐구\s*활동\s*>|\(가\)\s*성취기준 해설|\(나\)\s*성취기준 적용|\(\d+\)\s|[0-9]\.\s*교수|가\.\s*내용 체계|나\.\s*성취기준)')
fixed = []
unit_by = {(u['grade'], u['num']): u for u in units}
for grade, start, end in BLOCKS:
    block = lines[start - 1:end]
    pat = code_pattern(grade)
    decls = {}   # code -> dict(area=int, text=str)
    cur = None
    for l in block:
        if is_skip(l):
            continue
        m = pat.match(l)
        if m:
            code, area_no = m.group(1), int(m.group(2))
            decls[code] = {'area': area_no, 'text': l[m.end():]}
            cur = decls[code]
            continue
        if MARKER.match(l) or DECL_IN_TEXT.match(l):
            cur = None
            continue
        if cur is not None:
            cur['text'] += l
    # 영역별로 묶어 단원에 재배치
    grouped = {}
    for code, d in decls.items():
        grouped.setdefault(d['area'], []).append((code, d['text']))
    for area_no, lst in grouped.items():
        u = unit_by.get((grade, area_no))
        if u is None:
            continue
        lst.sort(key=lambda x: x[0])
        rebuilt = [{'code': c, 'text': clean_spaced(t)} for c, t in lst]
        before = [s['code'] for s in u['standards']]
        after = [s['code'] for s in rebuilt]
        if before != after:
            fixed.append((u['id'], u['title'], sorted(set(after) - set(before)), sorted(set(before) - set(after))))
        u['standards'] = rebuilt

# ---------- 영역 배정 ----------
AREA = {}
def A(grade, nums, area):
    for n in nums:
        AREA[(grade, n)] = area
A('e34', [1, 7, 9], 'energy'); A('e34', [5, 10, 15], 'matter')
A('e34', [2, 3, 4, 12, 14], 'life'); A('e34', [6, 11, 13], 'earth'); A('e34', [8, 16], 'society')
A('e56', [2, 7, 10, 15], 'energy'); A('e56', [3, 5, 9, 14], 'matter')
A('e56', [4, 11], 'life'); A('e56', [1, 6, 12, 13], 'earth'); A('e56', [8, 16], 'society')
A('m13', [3, 5, 10, 14, 19], 'energy'); A('m13', [4, 6, 8, 11, 16], 'matter')
A('m13', [2, 12, 13, 20, 21], 'life'); A('m13', [7, 9, 15, 17, 18], 'earth'); A('m13', [1, 22, 23], 'society')
for u in units:
    if u['grade'] in SUBJECTS:
        u['area'] = SUBJECTS[u['grade']][1]
        u['track'] = SUBJECTS[u['grade']][2]
        u['subject'] = SUBJECTS[u['grade']][0]
    else:
        u['area'] = AREA.get((u['grade'], u['num']), 'integrated')

# ---------- 연계 파싱 ----------
def norm(t):
    return re.sub(r'[\s⋅·∙‧]', '', t)

title_index = {}
for u in units:
    title_index.setdefault(norm(u['title']), []).append(u)

ELECTIVES = {'물리학', '화학', '생명과학', '지구과학', '역학과에너지', '전자기와양자', '물질과에너지',
             '화학반응의세계', '세포와물질대사', '생물의유전', '지구시스템과학', '행성우주과학',
             '과학의역사와문화', '기후변화와환경생태', '융합과학탐구', '과학탐구실험1', '과학탐구실험2',
             '통합과학1', '통합과학2'}
# 정규화된 과목명 -> grade key (긴 이름 우선 매칭용으로 정렬)
SUBJ_NAME2KEY = sorted(((norm(nm), k) for k, (nm, a, t) in SUBJECTS.items()), key=lambda x: -len(x[0]))

QUOTE_RE = re.compile("[‘']([^’']+)[’']")
unresolved = []
for u in units:
    links = []  # (targetId or elective name, kind)
    electives = set()
    for g in u['goryeo']:
        if '연계' not in g:
            continue
        pos = 0
        ctx = None
        for m in QUOTE_RE.finditer(g):
            between = g[pos:m.start()]
            if re.search(r'3\s*[∼~-]\s*4\s*학년', between): ctx = 'e34'
            if re.search(r'5\s*[∼~-]\s*6\s*학년', between): ctx = 'e56'
            if re.search(r'1\s*[∼~-]\s*3\s*학년', between): ctx = 'm13'
            if '통합과학1' in between: ctx = 'h1'
            elif '통합과학2' in between: ctx = 'h2'
            elif '통합과학' in between: ctx = 'h1'
            if re.search(r'고등학교(?!.*(통합|학년))', between): ctx = 'hs'
            nb = norm(between)
            for _nn, _kk in SUBJ_NAME2KEY:  # 선택과목명이 언급되면 그 과목으로 문맥 고정
                if _nn in nb:
                    ctx = _kk; break
            pos = m.end()
            q = norm(m.group(1))
            if q in ELECTIVES:
                electives.add(m.group(1).strip())
                continue
            cands = title_index.get(q, [])
            if ctx in GRADE_RANK:
                exact = [c for c in cands if c['grade'] == ctx]
                if exact:
                    links.append(exact[0]['id']); continue
            if len(cands) == 1:
                links.append(cands[0]['id']); continue
            if cands:
                cands.sort(key=lambda c: abs(GRADE_RANK[c['grade']] - GRADE_RANK[u['grade']]))
                links.append(cands[0]['id']); continue
            unresolved.append((u['id'], u['title'], ctx, m.group(1)))
    u['_links'] = sorted(set(links))
    u['electives'] = sorted(electives)

# 방향 분류 + 대칭화
by_id = {u['id']: u for u in units}
for u in units:
    u['prev'], u['next'], u['related'] = set(), set(), set()
for u in units:
    for tid in u['_links']:
        t = by_id[tid]
        if GRADE_RANK[t['grade']] < GRADE_RANK[u['grade']]:
            u['prev'].add(tid); t['next'].add(u['id'])
        elif GRADE_RANK[t['grade']] > GRADE_RANK[u['grade']]:
            u['next'].add(tid); t['prev'].add(u['id'])
        else:
            u['related'].add(tid); t['related'].add(u['id'])
for u in units:
    u.pop('_links')
    u['prev'] = sorted(u['prev']); u['next'] = sorted(u['next']); u['related'] = sorted(u['related'])

# ---------- 리포트 ----------
from collections import Counter
cnt = Counter(u['grade'] for u in units)
print('단원 수:', dict(cnt))
print('성취기준 수:', sum(len(u['standards']) for u in units))
if fixed:
    print('\n[코드 정합성 보정된 단원]')
    for uid, title, added, removed in fixed:
        print(f'  {uid} {title}: +{added} -{removed}')
for g, _, _ in BLOCKS:
    us = [u for u in units if u['grade'] == g]
    print(f"\n[{GRADE_NAME[g]}] {len(us)}개")
    for u in us:
        print(f"  ({u['num']}) {u['title']} [{u['area']}] 기준{len(u['standards'])} 해설{len(u['haeseol'])} 고려{len(u['goryeo'])} ←{len(u['prev'])} →{len(u['next'])} ≈{len(u['related'])}")
if unresolved:
    print('\n미해결 연계 인용:')
    for x in unresolved:
        print('  ', x)

subjects = {k: {'name': nm, 'area': a, 'track': t} for k, (nm, a, t) in SUBJECTS.items()}
data = {'gradeNames': GRADE_NAME, 'subjects': subjects, 'units': units}
json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\nJSON 저장 완료:', OUT)
