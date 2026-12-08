// 갈래 지점에서 선들이 충분히 벌어졌는지 — 108단원 전수
const { boot, reporter } = require('./harness');
const { B, els, ctx } = boot('DATA,byId,renderLineage', { svgCapture: true });
const { ok, done } = reporter();

// 베지어 위 한 점
const bez=(a,b,c,d,t)=>{const m=1-t;return m*m*m*a+3*m*m*t*b+3*m*t*t*c+t*t*t*d};

let sameStart=0, tooClose=0, worst={gap:1e9}, totBranch=0, checked=0, hits=0;
const MIN=14;   // 이 정도는 떨어져야 클릭이 갈린다(클릭영역 26의 절반 이상)
for(const u of B.DATA.units){
  B.renderLineage(u);
  const SVG = ctx.__SVG;
  const paths=[...SVG.matchAll(/<path class="ehit" data-e="(\d+)" d="M([\d.-]+),([\d.-]+) C([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)"/g)]
    .map(m=>({e:+m[1], p:[+m[2],+m[3],+m[4],+m[5],+m[6],+m[7],+m[8],+m[9]]}));
  hits+=paths.length;
  // 같은 시작점(y1이 같은 = 현재 칸에서 나가는 선)끼리 묶어 검사
  const grp={};
  for(const q of paths){ const k=q.p[1].toFixed(1); (grp[k]=grp[k]||[]).push(q); }
  for(const [y,g] of Object.entries(grp)){
    if(g.length<2) continue;
    totBranch++;
    // 시작점 x가 전부 같으면 한 점에서 갈라지는 것
    const xs=g.map(q=>q.p[0]);
    if(new Set(xs.map(v=>v.toFixed(1))).size===1) sameStart++;
    // 선을 따라가며 가장 가까워지는 거리
    for(let i=0;i<g.length;i++) for(let j=i+1;j<g.length;j++){
      let mind=1e9;
      for(let k=0;k<=10;k++){
        const t=k/10*0.35;   // 갈래 부근(앞쪽 35%)만 본다
        const A=g[i].p, Bp=g[j].p;
        const ax=bez(A[0],A[2],A[4],A[6],t), ay=bez(A[1],A[3],A[5],A[7],t);
        const bx=bez(Bp[0],Bp[2],Bp[4],Bp[6],t), by=bez(Bp[1],Bp[3],Bp[5],Bp[7],t);
        mind=Math.min(mind, Math.hypot(ax-bx, ay-by));
      }
      checked++;
      if(mind<MIN){ tooClose++; if(mind<worst.gap) worst={gap:+mind.toFixed(1), unit:u.title, n:g.length}; }
    }
  }
}
ok(sameStart===0, `한 점에서 갈라지는 갈래 ${sameStart}곳 (갈래 총 ${totBranch}곳)`);
ok(tooClose===0, `갈래 부근에서 ${MIN}px 미만으로 붙는 선 쌍 ${tooClose}건 / 검사 ${checked}쌍`);
if(worst.unit) console.log(`   가장 가까운 곳: ${worst.unit} — ${worst.gap}px (선 ${worst.n}개)`);
console.log(`   클릭 영역 총 ${hits}개 (stroke-width 26)`);
done();
