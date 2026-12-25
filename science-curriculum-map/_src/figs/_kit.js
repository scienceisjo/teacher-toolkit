/* ===== 핵심개념 그림 =====
   그림 하나 = fig(단원, 핵심개념 이름, {h, see, ctl, dur, scrub, draw, say})
   draw(v, t) 는 조절값 v 와 시각 t(초)를 받아 SVG 글자를 돌려준다. 바깥 상태를 쓰지 않으므로 검사에서 그대로 불러 볼 수 있다.
   h     세로 크기 (가로는 늘 360)
   see   그림에서 볼 것 한 문장
   ctl   [{k, label, min, max, step, val, unit, fmt?}] 끌기 막대 또는 [{k, label, opts:[..], val}] 고르기 단추. when(v) 가 거짓이면 숨긴다
   dur   움직임 한 바퀴의 길이(초). 없으면 멈춘 그림
   scrub 참이면 움직임을 손으로 넘기는 막대를 단다. at(t) 는 지금 단계의 이름
   say   조절값에 따른 결과 문장 */
const FIG = {};
const fig = (uid, name, o) => { (FIG[uid] = FIG[uid] || {})[name] = o; };

const FC = {ink:'#212529', sub:'#414954', line:'#adb5bd', soft:'#e9ecef', pale:'#f4f6f8', red:'#c92a2a', blue:'#1c5d99',
  green:'#2b8a3e', amber:'#b35c00', purple:'#7b2cbf', water:'#cfe8fb', skin:'#ffe3d0', wood:'#e6c79c', metal:'#ced4da', yellow:'#ffe066'};
const fr = n => Math.round(n * 100) / 100;                          // 좌표는 소수 둘째 자리까지
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const seg = (t, a, b) => ease((t - a) / (b - a));                   // 시각 a~b 사이를 0~1 로
const num = (n, d = 1) => { const r = n.toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); return (r === '-0' ? '0' : r).replace('-', '−'); };
const D = {
  t: (x, y, s, o = {}) => `<text x="${fr(x)}" y="${fr(y)}" font-size="${o.s || 13}" fill="${o.c || FC.ink}" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''}${o.halo ? ' class="fhalo"' : ''}>${s}</text>`,
  l: (x1, y1, x2, y2, o = {}) => `<line x1="${fr(x1)}" y1="${fr(y1)}" x2="${fr(x2)}" y2="${fr(y2)}" stroke="${o.c || FC.ink}" stroke-width="${o.w || 1.6}"${o.d ? ` stroke-dasharray="${o.d}"` : ''} stroke-linecap="round"/>`,
  r: (x, y, w, h, o = {}) => `<rect x="${fr(x)}" y="${fr(y)}" width="${fr(Math.max(0, w))}" height="${fr(Math.max(0, h))}" rx="${o.r ?? 3}" fill="${o.f || 'none'}"${o.c ? ` stroke="${o.c}" stroke-width="${o.w || 1.6}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o != null ? ` opacity="${fr(o.o)}"` : ''}/>`,
  c: (x, y, r, o = {}) => `<circle cx="${fr(x)}" cy="${fr(y)}" r="${fr(Math.max(0, r))}" fill="${o.f || 'none'}"${o.c ? ` stroke="${o.c}" stroke-width="${o.w || 1.6}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o != null ? ` opacity="${fr(o.o)}"` : ''}/>`,
  e: (x, y, rx, ry, o = {}) => `<ellipse cx="${fr(x)}" cy="${fr(y)}" rx="${fr(Math.max(0, rx))}" ry="${fr(Math.max(0, ry))}" fill="${o.f || 'none'}"${o.c ? ` stroke="${o.c}" stroke-width="${o.w || 1.6}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o != null ? ` opacity="${fr(o.o)}"` : ''}/>`,
  p: (d, o = {}) => `<path d="${d}" fill="${o.f || 'none'}"${o.c === null ? '' : ` stroke="${o.c || FC.ink}" stroke-width="${o.w || 1.6}"`}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o != null ? ` opacity="${fr(o.o)}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`,
  // 점들을 잇는 선. pts = [[x,y], ..]
  pl: (pts, o = {}) => D.p('M' + pts.map(p => fr(p[0]) + ' ' + fr(p[1])).join('L') + (o.z ? 'Z' : ''), o),
  // 화살표. 길이가 아주 짧으면 그리지 않는다
  a: (x1, y1, x2, y2, o = {}) => {
    const L = Math.hypot(x2 - x1, y2 - y1), w = o.w || 4, c = o.c || FC.red; if(L < 3) return '';
    const h = Math.min(w * 2.9, L * .6), ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * h, by = y2 - uy * h, s = h * .56;
    return `<line x1="${fr(x1)}" y1="${fr(y1)}" x2="${fr(bx)}" y2="${fr(by)}" stroke="${c}" stroke-width="${w}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>` +
      `<path d="M${fr(x2)} ${fr(y2)}L${fr(bx - uy * s)} ${fr(by + ux * s)}L${fr(bx + uy * s)} ${fr(by - ux * s)}Z" fill="${c}"/>`;
  },
  // 용수철. (x1,y1)에서 (x2,y2)까지 n 번 감는다
  sp: (x1, y1, x2, y2, n, r, o = {}) => {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, e = Math.min(8, L * .1), m = n * 2, pts = [[x1, y1], [x1 + ux * e, y1 + uy * e]];
    for(let i = 0; i < m; i++){ const d = e + (L - 2 * e) * (i + .5) / m, s = i % 2 ? -r : r; pts.push([x1 + ux * d - uy * s, y1 + uy * d + ux * s]); }
    pts.push([x2 - ux * e, y2 - uy * e], [x2, y2]); return D.pl(pts, {c: o.c || '#5c677d', w: o.w || 2});
  },
  // 바닥: 선 아래에 빗금
  gd: (x1, x2, y) => D.l(x1, y, x2, y, {w: 2}) + Array.from({length: Math.floor((x2 - x1) / 12)}, (_, i) => D.l(x1 + 6 + i * 12, y + 1, x1 + i * 12, y + 8, {c: FC.line, w: 1.2})).join(''),
};

