// 연결: 대칭인지, 붙은 성취기준이 그 단원 것인지, 통합과학이 끊겨 있지 않은지
const { boot, reporter } = require('./harness');
const { B, els, ctx } = boot(
  'DATA,byId,LINKS,linkInfo,renderLineage,insightsOf,showEdge,STD,get EDGES(){return EDGES}',
  { svgCapture: true }
);
const { ok, done } = reporter();
const U = B.DATA.units, byId = B.byId;
const codesOf = {};
for (const u of U) codesOf[u.id] = new Set(u.standards.map(s => s.code));

// 1) 대칭
let asym = 0;
for (const u of U) {
  for (const i of u.next) if (!byId[i].prev.includes(u.id)) asym++;
  for (const i of u.prev) if (!byId[i].next.includes(u.id)) asym++;
  for (const i of u.related) if (!byId[i].related.includes(u.id)) asym++;
}
ok(asym === 0, `한쪽에만 있는 연결 ${asym}건`);

// 2) 통합과학 6단원이 끊겨 있지 않은가 (신고된 문제)
// 문서가 연계를 적어 둔 단원만 대상이다. h1-01 '과학의 기초'는 고려사항에
// '~와 연계된다' 문장이 아예 없다 — 없는 것을 만들어 넣지 않는다.
const hs = U.filter(u => u.grade === 'h1' || u.grade === 'h2');
const stated = hs.filter(u => (u.goryeo || []).some(t => t.includes('연계')));
const dead = stated.filter(u => !u.next.length);
ok(dead.length === 0, `연계가 적힌 통합과학 ${stated.length}단원 중 후속이 없는 것 ${dead.length}개 (수정 전 ${stated.length}개)`
  + (dead.length ? ` — ${dead.map(u => u.id)}` : ''));
const silent = hs.filter(u => !(u.goryeo || []).some(t => t.includes('연계')));
console.log(`   문서가 연계를 적지 않은 통합과학 단원: ${silent.length}개 ${silent.map(u => u.id + ' ' + u.title)}`);
console.log('   통합과학 후속: ' + hs.map(u => `${u.id} ${u.next.length}개`).join(' · '));

// 3) 모든 연결에 이름과 설명이 있는가
let noLab = 0, nLink = 0;
for (const u of U) for (const i of [...u.prev, ...u.next, ...u.related]) {
  const li = B.linkInfo(u.id, i);
  nLink++;
  if (!li || !li.label || !li.why) { noLab++; if (noLab <= 3) console.log(`   설명 없음: ${u.id} → ${i}`); }
}
ok(noLab === 0, `이름이나 설명이 빈 연결 ${noLab}건 (총 ${nLink}개)`);

// 4) 핵심 — 붙은 성취기준 코드가 실제로 그 단원 것인가
let badA = 0, badB = 0, nCode = 0, withCode = 0;
for (const u of U) for (const i of [...u.prev, ...u.next, ...u.related]) {
  const li = B.linkInfo(u.id, i);
  if (!li) continue;
  const ca = li.codes || [], cb = li.codesTo || [];
  if (ca.length || cb.length) withCode++;
  for (const c of ca) { nCode++; if (!codesOf[u.id].has(c)) { badA++; if (badA <= 3) console.log(`   내 단원 코드 아님: ${u.id} → ${i} : ${c}`); } }
  for (const c of cb) { nCode++; if (!codesOf[i].has(c)) { badB++; if (badB <= 3) console.log(`   상대 단원 코드 아님: ${u.id} → ${i} : ${c}`); } }
}
ok(badA === 0, `자기 단원 성취기준이 아닌 코드 ${badA}건`);
ok(badB === 0, `상대 단원 성취기준이 아닌 코드 ${badB}건`);
ok(nCode > 600, `연결에 붙은 성취기준 ${nCode}개 · 코드가 있는 연결 ${withCode}/${nLink}`);

// 5) 한 연결이 단원의 성취기준을 통째로 끌어오지 않았는가
// (여러 갈래를 묶은 통합과학에서 아무거나 고른 것은 아닌지 보는 신호)
let greedy = 0;
for (const u of U) for (const i of [...u.next, ...u.related]) {
  const li = B.linkInfo(u.id, i);
  if (!li || !(li.codes || []).length) continue;
  if (u.standards.length >= 4 && li.codes.length === u.standards.length) {
    greedy++;
    if (greedy <= 3) console.log(`   전부 고름: ${u.id}(${u.standards.length}개) → ${i}`);
  }
}
ok(greedy === 0, `단원 성취기준을 통째로 고른 연결 ${greedy}건`);

// 6) 신고된 사례가 실제로 고쳐졌는가
const h2 = byId['h2-02'];
const toPhys = h2.next.find(i => byId[i].grade === '물리');
ok(!!toPhys, `환경과 에너지 → 물리학 연결 존재 (${toPhys ? byId[toPhys].title : '없음'})`);
if (toPhys) {
  const li = B.linkInfo('h2-02', toPhys);
  ok((li.codes || []).includes('10통과2-02-05'),
     `그 연결이 [10통과2-02-05] 를 짚음 — codes ${JSON.stringify(li.codes)}`);
  console.log(`   "${li.label}" · ${li.why.slice(0, 60)}…`);
}

// 7) 화면 — 팝오버에 성취기준이 실려 나오는가
let shown = 0, tried = 0;
for (const u of U) {
  B.renderLineage(u);
  B.EDGES.forEach((e, i) => {
    if (!(e.codes || []).length) return;
    tried++;
    B.showEdge(i, 50, 50);
    const h = els.edgePop.innerHTML || '';
    if (/이 연결이 잇는 성취기준/.test(h) && h.includes(e.codes[0])) shown++;
  });
}
ok(tried > 0 && shown === tried, `팝오버에 성취기준이 뜬 연결 ${shown}/${tried}`);

// 8) 목록 행에도 코드가 붙는가
B.renderLineage(byId['h2-02']);
const leg = els.lnLegend.innerHTML || '';
ok(/class="cdTag"/.test(leg), '목록 행에 성취기준 코드 표시');
ok(leg.includes('10통과2-02-05'), '목록에 [10통과2-02-05] 노출');

done();
