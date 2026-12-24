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

// 7-1) 카드는 a 의 기준, 「↓ b」, b 의 기준 순서로 찍는다. 선수 단원 카드에서도 위가 앞 단원 것이어야 한다
{
  const title2id = {};
  for (const u of U) title2id[u.title] = u.id;
  let nEdge = 0, wrongA = 0, wrongB = 0, prevWith = 0;
  for (const u of U) {
    B.renderLineage(u);
    B.EDGES.forEach(e => {
      if (!e || !/단원|연계/.test(e.kind)) return;
      const a = e.kind === '선수 단원' ? e.to : u.id;
      const b = e.kind === '선수 단원' ? u.id : e.to;
      if (!(e.codes || []).length && !(e.codesTo || []).length) return;
      nEdge++;
      if (e.kind === '선수 단원') prevWith++;
      if ((e.codes || []).some(c => !codesOf[a].has(c))) wrongA++;
      if ((e.codesTo || []).some(c => !codesOf[b].has(c))) wrongB++;
    });
  }
  ok(nEdge > 0 && prevWith > 0, `성취기준이 실린 카드 ${nEdge}장 (선수 단원 ${prevWith}장)`);
  ok(wrongA === 0, `카드 위쪽 기준은 모두 앞 단원 것 (어긋난 카드 ${wrongA}장)`);
  ok(wrongB === 0, `「↓」 아래 기준은 모두 뒤 단원 것 (어긋난 카드 ${wrongB}장)`);
}

// 7-2) 카드는 화면 가운데에 크게 뜬다
{
  const u = byId['e56-05'];
  B.renderLineage(u);
  B.showEdge(0, 0, 0);
  const h = els.edgePop.innerHTML || '';
  ok(els.edgeView.classList.contains('on') && els.edgePop.classList.contains('on'), '선을 누르면 화면 전체 위에 카드가 뜬다');
  ok(/class="eX"[^>]*aria-label="닫기"/.test(h), '카드에 닫기 버튼(✕)');
  ok(/<div class="eBody">[\s\S]*<\/div><div class="eBtns">/.test(h), '내용 칸과 단추 줄이 따로 있다 (내용만 스크롤)');
  ok(h.includes(`「${byId[B.EDGES[0].to].title}」 단원 열기`), '여는 단추에 단원 이름이 적힌다');
  ok(!/배우고 오는 곳|이어지는 곳/.test(h + (els.cmap.innerHTML || '') + (els.lnLegend.innerHTML || '')), '옛 이름(배우고 오는 곳, 이어지는 곳)이 남지 않음');
  ok(/선수 단원/.test(els.cmap.innerHTML || '') && /후속 단원/.test(els.cmap.innerHTML || ''), '개념도 층 이름은 선수 단원, 후속 단원');
  ctx.hideEdge();
  ok(!els.edgeView.classList.contains('on') && !els.edgePop.classList.contains('on'), '닫으면 카드와 바탕이 함께 사라진다');

  const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'app_template.html'), 'utf8');
  const num = (re) => { const m = css.match(re); return m ? parseFloat(m[1]) : NaN; };
  ok(/#edgeView\{\s*position:fixed; inset:0;/.test(css), '카드 바탕은 화면 전체(fixed)');
  ok(/#edgePop\{\s*position:relative; width:min\(860px,100%\)/.test(css), '카드 폭 860px (핵심개념을 두 칸으로 나란히 놓는다)');
  ok(num(/#edgePop\{[^}]*?font-size:([\d.]+)px/) >= 15, `카드 글자 ${num(/#edgePop\{[^}]*?font-size:([\d.]+)px/)}px (예전 12px)`);
  ok(num(/#cmap \.edge\.p\{[^}]*stroke-width:([\d.]+)/) >= 4 && num(/#cmap \.edge\.n\{[^}]*stroke-width:([\d.]+)/) >= 4, '선수, 후속 연결선 4px 이상 (예전 2.4px)');
  ok(num(/#cmap \.edge\.r\{[^}]*stroke-width:([\d.]+)/) >= 3 && num(/#cmap \.edge\.i\{[^}]*stroke-width:([\d.]+)/) >= 3, '점선 연결선 3px 이상 (예전 2px)');
  ok(/#cmap path\.edge\.hl\{stroke-width:7\.5/.test(css), '누른 선 강조는 종류별 굵기보다 우선한다');
  ok(/#edgeView, #edgePop, #tipView/.test(css), '인쇄에는 카드가 나오지 않는다');
  ok(/#edgePop \.eBody\{[^}]*overflow-y:auto/.test(css) && /#edgePop \.eBtns\{[^}]*flex:none/.test(css), '긴 카드에서도 단추 줄은 늘 보인다');
}

// 8) 목록 행에도 코드가 붙는가
B.renderLineage(byId['h2-02']);
const leg = els.lnLegend.innerHTML || '';
ok(/class="cdTag"/.test(leg), '목록 행에 성취기준 코드 표시');
ok(leg.includes('10통과2-02-05'), '목록에 [10통과2-02-05] 노출');

done();
