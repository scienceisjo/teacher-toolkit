// 단원 화면 — 탭 3개(수업 준비 / 교육과정 원문 / 평가와 문항)와 구역 목차
const { boot, reporter } = require('./harness');
const { B, ctx, els, html } = boot(
  'DATA,byId,AREA_BY,LEVELS,UTABS,unitPanes,unitHtml,renderPanel,select,setTab,applyHash,copyLink,' +
  'get uTab(){return uTab},get selected(){return selected}'
);
const { ok, done } = reporter();
const U = B.DATA.units;
const TABS = B.UTABS.map(t => t.id);

// 1) 탭 이름과 순서
ok(B.UTABS.map(t => t.name).join('|') === '수업 준비|교육과정 원문|평가와 문항', `탭 3개: ${B.UTABS.map(t => t.name).join(' / ')}`);

// 2) 옛 「간단히/자세히」 흔적이 남지 않았는가
ok(!/setMode\(|class="modeTog"|d-only|renderSimple|briefSimple/.test(html), '「간단히/자세히」 전환 코드 없음');

// 3) 모든 단원: 탭마다 구역이 있고, 구역 id가 겹치지 않고, 반쪽 카드는 둘씩 짝이 맞는다
let empty = 0, dup = 0, badId = 0, noToc = 0, lone = 0, nSec = 0;
for (const u of U) {
  const P = B.unitPanes(u, B.AREA_BY[u.area]);
  const ids = [];
  for (const t of TABS) {
    const secs = P[t] || [];
    if (!secs.length) empty++;
    for (const s of secs) {
      ids.push(s.id); nSec++;
      if (!/^sec-[a-z]+$/.test(s.id)) badId++;
      if (!s.toc || !s.html) noToc++;
    }
    for (let i = 0; i < secs.length; i++) {
      if (!secs[i].half) continue;
      if (secs[i + 1] && secs[i + 1].half) i++; else lone++;
    }
  }
  if (new Set(ids).size !== ids.length) dup++;
}
ok(empty === 0, `구역이 하나도 없는 탭 ${empty}개`);
ok(dup === 0, `구역 id가 겹치는 단원 ${dup}개`);
ok(badId === 0 && noToc === 0, `id·목차 이름·본문이 빠진 구역 ${badId + noToc}개 (전체 ${nSec}구역)`);
ok(lone === 0, `짝 없이 반쪽으로 남은 카드 ${lone}개`);

// 4) 화면에 찍힌 목차가 본문 구역과 순서까지 같은가 + 탭 사이 링크가 실제 구역을 가리키는가
let tocBad = 0, dangling = 0, links = 0;
for (const u of U) {
  B.renderPanel(u);
  const h = els.brief.innerHTML;
  for (const t of TABS) {
    const nav = (h.match(new RegExp(`<nav class="uToc" data-tab="${t}"[^>]*>([\\s\\S]*?)</nav>`)) || ['', ''])[1];
    const pane = (h.split(`id="upane-${t}"`)[1] || '').split('<div class="uPane"')[0];
    const a = [...nav.matchAll(/data-sec="([^"]+)"/g)].map(m => m[1]);
    const b = [...pane.matchAll(/<section class="uSec[^"]*" id="([^"]+)"/g)].map(m => m[1]);
    if (!a.length || a.join() !== b.join()) tocBad++;
  }
  for (const m of h.matchAll(/goSec\('(\w+)','([\w-]+)'\)/g)) {
    links++;
    const pane = (h.split(`id="upane-${m[1]}"`)[1] || '').split('<div class="uPane"')[0];
    if (!pane.includes(`id="${m[2]}"`)) dangling++;
  }
}
ok(tocBad === 0, `목차와 본문 구역이 어긋난 탭 ${tocBad}개 (${U.length}단원 × 3탭)`);
ok(dangling === 0, `갈 곳이 없는 탭 사이 링크 ${dangling}개 (전체 ${links}개)`);

// 5) 주소와 탭 — #u=단원id&t=탭
const pushed = [], replaced = [];
ctx.history.pushState = (a, b, hash) => { pushed.push(hash); ctx.location.hash = hash; };
ctx.history.replaceState = (a, b, hash) => { replaced.push(hash); ctx.location.hash = hash; };
B.select('m13-10', 'eval');
ok(pushed[pushed.length - 1] === '#u=m13-10&t=eval' && B.uTab === 'eval', `탭을 지정해 열면 주소에 탭이 붙음 (${pushed[pushed.length - 1]})`);
const hv = els.brief.innerHTML;
ok(/id="upane-eval"[^>]*role="tabpanel"[^>]*>/.test(hv) && !/id="upane-eval"[^>]* hidden>/.test(hv) && /id="upane-prep"[^>]* hidden>/.test(hv),
   '지정한 탭만 보이고 나머지는 접힘');
B.select('m13-08');
ok(pushed[pushed.length - 1] === '#u=m13-08&t=eval', `다른 단원으로 옮겨도 보던 탭 유지 (${pushed[pushed.length - 1]})`);
const nPush = pushed.length;
B.setTab('prep');
ok(replaced[replaced.length - 1] === '#u=m13-08' && pushed.length === nPush, '탭 전환은 뒤로 가기에 쌓이지 않고 주소만 바뀜');
B.select('m13-08', 'zzz');
ok(B.uTab === 'prep', '모르는 탭 이름은 첫 탭으로');
ctx.location.hash = '#u=m13-10&t=doc'; B.applyHash();
ok(B.selected === 'm13-10' && B.uTab === 'doc', '주소의 탭(&t=doc)으로 바로 열림');
ctx.location.hash = '#u=m13-10'; B.applyHash();
ok(B.uTab === 'prep', '탭이 없는 주소는 첫 탭으로 열림');

// 5-2) 주소 #map 은 지도로 열려야 한다
// (정규식의 \b 자리에 백스페이스 글자가 들어가 있어서, #map 으로 들어오거나 뒤로 가면 첫 화면이 떴었다)
ctx.location.hash = '#map'; B.applyHash();
ok(ctx.document.body.classList.contains('v-map') && !ctx.document.body.classList.contains('v-hub'), '주소 #map 은 지도 화면으로 열림');
ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(html), '빌드 결과에 보이지 않는 제어 문자 없음');

// 6) 성취수준은 평가와 문항 탭에 한 번만, 보통 수준(C)을 펴 둔 채로
const lvU = U.find(u => B.LEVELS[u.id] && B.LEVELS[u.id].area && B.LEVELS[u.id].area.C);
const lh = B.unitHtml(lvU, B.AREA_BY[lvU.area]);
ok(/class="lvtab on" data-lv="C"/.test(lh) && /class="lvpane" data-lv="C">/.test(lh) && /class="lvpane" data-lv="A" hidden>/.test(lh),
   '성취수준이 C를 펴 둔 채로 열림');
ok((lh.match(/class="lvtabs"/g) || []).length === 1 && !/이 정도면 도달/.test(lh), '도달 기준(C) 카드가 성취수준과 따로 겹쳐 나오지 않음');
ok(/goSec\('eval','sec-lv'\)/.test(lh), '수업 준비의 전체 그림에서 성취수준으로 가는 링크');

// 7) 인쇄는 지금 보는 탭만
ok(/\.uTabs button:not\(\.on\)\{display:none\}/.test(html) && /\.uPane\[hidden\]\{display:none\}/.test(html), '인쇄 규칙: 보이는 탭만');

done();