/* 되풀이해 쓰는 셈과 부품 */
const TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };       // 늘 같은 값이 나오는 난수
const tri = x => { x = ((x % 2) + 2) % 2; return x > 1 ? 2 - x : x; };                                  // 0~1 사이를 왕복
// 상자 안을 튕겨 다니는 입자 n 개의 자리. q 는 한 바퀴를 0~1 로 나타낸 시각, sp 는 빠르기
const gas = (n, q, x, y, w, h, sp, sd = 0) => Array.from({length: n}, (_, i) => { const k = j => Math.max(1, Math.round(sp * (.6 + .8 * rnd(i + sd + j))));
  return [x + w * tri(2 * rnd(i + sd) + 2 * k(90) * q * (i % 2 ? 1 : -1)), y + h * tri(2 * rnd(i + sd + 50) + 2 * k(130) * q * (i % 3 ? 1 : -1))]; });
// 제자리에서 떨리는 입자의 어긋난 거리
const jig = (i, q, amp, k) => [amp * Math.sin(TAU * (k * q + rnd(i))), amp * Math.cos(TAU * ((k + 1) * q + rnd(i + 40)))];
const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k, 0, 1))).toString(16).padStart(2, '0')).join('');
const hot = k => mix('#4a90d9', '#e03131', k);                                                         // 0 차가움, 1 뜨거움
const span = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
Object.assign(D, {
  // 그래프 축. (x,y) 가 원점, xl 과 yl 은 축 이름
  ax: (x, y, w, h, xl, yl) => D.a(x, y, x, y - h, {c: FC.ink, w: 1.8}) + D.a(x, y, x + w, y, {c: FC.ink, w: 1.8}) + D.t(x + w, y + 18, xl, {a: 'end', c: FC.sub}) + D.t(x - 4, y - h - 7, yl, {a: 'start', c: FC.sub}),
  // 비커. lv 는 채운 높이
  bk: (x, y, w, h, lv, f = FC.water) => D.r(x, y + h - lv, w, lv, {f, r: 0}) + D.p(`M${fr(x - 4)} ${fr(y)}H${fr(x)}V${fr(y + h)}H${fr(x + w)}V${fr(y)}H${fr(x + w + 4)}`, {w: 2.2}),
  // 불꽃. (x,y) 는 아래 가운데
  fl: (x, y, s, q = 0) => { const k = s * (1 + .08 * Math.sin(TAU * q * 6)); return D.p(`M${fr(x)} ${fr(y - k)}C${fr(x + k * .5)} ${fr(y - k * .5)} ${fr(x + k * .42)} ${fr(y)} ${fr(x)} ${fr(y)}S${fr(x - k * .5)} ${fr(y - k * .5)} ${fr(x)} ${fr(y - k)}Z`, {f: '#ff922b', c: '#e8590c'}) + D.e(x, y - k * .24, k * .16, k * .22, {f: '#ffe066'}); },
  // 전구. b 는 0~1 밝기
  lamp: (x, y, r, b) => (b > .02 ? D.c(x, y, r * (1.25 + b * .7), {f: '#ffd43b', o: .16 + b * .3}) : '') + D.c(x, y, r, {f: mix('#f1f3f5', '#ffe066', b), c: FC.ink, w: 1.8}) + D.p(`M${fr(x - r * .4)} ${fr(y + r * .5)}L${fr(x - r * .25)} ${fr(y - r * .2)}L${fr(x)} ${fr(y + r * .2)}L${fr(x + r * .25)} ${fr(y - r * .2)}L${fr(x + r * .4)} ${fr(y + r * .5)}`, {c: b > .4 ? '#c25700' : FC.sub, w: 1.5}),
  // 전지. (x,y) 가운데, n 개
  bat: (x, y, n = 1) => span(n, i => D.r(x - n * 17 + i * 34, y - 9, 30, 18, {f: '#ffd8a8', c: FC.ink}) + D.r(x - n * 17 + i * 34 + 30, y - 4, 4, 8, {f: FC.ink, r: 1})),
  // 눈. d 가 -1 이면 왼쪽을 본다
  eye: (x, y, d = -1) => D.p(`M${fr(x - 13)} ${fr(y)}Q${fr(x)} ${fr(y - 13)} ${fr(x + 13)} ${fr(y)}Q${fr(x)} ${fr(y + 13)} ${fr(x - 13)} ${fr(y)}Z`, {f: '#fff', w: 2}) + D.c(x + d * 4, y, 5.5, {f: '#5c4033'}) + D.c(x + d * 5, y, 2.4, {f: '#111'}),
  sun: (x, y, r) => span(8, i => D.l(x + (r + 4) * Math.cos(i * TAU / 8), y + (r + 4) * Math.sin(i * TAU / 8), x + (r + 11) * Math.cos(i * TAU / 8), y + (r + 11) * Math.sin(i * TAU / 8), {c: '#f59f00', w: 2.4})) + D.c(x, y, r, {f: '#ffd43b', c: '#f59f00'}),
  // 이름표: 바탕이 있는 글자
  tag: (x, y, s, o = {}) => { const w = [...s].reduce((a, c) => a + (/[가-힣]/.test(c) ? 13 : c === ' ' ? 4.5 : 8), 16); return D.r(x - w / 2, y - 12, w, 24, {f: o.f || '#fff', c: o.c || '#c3ccd6', r: 12, w: 1.4}) + D.t(x, y + 4.7, s, {b: 1, c: o.t || FC.ink}); },
  // 온도계. k 는 0~1
  th: (x, y, h, k) => D.r(x - 4, y, 8, h, {f: '#fff', c: FC.sub, r: 4}) + D.r(x - 2, y + h - 4 - (h - 10) * k, 4, (h - 10) * k + 6, {f: FC.red, r: 2}) + D.c(x, y + h + 4, 7, {f: FC.red, c: FC.sub}),
});

