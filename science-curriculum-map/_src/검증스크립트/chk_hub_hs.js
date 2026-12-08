// 허브의 고교 편성 섹션 — 서술이 실제 데이터와 맞는지
const { boot, reporter } = require('./harness');
const { B, html } = boot('DATA,SUBJECTS,hubPedagogy,COLS');
const { ok, done } = reporter();
const h = B.hubPedagogy();

ok(h.includes('고등학교는 어떻게 짜여 있나'), '섹션 존재');
const cnt = {};
for (const s of Object.values(B.SUBJECTS)) cnt[s.track] = (cnt[s.track] || 0) + 1;
ok(cnt['일반선택'] === 4 && cnt['진로선택'] === 8 && cnt['융합선택'] === 3,
   `과목 수 데이터와 일치 (일반 ${cnt['일반선택']}/진로 ${cnt['진로선택']}/융합 ${cnt['융합선택']})`);
ok(h.includes('일반선택 4 + 진로선택 8 + 융합선택 3'), '본문 개수 표기 일치');
const nUnit = B.DATA.units.filter(u => u.grade in B.SUBJECTS).length;
ok(nUnit === 47 && h.includes('15과목 47단원'), `선택 단원 수 ${nUnit}`);
const missing = Object.values(B.SUBJECTS).map(s => s.name).filter(n => !h.includes(n));
ok(missing.length === 0, '15과목 이름 전부 본문에 등장' + (missing.length ? ' → 누락 ' + missing : ''));

// 예시로 든 물질의 구성 후속이 실제 데이터와 맞는지
const byId = Object.fromEntries(B.DATA.units.map(u => [u.id, u]));
const titles = (byId['m13-11'].next || []).map(i => byId[i]).filter(Boolean).map(t => t.title);
ok(byId['m13-11'].title === '물질의 구성' && byId['m13-11'].year === '중2', '예시 단원 = 중2 물질의 구성');
for (const t of ['물질과 규칙성', '물질의 구조와 성질', '산 염기 평형', '탄소 화합물과 반응'])
  ok(titles.includes(t) && h.includes(t), `예시 후속 "${t}" 데이터·본문 일치`);
ok(B.DATA.units.every(u => !/과학탐구실험/.test(u.title || '')) && !('10과탐1' in B.SUBJECTS),
   '과학탐구실험 미포함 주장 = 사실');
ok(h.includes('과학탐구실험1·2는 이 지도에 없습니다'), '과탐 부재 명시');
ok(B.COLS.find(c => c.id === 'h').sub === '통합과학1·2', '고1 공통 열 라벨 정정');
done();
