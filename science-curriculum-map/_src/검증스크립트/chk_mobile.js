// 휴대폰·태블릿 배치와 지도 「한 화면」 보기
//  - 지도: 한 화면 맞춤(글자 크기·열 비율 고르기), 넓게 보기, 좁은 화면 목록 모드
//  - 단원 화면: 좁은 화면에서 제목 → 연계 요약 → 탭 → 내용 차례
//  - 첫 화면: 휴대폰에서 영역 카드가 먼저 나오는 차례
const { boot, reporter } = require('./harness');
const { B, ctx, els, html } = boot('renderHub,' +
  'DATA,byId,AREAS,COLS,FIT_FS,FIT_W,LS,INSIGHTS,buildMap,fitMap,setFit,setCol,select,renderLineage,renderPanel,toggleRail,leaveBig,insightsOf,' +
  'get mapFit(){return mapFit},get lnOpen(){return lnOpen},get fCol(){return fCol},set fCol(v){fCol=v},set fArea(v){fArea=v}'
);
const { ok, done } = reporter();
const U = B.DATA.units;
const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
// 미디어 블록 하나를 통째로 꺼낸다 (중괄호 짝을 세어 끝을 찾는다)
function block(head) {
  const i = css.indexOf(head);
  if (i < 0) return '';
  let d = 0, j = css.indexOf('{', i);
  for (let k = j; k < css.length; k++) {
    if (css[k] === '{') d++;
    else if (css[k] === '}' && --d === 0) return css.slice(i, k + 1);
  }
  return '';
}
const narrowMap = block("@media (max-width:900px){\r\n  #wideBtn") || block("@media (max-width:900px){\n  #wideBtn");
const phone = block('@media (max-width:640px){\r\n  .hubWrap') || block('@media (max-width:640px){\n  .hubWrap');
const fitCss = block('@media (min-width:901px){');
const narrowUnit = block('@media (max-width:900px){\r\n  #focusView') || block('@media (max-width:900px){\n  #focusView');

// ---------- 1) 지도: 한 화면 보기가 기본 ----------
ok(B.mapFit === true, '지도 기본값은 한 화면 보기');
B.fCol = null; B.fArea = null;
B.buildMap();
const g = els.mapGrid, inner = els.mapInner, wrap = els.mapWrap;
ok(/^64px( minmax\(0,[\d.]+fr\)){5}$/.test(g.style.gridTemplateColumns), `한 화면 보기의 열은 화면 폭을 나눠 쓴다: ${g.style.gridTemplateColumns}`);
ok(inner.style.minWidth === '0', '한 화면 보기에서는 지도 최소 폭을 두지 않는다(옆으로 넘기지 않음)');
ok(g.classList.contains('fit') && wrap.classList.contains('fit'), '지도와 그 틀에 fit 표시가 붙는다');

