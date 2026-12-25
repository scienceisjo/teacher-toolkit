const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.env.SCM_APP || require('path').join(__dirname,'..','..','index.html'),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const mk=()=>({innerHTML:'',style:{setProperty(){}},dataset:{},hidden:false,checked:false,
 classList:{_s:new Set(),add(x){this._s.add(x)},remove(x){this._s.delete(x)},toggle(x,f){f?this._s.add(x):this._s.delete(x)},contains(x){return this._s.has(x)}},
 querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},setAttribute(){},
 getBoundingClientRect:()=>({top:0,left:0,width:390,height:120,bottom:120,right:390}),scrollIntoView(){},appendChild(){},closest:()=>null,contains:()=>false});
const els={};
const ctx={console,setTimeout:()=>{},clearTimeout:()=>{},requestAnimationFrame:()=>{},
 localStorage:{_d:{},getItem(k){return this._d[k]??null},setItem(k,v){this._d[k]=v},removeItem(k){delete this._d[k]}},
 location:{hash:'',href:'x'},history:{replaceState(){},pushState(){},back(){}},matchMedia:()=>({matches:false,addEventListener(){}}),
 document:{getElementById:id=>els[id]||(els[id]=mk()),querySelector:()=>mk(),querySelectorAll:()=>[],body:mk(),addEventListener(){},createElement:mk},
 window:{addEventListener(){},innerWidth:1400},navigator:{clipboard:{writeText:()=>Promise.resolve()}}};
ctx.window=Object.assign(ctx.window,ctx);vm.createContext(ctx);
vm.runInContext(js+';globalThis.__B={DATA,byId,ITEMS,LEVELS,preCheck,renderHub,linkInfo,openTip,closeTip,LS};',ctx);
const B=ctx.__B; let fail=0; const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)fail++};

B.renderHub(); const hub=els.hubBody.innerHTML;
ok(/얘들이 어디까지 배우고 왔지/.test(hub)&&/나중에 뭐랑 이어지지/.test(hub)&&/어디까지 가르치고, 어디까지 평가하지/.test(hub),'허브에 세 질문 노출');
ok((hub.match(/class="q3i"/g)||[]).length===3,'질문 카드 3장');

// 수업 전 확인: 거짓 첫 줄 사라졌는가
let lie=0, withFrom=0, noLimit=0, labeled=0, introBad=0, broken=0;
for(const u of B.DATA.units){
  const c=B.preCheck(u), first=c.match(/<li>(.*?)<\/li>/)[1];
  const it=B.ITEMS[u.id];
  const from=it&&it.diag&&it.diag.from, intro=from&&/^첫 도입/.test(from);   // 「첫 도입 단원 …」은 근거 단원이 아니라 안내문
  if(!u.prev.length && from && !intro){ withFrom++; if(/처음 배우는 단원/.test(first)) lie++; }
  if(!u.prev.length && intro && !/처음 배우는 단원/.test(first)) introBad++;
  if(/&lt;|진단합니다을/.test(c)) broken++;
  if(!/여기까지만/.test(c)) noLimit++;
  if(u.prev.length){ const li=B.linkInfo(u.id,u.prev[0]); if(li&&li.label&&first.includes(li.label)) labeled++; }
}
ok(lie===0,`거짓 "처음 배우는 단원" 표기 0건 (선수 미표기인데 근거 단원 있는 곳 ${withFrom}개)`);
ok(noLimit===0,`"여기까지만" 줄이 빠지는 단원 ${noLimit}개 (수정 전 47개)`);
ok(introBad===0,`첫 도입 단원인데 첫 줄이 다르게 나오는 단원 ${introBad}개 (수정 전 20개)`);
ok(broken===0,`수업 전 확인에 태그가 글자로 찍히거나 문장이 깨진 단원 ${broken}개 (수정 전 20개)`);
ok(labeled>=70,`선수 줄에 "무엇이 넘어오는지" 라벨 표기 ${labeled}단원`);

// 복구된 연계
// 파서가 놓쳤던 복구분이 최소 기준. 전공 검토로 연결이 더 붙을 수 있으므로 '이상'으로 본다.
for(const [uid,n] of [['화학-01',5],['전자-03',1]]){
  const u=B.byId[uid], tot=(u.prev||[]).length+(u.next||[]).length;
  ok(tot>=n,`${uid} 연계 ${tot}개 (복구 최소 ${n} 이상)`);
}
ok(B.byId['m13-11'].next.includes('화학-01'),'역방향 대칭(물질의 구성 → 화학의 언어)');
// E칸 오염
const dirty=Object.values(B.LEVELS).flatMap(x=>Object.values(x.codes||{})).flatMap(v=>Object.values(v)).filter(t=>/\(\d+\)\s*[가-힣]/.test(t.slice(-30)));
ok(dirty.length===0,`성취수준에 다음 단원 제목 딸림 ${dirty.length}건 (수정 전 26건)`);
// 팝업
ok(/id="tipView"/.test(html)&&!/setTimeout\(openTip/.test(html),'사용법 창은 있고, 첫 방문에 저절로 뜨지 않는다');
B.openTip(); ok(els.tipView.classList.contains('open')&&(els.tipAreas.innerHTML.match(/startTour/g)||[]).length===4,'사용법 창에 영역 안내 단추 4개');
B.closeTip(); ok(!els.tipView.classList.contains('open'),'사용법 창 닫기');
console.log(fail?`\n=== ${fail}건 실패 ===`:'\n=== 전체 통과 ===');process.exit(fail?1:0);
