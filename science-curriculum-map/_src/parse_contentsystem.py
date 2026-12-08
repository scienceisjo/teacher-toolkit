# -*- coding: utf-8 -*-
"""별책9(HWP→Markdown) → 내용 체계 JSON.

PDF 텍스트에서는 가운뎃점이 글머리표와 낱말 구분자로 동시에 쓰여서
'산화⋅환원 반응'이 두 항목으로 쪼개졌다. HWP 변환본은 표의 칸 경계와
<br>이 남아 있어 그 구분이 가능하다. 그래서 여기서는 HWP 쪽만 쓴다.
"""
import json, re, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(HERE), 'src', 'b9.md')
OUT = os.path.join(HERE, 'contentsystem.json')

AREA_OF = {
    '운동과 에너지': 'energy', '물질': 'matter', '생명': 'life',
    '지구와 우주': 'earth', '과학과 사회': 'society',
}
SUBJ_OF = {
    '통합과학1': 'h1', '통합과학2': 'h2',
    '물리학': '물리', '화학': '화학', '생명과학': '생과', '지구과학': '지구',
    '역학과 에너지': '역학', '전자기와 양자': '전자', '물질과 에너지': '물에',
    '화학 반응의 세계': '반응', '세포와 물질대사': '세포', '생물의 유전': '유전',
    '지구시스템과학': '지시', '행성우주과학': '행우', '과학의 역사와 문화': '과사',
    '기후변화와 환경생태': '기환', '융합과학 탐구': '융탐',
}
DOTS = {'\u22c5': '·', '\uff65': '·', '\u2219': '·', '\u2027': '·', '\u00b7': '·'}


def norm(t):
    for k, v in DOTS.items():
        t = t.replace(k, v)
    return re.sub(r'\s+', ' ', t).strip()


def celltext(body):
    """칸 → 한 줄 텍스트. 줄바꿈은 공백으로 (갈래 이름이 두 줄에 걸친 칸이 있다)."""
    return norm(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>', ' ', body)))


def cells(row):
    """<tr> 한 줄 → [(텍스트, colspan, rowspan)]"""
    out = []
    for m in re.finditer(r'<t[dh]([^>]*)>(.*?)</t[dh]>', row, re.S):
        at, body = m.group(1), m.group(2)
        cs = int((re.search(r'colspan="(\d+)"', at) or [0, 1])[1])
        rs = int((re.search(r'rowspan="(\d+)"', at) or [0, 1])[1])
        out.append((body, cs, rs))
    return out


def bullets(body):
    """칸 내용 → 항목 목록.
    글머리표는 <br> 또는 '(공백)·'로 나뉜다. 낱말 사이 가운뎃점('산화·환원')은
    앞에 공백이 없으므로 나누지 않는다."""
    t = norm(re.sub(r'<br\s*/?>', '\n', body))
    t = re.sub(r'<[^>]+>', '', t)
    parts = []
    for ln in t.split('\n'):
        ln = ln.strip()
        if not ln:
            continue
        for p in re.split(r'(?:(?<=\s)|^)·', ln):
            p = p.strip(' ·\u3000')
            if p:
                parts.append(p)
    # 별책9 원문 표에 '·부력'이 두 번 적힌 칸이 있다(문서의 오타). 칸 안 중복은 지운다.
    seen, uniq = set(), []
    for p in parts:
        if p not in seen:
            seen.add(p)
            uniq.append(p)
    return uniq


def parse_table(tbl):
    rows = re.findall(r'<tr>(.*?)</tr>', tbl, re.S)
    res = {'idea': [], 'strands': [], 'process': [], 'value': [], 'gradeCols': []}
    cat = None                      # 현재 범주 (rowspan 으로 이어짐)
    for r in rows:
        cs = cells(r)
        if not cs:
            continue
        head = celltext(cs[0][0])
        if head == '핵심 아이디어':
            res['idea'] = [norm(x).lstrip('·').strip()
                           for x in re.split(r'<br\s*/?>', cs[-1][0]) if norm(x).strip(' ·')]
            continue
        if head.replace(' ', '') in ('구분범주', '구분'):
            continue
        if head in ('초등학교', '3~4학년군') or '학년(군)별' in head:
            if head == '3~4학년군':
                res['gradeCols'] = [celltext(c[0]) for c in cs]
            continue
        if head in ('지식·이해', '과정·기능', '가치·태도'):
            cat = head
            rest = cs[1:]
        else:
            rest = cs
        if cat == '지식·이해' and rest:
            res['strands'].append({
                'name': celltext(rest[0][0]),
                'cols': [bullets(c[0]) for c in rest[1:]],
            })
        elif cat == '과정·기능' and rest:
            res['process'] = [bullets(c[0]) for c in rest]
        elif cat == '가치·태도' and rest:
            res['value'] = bullets(rest[-1][0])
    return res


def main():
    src = open(SRC, encoding='utf-8').read().split('\n')
    out, subj, area, in_cs = {}, None, None, False
    i = 0
    while i < len(src):
        ln = src[i].strip()
        # 과목 제목(h1)을 만나면 과목을 바꾼다. 모르는 과목이면 None 으로 비운다.
        # (그러지 않으면 앱에 없는 '과학탐구실험1,2'의 표가 직전 과목을 덮어쓴다)
        m = re.match(r'^#\s+(.+?)\s*$', ln)
        if m:
            subj = SUBJ_OF.get(m.group(1))
        m = re.match(r'^<([가-힣0-9 ]+)>$', ln)
        if m and m.group(1) in SUBJ_OF:
            subj = SUBJ_OF[m.group(1)]
        if re.match(r'^가\.\s*내용 체계\s*$', ln):
            in_cs, area = True, None
        if re.match(r'^나\.\s*성취기준\s*$', ln):
            in_cs = False
        if in_cs:
            m = re.match(r'^\(\d\)\s*(.+?)\s*$', ln)
            if m and m.group(1) in AREA_OF:
                area = AREA_OF[m.group(1)]
            if ln.startswith('<table>'):
                j = i
                while j < len(src) and '</table>' not in src[j]:
                    j += 1
                tbl = '\n'.join(src[i:j + 1])
                key = area if area else subj
                if key:
                    if key in out:
                        print(f'  !! {key} 내용 체계가 두 번 나옴 - 덮어쓰지 않음')
                    else:
                        out[key] = parse_table(tbl)
                        out[key]['scope'] = 'common' if area else 'subject'
                        out[key]['label'] = key
                i = j
        i += 1
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'내용 체계 {len(out)}개 파싱 → {os.path.basename(OUT)}')
    for k, v in out.items():
        print(f'  {k:8s} 핵심아이디어 {len(v["idea"])} · 갈래 {len(v["strands"])} '
              f'· 과정기능 {sum(len(x) for x in v["process"])} · 가치태도 {len(v["value"])}')


main()