/* 원자와 분자. 색은 모형에서 흔히 쓰는 것이고 실제 색이 아니다 */
const ATOM = {H: ['#ffffff', 7], O: ['#f03e3e', 10], C: ['#495057', 10], N: ['#4263eb', 10], Cl: ['#51cf66', 12], Na: ['#cc5de8', 11], Cu: ['#e8833a', 12]};
const MOL = {H2: [['H', -6, 0], ['H', 6, 0]], O2: [['O', -8, 0], ['O', 8, 0]], N2: [['N', -8, 0], ['N', 8, 0]], O3: [['O', -14, 6], ['O', 14, 6], ['O', 0, -4]], H2O: [['H', -10, 7], ['H', 10, 7], ['O', 0, -1]], CO2: [['O', -17, 0], ['O', 17, 0], ['C', 0, 0]],
  CH4: [['H', -11, -8], ['H', 11, -8], ['C', 0, 0], ['H', -11, 9], ['H', 11, 9]], NH3: [['H', -12, 6], ['H', 12, 6], ['N', 0, -1], ['H', 0, 11]], HCl: [['Cl', 5, 0], ['H', -10, 0]], CuO: [['Cu', -8, 0], ['O', 11, 0]]};
const EL20 = [['H', '수소'], ['He', '헬륨'], ['Li', '리튬'], ['Be', '베릴륨'], ['B', '붕소'], ['C', '탄소'], ['N', '질소'], ['O', '산소'], ['F', '플루오린'], ['Ne', '네온'], ['Na', '나트륨'], ['Mg', '마그네슘'], ['Al', '알루미늄'], ['Si', '규소'], ['P', '인'], ['S', '황'], ['Cl', '염소'], ['Ar', '아르곤'], ['K', '칼륨'], ['Ca', '칼슘']];
Object.assign(D, {
  atom: (e, x, y, k = 1) => D.c(x, y, ATOM[e][1] * k, {f: ATOM[e][0], c: '#343a40', w: 1.2}),
  mol: (n, x, y, k = 1, g = 0) => MOL[n].map(([e, a, b]) => D.atom(e, x + k * (a * Math.cos(g) - b * Math.sin(g)), y + k * (a * Math.sin(g) + b * Math.cos(g)), k)).join(''),
  // 전자저울. (x,y) 는 접시 가운데, s 는 화면에 뜨는 값
  sc: (x, y, w, s) => D.r(x - w / 2, y, w, 7, {f: '#dee2e6', c: FC.ink, r: 2}) + D.p(`M${fr(x - w * .4)} ${fr(y + 7)}H${fr(x + w * .4)}L${fr(x + w * .5)} ${fr(y + 38)}H${fr(x - w * .5)}Z`, {f: '#f1f3f5', c: FC.ink}) + D.r(x - 36, y + 12, 72, 21, {f: '#e6fcf5', c: FC.sub, r: 2}) + D.t(x, y + 28, s, {b: 1, s: 15}),
  // 양성자와 중성자를 뭉친 원자핵
  nuc: (x, y, p, n, k = 1) => { const N = p + n, L = []; for(let i = 0; i < N; i++){ const a = i * 2.39996, r = k * 5.4 * Math.sqrt(i + (N > 1 ? .4 : 0)); L.push([x + r * Math.cos(a), y + r * Math.sin(a), Math.floor((i + 1) * p / N) > Math.floor(i * p / N)]); } return L.reverse().map(([a, b, on]) => D.c(a, b, 6 * k, {f: on ? '#ff8787' : '#ced4da', c: on ? '#a51111' : '#6c757d', w: 1})).join(''); },
});
// 원자핵 둘레에 흩어진 전자의 자리(전자 껍질을 나타내지 않는다)
const cloud = (i, q, r0, r1) => { const a = i * 2.39996 + TAU * q * (i % 2 ? 1 : -1), r = lerp(r0, r1, rnd(i + 3)); return [r * Math.cos(a), r * Math.sin(a)]; };

