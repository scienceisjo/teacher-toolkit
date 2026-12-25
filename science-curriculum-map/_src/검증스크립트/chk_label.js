// 개념도 라벨: 108단원 전부에서 칸·라벨·층제목과 겹치지 않는지
const { boot, reporter } = require('./harness');
const { B, els, ctx } = boot('DATA,byId,renderLineage,insightsOf', { svgCapture: true });
const { ok, done } = reporter();

const CW = c => /[가-힣一-鿿ㄱ-ㆎ]/.test(c) ? 10.4 : 5.7;   // 라벨 글자 12px
const tw = t => [...t].reduce((s, c) => s + CW(c), 0);
// 앱은 좌표를 toFixed(1) 로 반올림해 SVG 에 쓴다. 검증기는 그 반올림된 값을 다시 읽으므로
// 0.1px 짜리 '겹침'이 생길 수 있다 — 눈에 보이지 않는 것을 실패로 세지 않도록 여유를 둔다.
const EPS = 0.5;
const ov = (a, b) => a.x1 + EPS < b.x2 && a.x2 - EPS > b.x1 && a.y1 + EPS < b.y2 && a.y2 - EPS > b.y1;

let nodeHit = 0, labHit = 0, outOf = 0, tierHit = 0, totLab = 0, totEdge = 0;
let worst = null; const bad = [];
for (const u of B.DATA.units) {
  B.renderLineage(u);
  const SVG = ctx.__SVG;
  const W = +els.cmap._vb.split(' ')[2];
  const rects = [...SVG.matchAll(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)" height="([\d.-]+)"/g)]
    .map(m => ({ x1: +m[1], y1: +m[2], x2: +m[1] + +m[3], y2: +m[2] + +m[4] }));
  const tiers = [...SVG.matchAll(/<text class="tier" x="([\d.-]+)" y="([\d.-]+)">([^<]*)<\/text>/g)]
    .map(m => ({ x1: +m[1] - 2, y1: +m[2] - 9, x2: +m[1] + 2 + tw(m[3]), y2: +m[2] + 4 }));
  // 주의: class 와 x 사이에 data-e 속성이 낀다. 예전 정규식은 그걸 못 넘어가
  // 라벨을 0개로 세었고, 그 바람에 겹침 검사가 전부 공(空)으로 통과했다.
  // 라벨이 여러 줄(tspan)로 바뀐 뒤에도 같은 일이 있었다. 그래서 아래에서 라벨 수가 0이 아닌지도 본다.
  const labs = [...SVG.matchAll(/<text class="elabel"[^>]*?\sx="([\d.-]+)"\s+y="([\d.-]+)"[^>]*>(.*?)<\/text>/g)]
    .map(m => { const L = [...m[3].matchAll(/<tspan[^>]*?(?:dy="([\d.]+)")?>([^<]*)<\/tspan>/g)];
      const w = Math.max(...L.map(l => tw(l[2]))), x = +m[1], y = +m[2] - 4, h = L.reduce((s, l) => s + (+l[1] || 0), 0);
      return { t: L.map(l => l[2]).join(' '), x1: x - w / 2, x2: x + w / 2, y1: y - 6, y2: y + 6 + h }; });
  const nEdge = (SVG.match(/class="ehit"/g) || []).length;
  totEdge += nEdge; totLab += labs.length;
  let nh = 0, lh = 0, oo = 0, th = 0;
  for (const L of labs) {
    if (rects.some(r => ov(L, r))) nh++;
    if (tiers.some(r => ov(L, r))) th++;
    if (L.x1 < 0 || L.x2 > W) oo++;
  }
  for (let i = 0; i < labs.length; i++)
    for (let j = i + 1; j < labs.length; j++) if (ov(labs[i], labs[j])) lh++;
  nodeHit += nh; labHit += lh; outOf += oo; tierHit += th;
  if (nh || lh || oo || th) bad.push({ id: u.id, title: u.title, nh, lh, oo, th });
  if (!worst || nEdge > worst.edges) worst = { title: u.title, edges: nEdge, labs: labs.length };
}
ok(totLab > 300, `검사한 라벨 ${totLab}개 (0개면 검사가 헛돈 것이다)`);
ok(nodeHit === 0, `라벨이 칸에 가려짐 ${nodeHit}건`);
ok(labHit === 0, `라벨끼리 겹침 ${labHit}건`);
ok(outOf === 0, `화면 밖으로 벗어남 ${outOf}건`);
ok(tierHit === 0, `층 제목과 겹침 ${tierHit}건`);
// '같은 시기 연계'는 코드가 일부러 빈 라벨을 넘긴다(edge(cur, d.n, 'r', '', …)).
// 그러니 생략 수를 (연결 - 표시)로 세면 안 된다 — 라벨을 요청한 것만 분모로 삼는다.
const want = B.DATA.units.reduce((s, u) => s + (u.prev || []).length + (u.next || []).length
  + (B.insightsOf ? B.insightsOf(u.id).length : 0), 0);
console.log(`   라벨을 요청한 연결 ${want}개 중 표시 ${totLab}개 · 자리 없어 생략 ${want - totLab}개`);
console.log(`   (연결 총수는 ${totEdge}개. 차이는 '같은 시기 연계' — 라벨을 애초에 안 붙인다)`);
console.log(`   연결이 가장 많은 단원: ${worst.title} — 연결 ${worst.edges}개 / 라벨 ${worst.labs}개`);
if (bad.length) console.log('   문제 단원:', bad.slice(0, 5));
done();
