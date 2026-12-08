// 도착점(서술어): 원문에서 잘라 온 것이 맞는지 + 묶음 타당성 + 화면 노출
const { boot, reporter } = require('./harness');
const { B } = boot('DATA,byId,VG,VG_ORDER,unitVerbs,hasVerb,briefSimple,AREA_BY,renderPanel,pill,setYear,setBand,setTrack,clearFilters,unitsOf,subjectsOf,buildMap');
const { ok, done } = reporter();
const U = B.DATA.units, VG = B.VG;

const all = U.flatMap(u => u.standards);
ok(all.length === 461, `성취기준 ${all.length}개`);

// 1) 전수 부착
const noVb = all.filter(s => !s.vb || !s.vg);
ok(noVb.length === 0, `서술어 미부착 ${noVb.length}개` + (noVb.length ? ` 예: ${noVb[0].code}` : ''));

// 2) 묶음 id가 전부 정의돼 있는가
const badG = all.filter(s => s.vg && !VG[s.vg]);
ok(badG.length === 0, `정의 없는 묶음 ${badG.length}개`);
ok(Object.keys(VG).length === 7, `묶음 ${Object.keys(VG).length}종`);

// 3) 핵심 — 서술어가 그 성취기준 원문 안에 실제로 있는가
//    PDF 양쪽정렬이 낱글자를 띄워 놓은 경우가 있어 공백을 지우고 맞춘다.
const flat = t => t.replace(/\s+/g, '').replace(/[⋅･∙‧]/g, '·');
let notIn = 0, notTail = 0;
for (const s of all) {
  const f = flat(s.text), v = flat(s.vb);
  if (!f.includes(v)) { notIn++; if (notIn <= 3) console.log(`   원문에 없음: ${s.code} "${s.vb}"`); continue; }
  // 문장 '끝'의 서술어여야 한다 (중간에 우연히 들어간 단어를 잡은 게 아닌지)
  const tail = f.replace(/\.$/, '').replace(/수있다$/, '');
  if (!tail.endsWith(v)) { notTail++; if (notTail <= 3) console.log(`   끝이 아님: ${s.code} "${s.vb}" ←…${tail.slice(-12)}`); }
}
ok(notIn === 0, `원문에 없는 서술어 ${notIn}개`);
ok(notTail === 0, `문장 끝 서술어가 아닌 것 ${notTail}개`);

// 4) 서술어는 새로 지어낸 문장이 아니라 짧은 어절이어야 한다
const tooLong = all.filter(s => s.vb.length > 7);
ok(tooLong.length === 0, `비정상적으로 긴 서술어 ${tooLong.length}개`);

// 5) 묶음별 분포 (0인 묶음이 있으면 사전이 과하다는 뜻)
const dist = {};
for (const s of all) dist[s.vg] = (dist[s.vg] || 0) + 1;
const empty = B.VG_ORDER.filter(g => !dist[g]);
ok(empty.length === 0, `쓰이지 않는 묶음 ${empty.length}개` + (empty.length ? ` ${empty}` : ''));
console.log('   분포:', B.VG_ORDER.map(g => `${VG[g].icon}${VG[g].name} ${dist[g] || 0}`).join(' · '));

// 5-2) 묶음 문구에 큰따옴표가 있으면 title 속성이 깨진다
let q = 0;
for (const g of Object.values(VG)) for (const t of [g.name, g.one, g.det]) if (t.includes('"')) q++;
ok(q === 0, `속성을 깨뜨릴 큰따옴표 ${q}건`);
// 5-3) 아이콘이 서로 겹치지 않아야 구분된다
const icons = new Set(Object.values(VG).map(g => g.icon));
ok(icons.size === Object.keys(VG).length, `중복 아이콘 ${Object.keys(VG).length - icons.size}건`);

// 6) 화면 — 간단히 모드 도착점 카드
let card = 0, chips = 0;
for (const u of U) {
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/이 단원의 도착점/.test(h)) card++;
  if (/class="vbWho"/.test(h)) chips++;
}
ok(card === U.length, `도착점 카드 노출 ${card}/${U.length}단원`);
ok(chips === U.length, `성취기준별 서술어 칩 노출 ${chips}/${U.length}단원`);

// 7) 화면 — 확인 장면 문구가 카드에 실려 나오는가
const h1 = B.briefSimple(U[0], B.AREA_BY[U[0].area]);
const g1 = B.unitVerbs(U[0])[0].g;
ok(h1.includes(VG[g1].one), '확인 장면 한 줄이 카드에 들어감');
ok(h1.includes(VG[g1].det), '확인 장면 설명이 카드에 들어감');
ok(/문서가 아니라 해석/.test(h1), '해석임을 밝히는 문구 있음');

// 8) 담당 학년 필터 — 중학교
B.clearFilters();
B.setYear('중2');
const m2 = B.unitsOf('m13');
ok(m2.length > 0 && m2.every(u => u.year === '중2'), `중2만 남음 ${m2.length}단원`);
ok(B.unitsOf('e34').length === B.DATA.units.filter(u => u.grade === 'e34').length, '중학교 필터가 초등을 건드리지 않음');

// 9) 고교 갈래 필터
B.clearFilters();
B.setTrack('진로선택');
const areas = ['energy', 'matter', 'life', 'earth', 'society'];
const shown = areas.flatMap(a => B.subjectsOf(a));
ok(shown.length > 0 && shown.every(x => x.track === '진로선택'), `진로선택만 남음 ${shown.length}과목`);
B.clearFilters();
const allSubj = areas.flatMap(a => B.subjectsOf(a));
ok(allSubj.length === 15, `갈래 해제하면 15과목 전부 (${allSubj.length})`);

// 10) 고1 / 고2~3 열 좁히기가 지도를 무너뜨리지 않는지
let boom = 0;
for (const b of ['h', 'sel']) {
  B.clearFilters();
  try { B.setBand(b); B.buildMap(); } catch (e) { boom++; console.log('   ', b, e.message); }
}
B.clearFilters();
ok(boom === 0, `고1·고2~3 열 필터 오류 ${boom}건`);

done();
