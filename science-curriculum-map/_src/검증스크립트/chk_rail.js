// 두 겹 레일: 그림은 상한이 보장되고, 목록은 언제나 전부여야 한다
const { boot, reporter } = require('./harness');
const { B, els, ctx } = boot(
  'DATA,byId,renderLineage,insightsOf,linkInfo,setBig,get EDGES(){return EDGES}',
  { svgCapture: true }
);
const { ok, done } = reporter();
const U = B.DATA.units;
const CAP = { p: 2, n: 2, r: 1, i: 1 };

const count = (s, re) => (s.match(re) || []).length;
const legend = () => (els.lnLegend && els.lnLegend.innerHTML) || '';

let maxN = 0, maxH = 0, capBad = 0, omit = 0, clip = 0, rowBad = 0, chipBad = 0;
let bandBad = 0, worst = '', tallest = '';
for (const u of U) {
  B.renderLineage(u);
  const S = ctx.__SVG, H = +els.cmap._vb.split(' ')[3];
  const ins = B.insightsOf(u.id);
  const nodes = count(S, /<g class="node/g);
  const edges = count(S, /class="edge /g);
  const labels = count(S, /<text class="elabel/g);
  const expect = 1 + Math.min(u.prev.length, CAP.p) + Math.min(u.next.length, CAP.n)
    + Math.min(u.related.length, CAP.r) + Math.min(ins.length, CAP.i);

  if (nodes !== expect) { capBad++; if (capBad <= 3) console.log(`   칸 수 ${u.id}: ${nodes} ≠ ${expect}`); }
  if (nodes > maxN) { maxN = nodes; worst = u.title; }
  if (H > maxH) { maxH = H; tallest = u.title; }
  if (labels < edges) omit += edges - labels;
  if (/…<\/tspan>/.test(S)) clip++;

  // 목록은 이 단원의 모든 연결을 담아야 한다
  const total = u.prev.length + u.next.length + u.related.length + ins.length;
  const rows = count(legend(), /class="cmRow/g);
  if (rows !== total) { rowBad++; if (rowBad <= 3) console.log(`   목록 ${u.id}: ${rows}행 ≠ 연결 ${total}개`); }

  // 칩이 말하는 숨김 수의 합 = 실제로 안 그린 수
  const chips = [...S.matchAll(/class="chipT"[^>]*>\+(\d+)/g)].reduce((s, m) => s + (+m[1]), 0);
  if (chips !== total - (nodes - 1)) {
    chipBad++;
    if (chipBad <= 3) console.log(`   칩 합 ${u.id}: ${chips} ≠ ${total - (nodes - 1)}`);
  }
}
ok(capBad === 0, `층별 상한을 벗어난 단원 ${capBad}개`);
ok(maxN <= 7, `그림 최대 칸 ${maxN}개 (${worst}) — 상한 7`);
ok(omit === 0, `라벨 생략 ${omit}건 (예전 45건)`);
ok(clip === 0, `라벨이 잘린 단원 ${clip}개 (예전 4건)`);
ok(rowBad === 0, `목록이 연결을 다 담지 못한 단원 ${rowBad}개`);
ok(chipBad === 0, `숨긴 개수를 잘못 말한 단원 ${chipBad}개`);
ok(maxH <= 520, `그림 최대 높이 ${maxH}px (${tallest}) — 예전 544px`);

// 라벨은 자기 칸 폭 안에 갇혀야 한다 = 겹칠 방법이 없다
let outOfBox = 0, checked = 0;
const CWf = c => /[가-힣一-鿿ㄱ-ㆎ]/.test(c) ? 11 : 11 * 0.55;
const twf = t => [...t].reduce((s, c) => s + CWf(c), 0);
for (const u of U) {
  B.renderLineage(u);
  const S = ctx.__SVG;
  const rects = [...S.matchAll(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)"/g)]
    .map(m => ({ x: +m[1], w: +m[3] }));
  for (const m of S.matchAll(/<text class="elabel"[^>]*?\sx="([\d.-]+)"[^>]*>([\s\S]*?)<\/text>/g)) {
    const cx = +m[1];
    const lines = [...m[2].matchAll(/>([^<]*)<\/tspan>/g)].map(t => t[1]);
    const half = Math.max(...lines.map(twf)) / 2;
    checked++;
    // 그 라벨이 앉은 칸(중심 x가 같은 칸)을 찾아 폭 안에 들어가는지 본다
    const own = rects.find(r => Math.abs(r.x + r.w / 2 - cx) < 0.6);
    if (!own || half > own.w / 2) {
      outOfBox++;
      if (outOfBox <= 3) console.log(`   칸 밖 ${u.id}: "${lines.join('')}" 폭 ${(half * 2).toFixed(0)} vs 칸 ${own ? own.w.toFixed(0) : '?'}`);
    }
  }
}
ok(outOfBox === 0, `자기 칸 폭을 벗어난 라벨 ${outOfBox}건 (총 ${checked}개)`);

// 크게 보기 — 정원을 풀고 전부 그린다
ctx.document.body.classList.add('railBig');
let bigBad = 0, bigMax = 0;
for (const u of U) {
  B.renderLineage(u);
  const S = ctx.__SVG;
  const total = u.prev.length + u.next.length + u.related.length + B.insightsOf(u.id).length;
  const nodes = count(S, /<g class="node/g);
  if (nodes !== total + 1) { bigBad++; if (bigBad <= 3) console.log(`   크게보기 ${u.id}: 칸 ${nodes} ≠ ${total + 1}`); }
  bigMax = Math.max(bigMax, nodes);
}
ctx.document.body.classList.remove('railBig');
ok(bigBad === 0, `크게 보기에서 빠뜨린 단원 ${bigBad}개`);
ok(bigMax >= 15, `크게 보기 최대 칸 ${bigMax}개 (연결 14개 단원 + 자기 자신)`);

// 칩이 없으면 감춘 것도 없어야 한다
B.renderLineage(U.find(u => u.prev.length + u.next.length + u.related.length + B.insightsOf(u.id).length <= 2) || U[0]);
ok(!/class="chipT"/.test(ctx.__SVG), '감출 것이 없는 단원엔 칩이 없다');

// 목록에 접힘이 남아 있지 않은가 (예전엔 6행 뒤가 details 로 접혀 인쇄에서 잘렸다)
B.renderLineage(B.byId['m13-16']);
ok(!/<details/.test(legend()), '목록에 접힌 부분 없음 (인쇄 손실 해소)');
ok(count(legend(), /class="cmRow/g) === 14, `화학 반응의 규칙성 목록 ${count(legend(), /class="cmRow/g)}행 (연결 14개)`);
ok(/cmRow off/.test(legend()), '그림 밖 연결이 목록에 점선으로 표시됨');
ok(/cmg-i/.test(legend()), '통찰(문서엔 없지만 이어지는 곳)도 목록에 들어감');

done();
