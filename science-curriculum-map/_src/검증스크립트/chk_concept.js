// 핵심개념 — 단원마다 있는지, 성취기준이 빠짐없이 걸렸는지, 연결선 카드와 문항에 제대로 붙는지
const { boot, reporter } = require('./harness');
const { B, els, ctx } = boot(
  'DATA,byId,CONCEPTS,CLINK,ITEMS,AREA_BY,unitPanes,conPairs,renderLineage,insightsOf,showEdge,buildPrompt,qCon,posOf,' +
  'get EDGES(){return EDGES},get ROWE(){return ROWE},set selected(v){selected=v}',
  { svgCapture: true }
);
const { ok, done } = reporter();
const U = B.DATA.units, byId = B.byId, C = B.CONCEPTS;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const show = (a, n) => a.length ? ` — ${a.slice(0, n || 4).join(' / ')}` : '';

// 1) 단원마다 핵심개념이 있고 칸이 다 찼는가
{
  const bad = [];
  let n = 0;
  for (const u of U) {
    const c = C[u.id];
    if (!c || c.items.length < 3 || c.items.length > 7) { bad.push(`${u.id} ${c ? c.items.length + '개' : '없음'}`); continue; }
    n += c.items.length;
    if (new Set(c.items.map(x => x.name)).size !== c.items.length) bad.push(`${u.id} 이름 겹침`);
    for (const x of c.items) if (!x.name || !x.text || !x.how || !x.codes.length) bad.push(`${u.id} 「${x.name}」 빈 칸`);
  }
  ok(bad.length === 0, `108단원에 핵심개념 ${n}개 (단원마다 3~7개)` + show(bad));
}
// 2) 성취기준이 모두 어느 개념에든 걸려 있는가
{
  const miss = [], wrong = [];
  for (const u of U) {
    const own = new Set(u.standards.map(s => s.code)), used = new Set(C[u.id].items.flatMap(x => x.codes));
    for (const c of own) if (!used.has(c)) miss.push(c);
    for (const c of used) if (!own.has(c)) wrong.push(`${u.id} ${c}`);
  }
  ok(miss.length === 0, `핵심개념에 걸리지 않은 성취기준 ${miss.length}개` + show(miss));
  ok(wrong.length === 0, `다른 단원의 성취기준이 붙은 핵심개념 ${wrong.length}개` + show(wrong));
}
// 3) 초등 단원의 식은 「속력」 하나뿐이다 (성취기준이 속력을 구하게 한다). 기호로 쓴 식은 없어야 한다
{
  const all = U.filter(u => u.grade === 'e34' || u.grade === 'e56').flatMap(u => C[u.id].items.filter(x => x.formula).map(x => ({ id: u.id, f: x.formula })));
  const bad = all.filter(x => /[A-Za-z]/.test(x.f) || !/속력/.test(x.f));
  ok(bad.length === 0, `초등 단원에 어울리지 않는 식 ${bad.length}개 (초등 식 모두 ${all.length}개)` + show(bad.map(x => `${x.id} ${x.f}`)));
}
// 4) 모든 연결에 핵심개념 짝이 있고 이름이 두 단원의 것인가
{
  const names = id => new Set(C[id].items.map(x => x.name));
  const none = [], wrong = [], flip = [];
  let n = 0;
  for (const u of U) for (const t of [...u.prev, ...u.next, ...u.related, ...B.insightsOf(u.id).map(k => k.other)]) {
    const r = B.conPairs(u.id, t);
    n++;
    if (!r.length) { none.push(`${u.id}|${t}`); continue; }
    for (const x of r) if (!names(u.id).has(x.a) || !names(t).has(x.b) || !x.add) wrong.push(`${u.id}|${t} ${x.a}`);
  }
  for (const u of U) for (const t of u.next) if (!B.CLINK[u.id + '|' + t]) flip.push(`${u.id}|${t}`);
  ok(none.length === 0, `핵심개념 짝이 없는 연결 ${none.length}개 (양쪽에서 센 연결 ${n}개)` + show(none));
  ok(wrong.length === 0, `두 단원에 없는 이름을 쓴 짝 ${wrong.length}개` + show(wrong));
  ok(flip.length === 0, `앞뒤가 바뀐 채 저장된 연결 ${flip.length}개` + show(flip));
}
// 5) 연결선을 누르면 카드에 두 단원의 핵심개념이 뜨는가 (크게 보기에서 모든 선)
{
  let tried = 0;
  const bad = [];
  ctx.document.body.classList.add('railBig');
  for (const u of U) {
    B.selected = u.id;
    B.renderLineage(u);
    B.EDGES.forEach((e, i) => {
      tried++;
      B.showEdge(i, 0, 0);
      const h = els.edgePop.innerHTML || '';
      const r = B.conPairs(e.aId, e.bId);
      const fine = /이어지는 핵심개념/.test(h) && r.length && r.every(x =>
        h.includes(`<div class="ecN">${esc(x.a)}</div>`) && h.includes(`<div class="ecN">${esc(x.b)}</div>`) && h.includes(esc(x.add)));
      // 선수 단원 카드에서도 왼쪽이 앞 단원이어야 한다
      const order = e.kind !== '선수 단원' || (e.aId === e.to && e.bId === u.id);
      if (!fine || !order || byId[e.aId].title !== e.a || byId[e.bId].title !== e.b) bad.push(`${u.id} → ${e.to}`);
    });
  }
  ctx.document.body.classList.remove('railBig');
  ok(tried > 400 && bad.length === 0, `핵심개념이 뜬 카드 ${tried - bad.length}/${tried}` + show(bad));
}
// 5-2) 목록의 줄: 그림에 그리지 않은 연결까지 모두 단추가 있고, 누르면 같은 카드가 뜬다
{
  let rows = 0;
  const bad = [];
  for (const u of U) {
    B.selected = u.id;
    B.renderLineage(u);
    const h = els.lnLegend.innerHTML;
    for (const t of [...u.prev, ...u.next, ...u.related, ...B.insightsOf(u.id).map(k => k.other)]) {
      rows++;
      if (!B.ROWE[t] || !h.includes(`showEdge('${t}')`)) { bad.push(`${u.id} ${t} 단추 없음`); continue; }
      B.showEdge(t);
      const r = B.conPairs(B.ROWE[t].aId, B.ROWE[t].bId);
      if (!r.length || !r.every(x => els.edgePop.innerHTML.includes(esc(x.add)))) bad.push(`${u.id} ${t} 내용 없음`);
    }
  }
  ok(bad.length === 0, `목록에서 여는 카드 ${rows - bad.length}/${rows}` + show(bad));
}
// 6) 단원 화면: 수업 준비 탭의 두 번째 구역
{
  const bad = U.filter(u => {
    const p = B.unitPanes(u, B.AREA_BY[u.area]).prep;
    return p[1].id !== 'sec-con' || !C[u.id].items.every(x => p[1].html.includes(esc(x.name)) && p[1].html.includes(esc(x.text)) && p[1].html.includes(esc(x.how)));
  });
  ok(bad.length === 0, `「수업 준비」 탭에 핵심개념 카드가 없는 단원 ${bad.length}개` + show(bad.map(u => u.id)));
}
// 7) 문항: 형성 문항은 이 단원의 개념, 진단 문항은 앞에서 배운 단원의 개념
{
  const noCon = [], later = [];
  let nForm = 0, nDiag = 0, free = 0;
  for (const u of U) {
    for (const q of B.ITEMS[u.id].form.items) { nForm++; if (!(q.con || []).length) noCon.push(u.id); }
    for (const q of B.ITEMS[u.id].diag.items) {
      nDiag++;
      if (!(q.con || []).length) free++;
      for (const c of q.con || []) { const p = byId[c.split('|')[0]]; if (B.posOf(p) > B.posOf(u)) later.push(`${u.id} ← ${c}`); }
    }
  }
  ok(noCon.length === 0, `핵심개념이 붙지 않은 형성 문항 ${noCon.length}/${nForm}` + show(noCon));
  ok(later.length === 0, `나중에 배우는 단원을 묻는 진단 문항 ${later.length}개 (진단 ${nDiag}개, 생활 경험을 묻는 문항 ${free}개)` + show(later));
}
// 8) AI 문항 프롬프트에 핵심개념과 범위가 실리는가
{
  const bad = [];
  for (const u of U) {
    B.selected = u.id;
    const f = B.buildPrompt('form'), d = B.buildPrompt('diag');
    if (!C[u.id].items.every(x => f.includes(x.name) && f.includes(x.how))) bad.push(u.id + ' 형성');
    if (!u.prev.every(p => C[p].items.every(x => d.includes(x.name)))) bad.push(u.id + ' 진단');
  }
  ok(bad.length === 0, `핵심개념이 빠진 프롬프트 ${bad.length}개` + show(bad));
}
done();
