# -*- coding: utf-8 -*-
"""KICE 성취수준 PDF 텍스트 → standards.json
   - byCode : 성취기준별 성취수준 (코드 -> {A..E})
   - byUnit : 영역별 성취수준 (단원id -> {A..E: {지식·이해, 과정·기능, 가치·태도}})
"""
import re, json, io, sys, os
from collections import defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = ['mid', 'high', 'sel']
LEVELS = ['A', 'B', 'C', 'D', 'E']
CATS = ['지식·이해', '과정·기능', '가치·태도']

SEC_STD  = re.compile(r'^\s*1\s+성취기준별 성취수준\s*$')
SEC_AREA = re.compile(r'^\s*2\s+영역별 성취수준\s*$')
SEC_EVAL = re.compile(r'^\s*3\s+예시 평가 도구\s*$')

CODE = re.compile(r'^\[(\d+[가-힣]+\d*-\d+(?:-\d+)?)\]\s*(.*)$')
# 수준 라벨: "A 본문" / "A"(단독) / "A본문"(공백 없이 한글이 바로 붙는 경우)
LEVEL = re.compile(r'^([A-E])(?:\s+(.*)|([가-힣(].*))?$')
def lvl_text(m):
    return (m.group(2) if m.group(2) is not None else m.group(3)) or ''
UNIT_HEAD = re.compile(r'^\((\d+)\)\s*(.+?)\s*$')
CAT = re.compile(r'^(지식\s*[･·・]\s*이해|과정\s*[･·・]\s*기능|가치\s*[･·・]\s*태도)\s*(.*)$')

SKIP = [
    re.compile(r'^===== PAGE \d+ =====$'),
    re.compile(r'^\d{1,4}\s*$'),
    re.compile(r'^2022 개정 교육과정에 따른'),
    re.compile(r'^[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+[\.\s]'),
    re.compile(r'^성취기준\s+성취기준별 성취수준\s*$'),
    re.compile(r'^영역\s+영역별 성취수준\s*$'),
    re.compile(r'^\s*$'),
    re.compile(r'^<\s*탐구\s*활동\s*>\s*$'),
    re.compile(r'^[•‧∙·]\s'),                       # 탐구활동 항목
    re.compile(r'^※'),                              # ※ 내용 체계표의 ... 안내
]
def skip(l):
    return any(r.match(l) for r in SKIP)

def norm(t):
    return re.sub(r'[\s⋅·∙‧･・]', '', t)

CAT_CANON = {'지식이해': '지식·이해', '과정기능': '과정·기능', '가치태도': '가치·태도'}
def cat_name(t):
    return CAT_CANON.get(norm(t), norm(t))

TAIL_NOISE = re.compile(r'\s*(?:\(\d+\)\s*[가-힣 ⋅·]*)?(?:교육과정\s*성취기준|성취기준별\s*성취수준).*$')
# 표 마지막 칸(주로 E수준) 끝에 다음 단원 제목이 딸려 오는 경우: '…있다. (9) 지권의 변화'
# 성취수준 진술은 항상 '~다./~다' 로 끝나므로, 종결 뒤에 오는 '(숫자) 제목'만 잘라낸다.
NEXT_UNIT_TAIL = re.compile(r'(?<=다\.)\s*\(\d+\)\s*[가-힣][가-힣\s⋅·∙‧･・]*$')

SINGLE_TOK = re.compile(r'[가-힣][,.\)]?$')

