// 안내 보기: 108단원 어디서 시작해도 걸음이 끊기지 않고, 설명에 적힌 것이 데이터와 같은지
const { boot, reporter } = require('./harness');
const { B, ctx, els, html } = boot(
  'DATA,byId,TOUR,TOUR_UNIT,HUB_CARDS,CONCEPTS,ITEMS,tourSteps,tourPair,startTour,stopTour,josa,unitPanes,AREA_BY,renderLineage,linkInfo,conPairs,stripTags,select,LS,edges:()=>EDGES,sel:()=>selected');
const { ok, done } = reporter();

// 1) 영역마다 처음 보여 주는 단원
for (const c of B.HUB_CARDS) {
  const u = B.byId[B.TOUR_UNIT[c.id]];
  ok(u && u.area === c.id && u.grade === 'm13' && u.prev.length && u.next.length && (u.limits || []).length,
     `${B.AREA_BY[c.id].name}: ${u.year} ${u.title} (앞뒤 단원과 범위 문장이 모두 있는 중학교 단원)`);
}

// 2) 108단원 전부
const SEG = ['단원', '핵심개념', '배우고 온 것', '확장과 심화', '가르칠 범위', '평가', '마침'];
const bad = { seg: [], cap: [], sec: [], con: [], lim: [], edge: [], run: [] };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let edgeN = 0; const secs = [];
for (const u of B.DATA.units) {
  const S = B.tourSteps(null, u.id), seg = S.map(s => s.seg), by = Object.fromEntries(S.map(s => [s.seg, s]));
  if (!SEG.every(x => seg.includes(x)) || new Set(seg).size !== seg.length || !S[S.length - 1].end) bad.seg.push(u.id);
  if (S.some(s => !s.cap || /undefined|null|NaN|“”|<b><\/b>/.test(s.cap) || /undefined|NaN/.test(s.html || '') || typeof s.set !== 'function' || typeof s.ring !== 'function')) bad.cap.push(u.id);
  // 걸음이 가리키는 구역이 그 단원 화면에 실제로 있다
  const P = B.unitPanes(u, B.AREA_BY[u.area]), have = new Set(Object.values(P).flat().map(s => s.id));
  if (!['sec-con', 'sec-lim', 'sec-pre'].every(id => have.has(id)) || (seg.includes('오개념') && !have.has('sec-mis'))) bad.sec.push(u.id);
  if (!B.CONCEPTS[u.id].items.every(x => by['핵심개념'].cap.includes(`<b>${esc(x.name)}</b>`))) bad.con.push(u.id);
  const L0 = (u.limits || [])[0] || (u.focus || [])[0] || (u.guide || [])[0];
  if (!by['가르칠 범위'].cap.includes(`“${esc(L0)}”`) || /여기까지만/.test(by['가르칠 범위'].cap) !== !!(u.limits || []).length) bad.lim.push(u.id);
  // 앞뒤 단원 걸음의 커서가 누를 선이 개념도에 그려져 있다
  B.renderLineage(u);
  for (const [k, kind] of [['p', '선수 단원'], ['n', '후속 단원']]) {
    const pr = B.tourPair(u, k);
    if (!pr) { if ((k === 'p' ? u.prev : u.next).length) bad.edge.push(u.id + k); continue; }
    edgeN++;
    if (!B.edges().some(e => e.to === pr.id && e.kind === kind)) bad.edge.push(u.id + k);
    const cap = by[k === 'p' ? '배우고 온 것' : '확장과 심화'].cap;
    if (!cap.includes(esc(B.byId[pr.id].title)) || (pr.c && !cap.includes(esc(pr.c.add)))) bad.edge.push(u.id + k + '글');
  }
  // 어느 걸음에서든 화면을 바로 맞출 수 있다 (이전, 막대 누르기)
  try { B.TOUR.on = true; for (const s of [...S].reverse()) s.set(); if (B.sel() !== u.id) bad.run.push(u.id); }
  catch (e) { bad.run.push(u.id + ' ' + e.message); }
  B.TOUR.on = false;
}
ok(!bad.seg.length, `108단원 모두 걸음 일곱 가지가 있고 겹치지 않는다 ${bad.seg.slice(0, 4)}`);
ok(!bad.cap.length, `빈 설명이나 빠진 값 ${bad.cap.length}건 ${bad.cap.slice(0, 4)}`);
ok(!bad.sec.length, `없는 구역을 가리키는 걸음 ${bad.sec.length}건 ${bad.sec.slice(0, 4)}`);
ok(!bad.con.length, `핵심개념 이름이 빠진 단원 ${bad.con.length}개`);
ok(!bad.lim.length, `범위 문장이 원문과 다른 단원 ${bad.lim.length}개, 「여기까지만」은 제한 문장이 있을 때만`);
ok(!bad.edge.length, `앞뒤 단원 걸음 ${edgeN}개 모두 개념도의 선을 누른다 ${bad.edge.slice(0, 4)}`);
ok(!bad.run.length, `거꾸로 넘겨도 화면이 맞춰진다 ${bad.run.slice(0, 3)}`);

// 3) 조사
const J = [['온도', '를'], ['열', '을'], ['ATP', '를'], ['등속 원운동과 구심력', '을'], ['중화 반응(중화열)', '을'], ['통합과학1', '을']];
ok(J.every(([w, a]) => B.josa(w, '을', '를') === a), '받침에 맞춘 조사: ' + J.map(([w]) => w + B.josa(w, '을', '를')).join(', '));

// 4) 안내 중에 거친 단원은 「최근에 본 단원」에 남기지 않는다
B.LS.set('recent', []); B.TOUR.on = true; B.select('m13-05'); B.TOUR.on = false;
ok((B.LS.get('recent', []) || []).length === 0, '안내 중에 연 단원은 최근 목록에 넣지 않는다');
B.select('m13-05'); B.select('m13-03'); B.select('m13-05');
ok(JSON.stringify(B.LS.get('recent', [])) === '["m13-05","m13-03"]', '직접 연 단원은 최근 순서로, 겹치지 않게 남긴다');

// 5) 고정된 약속
ok(/#tour=/.test(html) && /TOUR_UNIT\[tk\]/.test(html), '주소로 안내를 바로 연다 (#tour=영역 또는 단원)');
ok(/if\(routing \|\| TOUR\.on\) return;/.test(html), '안내 중에 거치는 화면은 뒤로 가기에 쌓지 않는다');
ok(/@media print\{[^}]*#tourBar, #tourRing, #tourCur\{display:none !important\}/.test(html), '인쇄에는 안내 줄이 나오지 않는다');
ok(/prefers-reduced-motion:reduce/.test(html) && /play:!still/.test(html), '움직임을 줄인 기기에서는 저절로 넘기지 않는다');
const total = id => B.tourSteps(id, B.TOUR_UNIT[id]).filter(s => !s.end).reduce((s, x) => s + Math.min(17000, Math.max(5000, 2000 + 95 * B.stripTags(x.cap).length)) + 1500, 0) / 1000;
console.log('   저절로 넘길 때 걸리는 시간: ' + B.HUB_CARDS.map(c => `${B.AREA_BY[c.id].name} ${Math.round(total(c.id))}초`).join(', '));
done();
