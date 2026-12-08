// 문서 대비 반영률 — '넣은 것이 맞는가'가 아니라 '안 넣은 것이 무엇인가'를 본다.
//
// 지금까지 놓친 것은 전부 안 본 곳이었다. 연계 89쌍도, 내용 체계 표 22개도
// 문서에 있는데 읽지 않았을 뿐이다. 그래서 이 검증만은 분모를 문서에서 가져온다.
const fs = require('fs');
const { boot, reporter } = require('./harness');
const { B } = boot('DATA,byId,insightsOf');
const { ok, done } = reporter();

const DATA_DIR = require('path').join(__dirname, '..');
const rd = f => JSON.parse(fs.readFileSync(`${DATA_DIR}/${f}`, 'utf8'));

let IDX, TGT;
try { IDX = rd('source_index.json'); TGT = rd('coverage_target.json'); }
catch (e) { console.log('❌ source_index.json / coverage_target.json 이 데이터 폴더에 없다'); process.exit(1); }

const U = B.DATA.units;

// 문서에서 센 값을 절 단위로 합친다
const src = {};
for (const sub of Object.values(IDX)) {
  for (const [sec, m] of Object.entries(sub)) {
    src[sec] = src[sec] || { chars: 0 };
    for (const [k, v] of Object.entries(m)) src[sec][k] = (src[sec][k] || 0) + v;
  }
}
ok(Object.keys(src).length > 0, `문서에서 읽어 온 절 ${Object.keys(src).length}종`);

// ── 1) 가장 중요한 규칙 ──────────────────────────────────
// 문서에 있는 절이 목표 파일에 없으면 실패한다. 분류하지 않고 지나칠 수 없게 만든다.
const unclassified = Object.keys(src).filter(s => !TGT[s]);
ok(unclassified.length === 0,
  `분류하지 않은 절 ${unclassified.length}개` + (unclassified.length ? ` — ${unclassified}` : ''));
if (unclassified.length) {
  console.log('   → coverage_target.json 에 full 이든 none 이든 적고 지나가야 한다');
}
// 반대로 목표엔 있는데 문서에 없는 절 (문서가 바뀌었다는 신호)
const ghost = Object.keys(TGT).filter(s => !s.startsWith('_') && !src[s]);
ok(ghost.length === 0, `문서에서 사라진 절 ${ghost.length}개` + (ghost.length ? ` — ${ghost}` : ''));

// ── 2) 앱에서 실제로 센 값 ───────────────────────────────
const appCount = {
  codes: U.reduce((s, u) => s + u.standards.length, 0),
  tables: Object.keys(B.DATA.contentSystem || {}).length,
  areas: U.length,
  tamguBlocks: U.filter(u => (u.tamgu || []).length).length,
  // 평가 절 항목 수 — 같은 과목이 여러 학년 키에 붙으므로 과목 단위로 센다
  items: (() => {
    const seen = new Set(); let n = 0;
    for (const v of Object.values(B.DATA.evaluation || {})) {
      if (seen.has(v.subject)) continue;
      seen.add(v.subject);
      for (const g of v.groups) n += g.items.length;
    }
    return n;
  })(),
};

// ── 3) full 로 정한 절은 개수가 맞아야 한다 (회귀 방지) ────
let short = 0;
for (const [sec, t] of Object.entries(TGT)) {
  if (sec.startsWith('_') || t.target !== 'full') continue;
  const need = src[sec] && src[sec][t.metric];
  const got = appCount[t.metric];
  if (got == null || need == null) { short++; console.log(`   못 세는 지표: ${sec}.${t.metric}`); continue; }
  if (got < need) { short++; console.log(`   모자람: ${sec} ${t.metric} ${got}/${need}`); }
}
ok(short === 0, `반영하기로 한 절 중 개수가 모자란 것 ${short}개`);

// ── 4) 아직 안 읽은 절을 크게 보고한다 (실패는 아니다) ─────
const notYet = Object.entries(TGT).filter(([s, t]) => !s.startsWith('_') && t.target === 'none' && src[s]);
const totalChars = Object.values(src).reduce((s, m) => s + m.chars, 0);
const goneChars = notYet.reduce((s, [k]) => s + src[k].chars, 0);

