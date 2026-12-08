# -*- coding: utf-8 -*-
"""워크플로 산출물(review_out.json) → 데이터 파일 반영

세 갈래로 나뉜다.
  1) newContent → content.json         (도입 방안·실생활 예시, 앱이 바로 읽음)
  2) 범위 findings → limits_override.json (build.py가 자동 추출을 덮어씀)
  3) 연계 findings → links.json         (포인트/설명 교체) + link_add.json (새 연결)
  4) 오개념 findings → 목록만 출력      (items_*.json은 문항 구조가 제각각이라 수동 확인)
"""
import json, io, sys, os, re
from collections import Counter, defaultdict

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
J = lambda n: json.load(open(os.path.join(HERE, n), encoding='utf-8'))
def W(n, o):
    json.dump(o, open(os.path.join(HERE, n), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

src = J('review_out.json')
cur = J('curriculum.json')
unit_ids = {u['id'] for u in cur['units']}
by = {u['id']: u for u in cur['units']}

# ────────────────────────────────────────────
# 1) 도입 방안 · 실생활 예시
# ────────────────────────────────────────────
hooks, real, skipped = {}, {}, []
for u in src.get('newContent') or []:
    uid = u.get('unitId')
    if uid not in unit_ids:
        skipped.append(uid); continue
    hk = u.get('hook') or {}
    q = (hk.get('question') or '').strip()
    if q:
        hooks[uid] = {'question': q,
                      'why': (hk.get('why') or '').strip(),
                      'material': (hk.get('material') or '').strip()}
    rl = [{'ex': (x.get('ex') or '').strip(),
           'link': (x.get('link') or '').strip(),
           'caution': (x.get('caution') or '').strip()}
          for x in (u.get('reallife') or []) if (x.get('ex') or '').strip()]
    if rl: real[uid] = rl

W('content.json', {'hooks': hooks, 'reallife': real})
nrl = sum(len(v) for v in real.values())
print(f'[1] content.json — 도입 {len(hooks)}단원 / 실생활 {len(real)}단원 {nrl}개')
if skipped: print(f'    !! 알 수 없는 단원 {sorted(set(x for x in skipped if x))}')

F = src.get('findings') or []
grp = defaultdict(list)
for f in F: grp[f['area']].append(f)
print(f'\n확정 결함 {len(F)}건 — ' + ' / '.join(f'{k} {len(v)}' for k, v in grp.items()))

# ────────────────────────────────────────────
# 2) 범위 → limits_override.json
#    fix 안의 '· 문장' 들을 그대로 이 단원의 제한 목록으로 쓴다.
# ────────────────────────────────────────────
BULLET = re.compile(r'^\s*[·•]\s*(.+?)\s*$', re.M)
lim_ov, lim_manual = {}, []
for f in grp.get('범위', []):
    uid = f['unitId']
    if uid not in unit_ids: lim_manual.append(f); continue
    lines = [m.group(1).strip() for m in BULLET.finditer(f['fix'])]
    lines = [x for x in lines if len(x) > 10]
    if lines: lim_ov[uid] = lines
    else: lim_manual.append(f)
W('limits_override.json', lim_ov)
print(f'[2] limits_override.json — {len(lim_ov)}단원 ' +
      f'(문장 {sum(len(v) for v in lim_ov.values())}개), 수동 {len(lim_manual)}건')

# ────────────────────────────────────────────
# 3) 연계
#    (a) '포인트:'+'설명:' → 기존 링크의 label/why 교체
#    (b) '← [id]' / '→ [id]' 로 시작 → 새 연결 추가
#    (c) '이 단원의 자리' → core 교체
# ────────────────────────────────────────────
L = J('links.json')
PT = re.compile(r'^\s*포인트\s*:\s*(.+?)\s*$', re.M)
DS = re.compile(r'^\s*설명\s*:\s*(.+?)\s*$', re.M)
NEW = re.compile(r'^\s*([←→≈])\s*\[([^\]]+)\]', re.M)
CORE = re.compile(r'^\s{2,}(\S.+)$', re.M)

edited, added, link_manual = 0, [], []
for f in grp.get('연계', []):
    uid, where, fix = f['unitId'], f.get('where', ''), f['fix']
    if uid not in unit_ids: link_manual.append(f); continue

    # (c) 이 단원의 자리
    if '자리' in where:
        # fix가 '-- [연계] 이 단원의 자리 --' 머리줄 + 본문 형태이거나, 본문 한 줄만일 수 있다
        body = [x.strip() for x in fix.splitlines()
                if x.strip() and not x.strip().startswith('--')]
        if body:
            L.setdefault(uid, {'core': '', 'links': {}})['core'] = body[0]
            edited += 1
        else:
            link_manual.append(f)
        continue

    pt, ds = PT.search(fix), DS.search(fix)
    tgt = re.search(r'\[([^\]]+)\]', where)
    news = NEW.findall(fix)

    # (b) 새 연결 추가 — fix가 '← [id]' 형태로 시작하고, where가 '누락'을 말할 때
    if news and ('누락' in where or '없음' in where or not tgt):
        for sym, tid in news:
            if tid not in unit_ids: continue
            kind = {'←': 'prev', '→': 'next', '≈': 'related'}[sym]
            # 그 항목 뒤에 붙은 포인트/설명을 각각 뽑는다
            seg = fix.split(f'[{tid}]', 1)[1]
            nxt = NEW.search(seg)
            if nxt: seg = seg[:nxt.start()]
            p = PT.search(seg); d = DS.search(seg)
            added.append({'unit': uid, 'to': tid, 'kind': kind,
                          'label': p.group(1).strip() if p else '',
                          'why': d.group(1).strip() if d else ''})
        continue

    # (a) 기존 링크 교체
    if tgt and tgt.group(1) in unit_ids and (pt or ds):
        tid = tgt.group(1)
        node = L.setdefault(uid, {'core': '', 'links': {}}).setdefault('links', {}).setdefault(tid, {})
        if pt: node['label'] = pt.group(1).strip()
        if ds: node['why'] = ds.group(1).strip()
        node.setdefault('kind', 'next')
        edited += 1
    else:
        link_manual.append(f)

W('links.json', L)
W('link_add.json', added)
print(f'[3] links.json — 교체 {edited}건 / link_add.json — 새 연결 {len(added)}건 / 수동 {len(link_manual)}건')
for a in added:
    print(f"      + {a['unit']} {a['kind']} [{a['to']}] {a['label'][:40]}")

# ────────────────────────────────────────────
# 4) 오개념 — 수동 확인용 출력
# ────────────────────────────────────────────
print(f"\n[4] 오개념 {len(grp.get('오개념', []))}건 — items_*.json 수동 반영 필요")
for f in grp.get('오개념', []):
    print(f"    [{f['severity']}] {f['unitId']} 「{by.get(f['unitId'],{}).get('title','?')}」 · {f.get('where')}")

if lim_manual or link_manual:
    print('\n수동 확인 목록')
    for f in lim_manual + link_manual:
        print(f"    · {f['area']} {f['unitId']} {f.get('where')} — {f['fix'][:60].replace(chr(10),' ')}")

print('\n다음: build.py에 limits_override / link_add 반영 후 python build.py')