// 꺾은선 P 를 따라 u(0~1) 만큼 간 자리
const along = (P, u) => { const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), S = L.reduce((a, b) => a + b, 0); let d = clamp(u, 0, 1) * S; for(let i = 0; i < L.length; i++){ if(d <= L[i] || i === L.length - 1){ const k = L[i] ? d / L[i] : 0; return [lerp(P[i][0], P[i + 1][0], Math.min(k, 1)), lerp(P[i][1], P[i + 1][1], Math.min(k, 1))]; } d -= L[i]; } return P[0]; };
Object.assign(D, {
  // 꺾은선을 따라 흐르는 점 n 개. q 가 1 늘 때마다 한 칸씩 나아간다
  flow: (P, n, q, o = {}) => span(n, i => { const [x, y] = along(P, (((i + q) / n) % 1 + 1) % 1); return D.c(x, y, o.r || 4, {f: o.f || FC.red, c: o.c || '#fff', w: 1}); }),
  mito: (x, y, k = 1, on = 1) => D.e(x, y, 15 * k, 8.5 * k, {f: on ? '#ff922b' : '#eceff2', c: on ? '#a34a00' : '#b8c1ca', w: 1.5}) + D.pl(Array.from({length: 9}, (_, i) => [x + (-10 + i * 2.5) * k, y + (i % 2 ? 4.4 : -4.4) * k]), {c: on ? '#7a3600' : '#b8c1ca', w: 1.3}),
  chl: (x, y, k = 1, on = 1) => D.e(x, y, 14 * k, 8.5 * k, {f: on ? '#51cf66' : '#eceff2', c: on ? '#1f7a34' : '#b8c1ca', w: 1.5}) + span(3, i => D.l(x - 7 * k, y + (i - 1) * 4 * k, x + 7 * k, y + (i - 1) * 4 * k, {c: on ? '#1f7a34' : '#b8c1ca', w: 1.6 * k})),
  // 글자가 든 네모 상자. (x,y) 는 가운데
  box: (x, y, w, h, s, o = {}) => D.r(x - w / 2, y - h / 2, w, h, {f: o.f || '#fff', c: o.c || FC.sub, r: 6, w: o.w || 1.8}) + (Array.isArray(s) ? s : [s]).map((a, i, A) => D.t(x, y + 5 + (i - (A.length - 1) / 2) * 17, a, {b: 1, c: o.t || FC.ink})).join(''),
  leaf: (x, y, k = 1, f = '#69db7c') => D.p(`M${fr(x - 40 * k)} ${fr(y)}Q${fr(x)} ${fr(y - 34 * k)} ${fr(x + 40 * k)} ${fr(y)}Q${fr(x)} ${fr(y + 34 * k)} ${fr(x - 40 * k)} ${fr(y)}Z`, {f, c: '#2b8a3e', w: 1.8}) + D.l(x - 40 * k, y, x + 34 * k, y, {c: '#2b8a3e', w: 1.6}),
  man: (x, y, k = 1, f = '#eef3f8') => D.c(x, y + 16 * k, 14 * k, {f, c: FC.sub}) + D.p(`M${fr(x - 6 * k)} ${fr(y + 29 * k)}V${fr(y + 36 * k)}Q${fr(x - 26 * k)} ${fr(y + 38 * k)} ${fr(x - 28 * k)} ${fr(y + 56 * k)}L${fr(x - 34 * k)} ${fr(y + 104 * k)}H${fr(x - 25 * k)}L${fr(x - 18 * k)} ${fr(y + 64 * k)}V${fr(y + 110 * k)}L${fr(x - 16 * k)} ${fr(y + 176 * k)}H${fr(x - 4 * k)}L${fr(x)} ${fr(y + 118 * k)}L${fr(x + 4 * k)} ${fr(y + 176 * k)}H${fr(x + 16 * k)}L${fr(x + 18 * k)} ${fr(y + 110 * k)}V${fr(y + 64 * k)}L${fr(x + 25 * k)} ${fr(y + 104 * k)}H${fr(x + 34 * k)}L${fr(x + 28 * k)} ${fr(y + 56 * k)}Q${fr(x + 26 * k)} ${fr(y + 38 * k)} ${fr(x + 6 * k)} ${fr(y + 36 * k)}V${fr(y + 29 * k)}`, {f, c: FC.sub}),
});

