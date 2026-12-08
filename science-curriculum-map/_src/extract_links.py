# -*- coding: utf-8 -*-
"""curriculum.json + links.json + insights.json → 연계_검토.md

목적: 지도 개념도에 나오는 모든 연계 정보를 사람이 읽고 고칠 수 있는 형태로 내보낸다.
      선생님이 이 md만 편집해서 돌려주시면 apply_links.py가 데이터 파일을 갱신한다.

형식 규칙 (round-trip 파서가 이걸 그대로 파싱한다):
  ## [단원id] 단원제목                       ← 유닛 앵커
  *학년/영역*                                ← 표시만
  **이 단원의 자리:** 한 줄                  ← core
  ### ← 학생이 배우고 오는 곳 (선수)         ← prev 섹션
  ### → 여기서 이어지는 곳 (후속)            ← next 섹션
  ### ≈ 같은 시기 연계                       ← related 섹션
  ### ◇ 문서엔 없지만 이어지는 곳 (교사 통찰)← insights (from 기준)
    - **[상대id] 상대제목** · 학년/영역
      - **연계 포인트** → 짧은 라벨
      - **어떻게 이어지는가** → 긴 설명
  통찰만: - **개념** → / - **왜 이어지는가** → / - **가치** →
"""
import json, io, sys, os
from collections import defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))

d   = json.load(open(os.path.join(HERE, 'curriculum.json'), encoding='utf-8'))
L   = json.load(open(os.path.join(HERE, 'links.json'),      encoding='utf-8'))
INS = json.load(open(os.path.join(HERE, 'insights.json'),   encoding='utf-8'))
CNT = json.load(open(os.path.join(HERE, 'content.json'),    encoding='utf-8'))       if os.path.exists(os.path.join(HERE, 'content.json')) else {'hooks':{}, 'reallife':{}}
LIMOV = json.load(open(os.path.join(HERE, 'limits_override.json'), encoding='utf-8'))       if os.path.exists(os.path.join(HERE, 'limits_override.json')) else {}
HOOKS, REAL = CNT.get('hooks', {}), CNT.get('reallife', {})

# build.py와 동일한 범위 제한 추출
import re as _re
_LS = _re.compile(r'[^.]*?(?:다루지\s*않|다루지는\s*않|포함하지\s*않|제외하|지양)[^.]*\.')
_LF = _re.compile(r'[^.]*?(?:로\s*한정|으로\s*한정|한정하여|로\s*제한|으로\s*제한|제한한다|만을?\s*다루|만을?\s*포함|정도만|수준에서(?:만)?\s*다루|수준으로(?:만)?\s*다루|까지만|이내로|에\s*한하여)[^.]*\.')
def _pick(rx, ts):
    out = []
    for t in ts:
        for m in rx.finditer(t):
            x = m.group().strip()
            if len(x) > 10 and x not in out: out.append(x)
    return out
def limits_of(u):
    if u['id'] in LIMOV: return LIMOV[u['id']], True
    src = [h['text'] for h in u['haeseol']] + u['goryeo']
    st = _pick(_LS, src)
    return st + [x for x in _pick(_LF, src) if x not in st], False

S  = d['subjects']
by = {u['id']: u for u in d['units']}

# build.py와 같은 링크 복구를 적용해야 실제 앱과 동일한 그림이 된다.
# (파서가 놓치지 않도록, 여기서 곧바로 prev/next에 반영)
LINK_REPAIRS = [
    ('화학-01', ['m13-11', 'm13-16', 'h1-02'], ['물에-02', '반응-01']),
    ('전자-03', ['물리-03'], []),
]
for uid, prevs, nexts in LINK_REPAIRS:
    u = by.get(uid)
    if not u: continue
    for pid in prevs:
        p = by.get(pid)
        if not p or pid in u.get('prev', []): continue
        u.setdefault('prev', []).append(pid)
        if uid not in p.get('next', []): p.setdefault('next', []).append(uid)
    for nid in nexts:
        n = by.get(nid)
        if not n or nid in u.get('next', []): continue
        u.setdefault('next', []).append(nid)
        if uid not in n.get('prev', []): n.setdefault('prev', []).append(uid)
# 전공 검토로 추가된 연결도 build.py와 같이 반영한다
_addp = os.path.join(HERE, 'link_add.json')
if os.path.exists(_addp):
    for a in json.load(open(_addp, encoding='utf-8')):
        u, t = by.get(a['unit']), by.get(a['to'])
        if not u or not t: continue
        kind = a['kind']; opp = {'prev':'next','next':'prev','related':'related'}[kind]
        if a['to'] not in u.setdefault(kind, []):
            u[kind].append(a['to'])
            if a['unit'] not in t.setdefault(opp, []): t[opp].append(a['unit'])

