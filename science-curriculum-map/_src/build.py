# -*- coding: utf-8 -*-
"""curriculum.json + items_*.json + app_template.html → ../index.html (배포본) 빌드

    python build.py            바로 위 폴더의 index.html 을 다시 만든다 (배포되는 파일)
    python build.py 경로.html   다른 곳에 내보낸다 (배포본을 건드리지 않고 비교할 때)

이 폴더(_src)가 원본이다. 화면은 app_template.html, 내용은 json 을 고친다.
index.html 을 직접 고치면 다음 빌드에서 덮인다.
"""
import json, glob, io, sys, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
DEST = (os.path.abspath(sys.argv[1]) if len(sys.argv) > 1
        else os.path.normpath(os.path.join(HERE, '..', 'index.html')))

data = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
unit_ids = {u['id'] for u in data['units']}

# ---------- 수업 준비 탭의 범위 카드용: "여기까지만"(범위 제한) 문장 자동 추출 ----------
import re
LIMIT_STRICT = re.compile(r'[^.]*?(?:다루지\s*않|다루지는\s*않|포함하지\s*않|제외하|지양)[^.]*\.')
LIMIT_SOFT   = re.compile(
    r'[^.]*?(?:로\s*한정|으로\s*한정|한정하여|로\s*제한|으로\s*제한|제한한다'
    r'|만을?\s*다루|만을?\s*포함|정도만|수준에서(?:만)?\s*다루|수준으로(?:만)?\s*다루'
    r'|까지만|이내로|에\s*한하여)[^.]*\.')
FOCUS        = re.compile(r'[^.]*?중점을\s*두[^.]*\.')

def pick(rx, texts):
    out = []
    for t in texts:
        for m in rx.finditer(t):
            s = m.group().strip()
            if len(s) > 10 and s not in out:
                out.append(s)
    return out

# ---------- 수업 전 확인용: 탐구 활동·해설에서 준비물 자동 추출 ----------
# 오탐을 막기 위해 2글자 이상의 구체적인 기구·약품명만 사전에 둔다.
MATERIALS = [
    # 측정
    '용수철저울', '전자저울', '윗접시저울', '눈금실린더', '메스실린더', '태양고도측정기',
    '열화상 카메라', '열화상카메라', '온도 센서', '초시계', '스톱워치', '온도계', '습도계',
    '압력계', '풍속계', '줄자', '저울', '센서',
    # 기구
    '삼각플라스크', '페트리접시', '증발접시', '알코올램프', '유리막대', '거름종이', '깔때기',
    '스포이트', '집기병', '시험관', '비커', '스탠드', '주사기', '고무마개', '삼발이',
    # 광학
    '슬라이드글라스', '프레파라트', '레이저 포인터', '볼록렌즈', '오목렌즈', '평면거울',
    '오목거울', '볼록거울', '현미경', '분광기', '돋보기', '손전등', '프리즘', '레이저', '렌즈', '거울',
    # 전기·자기
    '집게전선', '꼬마전구', '막대자석', '에나멜선', '니크롬선', '전류계', '전압계', '검류계',
    '나침반', '전자석', '건전지', '스위치', '전구', '전선', '전지', '자석', '코일',
    # 화학
    '수산화 나트륨', '수산화나트륨', '염화 코발트 종이', '과산화 수소수', '이산화 망가니즈',
    '붉은 양배추', '페놀프탈레인', '리트머스', '탄산 칼슘', '황산 구리', '베이킹소다',
    '묽은 염산', '마그네슘', '아이오딘', '석회수', '지시약', '에탄올', '식용유', '백반', '아연',
    # 생물
    '배추흰나비', '짚신벌레', '검정말', '강낭콩', '요구르트', '해캄', '효모', '양파',
    # 역학
    '용수철', '도르래', '수레', '빗면', '고무줄', '지레', '풍선',
    # 지구·기타
    '스타이로폼', '별자리판', '비닐봉지', '페트병', '알루미늄', '종이컵', '지구본',
    '태블릿',
]
MATERIALS.sort(key=len, reverse=True)