// 단순하게 줄인 대륙 모양(경도, 위도). 실제 해안선이 아니다
const LAND = {
  북아메리카: [[-165,65],[-125,70],[-95,72],[-82,68],[-60,53],[-66,44],[-76,35],[-81,27],[-97,27],[-97,19],[-88,18],[-80,9],[-105,20],[-117,33],[-124,42],[-132,56],[-155,58]],
  남아메리카: [[-78,8],[-62,10],[-50,0],[-35,-7],[-40,-22],[-50,-29],[-58,-38],[-67,-54],[-74,-48],[-71,-18],[-81,-5]],
  유라시아: [[-9,37],[-5,48],[8,55],[10,62],[28,71],[70,73],[110,76],[178,67],[160,60],[140,54],[130,42],[122,38],[120,24],[108,12],[98,10],[90,22],[80,24],[66,25],[56,18],[44,13],[35,30],[35,37],[22,38],[12,44],[0,40]],
  아프리카: [[-17,15],[-10,31],[-5,35],[10,37],[32,31],[43,11],[51,11],[40,-5],[35,-24],[27,-34],[18,-34],[12,-17],[9,4],[-8,4]],
  인도: [[67,24],[89,24],[81,14],[77,8],[73,17]], 오스트레일리아: [[114,-22],[130,-12],[142,-11],[153,-27],[148,-38],[131,-32],[115,-34]],
  남극: [[-60,-64],[-20,-71],[40,-67],[110,-66],[160,-71],[140,-81],[0,-82],[-100,-80],[-110,-74],[-75,-73]]};