console.log('');
console.log('   ── 문서 대비 반영률 ' + '─'.repeat(34));
const rows = Object.keys(src).sort((a, b) => src[b].chars - src[a].chars);
for (const sec of rows) {
  const t = TGT[sec] || {};
  const m = src[sec];
  const mark = t.target === 'full' ? '✅ 읽음' : '❌ 안 읽음';
  const extra = Object.entries(m).filter(([k]) => k !== 'chars')
    .map(([k, v]) => `${k} ${v}`).join(' · ');
  console.log(`   ${sec.padEnd(10)} ${String(m.chars).padStart(7)}자  ${mark}   ${extra}`);
}
console.log('   ' + '─'.repeat(52));
console.log(`   읽은 분량 ${(totalChars - goneChars).toLocaleString()}자 / 전체 ${totalChars.toLocaleString()}자`
  + ` = ${Math.round(100 * (totalChars - goneChars) / totalChars)}%`);
if (notYet.length) {
  console.log(`   아직 안 읽은 절 ${notYet.length}개 (${goneChars.toLocaleString()}자):`);
  for (const [k, t] of notYet) console.log(`     · ${k} — ${t.note || ''}`);
}

// ── 5) 앱이 문서 밖에서 만들어 붙인 것도 세어 둔다 ─────────
// (문서 반영률과 섞이면 안 되므로 따로 보고한다)
const made = {
  '도입 발문': Object.keys(B.DATA.hooks || {}).length,
  '실생활 예시': Object.values(B.DATA.reallife || {}).reduce((s, v) => s + v.length, 0),
  '자가 점검': Object.values(B.DATA.selfcheck || {}).reduce((s, v) => s + v.items.length, 0),
  '관찰 문장': U.reduce((s, u) => s + (u.observe || []).length, 0),
  '예시 문항': Object.values(B.DATA.items || {}).reduce((s, v) =>
    s + ((v.diag ? v.diag.items.length : 0) + (v.form ? v.form.items.length : 0)), 0),
  '문서에 없는 연결': U.reduce((s, u) => s + B.insightsOf(u.id).length, 0),
};
console.log('');
console.log('   ── 문서 밖에서 만들어 붙인 것 (원문 아님) ' + '─'.repeat(12));
for (const [k, v] of Object.entries(made)) console.log(`   ${k.padEnd(12)} ${String(v).padStart(5)}개`);

// ── 6) 절 단위 목록이 놓치는 것 — 독립 훑기 결과 ─────────
let GAPS = null;
try { GAPS = rd('coverage_gaps.json'); } catch (e) {}
if (GAPS) {
  // 미반영 목록은 손으로 지우지 않는다. 앱에 그 문장이 들어왔는지 기계가 판정한다.
  // (지우기로 하면 해결하지 않고 지우는 일이 언젠가 생긴다)
  const flat = t => (t || '').replace(/[⋅･∙‧]/g, '·').replace(/[\s'‘’"“”•·]/g, '');
  const HAY = flat(JSON.stringify([B.DATA.evaluation, B.DATA.contentSystem, B.DATA.units]));
  const solved = g => {
    // 원문 예에 '…' 로 중간을 줄인 것이 있어 앞부분만으로는 못 맞춘다.
    // 줄임표로 끊어 나온 조각 가운데 20자가 넘는 것이 하나라도 들어왔으면 채운 것으로 본다.
    const parts = String(g.sample || '').split(/[…]+|\.\.\./)
      .map(x => flat(x).replace(/^[(가나다라마바사아자차\d)]+/, ''))
      .filter(x => x.length >= 20);
    return parts.some(x => HAY.includes(x.slice(0, 40)));
  };
  const done_ = (GAPS.gaps || []).filter(solved);
  const hi = (GAPS.gaps || []).filter(g => g.value === '높음' && !solved(g));
  console.log('');
  console.log('   ── 문서를 따로 훑어 가려낸 미반영 ' + '─'.repeat(19));
  console.log(`   훑어서 나온 정보 ${GAPS['훑어서 나온 정보 종류']}종 · 처음 미반영 ${GAPS['미반영 판정']}건`
    + ` → 그 뒤 채운 것 ${done_.length}건 · 남은 것 ${GAPS['미반영 판정'] - done_.length}건 (쓸모 높음 ${hi.length}건)`);
  for (const g of hi.slice(0, 8)) console.log(`     · ${g.kind}`);
  if (hi.length > 8) console.log(`     … 그 밖에 ${hi.length - 8}건 (coverage_gaps.json)`);
  ok(true, `독립 훑기 남은 미반영 ${GAPS['미반영 판정'] - done_.length}건 · 쓸모 높음 ${hi.length}건`);
} else {
  ok(false, 'coverage_gaps.json 이 없다 — 절 단위 목록만으로는 구멍을 못 본다');
}

ok(true, `문서 원문 ${Math.round(100 * (totalChars - goneChars) / totalChars)}% 반영 · 안 읽은 절 ${notYet.length}개`);
done();