def find_materials(texts):
    joined = ' '.join(texts)
    found, used = [], []
    for term in MATERIALS:
        i = joined.find(term)
        if i < 0:
            continue
        # 이미 잡힌 더 긴 용어에 포함되면 건너뜀 (예: 용수철저울 → 용수철)
        if any(term in longer for longer in used):
            continue
        used.append(term)
        found.append(term)
    return found

# ---------- PDF 추출 오염 복구 ----------
# 별책9는 2단 편집이라 드물게 다른 단원의 <탐구 활동> 문장이 해설 중간에 끼어든다.
# 검증에서 확인된 건을 문장 단위로 복구한다. (조건이 맞을 때만 적용되므로 재실행에 안전)
HAESEOL_REPAIRS = [
    {
        'unit': 'e34-13',
        'broken': '해캄과 짚신벌레 관찰하기같은 구체적인 물리량은 다루지 않는다.',
        'tail': '같은 구체적인 물리량은 다루지 않는다.',
    },
]
nrep = 0
_byid = {u['id']: u for u in data['units']}
for r in HAESEOL_REPAIRS:
    u = _byid.get(r['unit'])
    if not u:
        continue
    hs = u['haeseol']
    idx = next((i for i, h in enumerate(hs) if h['text'].strip() == r['broken']), None)
    if idx is None or idx == 0:
        continue
    prev = hs[idx - 1]
    if prev['text'].rstrip().endswith('.'):   # 앞 문장이 이미 온전하면 건드리지 않음
        continue
    prev['text'] = prev['text'].rstrip() + ' ' + r['tail']
    hs.pop(idx)
    nrep += 1
if nrep:
    print(f'해설 오염 복구: {nrep}건')

# ---------- 파서가 놓친 연계 복구 ----------
# 고려사항에 "…와 연계된다"가 분명히 있는데도 링크가 만들어지지 않은 두 단원.
# 원인은 문서가 단원명을 원형 그대로 쓰지 않았기 때문이다.
#   화학-01: "‘물질의 구성과 화학 반응의 규칙성’" — 두 단원명을 하나로 묶어 적음
#   전자-03: "‘물리학’의 빛과 물질과 연계된다" — 단원명 뒤 조사가 붙어 경계가 흐려짐
# 문서에 적힌 대상이 명확하므로 지어낸 연결이 아니라 복구다.
LINK_REPAIRS = [
    # (단원, 선수, 후속)
    ('화학-01', ['m13-11', 'm13-16', 'h1-02'], ['물에-02', '반응-01']),
    ('전자-03', ['물리-03'], []),
]
nlink = 0
for uid, prevs, nexts in LINK_REPAIRS:
    u = _byid.get(uid)
    if not u:
        continue
    for pid in prevs:
        p = _byid.get(pid)
        if not p or pid in u['prev']:
            continue
        u['prev'].append(pid)
        if uid not in p['next']:
            p['next'].append(uid)      # 연결은 양방향으로 대칭이어야 한다
        nlink += 1
    for nid in nexts:
        n = _byid.get(nid)
        if not n or nid in u['next']:
            continue
        u['next'].append(nid)
        if uid not in n['prev']:
            n['prev'].append(uid)
        nlink += 1
if nlink:
    print(f'누락 연계 복구: {nlink}건')

# 전공 검토에서 확인된 새 연결 (link_add.json)
_add_path = os.path.join(HERE, 'link_add.json')
if os.path.exists(_add_path):
    nadd = 0
    for a in json.load(open(_add_path, encoding='utf-8')):
        u, t = _byid.get(a['unit']), _byid.get(a['to'])
        if not u or not t:
            print(f"  !! 새 연결의 알 수 없는 단원: {a.get('unit')} / {a.get('to')}")
            continue
        kind = a['kind']
        opposite = {'prev': 'next', 'next': 'prev', 'related': 'related'}[kind]
        if a['to'] not in u[kind]:
            u[kind].append(a['to'])
            if a['unit'] not in t[opposite]:
                t[opposite].append(a['unit'])   # 연결은 양방향 대칭
            nadd += 1
    if nadd:
        print(f'검토 반영 새 연결: {nadd}건')

