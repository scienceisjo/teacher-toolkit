# -*- coding: utf-8 -*-
"""별책9 전체를 절 단위로 훑어 '문서에 무엇이 얼마나 있는지' 목록을 만든다.

지금까지 놓친 것은 전부 '안 본 곳'이었지 '잘못 본 곳'이 아니었다.
그래서 넣은 것을 검사하기 전에, 문서에 있는 것을 먼저 세어 둔다.
이 파일이 chk_coverage.js 의 분모가 된다.
"""
import json, os, re, sys, io

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(HERE), 'src', 'b9.md')
out = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SUBJ_H1 = ['과학', '통합과학1, 통합과학2', '과학탐구실험1, 과학탐구실험2',
           '물리학', '화학', '생명과학', '지구과학', '역학과 에너지', '전자기와 양자',
           '물질과 에너지', '화학 반응의 세계', '세포와 물질대사', '생물의 유전',
           '지구시스템과학', '행성우주과학', '과학의 역사와 문화',
           '기후변화와 환경생태', '융합과학 탐구']
# 앱이 다루는 과목만 반영 대상이다. 과학탐구실험은 의도적으로 넣지 않았다.
OUT_OF_SCOPE = {'과학탐구실험1, 과학탐구실험2'}

SEC = [
    # 이 절은 가./나. 꼴이 아니어서 처음 목록에서 빠졌다.
    # 독립 훑기가 잡아 준 것이고, 이것이 목록 자체에도 구멍이 생긴다는 증거다.
    ('설계의 개요',   r'^###?\s*교육과정\s*설계의\s*개요\s*$'),
    ('성격',        r'^가\.\s*성격\s*$'),
    ('목표',        r'^나\.\s*목표\s*$'),
    ('내용 체계',    r'^가\.\s*내용\s*체계\s*$'),
    ('성취기준',     r'^나\.\s*성취기준\s*$'),
    ('교수·학습',    r'^가\.\s*교수[⋅·]학습\s*$'),
    ('평가',        r'^나\.\s*평가\s*$'),
]
STOP = re.compile(r'^(###?\s|#\s|가\.|나\.|다\.)')


# 코드는 줄머리에만 있지 않다(표 안, 이어 적은 줄). 줄머리만 세면 80개를 놓친다.
CODE = re.compile(r'\[(\d+[가-힣]+\d*-\d+(?:-\d+)?)\]')


def countOf(sec, t):
    """절마다 세어야 할 알맹이가 다르다. 반영률의 분모가 된다."""
    if sec == '성취기준':
        return {'codes': len(set(CODE.findall(t))),
                'areas': len(re.findall(r'^\(\d+\)\s*\S', t, re.M)),
                'tamguBlocks': t.count('<탐구 활동>')}
    if sec == '내용 체계':
        return {'tables': t.count('<table>')}
    if sec in ('교수·학습', '평가'):
        return {'subs': len(re.findall(r'^\(\d\)\s*\S', t, re.M)),
                'items': len(re.findall(r'^\((?:가|나|다|라|마|바|사|아|자|차)\)\s*\S', t, re.M))}
    return {'paras': len([x for x in t.split(chr(10)) if x.strip()])}

def main():
    lines = io.open(SRC, encoding='utf-8').read().split('\n')
    subj, cur, buf, rows = None, None, [], []

    def flush():
        if cur and subj:
            rows.append({'subject': subj, 'section': cur, 'text': '\n'.join(buf).strip()})

    for ln in lines:
        t = ln.strip()
        m = re.match(r'^#\s+(.+?)\s*$', t)
        if m:
            flush(); cur, buf = None, []
            subj = m.group(1) if m.group(1) in SUBJ_H1 else None
            continue
        hit = next((n for n, p in SEC if re.match(p, t)), None)
        if hit:
            flush(); cur, buf = hit, []
            continue
        if cur and STOP.match(t) and not re.match(r'^\([0-9]\)', t):
            flush(); cur, buf = None, []
            continue
        if cur:
            buf.append(ln)
    flush()

    idx, sections = {}, {}
    for r in rows:
        if r['subject'] in OUT_OF_SCOPE:
            continue
        k = r['subject']
        idx.setdefault(k, {})
        # 같은 과목에 같은 절이 두 번 나오면(통합과학1/2) 이어 붙인다
        prev = idx[k].get(r['section'])
        if prev:
            prev['chars'] += len(r['text'])
            prev['blocks'] += 1
            for kk, vv in countOf(r['section'], r['text']).items():
                prev[kk] = prev.get(kk, 0) + vv
        else:
            idx[k][r['section']] = dict(chars=len(r['text']), blocks=1, **countOf(r['section'], r['text']))
        sections.setdefault(k, {}).setdefault(r['section'], []).append(r['text'])

    json.dump(idx, open(os.path.join(HERE, 'source_index.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    json.dump(sections, open(os.path.join(HERE, 'source_sections.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)

    print(f'과목 {len(idx)}개 · 절 {sum(len(v) for v in idx.values())}개', file=out)
    tot = {}
    for k, v in idx.items():
        for s, m in v.items():
            tot.setdefault(s, [0, 0])
            tot[s][0] += 1
            tot[s][1] += m['chars']
    print(f'\n{"절":12s} {"과목수":>5s} {"분량":>9s}', file=out)
    for s, (n, c) in sorted(tot.items(), key=lambda x: -x[1][1]):
        print(f'{s:12s} {n:5d} {c:8,d}자', file=out)
    print(f'\n합계 {sum(c for _, c in tot.values()):,}자', file=out)
    agg = {}
    for v in idx.values():
        for s2, m in v.items():
            for kk, vv in m.items():
                if kk in ('chars', 'blocks'):
                    continue
                agg.setdefault(s2, {}).setdefault(kk, 0)
                agg[s2][kk] += vv
    print('', file=out)
    print('=== 절마다 세어 둔 알맹이 (반영률의 분모) ===', file=out)
    for s2, m in agg.items():
        print(f'  {s2:12s} ' + ' · '.join(f'{k} {v}' for k, v in m.items()), file=out)
    out.flush()


main()