def unspace_line(l):
    """양쪽정렬로 낱글자가 벌어진 '한 줄'을 복원한다.

    PDF가 줄을 양쪽에 맞추려고 글자 사이를 벌리면 그 줄만
        '전 환 되 는  원 리 를  파 악 하 고 ,'
    처럼 나온다. 이때 단어 경계는 2칸 이상 공백으로 남는다.

    tidy()도 같은 일을 하지만 여러 줄을 이어붙인 뒤에 돌기 때문에,
    벌어진 줄의 앞뒤에 정상 줄이 한 칸 공백으로 붙으면
    '…에너지로 전 환 되 는' 이 한 덩어리가 되어 복원에 실패한다.
    그래서 이어붙이기 전에 줄 단위로 먼저 복원한다.
    """
    s = l.strip()
    if '  ' not in s:          # 단어 경계가 안 남아 있으면 벌어진 줄이 아니다
        return l
    pre = ''
    m = re.match(r'^([A-E])\s+(?=\S)', s)   # 성취수준 라벨은 떼어 두고 본문만 복원
    if m:
        pre, s = m.group(1) + ' ', s[m.end():]
    toks = [t for t in s.split(' ') if t]
    if len(toks) < 4:
        return l
    if sum(1 for t in toks if SINGLE_TOK.match(t)) / len(toks) < 0.8:
        return l               # 낱글자 비율이 낮으면 정상 줄
    out = []
    for p in re.split(r'( {2,})', s):
        out.append(' ' if re.fullmatch(r' {2,}', p) else ''.join(p.split(' ')))
    return pre + ''.join(out)


def tidy(s):
    """PDF 낱글자 띄어쓰기 복원"""
    parts = re.split(r'( {2,})', s)
    out = []
    for p in parts:
        if re.fullmatch(r' {2,}', p):
            out.append(' '); continue
        core = [t for t in p.split(' ') if t]
        if len(core) >= 2 and all(re.fullmatch(r'[가-힣][,.\)]?', t) for t in core):
            out.append(''.join(core))
        else:
            out.append(p)
    s = ''.join(out)
    s = re.sub(r'(?<![가-힣])((?:[가-힣] )+[가-힣])(?=[,.])', lambda m: m.group(1).replace(' ', ''), s)
    s = re.sub(r'\s{2,}', ' ', s)
    s = re.sub(r'\s([,.\)])', r'\1', s)
    # 띄어써진 약어 복원: "D N A의" -> "DNA의", "DN A에" -> "DNA에"
    def _join(m):
        j = m.group(1).replace(' ', '')
        return j if len(j) <= 5 else m.group(1)
    s = re.sub(r'(?<![A-Za-z])([A-Z]{1,3}(?: [A-Z]{1,3})+)(?=[가-힣]|$|\s)', _join, s)
    # 표 머리글이 본문 끝에 딸려온 경우 잘라냄
    s = TAIL_NOISE.sub('', s)
    s = NEXT_UNIT_TAIL.sub('', s)
    return s.strip()


def subj_of(code):
    """코드에서 과목 식별자 추출 (12물에03-03 -> 12물에, 10통과1-01-01 -> 10통과1, 9과05-01 -> 9과)"""
    m = re.match(r'^(10(?:통과|과탐)\d)', code)
    if m: return m.group(1)
    m = re.match(r'^(\d+과)\d{2}-', code)
    if m: return m.group(1)
    m = re.match(r'^(12[가-힣]+)\d{2}-', code)
    if m: return m.group(1)
    return None

SPACED_LABEL = re.compile(r'^([A-E])([A-Z](?: [A-Z])+\s*[가-힣].*)$')

def level_candidate(l):
    """줄에서 (수준라벨, 본문)을 추정. 라벨이 아니면 (None, None)."""
    m = LEVEL.match(l)
    if m:
        return m.group(1), lvl_text(m)
    m = SPACED_LABEL.match(l)
    if m:
        return m.group(1), m.group(2)
    return None, None

MERGE_TAIL = re.compile(r'(?<=[다\.\)])\s*([B-E])\s*$')
EVAL_STOP = re.compile(r'^(평가 요소|평가 도구 유형|개발 방향|채점 기준|문항|정답|예시 답안|학교급|학년군|성취기준\s+성취기준별|\s*\d+\.\s)')

typos = []
byCode = {}
byCodeEval = {}   # 예시 평가 도구 섹션에서 복구한 성취수준(본표 누락분 보완용)
last_txt = {}   # 코드별 직전 수준 텍스트(병합 셀 승계용)
byArea = []          # (subject_prefix, area_title, {level: {cat: text}})
warn = []

