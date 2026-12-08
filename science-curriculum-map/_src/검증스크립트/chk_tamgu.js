// 탐구 근거 연결: 붙은 문장이 전부 문서 원문 그대로인지 + 화면 노출
const { boot, reporter } = require('./harness');
const { B } = boot('DATA,byId,TAMGU,briefSimple,AREA_BY');
const { ok, done } = reporter();
const U = B.DATA.units, TL = B.TAMGU;

const withT = U.filter(u => u.tamgu && u.tamgu.length);
ok(Object.keys(TL).length === withT.length, `연결된 단원 ${Object.keys(TL).length}/${withT.length}`);
const nAct = Object.values(TL).reduce((s, v) => s + v.length, 0);
ok(nAct === 236, `탐구 ${nAct}건`);

// 개수가 실제 탐구 수와 맞는지
let lenBad = 0;
for (const [uid, v] of Object.entries(TL)) if (v.length !== B.byId[uid].tamgu.length) lenBad++;
ok(lenBad === 0, `탐구 개수 불일치 단원 ${lenBad}개`);

// 핵심: 붙은 문장이 그 단원 원문에 그대로 있는가 (변형·요약 없음)
let notVerbatimH = 0, notVerbatimG = 0, badCode = 0, nH = 0, nG = 0, nC = 0;
for (const [uid, rows] of Object.entries(TL)) {
  const u = B.byId[uid];
  const hs = new Set(u.haeseol.map(h => h.text));
  const gs = new Set(u.goryeo);
  const cs = new Set(u.standards.map(s => s.code));
  for (const r of rows) {
    for (const c of r.codes) { nC++; if (!cs.has(c)) { badCode++; if (badCode <= 3) console.log(`   없는 코드: ${uid} ${c}`); } }
    for (const t of r.haeseol) { nH++; if (!hs.has(t)) { notVerbatimH++; if (notVerbatimH <= 2) console.log(`   해설 불일치: ${uid} "${t.slice(0,40)}…"`); } }
    for (const t of r.goryeo)  { nG++; if (!gs.has(t)) { notVerbatimG++; if (notVerbatimG <= 2) console.log(`   고려 불일치: ${uid} "${t.slice(0,40)}…"`); } }
  }
}
ok(badCode === 0, `그 단원 성취기준이 아닌 코드 ${badCode}건 (총 ${nC}개)`);
ok(notVerbatimH === 0, `해설이 원문과 다름 ${notVerbatimH}건 (총 ${nH}개)`);
ok(notVerbatimG === 0, `고려사항이 원문과 다름 ${notVerbatimG}건 (총 ${nG}개)`);

// 단순 연계 안내("~와 연계된다")를 유의사항으로 붙였는지
let linkOnly = 0;
for (const rows of Object.values(TL)) for (const r of rows)
  for (const t of r.goryeo) if (/와\s*연계된다\.?$/.test(t.trim())) linkOnly++;
ok(linkOnly === 0, `단순 연계 안내를 유의사항으로 붙인 것 ${linkOnly}건`);

// 화면 노출
let shown = 0, expandable = 0;
for (const u of U) {
  if (!u.tamgu || !u.tamgu.length) continue;
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/교육과정 제시 탐구 활동/.test(h)) shown++;
  expandable += (h.match(/class="tgBody"/g) || []).length;
}
ok(shown === withT.length, `탐구 카드 노출 ${shown}/${withT.length}단원`);
ok(expandable === 236, `펼칠 수 있는 탐구 ${expandable}/236건`);
done();