# 문서에 적혀 있는데 파서가 놓쳤던 연결 (pair_link.json)
# 고려사항의 연계 문장은 두 꼴이다.
#   ① 학년군 '단원명'과 '단원명'          ← 따옴표로 단원을 적는다
#   ② '과목명'의 단원명, 단원명 및 단원명   ← 과목만 따옴표, 단원은 맨글자로 잇는다
# 옛 파서가 ②를 못 읽어 통합과학↔선택과목 연결이 통째로 빠져 있었다.
_pair_path = os.path.join(HERE, 'pair_link.json')
_PAIR = {}
if os.path.exists(_pair_path):
    _PAIR = json.load(open(_pair_path, encoding='utf-8'))
    _nnew = 0
    for _k, _v in _PAIR.items():
        _a, _b = _k.split('|')
        _ua, _ub = _byid.get(_a), _byid.get(_b)
        if not _ua or not _ub:
            print(f'  !! 알 수 없는 단원: {_k}')
            continue
        if not _v.get('new'):
            continue
        _kind = _v['kind']                       # next 또는 related
        _opp = 'prev' if _kind == 'next' else 'related'
        if _b not in _ua[_kind]:
            _ua[_kind].append(_b)
            _nnew += 1
        if _a not in _ub[_opp]:
            _ub[_opp].append(_a)
    print(f'문서에서 다시 읽어낸 연결: {_nnew}건')

# ---------- 중학교 단원의 학년 배치 ----------
# 중학교 과학은 1~3학년군으로 고시되지만, 교과서는 과학1/2/3으로 나뉘며
# 단원 번호에 따라 학년이 정해진다. (통합 단원 (1)이 1학년 앞, (22)(23)이 3학년 끝)
MID_YEAR = [(1, 7, '중1'), (8, 15, '중2'), (16, 23, '중3')]
nyear = 0
for u in data['units']:
    if u['grade'] != 'm13':
        continue
    for lo, hi, y in MID_YEAR:
        if lo <= u['num'] <= hi:
            u['year'] = y
            nyear += 1
            break
print(f'중학교 학년 배치: {nyear}단원 ' +
      ' / '.join(f"{y} {sum(1 for u in data['units'] if u.get('year')==y)}개" for _,_,y in MID_YEAR))

nmat = 0
for u in data['units']:
    # 해설에는 PDF 추출 과정에서 다른 단원 문장이 섞인 사례가 있어,
    # 준비물은 목적이 분명한 <탐구 활동>에서만 뽑는다.
    u['materials'] = find_materials(u['tamgu'])
    if u['materials']:
        nmat += 1
print(f'준비물 추출: {nmat}단원')

# 전공 검토에서 확인된 범위 제한 — 자동 추출이 놓친 문장을 덮어쓴다
LIM_OV = {}
_ov_path = os.path.join(HERE, 'limits_override.json')
if os.path.exists(_ov_path):
    LIM_OV = json.load(open(_ov_path, encoding='utf-8'))
    unknown = [k for k in LIM_OV if k not in unit_ids]
    if unknown:
        print(f'  !! 범위 보정의 알 수 없는 단원 id: {unknown[:5]}')
    LIM_OV = {k: v for k, v in LIM_OV.items() if k in unit_ids}
    print(f'범위 보정(검토 반영): {len(LIM_OV)}단원')

nlim = nfoc = ngui = nnone = 0
for u in data['units']:
    src = [h['text'] for h in u['haeseol']] + u['goryeo']
    strict = pick(LIMIT_STRICT, src)
    u['limits'] = strict + [s for s in pick(LIMIT_SOFT, src) if s not in strict]
    if u['id'] in LIM_OV:
        u['limits'] = LIM_OV[u['id']]        # 검토로 확정된 문장으로 교체
    u['focus'] = [s for s in pick(FOCUS, src) if s not in u['limits']]
    # 둘 다 없으면 해설(지도 시 유의점)을 대체로 제공
    u['guide'] = []
    if not u['limits'] and not u['focus']:
        u['guide'] = [h['text'] for h in u['haeseol']][:2] or u['goryeo'][:2]
    if u['limits']: nlim += 1
    elif u['focus']: nfoc += 1
    elif u['guide']: ngui += 1
    else: nnone += 1