const PLATE = [[[-75,-52],[-74,-20],[-81,0],[-90,12],[-106,19],[-125,41],[-136,57],[-155,56],[-180,51]], [[180,51],[162,53],[146,42],[142,30],[146,14],[134,7],[127,12],[123,24],[132,31],[141,35]], [[92,24],[94,12],[95,0],[105,-8],[120,-11],[131,-5],[150,-5],[166,-12],[176,-20],[179,-38],[165,-50],[160,-58]],
  [[-30,38],[-10,36],[10,37],[24,35],[35,37],[48,33],[62,27],[74,34],[92,26]], [[-18,66],[-31,56],[-30,38],[-43,25],[-42,10],[-16,-1],[-13,-20],[-12,-42],[0,-54]], [[0,-54],[28,-50],[55,-31],[68,-22],[66,0],[56,13],[43,12]], [[68,-22],[82,-38],[104,-49],[140,-50],[160,-58],[180,-62]], [[-180,-62],[-140,-58],[-110,-52],[-112,-25],[-104,0],[-106,18]]];
const GEO = (a, b) => [180 + a * .96, 100 - b * .98];

// 밤하늘 바탕
const NIGHT = (w, h, n = 40, sd = 0) => D.r(0, 0, w, h, {f: '#12172e', r: 0}) + span(n, i => D.c(rnd(i + sd) * w, rnd(i + sd + 77) * h, .8 + rnd(i + sd + 5) * .8, {f: '#aab6e0', o: .7}));
// 파장(nm)에 가까운 화면 색
const wl = n => { let r = 0, g = 0, b = 0; if(n < 440){ r = (440 - n) / 60; b = 1; } else if(n < 490){ g = (n - 440) / 50; b = 1; } else if(n < 510){ g = 1; b = (510 - n) / 20; } else if(n < 580){ r = (n - 510) / 70; g = 1; } else if(n < 645){ r = 1; g = (645 - n) / 65; } else r = 1;
  const k = n < 420 ? .35 + .65 * (n - 380) / 40 : n > 690 ? .35 + .65 * (780 - n) / 90 : 1; return '#' + [r, g, b].map(x => Math.round(255 * Math.pow(clamp(x * k, 0, 1), .8)).toString(16).padStart(2, '0')).join(''); };