MID_YEAR = [(1,7,'중1'),(8,15,'중2'),(16,23,'중3')]

def band(u):
    """단원의 학년/과목 밴드 표기"""
    if u['grade'] in S: return f"{S[u['grade']]['name']} · 고2~3 {S[u['grade']]['track']}"
    if u['grade'] == 'm13':
        for lo, hi, y in MID_YEAR:
            if lo <= u['num'] <= hi: return y
    return {'e34': '초3~4', 'e56': '초5~6',
            'h1': '통합과학1 · 고1', 'h2': '통합과학2 · 고1'}[u['grade']]

def area_of(u):
    if u['grade'] in S: return S[u['grade']]['area']
    return u.get('area', '?')

AREA_KO    = {'energy': '운동과 에너지', 'matter': '물질', 'life': '생명',
              'earth':  '지구와 우주',   'society': '과학과 사회', 'integrated': '통합과학'}
AREA_ORDER = ['energy', 'matter', 'life', 'earth', 'society', 'integrated']

# 정렬: 학교급 순서 → 단원 번호
GRADE_ORD = {'e34': 0, 'e56': 1, 'm13': 2, 'h1': 3, 'h2': 4}
SEL_ORDER = list(S.keys())   # 고교 선택과목 order

def sort_key(u):
    if u['grade'] in GRADE_ORD: return (GRADE_ORD[u['grade']], u.get('num', 999))
    return (5 + SEL_ORDER.index(u['grade']), u.get('num', 999))

by_area = defaultdict(list)
for u in d['units']:
    by_area[area_of(u)].append(u)
for a in by_area:
    by_area[a].sort(key=sort_key)

# 인사이트 그룹
ins_out = defaultdict(list)  # from → [k, ...]  (편집 대상)
ins_in  = defaultdict(list)  # to   → [k, ...]  (참고 표시만)
for k in INS:
    ins_out[k['from']].append(k)
    ins_in[k['to']].append(k)

def unit_ref(uid):
    u = by.get(uid)
    if not u: return f"[{uid}] (알 수 없는 단원)"
    return f"[{uid}] {u['title']} · {band(u)}"

def link_data(from_id, to_id):
    v = L.get(from_id, {}) or {}
    return (v.get('links') or {}).get(to_id) or {}

MISSING = '*(비어 있음 — 채워 주시면 좋습니다)*'

# ────────────────────────────────────────
# 본문
# ────────────────────────────────────────
out = []
def add(s=''): out.append(s)

add('# 과학 나선 교육과정 지도 — 연계 데이터 검토')
add()
add('지도의 개념도에 뜨는 **모든 연계 정보**를 한 곳에 모았습니다.')
add('선생님이 검토·수정하신 뒤 이 파일을 그대로 돌려주시면 앱에 반영합니다.')
add()
add(f'- 단원 **{len(d["units"])}**개')
add(f'- 연결(선) **{sum(len(u.get("prev",[]))+len(u.get("next",[]))+len(u.get("related",[])) for u in d["units"])}**개')
add(f'- 그중 설명이 붙은 연결 **{sum(len(v.get("links",{})) for v in L.values())}**개')
add(f'- 교사 통찰(문서엔 없는 연결) **{len(INS)}**개')
add(f'- 도입 발문 **{len(HOOKS)}**개 · 실생활 예시 **{sum(len(v) for v in REAL.values())}**개')
add()

add('## 편집 규칙')
add()
add('- `[m13-08]`처럼 **대괄호 안의 ID는 절대 건드리지 마세요.** 앱이 이 ID로 단원을 찾습니다.')
add('- 각 항목의 `→` 뒤 텍스트만 자유롭게 수정하세요.')
add('- 잘못된 연결은 그 `- **[…]**` 줄과 하위 두 줄(들여쓰기 포함)을 통째로 지우셔도 됩니다.')
add('- **새 연결을 추가**하려면 아래 「단원 ID 목록」에서 상대 단원 ID를 찾아 기존 항목과 같은 형식으로 넣으세요.')
add('  선수/후속/같은시기/통찰 중 어느 섹션에 넣느냐로 성격이 결정됩니다.')
add('- `**이 단원의 자리:**` 다음 한 줄은 단원 자체 설명입니다. 이것도 자유롭게 고치세요.')
add('- `*(비어 있음 …)*` 표시는 아직 안 채워진 자리입니다. 아시는 만큼만 채우셔도 좋습니다.')
add('- **도입 발문·실생활 예시**는 최근에 새로 넣은 것입니다. 두 차례 검증을 거쳤지만 교실에서 실제로')
add('  되는지는 해 보신 분만 압니다. 특히 준비물과 `⚠ 주의` 줄을 눈여겨봐 주세요.')
add()