print(f'범위 카드 안내: 제한 {nlim} / 중점 {nfoc} / 해설대체 {ngui} / 없음 {nnone}단원')

items = {}
for f in sorted(glob.glob(os.path.join(HERE, 'items_*.json'))):
    part = json.load(open(f, encoding='utf-8'))
    for k, v in part.items():
        if k not in unit_ids:
            print(f'  !! 알 수 없는 단원 id: {k} ({os.path.basename(f)})')
        if k in items:
            print(f'  !! 중복 단원 id: {k}')
        items[k] = v
    print(f'  {os.path.basename(f)}: {len(part)}단원')

# 검증
nq = 0
for uid, it in items.items():
    for kind in ('diag', 'form'):
        if kind not in it:
            print(f'  !! {uid}: {kind} 없음'); continue
        for i, q in enumerate(it[kind]['items']):
            nq += 1
            if not q.get('q') or not q.get('answer'):
                print(f'  !! {uid} {kind}[{i}]: q/answer 누락')
            if kind == 'form' and q.get('level') not in ('상', '중', '하'):
                print(f'  !! {uid} form[{i}]: level 이상 -> {q.get("level")}')

data['items'] = items
print(f'\n총 {len(items)}단원 / 예시 문항 {nq}개')

# 연계 요약 (개념도용) 병합
links_path = os.path.join(HERE, 'links.json')
if os.path.exists(links_path):
    links = json.load(open(links_path, encoding='utf-8'))
    bad = [k for k in links if k not in unit_ids]
    if bad:
        print(f'  !! 연계요약의 알 수 없는 단원 id: {bad[:5]}')
    # 새 연결의 이름·설명을 채우고, 모든 연결에 '어느 성취기준이 이어지는가'를 붙인다
    _nlab = _ncode = 0
    for _k, _v in _PAIR.items():
        _a, _b = _k.split('|')
        for _src, _dst, _ca, _cb in ((_a, _b, 'codesA', 'codesB'), (_b, _a, 'codesB', 'codesA')):
            _d = links.setdefault(_src, {'core': '', 'links': {}})
            _e = _d.setdefault('links', {}).get(_dst)
            if _e is None:
                _e = {'kind': _v['kind'] if _src == _a else ('related' if _v['kind'] == 'related' else 'prev'),
                      'label': _v.get('label', ''), 'why': _v.get('why', '')}
                _d['links'][_dst] = _e
                _nlab += 1
            # 코드는 '이 단원 쪽 코드'와 '상대 단원 쪽 코드'를 함께 싣는다
            if _v[_ca] or _v[_cb]:
                _e['codes'] = _v[_ca]
                _e['codesTo'] = _v[_cb]
                _ncode += len(_v[_ca])
    data['links'] = links
    nl = sum(len(v['links']) for v in links.values())
    print(f'연계 요약: {len(links)}단원 / 연결 {nl}개 (새로 채운 설명 {_nlab}개 / 성취기준 코드 {_ncode}개)')
else:
    print('연계 요약 파일 없음 - 건너뜀')

# 교사 통찰 연결 병합
ins_path = os.path.join(HERE, 'insights.json')
if os.path.exists(ins_path):
    ins = json.load(open(ins_path, encoding='utf-8'))
    bad = [k for k in ins if k['from'] not in unit_ids or k['to'] not in unit_ids]
    if bad:
        print(f'  !! 통찰 연결의 알 수 없는 단원: {len(bad)}건')
    ins = [k for k in ins if k['from'] in unit_ids and k['to'] in unit_ids]
    data['insights'] = ins
    print(f'교사 통찰 연결: {len(ins)}개')
else:
    data['insights'] = []
    print('통찰 연결 파일 없음 - 건너뜀')

