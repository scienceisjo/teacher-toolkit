// 과정·기능/가치·태도: 원문 대조 + 관찰 문장이 '어느 단원에나 붙는 말'이 아닌지
const fs = require('fs');
const { boot, reporter } = require('./harness');
const { B } = boot('DATA,byId,CS,briefSimple,AREA_BY,copyObserve');
const { ok, done } = reporter();
const U = B.DATA.units;

const SRC_PATH = require('path').join(__dirname, '..', 'cs_source.txt');
const flat = t => t.replace(/<br\s*\/?>/g, '').replace(/[⋅･∙‧]/g, '·').replace(/\s+/g, '');
const SRC = flat(fs.readFileSync(SRC_PATH, 'utf8'));

// 1) 커버리지
const noPf = U.filter(u => !(u.pf || []).length);
const noOb = U.filter(u => !(u.observe || []).length);
ok(noPf.length === 0, `과정·기능이 없는 단원 ${noPf.length}개`);
ok(noOb.length === 0, `관찰 문장이 없는 단원 ${noOb.length}개`);
const nPf = U.reduce((s, u) => s + (u.pf || []).length, 0);
const nVt = U.reduce((s, u) => s + (u.vt || []).length, 0);
const nOb = U.reduce((s, u) => s + (u.observe || []).length, 0);
ok(nPf > 0 && nVt > 0, `과정·기능 ${nPf} · 가치·태도 ${nVt} · 관찰 문장 ${nOb}`);

// 2) 원문 대조 — 과정·기능과 가치·태도는 문서에서 잘라 온 것이어야 한다
let bad = 0;
for (const u of U) for (const t of [...(u.pf || []), ...(u.vt || [])])
  if (!SRC.includes(flat(t))) { bad++; if (bad <= 3) console.log(`   원문에 없음 ${u.id}: "${t.slice(0, 40)}…"`); }
ok(bad === 0, `원문과 다른 과정·기능/가치·태도 ${bad}건 (총 ${nPf + nVt}개)`);

// 3) 고른 항목이 그 단원 표의 것인가 (다른 영역 걸 가져오지 않았는지)
let wrongTable = 0;
for (const u of U) {
  const v = B.CS[u.csKey];
  const proc = v.scope === 'common' ? (v.process[u.grade === 'm13' ? 1 : 0] || v.process[0] || []) : (v.process[0] || []);
  for (const t of (u.pf || [])) if (!proc.includes(t)) wrongTable++;
  for (const t of (u.vt || [])) if (!v.value.includes(t)) wrongTable++;
}
ok(wrongTable === 0, `다른 표에서 가져온 항목 ${wrongTable}건`);

// 4) 관찰 문장 — 관찰할 수 없는 맺음말
const DEAD = /(인식한다|인식하게|기른다|기르게|함양한다|함양하게|갖게 한다|이해한다)[.。]?$/;
let dead = 0;
for (const u of U) for (const o of (u.observe || []))
  if (DEAD.test(o.text.trim())) { dead++; if (dead <= 3) console.log(`   관찰 불가 맺음 ${u.id}: "${o.text.slice(-30)}"`); }
ok(dead === 0, `머릿속에서만 일어나는 말로 끝난 문장 ${dead}건`);

// 5) 관찰 문장 — 생활 태도 상투어
const CLICHE = /(성실히|성실하게|적극적으로 참여|열심히|바른 자세|경청하며 참여|친구를 배려)/;
let cli = 0;
for (const u of U) for (const o of (u.observe || []))
  if (CLICHE.test(o.text)) { cli++; if (cli <= 3) console.log(`   생활 태도 ${u.id}: "${o.text.slice(0, 40)}…"`); }
ok(cli === 0, `생활 태도 상투어가 섞인 문장 ${cli}건`);

// 6) 핵심 — 같은 문장이 두 단원 이상에 쓰이면 '어느 단원에나 붙는 말'이다
const seen = new Map();
let dup = 0;
for (const u of U) for (const o of (u.observe || [])) {
  const k = o.text.replace(/\s/g, '');
  if (seen.has(k)) { dup++; if (dup <= 3) console.log(`   중복 ${seen.get(k)} ↔ ${u.id}: "${o.text.slice(0, 40)}…"`); }
  else seen.set(k, u.id);
}
ok(dup === 0, `두 단원에 똑같이 쓰인 관찰 문장 ${dup}건 (총 ${nOb}개)`);

// 7) when 이 두루뭉술하지 않은가
const VAGUE = /^(수업 중|수업 시간|평소|전 과정|단원 전체|항상)[.。]?$/;
let vague = 0, noWhen = 0;
for (const u of U) for (const o of (u.observe || [])) {
  if (!o.when || !o.when.trim()) noWhen++;
  else if (VAGUE.test(o.when.trim()) || o.when.trim().length < 8) vague++;
}
ok(noWhen === 0, `언제 보는지가 빠진 문장 ${noWhen}건`);
ok(vague === 0, `언제 보는지가 두루뭉술한 문장 ${vague}건`);

// 8) 화면 노출
let card = 0, obBox = 0, copy = 0;
for (const u of U) {
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/이 단원의 과정·기능/.test(h)) card++;
  if (/수업에서 이런 모습을 봅니다/.test(h)) obBox++;
  if (h.includes(`copyObserve('${u.id}')`)) copy++;
}
ok(card === U.length, `과정·기능 카드 ${card}/${U.length}`);
ok(obBox === U.length, `관찰 문장 상자 ${obBox}/${U.length}`);
ok(copy === U.length, `복사 버튼 ${copy}/${U.length}`);

// 9) 원문이 아닌 부분을 원문인 척하지 않는가
const h1 = B.briefSimple(U[0], B.AREA_BY[U[0].area]);
ok(/AI 초안/.test(h1), '관찰 문장이 AI 초안임을 밝힘');
ok(/여기만 원문이 아닙니다/.test(h1), '어디까지가 원문인지 명시');

// 10) 복사가 터지지 않는가
let boom = 0;
for (const u of U) { try { B.copyObserve(u.id); } catch (e) { boom++; } }
ok(boom === 0, `복사 오류 ${boom}건`);

console.log(`   단원당 평균: 과정·기능 ${(nPf / U.length).toFixed(1)} · 가치·태도 ${(nVt / U.length).toFixed(1)} · 관찰 ${(nOb / U.length).toFixed(1)}`);
done();
