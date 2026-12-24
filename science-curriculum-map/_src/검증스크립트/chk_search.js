// 검색 — 색인이 단원 화면과 어긋나지 않는지, 결과 순서와 목록이 말한 대로 나오는지
const { boot, reporter } = require('./harness');
const { B, ctx, els, html } = boot(
  'DATA,byId,AREA_BY,ITEMS,SKIND,SGRP,S_EXAMPLES,S_MAX,unitPanes,searchIndex,searchRun,searchGroups,sSnip,sMark,sRx,sNorm,' +
  'renderSearch,searchInput,setGrp,sWiden,openHit,' +
  'get uTab(){return uTab},get selected(){return selected},get sOpts(){return sOpts},get sFirst(){return sFirst},get sGrp(){return sGrp}'
);
const { ok, done } = reporter();
const U = B.DATA.units;
const norm = B.sNorm;
// 화면에 찍히는 글자만: 태그를 걷고 esc() 가 바꾼 글자를 되돌린다
const plain = h => String(h).replace(/<\/?[a-zA-Z][^>]*>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&');

const IDX = B.searchIndex();
const by = {};
for (const e of IDX) by[e.k] = (by[e.k] || 0) + 1;

// 1) 색인에 들어간 양이 데이터와 같은가
const sum = f => U.reduce((s, u) => s + f(u), 0);
const it = u => B.ITEMS[u.id] || {};
const want = {
  title: U.length,
  std: sum(u => u.standards.length),
  hae: sum(u => u.haeseol.length),
  gor: sum(u => u.goryeo.length),
  tamgu: sum(u => u.tamgu.length),
  mis: sum(u => it(u).diag ? it(u).diag.items.filter(q => q.miscon).length : 0),
  diag: sum(u => it(u).diag ? it(u).diag.items.length : 0),
  form: sum(u => it(u).form ? it(u).form.items.length : 0),
  hook: sum(u => (B.DATA.hooks[u.id] || {}).question ? 1 : 0),
  real: sum(u => (B.DATA.reallife[u.id] || []).length),
  self: sum(u => ((B.DATA.selfcheck[u.id] || {}).items || []).length),
  con: sum(u => B.DATA.concepts[u.id].items.length),
};
const off = Object.keys(want).filter(k => by[k] !== want[k]);
ok(off.length === 0, `색인 ${IDX.length}줄 — 단원 ${by.title}, 성취기준 ${by.std}, 해설 ${by.hae}, 고려사항 ${by.gor}, 탐구 ${by.tamgu}, 오개념 ${by.mis}, ` +
  `도입 발문 ${by.hook}, 실생활 ${by.real}, 문항 ${by.diag + by.form}, 자가 점검 ${by.self}` + (off.length ? ` ← 데이터와 다름: ${off.join(',')}` : ''));
const limUnits = U.filter(u => (u.limits || []).length || (u.focus || []).length || (u.guide || []).length).length;
const limHave = new Set(IDX.filter(e => ['lim', 'foc', 'gui'].includes(e.k)).map(e => e.u)).size;
ok(limUnits === limHave, `범위·중점·유의점이 있는 ${limUnits}단원이 모두 색인에 있음 (${limHave})`);

// 2) 종류마다 탭·묶음이 맞는 이름인가
const tabs = ['prep', 'doc', 'eval'], grps = B.SGRP.map(g => g.id);
const badKind = Object.entries(B.SKIND).filter(([k, v]) => !tabs.includes(v.tab) || !grps.includes(v.grp) || (k !== 'title' && !/^sec-[a-z]+$/.test(v.sec)));
ok(badKind.length === 0, `종류 ${Object.keys(B.SKIND).length}개의 탭·구역·묶음 이름이 모두 유효`);

// 3) 가장 중요한 대조: 색인 한 줄마다 그 단원의 그 탭에 그 구역이 실제로 있고, 그 글이 그 구역에 찍히는가
//    (색인과 화면이 따로 놀면 검색 결과를 눌러도 엉뚱한 곳에 간다)
let noSec = 0, noText = 0, noKey = 0;
const miss = [];
const secText = {};
for (const u of U) {
  const P = B.unitPanes(u, B.AREA_BY[u.area]);
  for (const t of tabs) for (const s of P[t]) secText[u.id + '|' + t + '|' + s.id] = norm(plain(s.html));
}
for (const e of IDX) {
  const K = B.SKIND[e.k];
  if (e.k === 'title') continue;
  const txt = secText[e.u + '|' + K.tab + '|' + K.sec];
  if (txt === undefined) { noSec++; if (miss.length < 3) miss.push(`${e.u} ${e.k} → ${K.tab}/${K.sec} 없음`); continue; }
  for (const p of e.p) {
    if (!txt.includes(norm(p.t))) { noText++; if (miss.length < 3) miss.push(`${e.u} ${e.k} 글 없음: ${p.t.slice(0, 30)}`); }
    if (!txt.includes(norm(p.t).slice(0, 28))) noKey++;
  }
  if (e.code && !txt.includes(norm(e.code))) { noText++; if (miss.length < 3) miss.push(`${e.u} ${e.k} 코드 없음: ${e.code}`); }
}
ok(noSec === 0, `색인이 가리키는 구역이 화면에 없는 줄 ${noSec}개` + (noSec ? ' — ' + miss.join(' / ') : ''));
ok(noText === 0, `색인의 글이 그 구역에 찍히지 않는 줄 ${noText}개` + (noText ? ' — ' + miss.join(' / ') : ''));
ok(noKey === 0, `도착한 자리를 다시 찾는 열쇠(앞 28자)가 구역에 없는 줄 ${noKey}개`);

// 4) 찾는 방식
const run = q => { const r = B.searchRun(q); return r ? { r, g: B.searchGroups(r, 'all') } : null; };
ok(B.searchRun('') === null && B.searchRun('   ') === null, '빈 검색어는 결과 없음(null)');
ok(run('zzzqqq').r.hits.length === 0, '없는 말은 0곳');
{
  const a = run('빛의 반사'), b = run('빛의반사');
  ok(a.r.hits.length > 0 && b.r.hits.length > 0, `띄어쓰기를 달리해도 찾음: 「빛의 반사」 ${a.r.hits.length}곳, 「빛의반사」 ${b.r.hits.length}곳`);
  const { r } = run('빛 굴절');
  const bad = r.hits.filter(e => !r.toks.every(t => e.n.includes(t) || e.c.includes(t)) || !r.toks.some(t => e.n.includes(t)));
  ok(r.hits.length > 0 && bad.length === 0, `띄어 쓴 낱말은 모두 들어간 줄만: 「빛 굴절」 ${r.hits.length}곳, 어긋난 줄 ${bad.length}개`);
}
{
  // 단원 이름, 학년, 구역 이름으로 좁히기
  const a = run('중2 전기');
  ok(a.r.hits.length > 0 && a.r.hits.every(e => B.byId[e.u].year === '중2'), `「중2 전기」 ${a.r.hits.length}곳이 모두 중2 단원`);
  const b = run('광합성 오개념');
  // 오개념 구역의 줄이거나, 글에 「오개념」이라는 말이 직접 나오는 줄(도입 발문의 설명 등)이어야 한다
  const only = b.r.hits.filter(e => e.k === 'mis' || e.n.includes('오개념'));
  ok(b.r.hits.length > 0 && only.length === b.r.hits.length && b.r.hits.some(e => e.k === 'mis'),
    `「광합성 오개념」 ${b.r.hits.length}곳 — 오개념 구역 ${b.r.hits.filter(e => e.k === 'mis').length}곳`);
  const c = run('빛');
  const titleOnly = c.r.hits.filter(e => !e.n.includes('빛'));
  ok(titleOnly.length === 0, `단원 이름만 걸리고 글에는 없는 줄은 넣지 않음 (「빛」 ${c.r.hits.length}곳 중 ${titleOnly.length}개)`);
}

// 5) 순서: 단원 이름 > 성취기준 > 나머지
const top = q => run(q).g.units[0].u.id;
ok(top('빛과 파동') === 'm13-10', `「빛과 파동」 첫 단원 = ${top('빛과 파동')}`);
ok(top('9과10') === 'm13-10', `성취기준 코드 「9과10」 첫 단원 = ${top('9과10')}`);
ok(top('4과01-03') === 'e34-01', `「4과01-03」 첫 단원 = ${top('4과01-03')} (그 성취기준이 있는 단원)`);
ok(top('밀도') === 'm13-08', `「밀도」 첫 단원 = ${top('밀도')} (점수가 같으면 배우는 순서)`);
ok(top('중2 전기') === 'm13-14', `「중2 전기」 첫 단원 = ${top('중2 전기')}`);
{
  const g = run('광합성').g;
  const sorted = g.units.every((x, i) => i === 0 || g.units[i - 1].score > x.score || (g.units[i - 1].score === x.score && g.units[i - 1].ui < x.ui));
  ok(sorted, `「광합성」 ${g.units.length}단원이 점수, 그다음 배우는 순서로 정렬됨`);
}
ok(B.S_EXAMPLES.every(q => run(q).r.hits.length > 0), `검색창 예시 ${B.S_EXAMPLES.length}개가 모두 결과를 냄: ` + B.S_EXAMPLES.map(q => `${q} ${run(q).r.hits.length}`).join(', '));

// 6) 예전 검색(단원 이름과 성취기준만)에서 찾던 것은 여전히 찾는가
{
  let lost = 0;
  for (const q of ['빛', '4과01', '밀도', '전기', '지진', '광합성', '세포', '12물리']) {
    const old = U.filter(u => norm(u.title + u.standards.map(s => s.code + s.text).join('')).includes(norm(q))).map(u => u.id);
    const now = new Set(run(q).r.hits.map(e => e.u));
    lost += old.filter(id => !now.has(id)).length;
  }
  ok(lost === 0, `예전 검색이 찾던 단원 가운데 놓친 것 ${lost}개`);
}

// 7) 한 줄 보여 주기: 길이, 칠하기, 태그가 새지 않는지
{
  let long = 0, noMark = 0, leak = 0, n = 0;
  for (const q of ['밀도', '빛 굴절', '저울', '9과10', '광합성']) {
    const { r } = run(q);
    for (const e of r.hits) {
      const s = B.sSnip(e, r.toks);
      n++;
      const text = plain(s.html);
      if (text.length > B.S_MAX + 40) long++;
      if (!/<mark>/.test(s.html) && r.toks.some(t => e.n.includes(t)) && !r.toks.some(t => norm(e.code).includes(t))) {
        // 낱말이 덩이 사이에 걸쳐 있을 때만 못 칠한다
        if (e.p.some(p => r.toks.some(t => norm(p.t).includes(t)))) noMark++;
      }
      if (/<(?!\/?(mark|i|em)>|span class="sLead">|\/span>)[a-zA-Z\/]/.test(s.html)) leak++;
    }
  }
  ok(long === 0 && noMark === 0 && leak === 0, `한 줄 요약 ${n}개 — 너무 긴 것 ${long}, 칠하지 못한 것 ${noMark}, 태그가 샌 것 ${leak}`);
  ok(B.sMark('빛의 반사와 굴절', [B.sRx('빛의반사')]) === '<mark>빛의 반사</mark>와 굴절', '띄어쓰기가 달라도 찾은 낱말을 칠함');
  ok(B.sMark('a < b 이면', [B.sRx('이면')]) === 'a &lt; b <mark>이면</mark>', '수식의 < 는 글자로 찍힘');
}

// 8) 결과 목록 그리기와 누르기
{
  els.q.value = '굴절';
  B.searchInput();
  const h = els.sPanel.innerHTML;
  const nOpt = (h.match(/role="option"/g) || []).length;
  ok(nOpt > 0 && nOpt === B.sOpts.length, `결과 목록 ${nOpt}줄이 누를 곳 ${B.sOpts.length}개와 같음`);
  ok(/class="sGrp"/.test(h) && B.SGRP.every(g => h.includes(`setGrp('${g.id}')`)), `묶음 고르기 ${B.SGRP.length}개(${B.SGRP.map(g => g.name).join(', ')})가 목록 위에 있음`);
  const badTo = B.sOpts.filter(o => !B.byId[o.u] || !tabs.includes(o.tab) || (o.sec && secText[o.u + '|' + o.tab + '|' + o.sec] === undefined));
  ok(badTo.length === 0, `누를 곳이 가리키는 단원·탭·구역이 모두 실제로 있음 (어긋남 ${badTo.length})`);
  // 종류가 여러 가지면 먼저 보이는 세 줄에 한 종류만 나오지 않는다
  const g0 = run('광합성').g.units[0];
  const nKinds = new Set(g0.es.filter(y => y.e.k !== 'title').map(y => y.e.k)).size;
  els.q.value = '광합성'; B.searchInput();
  const first = els.sPanel.innerHTML.split('class="sUnit"')[1] || '';
  const kindsShown = new Set((first.match(/class="sK g-[a-z]+">[^<]+/g) || []).map(x => x.replace(/.*>/, '')));
  ok(nKinds >= 3 && kindsShown.size === 3, `첫 단원(${g0.u.title}, 종류 ${nKinds}가지)에서 먼저 보이는 세 줄의 종류가 서로 다름: ${[...kindsShown].join(', ')}`);

  // 누르면 그 단원, 그 탭
  els.q.value = '굴절 문항'; B.searchInput();
  const i = B.sOpts.findIndex(o => o.sec === 'sec-form' || o.sec === 'sec-q');
  const to = B.sOpts[i];
  B.openHit(i);
  ok(i >= 0 && B.selected === to.u && B.uTab === 'eval', `문항 결과를 누르면 ${to && to.u} 단원의 「평가와 문항」 탭이 열림 (탭=${B.uTab})`);
  ok(els.sPanel.hidden === true, '결과를 누르면 목록이 닫힘');

  // 묶음을 고르면 그 묶음만
  els.q.value = '밀도'; B.searchInput(); B.setGrp('mis');
  const onlyMis = B.sOpts.every(o => !o.sec || o.sec === 'sec-mis');
  ok(onlyMis && B.sOpts.length > 0, `「오개념」 묶음을 고르면 오개념 줄만 남음 (${B.sOpts.length}줄)`);
  els.q.value = 'zzzqqq'; B.searchInput();
  ok(B.sGrp === 'all' && /찾는 말이 들어간 곳이 없습니다/.test(els.sPanel.innerHTML), '결과가 없으면 안내가 나오고 묶음은 전체로 돌아감');
  els.q.value = ''; B.searchInput();
  ok(/이렇게 찾아보세요/.test(els.sPanel.innerHTML) && B.S_EXAMPLES.every(x => els.sPanel.innerHTML.includes(x)), '검색어가 비면 예시가 나옴');
}

// 9) 화면 틀: 검색창은 어느 화면에나, 휴대폰 단원 화면에는 🔍 단추
ok(!/body\.v-hub \.hSearch[^{]*\{display:none/.test(html), '첫 화면에서 검색창을 감추지 않음');
ok(/id="findBtn"/.test(html) && /body\.v-focus:not\(\.sShow\) \.hSearch\{display:none\}/.test(html), '휴대폰 단원 화면: 🔍 단추로 검색 줄을 펴고 접음');
ok(/id="sPanel" role="listbox"/.test(html) && /role="combobox"/.test(html), '검색창과 결과 목록에 접근성 역할이 붙어 있음');

done();