# 단원별 핵심개념과, 연결마다 이어지는 핵심개념의 짝
# concepts.json       단원id → {basis, items:[{name, text, how, formula, codes}]}
# concept_link.json   '앞단원|뒤단원' → [{a, b, add}]   a, b 는 핵심개념 이름과 글자까지 같아야 한다
con_path, cl_path = os.path.join(HERE, 'concepts.json'), os.path.join(HERE, 'concept_link.json')
data['concepts'], data['conceptLinks'] = {}, {}
if os.path.exists(con_path):
    _con = json.load(open(con_path, encoding='utf-8'))
    _names = {k: {x['name'] for x in v['items']} for k, v in _con.items()}
    _err = [f'알 수 없는 단원 {k}' for k in _con if k not in unit_ids]
    _err += [f'핵심개념 없는 단원 {k}' for k in sorted(unit_ids) if k not in _con]
    for _u in data['units']:
        _codes = {s['code'] for s in _u['standards']}
        for _x in _con.get(_u['id'], {}).get('items', []):
            _err += [f"{_u['id']} 「{_x['name']}」: 이 단원 것이 아닌 성취기준 {c}" for c in _x['codes'] if c not in _codes]
    _cl = json.load(open(cl_path, encoding='utf-8')) if os.path.exists(cl_path) else {}
    for _k, _rows in _cl.items():
        _a, _b = _k.split('|')
        for _r in _rows:
            if _r['a'] not in _names.get(_a, ()): _err.append(f"연결 {_k}: {_a} 에 없는 핵심개념 「{_r['a']}」")
            if _r['b'] not in _names.get(_b, ()): _err.append(f"연결 {_k}: {_b} 에 없는 핵심개념 「{_r['b']}」")
    for _uid, _it in items.items():
        for _kind in ('diag', 'form'):
            for _i, _q in enumerate(_it[_kind]['items']):
                for _c in _q.get('con', []):
                    _p, _, _n = _c.rpartition('|')
                    if _n not in _names.get(_p or _uid, ()): _err.append(f'문항 {_uid} {_kind}[{_i}]: 없는 핵심개념 「{_c}」')
    if _err:
        print('  !! 핵심개념 자료 검사 실패')
        for _e in _err[:30]: print('     ' + _e)
        sys.exit(1)
    data['concepts'], data['conceptLinks'] = _con, _cl
    print(f"핵심개념: {len(_con)}단원 / {sum(len(v['items']) for v in _con.values())}개 · 연결 {len(_cl)}개에 짝 {sum(len(v) for v in _cl.values())}개")
else:
    print('핵심개념 파일 없음 - 건너뜀')

# 도입 방안·실생활 예시 병합 (content.json)
content_path = os.path.join(HERE, 'content.json')
if os.path.exists(content_path):
    cnt = json.load(open(content_path, encoding='utf-8'))
    hooks = {k: v for k, v in (cnt.get('hooks') or {}).items() if k in unit_ids}
    real  = {k: v for k, v in (cnt.get('reallife') or {}).items() if k in unit_ids}
    bad = [k for k in list(cnt.get('hooks') or {}) + list(cnt.get('reallife') or {}) if k not in unit_ids]
    if bad:
        print(f'  !! 도입/실생활의 알 수 없는 단원 id: {sorted(set(bad))[:5]}')
    data['hooks'] = hooks
    data['reallife'] = real
    nrl = sum(len(v) for v in real.values())
    print(f'도입 방안: {len(hooks)}단원 / 실생활 예시: {len(real)}단원 {nrl}개')
else:
    data['hooks'] = {}
    data['reallife'] = {}
    print('도입/실생활 파일 없음 - 건너뜀')

