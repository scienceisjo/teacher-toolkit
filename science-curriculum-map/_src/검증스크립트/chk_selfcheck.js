// 학생 자가 점검: 데이터 완결성 + 화면 노출 + 복사
const { boot, reporter } = require('./harness');
const { B, html } = boot('DATA,byId,SELFCHK,briefSimple,AREA_BY,copySelfCheck');
const { ok, done } = reporter();
const U = B.DATA.units, SC = B.SELFCHK;

ok(Object.keys(SC).length === 108, `자가 점검 ${Object.keys(SC).length}/108단원`);
const nItem = Object.values(SC).reduce((s, v) => s + v.items.length, 0);
ok(nItem === 432, `항목 ${nItem}개`);

// 모든 항목에 본문이 있고, 태그가 섞이지 않았는지
let empty = 0, tag = 0, longTxt = 0;
for (const v of Object.values(SC)) for (const x of v.items) {
  if (!x.text || x.text.length < 6) empty++;
  if (/<[^>]+>/.test(x.text)) tag++;
  if (x.text.length > 60) longTxt++;
}
ok(empty === 0, `빈 항목 ${empty}건`);
ok(tag === 0, `본문에 태그 섞임 ${tag}건`);
console.log(`   60자 넘는 항목 ${longTxt}개 (화면에서 두 줄이 될 수 있음)`);

// 코드가 실제 성취기준인지 + 그 단원의 선수인지
const allCodes = new Set(U.flatMap(u => u.standards.map(s => s.code)));
let badCode = 0, notPrev = 0, withCode = 0;
for (const [uid, v] of Object.entries(SC)) {
  const t = B.byId[uid];
  const prevCodes = new Set((t.prev || []).flatMap(p => (B.byId[p] ? B.byId[p].standards.map(s => s.code) : [])));
  for (const x of v.items) {
    if (!x.code) continue;
    withCode++;
    if (!allCodes.has(x.code)) { badCode++; if (badCode <= 3) console.log(`   없는 코드: ${uid} ${x.code}`); }
    else if (prevCodes.size && !prevCodes.has(x.code)) { notPrev++; if (notPrev <= 3) console.log(`   선수 아님: ${uid} ${x.code}`); }
  }
}
ok(badCode === 0, `존재하지 않는 성취기준 코드 ${badCode}건`);
ok(notPrev === 0, `선수 단원 것이 아닌 코드 ${notPrev}건 (근거 있는 항목 ${withCode}개)`);

// 선수가 있는 단원은 '선수', 없으면 '일상경험'
let basisBad = 0;
for (const [uid, v] of Object.entries(SC)) {
  const hasPrev = (B.byId[uid].prev || []).length > 0;
  if (hasPrev && v.basis !== '선수') basisBad++;
  if (!hasPrev && v.basis === '선수') basisBad++;
}
ok(basisBad === 0, `근거 표기가 실제와 어긋난 단원 ${basisBad}개`);

// 화면에 실제로 나오는지
let shown = 0, noBox = 0;
for (const u of U) {
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/학생 자가 점검/.test(h)) shown++;
  const boxes = (h.match(/class="bx"/g) || []).length;
  if (SC[u.id] && boxes !== SC[u.id].items.length) noBox++;
}
ok(shown === 108, `화면에 자가 점검 카드 노출 ${shown}/108`);
ok(noBox === 0, `체크박스 수가 항목 수와 다른 단원 ${noBox}개`);
ok(/copySelfCheck/.test(html) && /체크리스트 복사/.test(html), '복사 버튼 존재');
done();