for doc in DOCS:
    lines = open(os.path.join(HERE, f'std_{doc}.txt'), encoding='utf-8').read().split('\n')
    state = None
    # --- 성취기준별 ---
    cur_code = cur_lv = None
    buf = []
    subj_of_section = None
    sec_codes = []
    sec_subj = None
    # --- 영역별 ---
    area_title = None; area_num = None; area_lv = None; area_cat = None; area_data = None

    def TARGET():
        return byCodeEval if state == 'eval' else byCode

    def flush_level():
        global cur_lv, buf
        tgt = TARGET()
        if cur_code and cur_lv:
            txt = tidy(' '.join(buf)) if buf else ''
            merged = None
            m = MERGE_TAIL.search(txt) if txt else None
            if m:
                merged = m.group(1); txt = txt[:m.start()].rstrip()
            if not txt:                      # 내용이 비면 직전 수준과 병합된 셀
                txt = last_txt.get(cur_code, '')
            if txt:
                tgt.setdefault(cur_code, {})[cur_lv] = txt
                last_txt[cur_code] = txt
                if merged:
                    tgt[cur_code][merged] = txt
        buf = []

    def flush_cat():
        if area_data is not None and area_lv and area_cat and buf2:
            area_data.setdefault(area_lv, {})[area_cat] = tidy(' '.join(buf2))

    buf2 = []
    def flush_area_cat():
        # 영역별 표는 rowspan 병합이 아니라, 다음 수준 라벨이 앞 셀 텍스트 끝에 붙어 나온다.
        # (예: "...실천할 수 있다.B" 다음 줄부터 B 수준의 지식･이해 …)
        global buf2, area_lv, area_cat
        if area_data is not None and area_lv and area_cat and buf2:
            txt = tidy(' '.join(buf2))
            m = MERGE_TAIL.search(txt)
            nxt = None
            if m:
                nxt = m.group(1); txt = txt[:m.start()].rstrip()
            area_data.setdefault(area_lv, {})[area_cat] = txt
            if nxt:
                area_lv = nxt
                area_cat = None
        buf2 = []

    def close_area():
        global area_title, area_data, area_num
        if area_title and area_data:
            byArea.append((subj_of_section, area_num, area_title, area_data))
        area_title = None; area_data = None; area_num = None

    for raw in lines:
        l = unspace_line(raw.rstrip())
        if SEC_STD.match(l):
            flush_level(); flush_area_cat(); close_area()
            state = 'std'; cur_code = cur_lv = None; sec_codes = []; sec_subj = None
            continue
        if SEC_AREA.match(l):
            flush_level()
            state = 'area'
            subj_of_section = sec_codes[-1] if sec_codes else None
            area_title = None; area_num = None; area_data = None; area_lv = None; area_cat = None
            continue
        if SEC_EVAL.match(l):
            flush_level(); flush_area_cat(); close_area()
            state = 'eval'; cur_code = cur_lv = None
            continue
        if state is None or skip(l):
            continue

        if state == 'eval':
            if EVAL_STOP.match(l):
                flush_level(); cur_code = cur_lv = None
                continue
            m = CODE.match(l)
            if m:
                flush_level()
                cur_code = m.group(1); cur_lv = None
                rest = m.group(2)
                m2 = LEVEL.match(rest) if rest else None
                if m2:
                    cur_lv = m2.group(1); buf = [lvl_text(m2)]
                continue
            cand, rest = level_candidate(l)
            if cand and cur_code:
                got = TARGET().get(cur_code, {})
                if cand not in got and (cur_lv is None or cand > cur_lv):
                    flush_level(); cur_lv = cand; buf = [rest]
                    continue
            if cur_lv:
                buf.append(l)
            continue

        if state == 'std':
            m = CODE.match(l)
            if m:
                flush_level()
                cur_code = m.group(1); cur_lv = None
                sj = subj_of(cur_code)
                if sec_subj is None and sj:
                    sec_subj = sj
                elif sj and sec_subj and sj != sec_subj:
                    # KICE 문서 오타: 다른 과목 코드가 이 과목 표에 적힌 경우 -> 이 과목으로 교정
                    fixed_code = sec_subj + cur_code[len(sj):]
                    typos.append((cur_code, fixed_code))
                    cur_code = fixed_code
                pre = re.match(r'(\d+[가-힣]+\d*)', cur_code).group(1)
                sec_codes.append(pre)
                rest = m.group(2)
                m2 = LEVEL.match(rest) if rest else None
                if m2:
                    cur_lv = m2.group(1); buf = [lvl_text(m2)]
                continue
            cand, rest = level_candidate(l)
            # 수준은 한 성취기준 안에서 A→E 방향으로 한 번씩만 등장한다.
            # 이미 채워졌거나 뒤로 가는 라벨이면 라벨이 아니라 본문 연속 줄이다.
            if cand and cur_code:
                got = byCode.get(cur_code, {})
                if cand not in got and (cur_lv is None or cand > cur_lv):
                    flush_level()
                    cur_lv = cand; buf = [rest]
                    continue
            if cur_lv:
                buf.append(l)
            continue

        if state == 'area':
            m = UNIT_HEAD.match(l)
            if m and not LEVEL.match(l):
                flush_area_cat(); close_area()
                area_num = int(m.group(1)); area_title = m.group(2); area_data = {}; area_lv = None; area_cat = None
                continue
            m = LEVEL.match(l)
            if m and area_data is not None and (not lvl_text(m) or CAT.match(lvl_text(m))):
                flush_area_cat()
                area_lv = m.group(1); area_cat = None
                rest = lvl_text(m)
                if rest:
                    mc = CAT.match(rest)
                    if mc:
                        area_cat = cat_name(mc.group(1)); buf2 = [mc.group(2) or '']
                continue
            # 표의 행 머리(영역명)가 줄바꿈되면서 첫 수준 라벨이 끝에 붙는 경우: "구성 A"
            if area_data is not None and area_lv is None:
                mm = re.search(r'(?:^|\s)([A-E])\s*$', l)
                if mm:
                    area_lv = mm.group(1); area_cat = None
                    continue
            mc = CAT.match(l)
            if mc and area_data is not None:
                flush_area_cat()
                area_cat = cat_name(mc.group(1)); buf2 = [mc.group(2) or '']
                continue
            if area_cat:
                buf2.append(l)
            continue

    flush_level(); flush_area_cat(); close_area()