# 탐구활동 근거 연결 병합
# tamgu_link.json 은 번호(해설/고려사항 인덱스)로 되어 있다.
# 여기서 실제 문장으로 바꿔 넣는다 — 앱에는 문서 원문만 들어간다.
tl_path = os.path.join(HERE, 'tamgu_link.json')
if os.path.exists(tl_path):
    raw = json.load(open(tl_path, encoding='utf-8'))
    out_tl, nbad = {}, 0
    for uid, acts in raw.items():
        u = _byid.get(uid)
        if not u:
            print(f'  !! 탐구 연결의 알 수 없는 단원 id: {uid}'); continue
        hs = [h['text'] for h in u['haeseol']]
        gs = u['goryeo']
        codes_ok = {s['code'] for s in u['standards']}
        rows = []
        for i, t in enumerate(u['tamgu']):
            a = acts[i] if i < len(acts) else {}
            cs = [c for c in (a.get('codes') or []) if c in codes_ok]
            nbad += len(a.get('codes') or []) - len(cs)
            rows.append({
                'codes': cs,
                'haeseol': [hs[j] for j in (a.get('haeseol') or []) if 0 <= j < len(hs)],
                'goryeo':  [gs[j] for j in (a.get('goryeo')  or []) if 0 <= j < len(gs)],
            })
        out_tl[uid] = rows
    data['tamguLink'] = out_tl
    n_any = sum(1 for v in out_tl.values() for r in v if r['codes'] or r['haeseol'] or r['goryeo'])
    n_all = sum(len(v) for v in out_tl.values())
    print(f'탐구 근거 연결: {len(out_tl)}단원 / 탐구 {n_all}건 중 {n_any}건에 근거' +
          (f' / 버린 잘못된 코드 {nbad}개' if nbad else ''))
else:
    data['tamguLink'] = {}
    print('탐구 연결 파일 없음 - 건너뜀')

# 학생 자가 점검 체크리스트 병합
sc_path = os.path.join(HERE, 'selfcheck.json')
if os.path.exists(sc_path):
    sc = json.load(open(sc_path, encoding='utf-8'))
    unknown = [k for k in sc if k not in unit_ids]
    if unknown:
        print(f'  !! 자가 점검의 알 수 없는 단원 id: {unknown[:5]}')
    sc = {k: v for k, v in sc.items() if k in unit_ids}
    data['selfcheck'] = sc
    nit = sum(len(v.get('items', [])) for v in sc.values())
    print(f'학생 자가 점검: {len(sc)}단원 / 항목 {nit}개')
else:
    data['selfcheck'] = {}
    print('자가 점검 파일 없음 - 건너뜀')

# 성취수준 (KICE) 병합
std_path = os.path.join(HERE, 'standards.json')
if os.path.exists(std_path):
    std = json.load(open(std_path, encoding='utf-8'))
    unknown = [k for k in std if k not in unit_ids]
    if unknown:
        print(f'  !! 성취수준의 알 수 없는 단원 id: {unknown[:5]}')
    data['levels'] = std
    ncode = sum(len(v.get('codes', {})) for v in std.values())
    narea = sum(1 for v in std.values() if 'area' in v)
    print(f'성취수준: {len(std)}단원 (성취기준별 {ncode}개 / 영역별 {narea}개)')
else:
    print('성취수준 파일 없음 - 건너뜀')

# 성취기준 서술어 (도착점) 부착
# 문장 끝을 잘라 오는 것뿐이라 서술어는 원문 그대로다. 새 문장을 만들지 않는다.
from predicates import predicate, GROUPS
_nvb, _vbmiss = 0, []
for _u in data['units']:
    for _s in _u['standards']:
        _v, _g = predicate(_s['text'])
        if _v:
            _s['vb'], _s['vg'] = _v, _g
            _nvb += 1
        else:
            _vbmiss.append(_s['code'])
data['verbGroups'] = {k: {'name': v[0], 'icon': v[1], 'color': v[2], 'one': v[3], 'det': v[4]}
                      for k, v in GROUPS.items()}
if _vbmiss:
    print(f'  !! 서술어 미매칭 {len(_vbmiss)}개: {_vbmiss[:8]}')
print(f'서술어: {_nvb}개 부착 (묶음 {len(GROUPS)}종)')

