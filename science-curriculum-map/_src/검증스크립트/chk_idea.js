// 내용 체계: 붙은 문장이 전부 문서 원문 그대로인지 + 연결 범위 + 화면 노출
const fs = require('fs');
const { boot, reporter } = require('./harness');
const { B, els } = boot('DATA,byId,CS,csOf,ideaOf,strandOf,sharedIdea,briefSimple,AREA_BY,select,showEdge,renderLineage,get EDGES(){return EDGES}');
const { ok, done } = reporter();
const U = B.DATA.units, CS = B.CS;

// 원문 발췌본 (내용 체계 표만 뽑아 둔 것)
const SRC_PATH = require('path').join(__dirname, '..', 'cs_source.txt');
const raw = fs.existsSync(SRC_PATH) ? fs.readFileSync(SRC_PATH, 'utf8') : '';
const flat = t => t.replace(/<br\s*\/?>/g, '').replace(/[⋅･∙‧]/g, '·').replace(/\s+/g, '');
const SRC = flat(raw);
ok(SRC.length > 10000, `원문 발췌본 ${Math.round(SRC.length / 1024)}KB`);

ok(Object.keys(CS).length === 22, `내용 체계 표 ${Object.keys(CS).length}개`);

// 1) 핵심 — 붙은 문장이 전부 원문에 그대로 있는가
let n = 0, bad = 0;
const check = (label, t) => {
  n++;
  if (!SRC.includes(flat(t))) { bad++; if (bad <= 4) console.log(`   불일치 ${label}: "${t.slice(0, 44)}…"`); }
};
for (const [k, v] of Object.entries(CS)) {
  v.idea.forEach(t => check(`${k}/아이디어`, t));
  v.value.forEach(t => check(`${k}/가치태도`, t));
  v.process.forEach(col => col.forEach(t => check(`${k}/과정기능`, t)));
  for (const st of v.strands) {
    check(`${k}/갈래이름`, st.name);
    st.cols.forEach(col => col.forEach(t => check(`${k}/내용요소`, t)));
  }
}
ok(bad === 0, `원문과 다른 문장 ${bad}건 (총 ${n}개 대조)`);

// 2) 모든 단원이 어느 표에 속하는가
const noKey = U.filter(u => !u.csKey || !CS[u.csKey]);
ok(noKey.length === 0, `내용 체계에 못 붙은 단원 ${noKey.length}개`);

// 3) 고른 번호가 범위 안인가 (환각 방지의 마지막 그물)
let oob = 0, sOob = 0;
for (const u of U) {
  const v = CS[u.csKey];
  for (const i of (u.ideaIdx || [])) if (!(i >= 0 && i < v.idea.length)) oob++;
  if (u.strand != null && !(u.strand >= 0 && u.strand < v.strands.length)) sOob++;
}
ok(oob === 0, `범위 밖 핵심 아이디어 번호 ${oob}건`);
ok(sOob === 0, `범위 밖 갈래 번호 ${sOob}건`);

// 4) 고교는 갈래 이름이 곧 단원명 — 기계 매칭이 맞는지 되짚는다
const key = t => t.replace(/[\s·⋅]/g, '');
let hsBad = 0, hsN = 0;
for (const u of U) {
  const v = CS[u.csKey];
  if (v.scope !== 'subject' || u.strand == null) continue;
  hsN++;
  if (key(v.strands[u.strand].name) !== key(u.title)) {
    hsBad++;
    if (hsBad <= 3) console.log(`   고교 갈래 어긋남: ${u.id} "${u.title}" ≠ "${v.strands[u.strand].name}"`);
  }
}
ok(hsBad === 0, `고교 갈래-단원명 어긋남 ${hsBad}건 (총 ${hsN}개)`);

// 5) 공통 교육과정은 학년군 열이 제대로 잡혔는가
const com = U.filter(u => CS[u.csKey].scope === 'common');
const colBad = com.filter(u => !(u.csCol >= 0 && u.csCol <= 2));
ok(colBad.length === 0, `학년군 열이 없는 공통 단원 ${colBad.length}개 (총 ${com.length}개)`);

// 6) 다음 과목 표가 새어든 흔적이 남아 있는가
let leak = 0;
for (const u of U) {
  const all = [...(u.goryeo || []), ...(u.tamgu || []), ...(u.haeseol || []).map(h => h.text)];
  for (const t of all) if (/가\.\s*내용\s*체계/.test(t)) leak++;
}
ok(leak === 0, `본문에 새어든 내용 체계 표 ${leak}건 (수정 전 1건)`);

// 7) 화면 노출
let card = 0, spiral = 0, hsItems = 0;
for (const u of U) {
  const h = B.briefSimple(u, B.AREA_BY[u.area]);
  if (/이 단원이 향하는 핵심 아이디어/.test(h)) card++;
  if (/문서가 그린 나선/.test(h)) spiral++;
  if (/이 단원의 내용 요소/.test(h)) hsItems++;
}
ok(card === U.length, `핵심 아이디어 카드 ${card}/${U.length}`);
ok(spiral === com.length, `나선 카드 ${spiral}/${com.length}(공통)`);
ok(hsItems === hsN, `고교 내용 요소 카드 ${hsItems}/${hsN}`);

// 8) 나선 카드에 지금 학년군이 표시되는가
const s1 = com.find(u => u.strand != null);
const h1 = B.briefSimple(s1, B.AREA_BY[s1.area]);
ok(/class="spRow on"/.test(h1), '나선에서 현재 학년군이 강조됨');
ok(h1.includes(B.CS[s1.csKey].strands[s1.strand].cols[s1.csCol][0]), '현재 학년군 내용 요소가 실제로 들어감');

// 9) 같은 핵심 아이디어 판정
const a = U.find(u => (u.ideaIdx || []).length), b2 = U.find(u => u !== a && u.csKey === a.csKey && (u.ideaIdx || []).some(i => a.ideaIdx.includes(i)));
ok(b2 ? B.sharedIdea(a, b2) !== null : true, '같은 아이디어를 향하는 두 단원을 찾아냄');
const other = U.find(u => u.csKey !== a.csKey);
ok(B.sharedIdea(a, other) === null, '다른 표의 단원끼리는 같은 아이디어로 묶지 않음');

// 9-2) 연결선 팝오버에 실제로 실려 나오는가 (전 단원 순회)
let popShown = 0, popPairs = 0, popWrong = 0;
for (const u of U) {
  B.select(u.id);
  B.EDGES.forEach((e, i) => {
    const si = B.sharedIdea(u, B.byId[e.to]);
    if (!si) return;
    popPairs++;
    B.showEdge(i, 100, 100);
    const h = els.edgePop.innerHTML || '';
    if (/같은 핵심 아이디어를 향합니다/.test(h) && h.includes(si)) popShown++;
    else popWrong++;
  });
}
ok(popPairs > 0, `같은 아이디어로 이어지는 연결선 ${popPairs}개 발견`);
ok(popWrong === 0, `팝오버에 안 뜨거나 문장이 다른 것 ${popWrong}건`);
console.log(`   팝오버 노출 ${popShown}/${popPairs}`);

// 10) 연결 커버리지 (실패가 아니라 현황 보고)
const withIdea = U.filter(u => (u.ideaIdx || []).length).length;
console.log(`   연결 현황: 핵심 아이디어 ${withIdea}/${U.length}단원 · 갈래 ${U.filter(u => u.strand != null).length}/${U.length}단원`);

done();
