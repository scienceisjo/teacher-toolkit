// 이번에 추가한 UI 5건 + 데이터 복원 검증
const fs=require('fs'), vm=require('vm');
const html=fs.readFileSync(process.env.SCM_APP || require('path').join(__dirname,'..','..','index.html'),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const RECT={top:0,left:0,width:390,height:120,bottom:120,right:390};
const mk=()=>({innerHTML:'',style:{setProperty(k,v){this[k]=v}},dataset:{},hidden:false,
  classList:{_s:new Set(),add(x){this._s.add(x)},remove(x){this._s.delete(x)},
    toggle(x,f){f===undefined?(this._s.has(x)?this._s.delete(x):this._s.add(x)):(f?this._s.add(x):this._s.delete(x))},
    contains(x){return this._s.has(x)}},
  querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},setAttribute(){},
  getBoundingClientRect:()=>RECT,scrollIntoView(){},focus(){},appendChild(){},closest:()=>null,contains:()=>false});
const els={};
const ctx={console,setTimeout:(f)=>f&&f(),clearTimeout:()=>{},requestAnimationFrame:(f)=>f&&f(),
  localStorage:{_d:{},getItem(k){return this._d[k]??null},setItem(k,v){this._d[k]=v},removeItem(k){delete this._d[k]}},
  location:{hash:'',href:'x'},history:{replaceState(){},pushState(){},back(){}},
  matchMedia:()=>({matches:false,addEventListener(){}}),
  document:{getElementById:id=>els[id]||(els[id]=mk()),querySelector:()=>mk(),querySelectorAll:()=>[],
    body:mk(),addEventListener(){},createElement:mk},
  window:{addEventListener(){},innerWidth:1400},navigator:{clipboard:{writeText:()=>Promise.resolve()}}};
ctx.window=Object.assign(ctx.window,ctx); vm.createContext(ctx);
vm.runInContext(js+`
;globalThis.__B={DATA,byId,LEVELS,LINKS,renderLineage,renderPanel,briefSimple,AREA_BY,
  setRail,syncStick,jump,select,ITEMS,insightsOf,linkInfo,
  get EDGES(){return EDGES}, get railW(){return railW}};`,ctx);
const B=ctx.__B;
let fail=0; const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m); if(!c)fail++;};

// ① 낱글자 띄어쓰기 복원
const all=JSON.stringify(B.LEVELS);
ok(!/전 환 되 는|다 양 한|파 악 하 고|메 커 니 즘/.test(all),'성취수준 낱글자 벌어짐 제거');
const t=B.LEVELS['h2-02'].area.A['지식·이해'];
ok(t.includes('에너지로 전환되는 원리를 파악하고'),'문제의 문장 복원 확인');

// ② 한눈에 = 문장 목록
const u=B.byId['h2-02'];
const s=B.briefSimple(u,B.AREA_BY[u.area]);
const li=(s.match(/<li>/g)||[]).length;
ok(s.includes('bigList')&&li>=4,`한눈에 목록화 (문장 ${li}개)`);
ok(s.includes('성취수준 <b>A(지식·이해)</b>'),'출처·수준 표기 추가');
// 4연속 낱글자는 정상 한국어에도 흔해('면 몇 분 만') 오탐이 난다.
// 실제 문제였던 것은 PDF에서 온 벌어진 글자와 글꼴에 없는 문자이므로 그것만 본다.
const bigTxt=(s.match(/<ul class="bigList">([\s\S]*?)<\/ul>/)||['',''])[1].replace(/<[^>]+>/g,' ');
ok(bigTxt.length>50 && !/⋅|･|[가-힣] [가-힣] [가-힣] [가-힣] [가-힣] [가-힣]/.test(bigTxt),
   `한눈에 목록에 PDF 벌어짐·깨진 문자 없음 (${bigTxt.trim().length}자 검사)`);

// ③ 연결선 클릭 정보 — 전 단원 순회
let noWhy=0, tot=0, maxE=0, sample=null;
for(const x of B.DATA.units){
  B.renderLineage(x);
  const n=B.EDGES.length; maxE=Math.max(maxE,n);
  // 그림은 이제 전부를 그리지 않는다(층별 상한 2/2/1/1). 전수 일치는 chk_rail 이 목록으로 본다.
  // 여기서는 '그려진 선은 전부 설명을 갖는다'와 상한만 본다.
  tot+=n;
  if(n>6) noWhy++;
  for(const e of B.EDGES){ if(!e.why||!e.a||!e.b||!e.to||!B.byId[e.to]) noWhy++; }
  if(!sample&&n>=3&&B.EDGES.length>=2) sample=B.EDGES.slice(0,2).map(e=>`${e.kind}: ${e.a}→${e.b} | ${e.label}`);
}
ok(noWhy===0,`그려진 연결선 ${tot}개 전부 설명 보유 · 한 단원 최대 ${maxE}개 (상한 6)`);
console.log('   예시:',sample.join('  /  '));

// ④ 접기 / 비율
B.setRail(false); ok(ctx.document.body.classList.contains('railHid'),'개념도 접기 동작');
B.setRail(true);  ok(!ctx.document.body.classList.contains('railHid'),'개념도 펼치기 동작');
ok(ctx.localStorage.getItem('scm_railHid')==='false','접힘 상태 저장');
ok(/id="splitter"/.test(html)&&/col-resize/.test(html),'좌우 비율 드래그 핸들 존재');
ok(/#lineage\{[^}]*width:390px/.test(html)&&/applyRail/.test(html),'패널 폭 적용 경로 존재');

// ⑤ 섹션 점프 여백
els.brief=els.brief||mk();
B.syncStick();
ok(els.brief.style['--stick']==='134px',`고정헤더 여백 계산 (${els.brief.style['--stick']})`);
ok(/#brief section\[id\^="sec-"\]\{scroll-margin-top:var\(--stick/.test(html),'scroll-margin 규칙 존재');

// ⑥ 문항 수정 3건
const F=[['m13-21',2,'백색증'],['세포-03',2,'막 한쪽으로 능동수송'],['e34-13',2,'보이지 않음']];
for(const [uid,i,txt] of F){
  const q=B.ITEMS[uid].form.items[i];
  ok(JSON.stringify(q).includes(txt),`문항 수정 ${uid} F${i+1} — "${txt}"`);
}
ok(!/귓불이 분리형|귓불이 부착형/.test(JSON.stringify(B.ITEMS)),'폐기 소재(귓불 우열) 발문 제거');
ok(!/수소 이온을 막 사이 공간으로 옮겨 농도 기울기/.test(JSON.stringify(B.ITEMS)),'명반응 H+ 구획 오류 제거');
ok(!/보이지 않는 날은 '흐림'/.test(JSON.stringify(B.ITEMS)),"달 관찰 '흐림' 오기록 제거");

console.log(fail?`\n=== ${fail}건 실패 ===`:'\n=== 전체 통과 ===');
process.exit(fail?1:0);