// 지수를 위첨자로
const SUP = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
// 원자 번호 20까지의 전자 배치
const SHELL = z => { const L = []; for(const m of [2, 8, 8, 2]){ if(z <= 0) break; L.push(Math.min(z, m)); z -= m; } return L; };
Object.assign(D, {
  // 반지름 r 인 전자 껍질. ds 는 전자가 놓인 각(도), 0 이 오른쪽이고 시계 반대 방향
  ring: (x, y, r, ds, o = {}) => D.c(x, y, r, {c: o.c || '#adb5bd', w: 1.2, d: o.d}) + ds.map(a => D.c(x + r * Math.cos(a * Math.PI / 180), y - r * Math.sin(a * Math.PI / 180), o.e || 3.6, {f: o.f || '#1c7ed6', c: '#fff', w: .8})).join(''),
  // 보어 모형. L = 껍질마다의 전자 수
  bohr: (x, y, s, L, o = {}) => L.map((n, i) => D.ring(x, y, (o.r0 || 13) + (o.dr || 15) * (i + 1), Array.from({length: n}, (_, j) => 90 - j * 360 / n + (o.g || 0) * (i % 2 ? -1 : 1)), {f: i === L.length - 1 && o.hi ? o.hi : '#1c7ed6', e: o.e})).join('') + D.c(x, y, o.r0 || 13, {f: o.f || '#ffc9c9', c: '#a61e1e', w: 1.2}) + D.t(x, y + 5, s, {b: 1}),
});