# PDF 에서 넘어올 때 다음 과목의 '가. 내용 체계' 표가 앞 단원의 고려사항 칸에
# 통째로 딸려 들어온 곳이 있다. 문장이 끝난 뒤부터 잘라 낸다.
_LEAK = re.compile(r'\s*(?:<[^<>]{2,14}>)?\s*가\.\s*내용\s*체계.*$', re.S)
_ncut = 0
for _u in data['units']:
    for _f in ('goryeo', 'tamgu'):
        for _i, _t in enumerate(_u.get(_f, [])):
            _n = _LEAK.sub('', _t)
            if _n != _t:
                _u[_f][_i] = _n.rstrip()
                _ncut += 1
    for _h in _u.get('haeseol', []):
        _n = _LEAK.sub('', _h['text'])
        if _n != _h['text']:
            _h['text'] = _n.rstrip()
            _ncut += 1
print(f'다음 과목 표가 새어든 칸 정리: {_ncut}곳')

# 내용 체계 (핵심 아이디어 · 갈래별 학년군 내용 요소 · 과정·기능 · 가치·태도)
cs_path = os.path.join(HERE, 'contentsystem.json')
if os.path.exists(cs_path):
    _cs = json.load(open(cs_path, encoding='utf-8'))
    data['contentSystem'] = _cs

    def _k(t):
        return re.sub(r'[\s·⋅]', '', t)

    _nkey = _nstrand = 0
    for _u in data['units']:
        _key = _u['grade'] if _u['grade'] in _cs else _u['area']
        if _key not in _cs:
            continue
        _u['csKey'] = _key
        _nkey += 1
        _v = _cs[_key]
        if _v['scope'] == 'subject':
            # 고교는 지식·이해 표의 행 이름이 곧 단원명이다 (53/53 일치)
            for _i, _st in enumerate(_v['strands']):
                if _k(_st['name']) == _k(_u['title']):
                    _u['strand'] = _i
                    _nstrand += 1
                    break
        _u['csCol'] = {'e34': 0, 'e56': 1, 'm13': 2}.get(_u['grade'], -1)
    print(f'내용 체계: {len(_cs)}개 표 / 단원 연결 {_nkey}개 / 고교 갈래 자동 {_nstrand}개')

    # 핵심 아이디어·갈래 연결 (에이전트는 번호만 골랐고, 문장은 여기서 원문으로 채운다)
    il_path = os.path.join(HERE, 'idea_link.json')
    if os.path.exists(il_path):
        _il = json.load(open(il_path, encoding='utf-8'))
        _ni = _nsx = 0
        for _u in data['units']:
            _a = _il.get(_u['id'])
            if not _a:
                continue
            _v = _cs.get(_u.get('csKey'), {})
            _ideas = _v.get('idea', [])
            _sel = [j for j in (_a.get('idea') or []) if 0 <= j < len(_ideas)]
            if _sel:
                _u['ideaIdx'] = _sel
                _ni += 1
            if 'strand' not in _u:
                _sj = _a.get('strand', -1)
                if 0 <= _sj < len(_v.get('strands', [])):
                    _u['strand'] = _sj
                    _nsx += 1
        print(f'핵심 아이디어 연결: {_ni}단원 / 공통 갈래 {_nsx}단원')
    else:
        print('idea_link.json 없음 - 핵심 아이디어 연결 건너뜀')

    # 과정·기능 / 가치·태도 (원문은 번호로 받아 여기서 문장으로 바꾼다)
    pv_path = os.path.join(HERE, 'pv_link.json')
    if os.path.exists(pv_path):
        _pv = json.load(open(pv_path, encoding='utf-8'))

        def _proc(_u):
            _v = _cs[_u['csKey']]
            if _v['scope'] != 'common':
                return _v['process'][0] if _v['process'] else []
            _i = 1 if _u['grade'] == 'm13' else 0
            return _v['process'][_i] if _i < len(_v['process']) else (_v['process'][0] if _v['process'] else [])

        _np = _nv = _no = 0
        for _u in data['units']:
            _a = _pv.get(_u['id'])
            if not _a or 'csKey' not in _u:
                continue
            _P, _V = _proc(_u), _cs[_u['csKey']]['value']
            _u['pf'] = [_P[i] for i in _a.get('pf', []) if 0 <= i < len(_P)]
            _u['vt'] = [_V[i] for i in _a.get('vt', []) if 0 <= i < len(_V)]
            _u['observe'] = _a.get('observe', [])
            _np += len(_u['pf'])
            _nv += len(_u['vt'])
            _no += len(_u['observe'])
        print(f'과정·기능 {_np}개 / 가치·태도 {_nv}개 / 관찰 문장 {_no}개 부착')
    else:
        print('pv_link.json 없음 - 과정·기능 연결 건너뜀')