if typos:
    print('[문서 코드 오타 교정]', typos)
recovered = []
for c, lv in byCodeEval.items():
    if c not in byCode and sorted(lv) == LEVELS:
        byCode[c] = lv; recovered.append(c)
if recovered:
    print(f'[본표 누락 -> 예시평가도구에서 복구] {recovered}')
print(f'성취기준별 성취수준: {len(byCode)}개 코드')
bad = {c: sorted(v) for c, v in byCode.items() if sorted(v) != LEVELS}
print(f'  5수준(A~E) 완비: {len(byCode)-len(bad)}개 / 불완전 {len(bad)}개')
for c, lv in list(bad.items())[:15]:
    print(f'   - {c}: {lv}')
print(f'\n영역별 성취수준: {len(byArea)}개 영역')
badarea = [(s, t, sorted(d)) for s, n, t, d in byArea if sorted(d) != LEVELS]
print(f'  5수준 완비 {len(byArea)-len(badarea)}개 / 불완전 {len(badarea)}개')
for s, t, lv in badarea[:10]:
    print(f'   - [{s}] {t}: {lv}')

json.dump({'byCode': byCode, 'byArea': [{'subj': s, 'num': n, 'title': t, 'levels': d} for s, n, t, d in byArea]},
          open(os.path.join(HERE, 'standards_raw.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\nstandards_raw.json 저장')
