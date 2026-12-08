// 앱 전반 검증 — 데이터 커버리지와 렌더 함수가 108단원 전부에서 도는지
const { boot, reporter } = require('./harness');
const { B, els } = boot(
  'DATA,byId,ITEMS,LEVELS,LINKS,INSIGHTS,HOOKS,REALLIFE,renderLineage,renderPanel,' +
  'briefSimple,preCheck,AREA_BY,linkInfo,insightsOf,unitMiscons,miscList,renderHub,' +
  'goHub,goMap,select,clearSel,setMode,buildMap,setArea,setCol,setYear,clearFilters'
);
const { ok, done } = reporter();
const U = B.DATA.units;

// 데이터 커버리지
ok(U.length === 108, `단원 ${U.length}개`);
const nStd = U.reduce((s, u) => s + u.standards.length, 0);
ok(nStd >= 460, `성취기준 ${nStd}개`);
const nQ = Object.values(B.ITEMS).reduce((s, it) =>
  s + (it.diag ? it.diag.items.length : 0) + (it.form ? it.form.items.length : 0), 0);
ok(Object.keys(B.ITEMS).length === 108 && nQ === 648, `예시 문항 ${nQ}개 / ${Object.keys(B.ITEMS).length}단원`);
ok(Object.keys(B.HOOKS).length === 108, `도입 발문 ${Object.keys(B.HOOKS).length}단원`);
const nRL = Object.values(B.REALLIFE).reduce((s, v) => s + v.length, 0);
ok(Object.keys(B.REALLIFE).length === 108, `실생활 예시 ${Object.keys(B.REALLIFE).length}단원 ${nRL}개`);

// 수업 전 확인 — 모든 단원에서 최소 항목 수
let minRows = 99, noLimit = 0;
for (const u of U) {
  const c = B.preCheck(u);
  const n = (c.match(/<li>/g) || []).length;
  minRows = Math.min(minRows, n);
  if (!/여기까지만/.test(c)) noLimit++;
}
ok(minRows >= 3, `수업 전 확인 최소 ${minRows}항목`);
ok(noLimit === 0, `"여기까지만" 빠진 단원 ${noLimit}개`);

// 렌더 함수가 전 단원에서 예외 없이 도는지
let errL = 0, errP = 0, errB = 0;
for (const u of U) {
  try { B.renderLineage(u); } catch (e) { errL++; if (errL === 1) console.log('   renderLineage:', u.id, e.message); }
  try { B.renderPanel(u); }   catch (e) { errP++; if (errP === 1) console.log('   renderPanel:', u.id, e.message); }
  try { B.briefSimple(u, B.AREA_BY[u.area]); } catch (e) { errB++; if (errB === 1) console.log('   briefSimple:', u.id, e.message); }
}
ok(errL === 0, `renderLineage ${U.length - errL}/${U.length}`);
ok(errP === 0, `renderPanel ${U.length - errP}/${U.length}`);
ok(errB === 0, `briefSimple ${U.length - errB}/${U.length}`);

// 연계 요약 — 모든 연결에 설명이 있는지
let tot = 0, noWhy = 0;
for (const u of U) {
  for (const kind of ['prev', 'next', 'related']) {
    for (const t of (u[kind] || [])) {
      tot++;
      const li = B.linkInfo(u.id, t);
      if (!li || !li.why) { noWhy++; if (noWhy <= 3) console.log(`   요약 없음: ${u.id} ${kind} ${t}`); }
    }
  }
}
ok(noWhy === 0, `연계 요약 ${tot - noWhy}/${tot}개 연결`);
const nCore = Object.values(B.LINKS).filter(v => v.core).length;
ok(nCore >= 95, `"이 단원의 자리" ${nCore}단원`);

// 오개념
let noMis = 0;
for (const u of U) if (B.unitMiscons(u.id).length === 0) noMis++;
ok(noMis === 0, `오개념 노출 ${U.length - noMis}/${U.length}단원`);
ok(B.miscList().length >= 300, `오개념 모아보기 ${B.miscList().length}개`);

// 교사 통찰 — 양쪽 단원이 실제로 존재하는지
const badIns = B.INSIGHTS.filter(k => !B.byId[k.from] || !B.byId[k.to]).length;
ok(badIns === 0, `교사 통찰 ${B.INSIGHTS.length}개, 결손 0`);

// 뷰 전환
let errV = 0;
try { B.goHub(); B.goMap('matter'); B.select('m13-08'); B.clearSel(); B.goHub(); }
catch (e) { errV++; console.log('   뷰 전환:', e.message); }
ok(errV === 0, '뷰 전환(허브/지도/집중) 오류 없음');

// 필터 조합
let errF = 0;
for (const [a, c] of [[null, null], ['matter', null], [null, 'm13'], ['matter', 'm13'], ['life', 'e34'], ['earth', 'sel']]) {
  try { B.setArea(a); B.setCol(c); B.buildMap(); } catch (e) { errF++; }
}
B.clearFilters();
ok(errF === 0, `필터 조합 buildMap ${6 - errF}/6`);

done();