else:
    print('contentsystem.json 없음 - 건너뜀')

# 평가 지침 (별책9 '나. 평가' 절, 과목 단위)
ev_path = os.path.join(HERE, 'evaluation.json')
if os.path.exists(ev_path):
    _ev = json.load(open(ev_path, encoding='utf-8'))
    data['evaluation'] = _ev
    _no = [u['id'] for u in data['units'] if u['grade'] not in _ev]
    _ni = sum(len(g['items']) for v in _ev.values() for g in v['groups'])
    print(f'평가 지침: {len(_ev)}개 과목 키 / 항목 {_ni}개'
          + (f' · 붙지 않은 단원 {len(_no)}개 {_no[:4]}' if _no else ' · 모든 단원에 붙음'))
else:
    print('evaluation.json 없음 - 평가 지침 건너뜀')

tpl = open(os.path.join(HERE, 'app_template.html'), encoding='utf-8').read()
assert '__CURRICULUM_DATA__' in tpl, '플레이스홀더 없음'
# 첫 화면 아래 「최종 업데이트」 날짜는 빌드한 날로 채운다 (손으로 고치다 낡는 일을 막는다)
import datetime
assert '__BUILD_DATE__' in tpl, '날짜 플레이스홀더 없음'
tpl = tpl.replace('__BUILD_DATE__', datetime.date.today().isoformat())
# 직접 그린 아이콘 (icons.svg.html) 을 페이지 맨 앞에 넣는다
assert '__ICONS__' in tpl, '아이콘 플레이스홀더 없음'
tpl = tpl.replace('__ICONS__', open(os.path.join(HERE, 'icons.svg.html'), encoding='utf-8').read().strip())
# 핵심개념 그림: figs/_kit.js(공용 틀)를 앞에, 단원별 파일을 뒤에 이어 붙인다
_figs = sorted(glob.glob(os.path.join(HERE, 'figs', '*.js')), key=lambda f: (not f.endswith('_kit.js'), f))
assert '/*__FIGS__*/' in tpl, '그림 플레이스홀더 없음'
tpl = tpl.replace('/*__FIGS__*/', '\n'.join(open(f, encoding='utf-8').read().strip() for f in _figs))
print(f'핵심개념 그림: 단원 {len(_figs) - 1}개')
payload = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<' + chr(92) + '/')

# ---------- 화면에 두부(□)로 나오는 문자 정리 ----------
# 교육과정 PDF는 가운뎃점으로 U+22C5(⋅)와 U+FF65(･)를 섞어 쓰는데,
# 맑은고딕·굴림 어디에도 이 글리프가 없어 폰트 폴백이 안 되면 □로 보인다.
# ('산화⋅환원 반응' → '산화□환원 반응')
# 뜻이 같고 이미 데이터의 대다수가 U+00B7(·)이므로 표시용으로만 통일한다.
# 원본 json 파일은 그대로 두므로 원문은 보존된다.
_DOTS = {'⋅': '·', '･': '·', '∙': '·', '‧': '·'}
_ndot = sum(payload.count(k) for k in _DOTS)
for k, v in _DOTS.items():
    payload = payload.replace(k, v)
if _ndot:
    print(f'글꼴에 없는 가운뎃점 정리: {_ndot}곳 → ·')
open(DEST, 'w', encoding='utf-8').write(tpl.replace('__CURRICULUM_DATA__', payload))
print('빌드 완료:', DEST, f'({os.path.getsize(DEST)//1024} KB)')