add('## 표기')
add()
add('- `←` **선수** : 학생이 이 단원에 오기 전에 배우는 단원')
add('- `→` **후속** : 이 단원 다음에 배우는 단원')
add('- `≈` **같은 시기** : 같은 학년군에서 함께 배우는 단원')
add('- `◇` **교사 통찰** : 교육과정 문서에 명시되지 않았지만 실제로는 이어지는 개념')
add()

# ID 목록 (부록: 새 연결 추가할 때 참조)
add('## 단원 ID 목록 (참고용)')
add()
add('새 연결을 추가할 때 이 목록에서 상대 단원 ID를 찾아 쓰세요.')
add()
for a in AREA_ORDER:
    if a not in by_area: continue
    add(f'**{AREA_KO[a]}** ({len(by_area[a])}단원)')
    add()
    for u in by_area[a]:
        add(f'- `{u["id"]}` — {u["title"]} · {band(u)}')
    add()

add('---')
add()

# 본문: 영역별 → 단원별
for a in AREA_ORDER:
    if a not in by_area: continue
    add(f'# {AREA_KO[a]}')
    add()
    for u in by_area[a]:
        info = L.get(u['id']) or {}
        core = (info.get('core') or '').strip()

        add(f'## [{u["id"]}] {u["title"]}')
        add(f'*{band(u)}*')
        add()
        add(f'**이 단원의 자리:** {core if core else MISSING}')
        add()

        def section(title, symbol, ids):
            if not ids: return
            add(f'### {symbol} {title}')
            add()
            for tid in ids:
                ld = link_data(u['id'], tid)
                add(f'- **{unit_ref(tid)}**')
                lb = (ld.get('label') or '').strip()
                wh = (ld.get('why') or '').strip()
                add(f'  - **연계 포인트** → {lb if lb else MISSING}')
                add(f'  - **어떻게 이어지는가** → {wh if wh else MISSING}')
            add()

        lims, ov = limits_of(u)
        if lims:
            add(f'### ⚠ 여기까지만 — 교육과정이 정한 범위' + ('  *(전공 검토로 보정됨)*' if ov else ''))
            add()
            for x in lims: add(f'- {x}')
            add()

        hk = HOOKS.get(u['id'])
        if hk:
            add('### 🎣 도입 발문 — 수업 첫 5분')
            add()
            add(f'- **발문** → {hk.get("question","")}')
            add(f'- **왜 이 발문인가** → {hk.get("why") or MISSING}')
            add(f'- **준비물** → {hk.get("material") or MISSING}')
            add()

        rl = REAL.get(u['id']) or []
        if rl:
            add('### 🏠 실생활 예시')
            add()
            for x in rl:
                add(f'- **{x.get("ex","")}**')
                add(f'  - **어느 개념과 닿는가** → {x.get("link") or MISSING}')
                add(f'  - **⚠ 주의** → {x.get("caution") or "*(없음)*"}')
            add()

        section('학생이 배우고 오는 곳 (선수)', '←', u.get('prev') or [])
        section('여기서 이어지는 곳 (후속)',   '→', u.get('next') or [])
        section('같은 시기 연계',              '≈', u.get('related') or [])

        # 통찰 (from 이 이 단원인 것만 편집 대상으로)
        mine = ins_out.get(u['id'], [])
        if mine:
            add('### ◇ 문서엔 없지만 이어지는 곳 (교사 통찰)')
            add()
            for k in mine:
                add(f'- **{unit_ref(k["to"])}**')
                add(f'  - **개념** → {(k.get("concept") or MISSING).strip()}')
                add(f'  - **왜 이어지는가** → {(k.get("why") or MISSING).strip()}')
                if k.get('value'):
                    add(f'  - **가치** → {k["value"].strip()}')
            add()

        # 참고 표시: 반대편에서 이 단원을 향해 저자된 통찰
        ref = ins_in.get(u['id'], [])
        if ref:
            add('*이 단원을 향해 다른 단원에서 저자된 통찰 (편집 대상 아님, 상대 단원 쪽에서 편집):*')
            for k in ref:
                add(f'- {unit_ref(k["from"])} — {k.get("concept","")}')
            add()

        add('---')
        add()

OUTPUT = os.path.join(HERE, '연계_검토.md')
open(OUTPUT, 'w', encoding='utf-8').write('\n'.join(out))
print(f'생성: {OUTPUT}')
print(f'크기: {os.path.getsize(OUTPUT)//1024} KB / 줄 수: {len(out)}')