// 칸마다 학년 이름(data-gl): 목록 모드에서 줄 머리로 쓴다
const mapHtml = g.innerHTML;
const gl = [...mapHtml.matchAll(/class="(cell|ecell)" data-gl="([^"]+)"/g)];
ok(gl.length === B.AREAS.length * 4, `학년 이름이 붙은 칸 ${gl.length}개 (영역 ${B.AREAS.length} × 4열)`);
ok(new Set(gl.map(m => m[2])).size === 4 && gl.some(m => m[2] === '고2~3 선택과목'), `학년 이름 4가지: ${[...new Set(gl.map(m => m[2]))].join(' / ')}`);
ok(/id="hcell" data-gl="고1 공통 · 통합과학"/.test(mapHtml), '통합과학 칸에도 이름이 붙는다');
// 단원 칩: 한 화면 보기에서는 코드 글자를 감추므로 툴팁에 남긴다
const pills = [...mapHtml.matchAll(/<button class="st [^>]*>/g)].map(m => m[0]);
ok(pills.length === U.length && pills.every(p => /title="\[[^\]]+\] 부터 성취기준 \d+개"/.test(p)), `단원 칩 ${pills.length}개 모두 툴팁에 코드와 성취기준 수`);

// ---------- 2) fitMap: 가장 큰 글자, 그중 가장 고른 열 비율 ----------
// 가짜 지도: 높이가 글자 크기에 비례하고, 고2~3 열에 폭을 더 줄수록 줄어든다고 둔다
function fakeMap(clientH, heightOf) {
  Object.defineProperty(wrap, 'clientHeight', { get: () => clientH, configurable: true });
  Object.defineProperty(wrap, 'scrollHeight', {
    get: () => {
      const fs = parseFloat(g.style['--fs']);
      const m = /minmax\(0,([\d.]+)fr\)$/.exec(g.style.gridTemplateColumns);
      return heightOf(fs, m ? parseFloat(m[1]) : 0);
    }, configurable: true,
  });
}
const SEL = B.FIT_W.map(w => w.sel);
const H = (fs, sel) => Math.round(fs * 60 - (sel - SEL[0]) * 60);   // 고른 비율(SEL[0])에서 12px = 720, 마지막 비율에서는 13px = 720
fakeMap(720, H);
B.fitMap();
ok(g.style['--fs'] === '13px' && g.style.gridTemplateColumns.endsWith(`minmax(0,${SEL[3]}fr)`),
   `들어가는 가장 큰 글자를 고른다: ${g.style['--fs']} (고2~3 열 ${g.style.gridTemplateColumns.split(' ').pop()})`);
fakeMap(900, H);
B.fitMap();
ok(g.style['--fs'] === '15px' && g.style.gridTemplateColumns.endsWith(`minmax(0,${SEL[0]}fr)`), '넉넉하면 가장 큰 글자와 가장 고른 비율');
fakeMap(300, H);
B.fitMap();
const minFs = B.FIT_FS[B.FIT_FS.length - 1];
ok(g.style['--fs'] === minFs + 'px' && g.style.gridTemplateColumns.endsWith(`minmax(0,${SEL[SEL.length - 1]}fr)`),
   `어느 조합도 안 들어가면 가장 덜 넘치는 조합: ${g.style['--fs']}`);
ok(B.FIT_FS.every((v, i, a) => !i || v < a[i - 1]) && minFs >= 10.5, `글자 크기 후보는 큰 것부터, 가장 작은 값 ${minFs}px`);
ok(B.FIT_W.every(w => B.COLS.every(c => w[c.id] > 0)), '열 비율 후보마다 다섯 열이 모두 들어 있다');
fakeMap(0, H);                                  // 지도가 가려져 있을 때(높이 0)는 건드리지 않는다
g.style.setProperty('--fs', '13px'); B.fitMap();
ok(g.style['--fs'] === '13px', '지도가 가려져 있으면 맞춤을 건너뛴다');
ok(/if\(v === 'map'\) fitMap\(\)/.test(html), '지도가 다시 보일 때(setView) 맞춘다');
// 칩의 전환 효과가 all 이면 글자 크기를 바꾼 직후 잰 높이가 0.15초 전 값이다
const stRule = (/\n\.st\{[\s\S]*?\}/.exec(css) || [''])[0];
ok(/transition:/.test(stRule) && !/transition:\s*all/.test(stRule) && !/font-size \./.test(stRule), '단원 칩 전환 효과에 글자 크기가 들어 있지 않다');

// 한 열만 볼 때
fakeMap(720, H);
B.setCol('sel');
ok(g.style.gridTemplateColumns === `64px minmax(0,${SEL[0]}fr)`, `한 열만 보면 그 열이 폭을 다 쓴다: ${g.style.gridTemplateColumns}`);
B.setCol('sel');

// ---------- 3) 넓게 보기 ----------
B.setFit(false);
ok(B.mapFit === false && /^72px minmax\(185px,1fr\)/.test(g.style.gridTemplateColumns) && inner.style.minWidth === '1526px',
   `넓게 보기: 예전 배치(최소 폭 ${inner.style.minWidth})`);
ok(!g.classList.contains('fit') && !wrap.classList.contains('fit') && g.style['--fs'] === '', '넓게 보기에서는 맞춤 글자 크기를 지운다');
ok(els.wideBtn.classList.contains('on') && els.wideBtn['_aria-pressed'] === true && B.LS.get('mapFit', true) === false, '단추가 켜지고 고른 보기를 기억한다');
B.setFit(true);
ok(B.mapFit === true && !els.wideBtn.classList.contains('on'), '다시 누르면 한 화면 보기');
ok(!/toggleDense|denseBtn|#mapGrid\.compact/.test(html), '옛 「촘촘히」 코드가 남아 있지 않다');
ok(/id="wideBtn"[^>]*aria-pressed/.test(html) && (html.match(/id="wideBtn"/g) || []).length === 1, '「넓게」 단추는 하나');

// ---------- 4) CSS: 한 화면 보기 ----------
ok(fitCss.includes('#mapGrid.fit') && /grid-template-rows:max-content/.test(fitCss) && /align-content:stretch/.test(fitCss),
   '한 화면 규칙은 901px부터, 학년 머리줄은 늘어나지 않는다');
ok(/#mapGrid\.fit \.st\{[^}]*font-size:var\(--fs\)/.test(fitCss) && /#mapGrid\.fit \.st \.pf[^{]*\{display:none\}/.test(fitCss), '칩 글자는 --fs 를 따르고 코드 글자는 감춘다');

// ---------- 5) CSS: 좁은 화면(≤900px) 지도는 목록 ----------
ok(narrowMap.length > 0, '≤900px 지도 규칙 묶음이 있다');
ok(/#mapGrid\{display:block !important\}/.test(narrowMap) && /#mapInner\{min-width:0 !important\}/.test(narrowMap), '목록 모드: 격자를 풀고 최소 폭을 없앤다');
ok(/#wideBtn\{display:none !important\}/.test(narrowMap), '목록 모드에서는 「넓게」 단추를 감춘다');
ok(/content:attr\(data-gl\)/.test(narrowMap), '줄마다 학년 이름을 적는다');
ok(/#mapGrid \.areaLabel\{[^}]*position:sticky/.test(narrowMap), '영역 이름은 넘기는 동안 위에 붙는다');
const stMin = +(/#mapGrid \.st\{[^}]*min-height:(\d+)px/.exec(narrowMap) || [0, 0])[1];
const cmpMin = +(/#mapGrid \.st\.cmp\{[^}]*min-height:(\d+)px/.exec(narrowMap) || [0, 0])[1];
ok(stMin >= 40 && cmpMin >= 38, `목록의 단원 칩 높이 ${stMin}px, 선택과목 칩 ${cmpMin}px`);
ok(/const listMode = \(\) => !!\(window\.matchMedia && window\.matchMedia\('\(max-width:900px\)'\)\.matches\)/.test(html), '스크립트의 목록 모드 기준도 900px');

// ---------- 6) CSS: 좁은 화면 단원 화면의 차례 ----------
ok(narrowUnit.length > 0 && /#briefWrap, #brief\{display:contents\}/.test(narrowUnit), '≤900px: 단원 화면 상자를 풀어 차례를 다시 놓는다');
const ord = s => +((new RegExp(s.replace(/[.#>]/g, m => '\\' + m) + '\\{order:(\\d)').exec(narrowUnit) || [0, 0])[1]);
ok(ord('.pTop') === 1 && ord('#lineage') === 2 && ord('.uNav') === 3 && ord('#uPanes') === 4, '차례: 제목 → 연계 요약 → 탭 → 내용');
ok(/body:not\(\.lnOpen\):not\(\.railBig\) #cmapBox,[\s\S]*?#lnLegend\{display:none\}/.test(narrowUnit), '개념도와 연결 목록은 접어 둔다');
ok(/#lnMini\{display:block\}/.test(narrowUnit) && /\n#lnMini, \.pBack\{display:none\}/.test(css), '요약과 「← 지도」는 좁은 화면에서만 보인다');
ok(/\.uNav\{order:3; flex:none; margin:0 0 14px\}/.test(narrowUnit), '탭 줄 아래 간격 14px (setTab 이 맞추는 값과 같다)');

// ---------- 7) 연계 요약 ----------
let bad = 0, none = 0;
for (const u of U) {
  B.renderLineage(u);
  const h = els.lnMini.innerHTML;
  const chips = (h.match(/onclick="select\('/g) || []).length;
  if (chips !== u.prev.length + u.next.length) bad++;
  if (!/class="lmMore" onclick="toggleRail\(\)"/.test(h) || !/class="lmBig" onclick="setBig\(true\)"/.test(h)) bad++;
  const more = u.related.length + B.insightsOf(u.id).length;
  if (more > 0 !== /다른 연결 \d+개/.test(h)) bad++;
  if (more > 0 && !h.includes(`다른 연결 ${more}개`)) bad++;
  const total = u.prev.length + u.next.length + more;
  if (!total) { none++; if (!/class="lmNone"/.test(h)) bad++; }
}
ok(bad === 0, `108단원 요약: 앞뒤 단원 칩 수, 펴기·크게 단추, 다른 연결 수가 맞지 않는 단원 ${bad}개 (연계가 없는 단원 ${none}개)`);
const u0 = U.find(u => u.prev.length && u.next.length);
B.select(u0.id);   // 펴고 접을 때는 지금 고른 단원의 요약을 다시 그린다
ok(B.lnOpen === false && /aria-expanded="false">▾ 개념도와 연결 설명 보기/.test(els.lnMini.innerHTML), '처음에는 접혀 있다');
B.toggleRail();
ok(B.lnOpen === true && ctx.document.body.classList.contains('lnOpen') && /aria-expanded="true">▴ 개념도 접기/.test(els.lnMini.innerHTML), '누르면 펴지고 단추 글자가 바뀐다');
B.toggleRail();
ok(B.lnOpen === false && !ctx.document.body.classList.contains('lnOpen'), '다시 누르면 접힌다');
B.renderPanel(u0);
ok(/<button class="pBack" onclick="clearSel\(\)" aria-label="지도로 돌아가기">← 지도<\/button>/.test(els.brief.innerHTML), '제목 줄에 「← 지도」 단추');

// 개념도 「크게」: 좁은 화면에서는 단원을 떠날 때 풀린다
const body = ctx.document.body;
body.classList.add('railBig'); B.LS.set('railBig', true);
B.leaveBig();
ok(body.classList.contains('railBig'), '넓은 화면: 「크게」를 기억해 둔다');
ctx.window.matchMedia = () => ({ matches: true });
B.leaveBig();
ok(!body.classList.contains('railBig') && B.LS.get('railBig', true) === false, '좁은 화면: 단원을 떠나면 「크게」가 풀린다');
ctx.window.matchMedia = () => ({ matches: false });
ok(/LS\.get\('railBig', false\) && !listMode\(\)/.test(html), '좁은 화면은 기억해 둔 「크게」로 시작하지 않는다');

// ---------- 8) CSS: 휴대폰(≤640px) ----------
ok(phone.length > 0, '≤640px 규칙 묶음이 있다');
{ // 첫 화면은 글의 차례 그대로 보인다 (order 로 다시 놓지 않는다)
  B.renderHub();
  const h = els.hubBody.innerHTML, at = ['class="hubHead"', 'class="hubCards"', '담당 학년으로 열기', 'class="hubExtra"', 'class="q3"', 'class="nums"', 'class="hubSec"', 'class="hubFoot"'].map(s => h.indexOf(s));
  ok(at.every((v, i) => v >= 0 && (!i || v > at[i - 1])), '첫 화면 차례: 제목 → 영역 카드 → 담당 학년 → 바로가기 → 세 질문 → 숫자 → 설명 → 링크');
  ok(!/\.(hubHead|hubCards|q3|hubExtra|nums)[^{}]*\{[^}]*order:\d/.test(phone), '휴대폰에서도 첫 화면의 차례를 바꾸지 않는다');
}
const px = (re) => +((re.exec(phone) || [0, 0])[1]);
const sizes = {
  '머리글 단추': px(/header \.hbtn\{min-width:\d+px; min-height:(\d+)px/),
  '검색 칸': px(/#q\{[^}]*min-height:(\d+)px/),
  '범위 선택 상자': px(/\.fsel select\{height:(\d+)px/),
  '탭': px(/\.uTabs button\{[^}]*min-height:(\d+)px/),
  '구역 목차': px(/\.uToc button\{min-height:(\d+)px/),
  '문항 단추': px(/\.qtools button, \.scBtn, \.lvtabs button\{min-height:(\d+)px/),
  '검색 결과 줄': px(/\.sU, \.sHit, \.sMore\{min-height:(\d+)px/),
  '첫 화면 바로가기': px(/\.hubExtra button\{min-height:(\d+)px/),
};
ok(Object.values(sizes).every(v => v >= 38), '휴대폰에서 누르는 자리 높이: ' + Object.entries(sizes).map(([k, v]) => `${k} ${v}px`).join(', '));
ok(/#q\{font-size:16px/.test(phone), '검색 칸 글자 16px (아이폰이 입력할 때 화면을 키우지 않게)');
ok(!/#lineage\{padding:10px 12px 14px\}/.test(phone), '휴대폰용 개념도 안쪽 여백 규칙이 요약 줄과 어긋나지 않는다');

// 방문자 배지: 통계 칩 규칙이 배지 안쪽까지 잡지 않는다
ok(/\.nums > span\{/.test(css) && !/\.nums span\{/.test(css), '통계 칩 테두리는 바로 아래 칩에만');
ok(/\.visit \.cell\{min-height:0/.test(css), '방문자 배지가 지도 칸(.cell)의 최소 높이를 물려받지 않는다');

done();