const figOf = (uid, name) => (FIG[uid] || {})[name];
const figInit = o => Object.fromEntries((o.ctl || []).map(c => [c.k, c.val]));
const figVal = (c, x) => c.fmt ? c.fmt(x) : num(x, c.step < 1 ? 1 : 0) + (c.unit ? ' ' + c.unit : '');
const figText = s => s.replace(/(\d) (?=[A-Za-z])/g, '$1\u00a0');      // 숫자와 단위가 줄 끝에서 갈라지지 않게
const FIG_T0 = o => o.still ?? 0;      // 멈춰 있을 때(처음, 인쇄) 보이는 시각
function figHtml(uid, name){
  const o = figOf(uid, name); if(!o) return '';
  const v = figInit(o), key = esc(uid + '|' + name);
  const row = c => `<div class="figC" data-k="${c.k}"${c.when && !c.when(v) ? ' hidden' : ''}><span class="figL">${c.label}</span>` + (c.opts
    ? `<span class="figO" role="group" aria-label="${c.label}">${c.opts.map((s, i) => `<button type="button" aria-pressed="${i === c.val}" onclick="figSet(this,'${c.k}',${i})">${s}</button>`).join('')}</span>`
    : `<input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}" aria-label="${c.label}" oninput="figSet(this,'${c.k}',+this.value)"><output>${figVal(c, c.val)}</output>`) + `</div>`;
  return `<figure class="fig" data-fig="${key}"><svg viewBox="0 0 360 ${o.h}" role="img" aria-label="${esc(name)} 그림">${o.draw(v, FIG_T0(o))}</svg>` +
    (o.dur ? `<div class="figC figP"><button type="button" class="figPlay" onclick="figPlay(this)">${ico('play')}<span>움직이기</span></button>` +
      (o.scrub ? `<input type="range" class="figT" min="0" max="${o.dur}" step="0.05" value="${FIG_T0(o)}" aria-label="움직임 넘기기" oninput="figSeek(this)">` : '') + `</div>` : '') +
    (o.ctl || []).map(row).join('') + (o.say ? `<p class="figSay" aria-live="polite">${figText(o.say(v, FIG_T0(o)))}</p>` : '') +
    `<figcaption>${ico('eye')}${o.see}</figcaption></figure>`;
}
const figSt = el => { const f = el.closest('.fig'); if(!f._s){ const [u, n] = f.dataset.fig.split('|'), o = figOf(u, n); f._s = {f, o, v: figInit(o), t: FIG_T0(o), on: false, seen: false, touched: false}; } return f._s; };
function figDraw(s){
  s.f.querySelector('svg').innerHTML = s.o.draw(s.v, s.t);
  const p = s.f.querySelector('.figSay'); if(p){ const h = figText(s.o.say(s.v, s.t)); if(p._h !== h) p.innerHTML = p._h = h; }
  const r = s.f.querySelector('.figT'); if(r && s.on) r.value = s.t;
}
function figSet(el, k, x){
  const s = figSt(el), row = el.closest('.figC'), c = s.o.ctl.find(c => c.k === k); s.v[k] = x;
  if(c.opts) row.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === x)); else row.querySelector('output').textContent = figVal(c, x);
  s.o.ctl.forEach(c => { if(c.when) s.f.querySelector(`[data-k="${c.k}"]`).hidden = !c.when(s.v); });
  if(s.o.dur && !s.o.scrub){ s.t = 0; if(!s.on) figRun(s, true); }
  figDraw(s);
}
function figSeek(el){ const s = figSt(el); s.touched = true; figRun(s, false); s.t = +el.value; figDraw(s); }
function figPlay(el){ const s = figSt(el); s.touched = true; figRun(s, !s.on); }
const FIGS_ON = new Set(); let figRaf = 0, figLast = 0;
function figRun(s, on){
  if(s.on === on) return; s.on = on; on ? FIGS_ON.add(s) : FIGS_ON.delete(s);
  const b = s.f.querySelector('.figPlay'); if(b) b.innerHTML = on ? ico('pause') + '<span>멈추기</span>' : ico('play') + '<span>움직이기</span>';
  if(on && !figRaf){ figLast = 0; figRaf = requestAnimationFrame(figTick); }
}
function figTick(now){
  figRaf = 0; if(!FIGS_ON.size) return;
  const dt = figLast ? now - figLast : 0;
  if(!figLast || dt >= 30){                                          // 1초에 30번 남짓이면 충분하다
    figLast = now;
    for(const s of [...FIGS_ON]){ if(!s.f.isConnected){ s.on = false; FIGS_ON.delete(s); continue; } s.t = (s.t + Math.min(dt, 100) / 1000) % s.o.dur; figDraw(s); }
  }
  figRaf = requestAnimationFrame(figTick);
}
// 화면에 들어온 그림만 움직인다. 움직임을 줄인 기기에서는 단추를 눌러야 움직인다
let figIO = null;
function figWatch(root){
  if(typeof IntersectionObserver === 'undefined' || !root) return;
  if(figIO) figIO.disconnect();
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  figIO = new IntersectionObserver(es => es.forEach(e => {
    const s = figSt(e.target); if(!s.o.dur) return;
    if(!e.isIntersecting){ s.back = s.on; figRun(s, false); }
    else if(s.back || (!s.touched && !calm)) figRun(s, true);
  }), {threshold: .35});
  root.querySelectorAll('.fig').forEach(f => figIO.observe(f));
}
const FIG_OFF = 'curr_fig_off';
const figOff = () => { try { return localStorage.getItem(FIG_OFF) === '1'; } catch(e){ return false; } };
function figFold(btn){
  const off = !figOff(); try { off ? localStorage.setItem(FIG_OFF, '1') : localStorage.removeItem(FIG_OFF); } catch(e){}
  btn.closest('.conCard').classList.toggle('noFig', off); btn.setAttribute('aria-expanded', !off); btn.querySelector('span').textContent = off ? '그림 펴기' : '그림 접기';
}
