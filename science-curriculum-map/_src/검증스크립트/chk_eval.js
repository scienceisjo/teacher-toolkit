// 평가 지침: 붙은 글이 문서 원문 그대로인지 + 과목 매핑 + 화면 노출
const fs = require('fs');
const { boot, reporter } = require('./harness');
const { B, els } = boot('DATA,byId,EVAL,briefSimple,AREA_BY,copyEval');
const { ok, done } = reporter();
const U = B.DATA.units, EV = B.EVAL;

const DATA_DIR = require('path').join(__dirname, '..');
const SEC = JSON.parse(fs.readFileSync(`${DATA_DIR}/source_sections.json`, 'utf8'));
const flat = t => t.replace(/[⋅･∙‧]/g, '·').replace(/\s+/g, '');
// 문서의 '평가' 절 원문을 통째로 이어 붙여 대조 분모로 쓴다
const SRC = flat(Object.values(SEC).map(v => (v['평가'] || []).join('\n')).join('\n'));
ok(SRC.length > 20000, `평가 절 원문 ${Math.round(SRC.length / 1000)}천자`);

// 1) 모든 단원에 그 과목의 지침이 붙는가
const noEv = U.filter(u => !EV[u.grade]);
ok(noEv.length === 0, `평가 지침이 없는 단원 ${noEv.length}개` + (noEv.length ? ` — ${noEv.slice(0, 3).map(u => u.id)}` : ''));
ok(Object.keys(EV).length === 20, `과목 키 ${Object.keys(EV).length}개 (초중 3 + 통합 2 + 선택 15)`);

// 2) 핵심 — 붙은 문장이 전부 원문에 그대로 있는가
let n = 0, bad = 0;
const seen = new Set();
for (const v of Object.values(EV)) {
  if (seen.has(v.subject)) continue;
  seen.add(v.subject);
  for (const g of v.groups) {
    for (const it of g.items) {
      for (const t of [it.text, ...it.subs]) {
        n++;
        if (!SRC.includes(flat(t))) { bad++; if (bad <= 3) console.log(`   원문에 없음 ${v.subject}: "${t.slice(0, 44)}…"`); }
      }
    }
  }
}
ok(bad === 0, `원문과 다른 문장 ${bad}건 (총 ${n}개 대조 · 과목 ${seen.size}개)`);

// 3) 절 구조 — 방향/방법 두 묶음
let badG = 0;
for (const v of Object.values(EV)) {
  if (v.groups.length !== 2) badG++;
  else if (!/방향/.test(v.groups[0].name) || !/방법/.test(v.groups[1].name)) badG++;
}
ok(badG === 0, `방향·방법 두 묶음이 아닌 과목 ${badG}개`);

// 4) 평가 계획에 바로 쓰는 다섯 가지를 모두 찾았는가
const KEYS = ['balance', 'special', 'process', 'value', 'methods'];
let miss = 0;
for (const [g, v] of Object.entries(EV)) for (const k of KEYS) {
  if (!v.key || !v.key[k]) { miss++; if (miss <= 3) console.log(`   못 찾음: ${g}(${v.subject}) ${k}`); }
}
ok(miss === 0, `핵심 항목을 못 찾은 곳 ${miss}건 (과목×5)`);

// 5) 열거 목록이 제대로 끊겼는가 (괄호 안 쉼표에 속지 않았는지)
const lists = {};
for (const v of Object.values(EV)) for (const k of ['process', 'value', 'methods']) {
  const l = v.key[k] && v.key[k].list;
  if (l) (lists[k] = lists[k] || new Set()).add(l.join('|'));
}
ok((lists.methods || new Set()).size === 1, `평가 방법 목록이 과목마다 같음 (${(lists.methods || new Set()).size}종)`);
ok((lists.value || new Set()).size === 1, `가치·태도 요소 목록이 과목마다 같음 (${(lists.value || new Set()).size}종)`);
const m = [...(lists.methods || [])][0] || '';
ok(m.split('|').length === 9, `평가 방법 9종으로 끊김 (${m.split('|').length}종)`);
ok(/지필 평가\(선택형, 서술형, 논술형 등\)/.test(m), '지필 평가 괄호 안 쉼표에 안 속음');

// 6) 문서 원문의 탈락을 감춘 것은 아닌가 (행성우주과학)
const hw = EV['행우'];
ok(hw && hw.key.process && hw.key.process.docNote, '행성우주과학 원문 탈락을 화면에 밝힘');
ok(hw && hw.key.process.list.length === 3, `그 문장은 원문대로 3갈래만 (${hw ? hw.key.process.list.length : '?'})`);

// 7) 화면
let card = 0, chip = 0, full = 0, typo = 0;
for (const u of U) {
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/이 과목의 평가 지침/.test(h)) card++;
  if (/class="evChips/.test(h)) chip++;
  if (/전문 보기/.test(h)) full++;
  if (/class="evTypo"/.test(h)) typo++;
}
ok(card === U.length, `평가 지침 카드 ${card}/${U.length}`);
ok(chip === U.length, `열거 칩 ${chip}/${U.length}`);
ok(full === U.length, `전문 보기 ${full}/${U.length}`);
ok(typo === U.filter(u => u.grade === '행우').length, `원문 탈락 알림 ${typo}개 (행성우주과학 단원 수와 같아야 함)`);

// 8) 복사가 터지지 않는가
let boom = 0;
for (const g of Object.keys(EV)) { try { B.copyEval(g); } catch (e) { boom++; } }
ok(boom === 0, `복사 오류 ${boom}건`);

console.log(`   과목 ${seen.size}개 · 항목 ${n}개 · 모든 단원에 붙음`);
done();
