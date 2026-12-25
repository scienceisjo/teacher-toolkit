/* 생식과 유전 (중3) — DNA 의 염기와 이중나선은 고등학교 내용이라 그리지 않는다 */
{
// 염색체. two 면 염색분체 둘(X 자), 아니면 한 가닥. gene 이면 유전자 자리를 띠로 표시
const chr = (x, y, c, L, two = 1, o = {}) => {
  const w = o.w || 6, r = L / 2, one = (dx, b) => D.p(`M${fr(x + dx * 1.5)} ${fr(y - r)}Q${fr(x + dx * .1)} ${fr(y)} ${fr(x + dx * 1.5)} ${fr(y + r)}`, {c, w, o: o.o}) + (b ? '' : '');
  return two ? one(-w * .75) + one(w * .75) + D.c(x, y, w * .62, {f: '#343a40', o: o.o}) : D.p(`M${fr(x)} ${fr(y - r)}Q${fr(x + (o.bend || 0))} ${fr(y)} ${fr(x)} ${fr(y + r)}`, {c, w, o: o.o}) + D.c(x + (o.bend || 0) / 2, y, w * .55, {f: '#343a40', o: o.o});
};
const cell = (x, y, rx, ry, o = {}) => D.e(x, y, rx, ry, {f: '#fff4e0', c: '#c98a3b', w: 2, ...o});
const RED = '#d6455d', PINK = '#f08ca0', BLU = '#2b6cb0', SKY = '#74aee0';   // 진한 색과 옅은 색이 한 쌍의 상동염색체
const thread = (x, y, k) => D.p(`M${x - 26} ${y - 8}q10 -14 20 0t20 0t14 4M${x - 24} ${y + 8}q9 -12 18 0t18 2t12 -6`, {c: RED, w: 1.8, o: k}) + D.p(`M${x - 20} ${y + 18}q12 -10 20 0t22 -4M${x - 14} ${y - 18}q10 8 18 0t16 4`, {c: BLU, w: 1.8, o: k});

fig('m13-21', '세포의 표면적과 부피', {
  h: 230, dur: 5, still: 5 * .8, see: '같은 시간 동안 색소가 스며든 깊이는 같으므로, 큰 조각일수록 가운데에 물들지 않은 부분이 많이 남습니다.',
  ctl: [{k:'L', label:'우무 조각의 한 변', min:1, max:4, step:1, val:3, unit:'cm'}, {k:'c', label:'자르기', opts:['그대로', '1 cm 조각으로'], val:0, when: v => v.L > 1}],
  draw(v, t){
    const cut = v.c && v.L > 1, u = 24, S = v.L * u, dx = S * .42, dy = S * .3, x = 84 - (S + dx) / 2, y = 106 - (S - dy) / 2, n = cut ? v.L : 1, k = clamp(t / 3.6, 0, 1) * .5 * u;
    let s = D.pl([[x, y], [x + S, y], [x + S, y + S], [x, y + S]], {z: 1, f: '#ffe3ea', c: '#b03a5b'}) + D.pl([[x, y], [x + dx, y - dy], [x + S + dx, y - dy], [x + S, y]], {z: 1, f: '#fff0f3', c: '#b03a5b'}) + D.pl([[x + S, y], [x + S + dx, y - dy], [x + S + dx, y + S - dy], [x + S, y + S]], {z: 1, f: '#ffd0da', c: '#b03a5b'});
    for(let i = 1; i < n; i++){ const a = i * u, f = i / n; s += D.l(x + a, y, x + a, y + S, {c: '#b03a5b'}) + D.l(x, y + a, x + S, y + a, {c: '#b03a5b'}) + D.l(x + a, y, x + a + dx, y - dy, {c: '#b03a5b'}) + D.l(x + dx * f, y - dy * f, x + S + dx * f, y - dy * f, {c: '#b03a5b'}) + D.l(x + S + dx * f, y - dy * f, x + S + dx * f, y + S - dy * f, {c: '#b03a5b'}) + D.l(x + S, y + a, x + S + dx, y + a - dy, {c: '#b03a5b'}); }
    const g = n > 1 ? 5 : 0, T = S + g * (n - 1), sx = 268 - T / 2, sy = 106 - T / 2, w = S / n;
    for(let i = 0; i < n; i++) for(let j = 0; j < n; j++){ const a = sx + i * (w + g), b = sy + j * (w + g); s += D.r(a, b, w, w, {f: '#e0577a', c: '#b03a5b', r: 1}) + (w - 2 * k > .5 ? D.r(a + k, b + k, w - 2 * k, w - 2 * k, {f: '#fff', r: 0}) : ''); }
    const A = cut ? 6 * v.L ** 3 : 6 * v.L ** 2, V = v.L ** 3;
    s += D.t(84, 24, '우무 조각', {b: 1}) + D.t(268, 24, '자른 단면', {b: 1});
    return s + D.t(180, 196, `표면적 ${A} cm²   부피 ${V} cm³`, {b: 1, s: 14}) + D.t(180, 218, `표면적 ÷ 부피 = ${num(A / V)}`, {b: 1, c: FC.red, s: 15});
  },
  say: v => { const cut = v.c && v.L > 1; return cut ? `부피는 그대로인데 조각이 ${v.L ** 3}개로 늘어 표면적이 ${6 * v.L ** 2} cm²에서 ${6 * v.L ** 3} cm²로 커집니다.` : `한 변이 ${v.L} cm이면 부피 1 cm³에 표면적이 ${num(6 / v.L)} cm²씩 돌아갑니다.`; },
});

fig('m13-21', '염색체와 유전자', {
  h: 240, see: '단계를 넘기면 세포 속 핵, 염색체, DNA, 유전자 순서로 확대됩니다.',
  ctl: [{k:'z', label:'확대', opts:['세포', '상동염색체', '염색분체', 'DNA와 유전자'], val:0}],
  draw(v){
    if(v.z === 0) return cell(180, 118, 120, 88) + D.c(180, 118, 52, {f: '#ffe9ec', c: '#b0566a', w: 2}) + chr(160, 104, RED, 34) + chr(200, 104, PINK, 34) + chr(164, 142, BLU, 22) + chr(196, 142, SKY, 22) +
      D.l(232, 118, 262, 60, {c: FC.sub, w: 1.2}) + D.t(268, 56, '핵', {a: 'start', b: 1}) + D.l(200, 90, 230, 24, {c: FC.sub, w: 1.2}) + D.t(236, 24, '염색체', {a: 'start', b: 1}) + D.t(180, 230, '분열하는 세포에서 염색체가 나타난 모습', {c: FC.sub});
    if(v.z === 1) return chr(120, 108, RED, 124, 1, {w: 16}) + chr(230, 108, PINK, 124, 1, {w: 16}) +
      D.t(120, 26, '어머니에게서', {b: 1, c: '#a8324a'}) + D.t(230, 26, '아버지에게서', {b: 1, c: '#a8324a'}) + D.p('M96 192q0 10 10 10H244q10 0 10 -10', {c: FC.sub}) + D.t(175, 222, '상동염색체: 모양과 크기가 같은 한 쌍', {b: 1});
    if(v.z === 2) return chr(180, 104, RED, 140, 1, {w: 20}) + D.l(148, 60, 104, 50, {c: FC.sub, w: 1.2}) + D.l(212, 60, 256, 50, {c: FC.sub, w: 1.2}) + D.t(98, 54, '염색분체', {a: 'end', b: 1}) + D.t(262, 54, '염색분체', {a: 'start', b: 1}) +
      D.t(180, 206, '염색체 하나에 붙어 있는 두 가닥', {b: 1}) + D.t(180, 228, '복제로 만들어져 유전정보가 서로 같습니다', {c: FC.sub});
    // DNA 가 단백질에 감긴 모습 → 풀린 한 가닥 위의 유전자 구간
    let s = chr(46, 92, RED, 100, 1, {w: 13}) + D.p('M66 60L108 34M66 122L108 150', {c: FC.line, d: '4 4'});
    s += D.pl(Array.from({length: 5}, (_, i) => [128 + i * 30, 77 + (i % 2) * 36]), {c: '#7b2cbf', w: 2.6});
    for(let i = 0; i < 5; i++){ const x = 128 + i * 30, y = 74 + (i % 2) * 36; s += D.c(x, y, 14, {f: '#cfe0c3', c: '#6b8f5a'}) + D.p(`M${x - 17} ${y + 5}q17 9 34 0M${x - 17} ${y - 3}q17 9 34 0`, {c: '#7b2cbf', w: 2.6}); }
    s += D.p('M265 79C300 70 336 92 330 128S250 176 190 170S70 166 30 178', {c: '#7b2cbf', w: 4}) + D.p('M286 160Q246 176 206 171', {c: FC.red, w: 8}) + D.p('M128 169Q96 168 66 172', {c: FC.red, w: 8});
    s += D.t(188, 30, '단백질에 감긴 DNA', {b: 1}) + D.t(246, 198, '유전자', {b: 1, c: FC.red}) + D.t(97, 198, '유전자', {b: 1, c: FC.red}) + D.t(344, 156, 'DNA', {b: 1, c: '#7b2cbf', a: 'end', halo: 1});
    return s + D.t(180, 230, '유전정보가 담긴 부분이 유전자입니다', {c: FC.sub});
  },
  say: v => ['사람의 체세포에는 염색체가 46개 있습니다. 그림은 4개로 줄여 그렸습니다.', '상동염색체는 부모에게서 하나씩 받아 짝을 이룹니다.', '세포분열을 앞두고 DNA가 복제되어 염색분체가 두 가닥이 됩니다.', '한 DNA에 유전자가 많이 있습니다.'][v.z],
});

const MIT = ['분열 전: DNA가 복제됨', '전기: 염색체가 나타남', '중기: 염색체가 가운데에 늘어섬', '후기: 염색분체가 양쪽 끝으로', '말기: 핵이 두 개가 됨', '딸세포 두 개'];
fig('m13-21', '체세포분열', {
  h: 230, dur: 12, scrub: 1, still: 5, see: '가운데에 늘어선 염색체에서 염색분체가 한 가닥씩 나뉘어 양쪽 세포로 갑니다.',
  draw(v, t){
    const p = t / 2, i = Math.min(5, Math.floor(p)), split = seg(p, 3, 3.9), pin = seg(p, 4, 4.9), out = seg(p, 4.9, 5.4), con = seg(p, .7, 1.4), line = seg(p, 1.6, 2.2), dec = seg(p, 4.4, 5.2);
    const cx = 180, cy = 104, set = [[RED, 40, -34, -24, -46, -10, -14], [PINK, 40, 30, -22, -11, 10, -14], [BLU, 26, -20, 26, 19, -10, 14], [SKY, 26, 24, 24, 45, 10, 14]];   // 색, 길이, 흩어진 자리, 가운데 높이, 핵 안 자리
    let s = '';
    if(pin < .02) s += cell(cx, cy, 104, 78);
    else { const d = lerp(50, 84, Math.max(pin * .7, out)), rx = lerp(80, 66, pin); s += cell(cx - d, cy, rx, lerp(78, 62, pin)) + cell(cx + d, cy, rx, lerp(78, 62, pin)); if(pin < .75) s += D.r(cx - 40, cy - 52 * (1 - pin) - 6, 80, 104 * (1 - pin) + 12, {f: '#fff4e0', r: 20}); }
    if(p < 1.3) s += D.c(cx, cy, 50, {f: '#ffe9ec', c: '#b0566a', w: 2, o: 1 - seg(p, .9, 1.3)}) + (con < 1 ? `<g opacity="${fr(1 - con)}">${thread(cx, cy, 1)}</g>` : '');
    if(p > 1.5 && p < 4.3) for(let j = 0; j < 4; j++){ const y = cy + set[j][4]; s += D.l(cx - 92, cy, cx, y, {c: '#b7a27f', w: 1}) + D.l(cx + 92, cy, cx, y, {c: '#b7a27f', w: 1}); }
    const nd = lerp(66, 84, Math.max(0, out)), nk = seg(p, 4.2, 4.8);
    if(nk > 0) for(const q of [-1, 1]) s += D.c(cx + q * nd, cy, 36, {f: '#ffe9ec', c: '#b0566a', w: 2, o: nk});
    if(con > 0) for(const [c, L, x0, y0, yl, xn, yn] of set){
      const x = cx + lerp(x0, 0, line), y = cy + lerp(y0, yl, line);
      if(split <= 0) s += chr(x, y, c, L * .8, 1, {w: 5, o: con});
      else for(const q of [-1, 1]) s += chr(cx + q * lerp(4, nd, split) + xn * dec, cy + lerp(yl, yn, dec), c, L * .7, 0, {w: 5, bend: q * 11 * split * (1 - dec)});
    }
    return s + D.t(180, 212, MIT[i], {b: 1, s: 15});
  },
  say: (v, t) => t >= 10 ? '모세포와 딸세포의 염색체 수가 4개로 같습니다. (4개로 줄여 그린 그림)' : t >= 6 ? '염색분체가 나뉘어 양쪽에 같은 염색체가 4개씩 생깁니다.' : '모세포의 염색체는 4개입니다. (4개로 줄여 그린 그림)',
});

const MEI = ['분열 전: DNA가 복제됨', '감수 1분열: 상동염색체끼리 짝을 지음', '감수 1분열: 상동염색체가 나뉨', '딸세포 두 개, 염색체 수는 절반', '감수 2분열: 염색분체가 나뉨', '생식세포 네 개'];
fig('m13-21', '감수분열', {
  h: 260, dur: 14, scrub: 1, still: 6, see: '첫 번째 분열에서는 상동염색체가, 두 번째 분열에서는 염색분체가 나뉩니다.',
  draw(v, t){
    const p = t / 14 * 6, i = Math.min(5, Math.floor(p)), con = seg(p, .6, 1), pair = seg(p, 1, 1.7), s1 = seg(p, 2, 2.8), c1 = seg(p, 2.7, 3.3), s2 = seg(p, 4, 4.7), c2 = seg(p, 4.6, 5.2), cx = 180, cy = 116;
    let s = '';
    const X = lerp(44, 92, c1), Y = lerp(0, 52, c2);
    if(c1 <= 0) s += cell(cx, cy, 104, 80);
    else for(const q of [-1, 1]){
      if(c2 <= 0) s += cell(cx + q * X, cy, lerp(84, 72, c1), lerp(80, 68, c1));
      else for(const r of [-1, 1]) s += cell(cx + q * X, cy + r * Y, lerp(72, 60, c2), lerp(68, 44, c2));
    }
    if(p < 1.2) s += D.c(cx, cy, 50, {f: '#ffe9ec', c: '#b0566a', w: 2, o: 1 - seg(p, .8, 1.2)}) + (con < 1 ? `<g opacity="${fr(1 - con)}">${thread(cx, cy, 1)}</g>` : '');
    // [색, 길이, 흩어진 자리, 가운데 높이, 가는 쪽]
    const set = [[RED, 40, -36, -26, -26, -1], [PINK, 40, 34, -20, -26, 1], [SKY, 27, -26, 28, 30, -1], [BLU, 27, 30, 30, 30, 1]];
    if(con > 0) for(const [c, L, x0, y0, yl, q] of set){
      let x = cx + lerp(x0, q * 9, pair), y = cy + lerp(y0, yl, pair);
      x = lerp(x, cx + q * (X + (yl < 0 ? -14 : 14)), s1); y = lerp(y, cy + yl * .3, s1);
      if(s2 <= 0) s += chr(x, y, c, L * .85, 1, {w: 5, o: con});
      else for(const r of [-1, 1]) s += chr(x, cy + r * lerp(5, Math.max(30, Y), s2), c, L * .7, 0, {w: 5, bend: 0});
    }
    return s + D.t(180, 252, MEI[i], {b: 1, s: 15});
  },
  say: (v, t) => t >= 11.7 ? '생식세포 네 개가 생기고, 염색체 수는 모세포의 절반인 2개입니다.' : t >= 6.4 ? '첫 번째 분열이 끝나면 염색체 수가 4개에서 2개로 줄어듭니다.' : '모세포의 염색체는 4개, 곧 상동염색체 두 쌍입니다. (4개로 줄여 그린 그림)',
});

fig('m13-21', '발생과 난할', {
  h: 220, see: '난할을 거듭해도 전체 크기는 거의 그대로이고, 세포 하나의 크기만 작아집니다.',
  ctl: [{k:'n', label:'난할 횟수', min:0, max:5, step:1, val:2, unit:'번'}],
  draw(v){
    const N = 2 ** v.n, R = 74, cx = 110, cy = 108; let s = D.c(cx, cy, R + 8, {f: '#fdf6ec', c: '#d8b98a', d: '5 4'});
    const ball = (x, y, r) => D.c(x, y, r, {f: '#f7b267', c: '#a85b16', w: 1.8}) + D.c(x, y, r * .28, {f: '#a85b16', o: .55});
    if(v.n === 0) s += ball(cx, cy, R);
    if(v.n === 1) s += D.e(cx - 36, cy, 37, 66, {f: '#f7b267', c: '#a85b16', w: 1.8}) + D.e(cx + 36, cy, 37, 66, {f: '#f7b267', c: '#a85b16', w: 1.8}) + D.c(cx - 36, cy, 11, {f: '#a85b16', o: .55}) + D.c(cx + 36, cy, 11, {f: '#a85b16', o: .55});
    if(v.n === 2) for(const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s += ball(cx + a * 33, cy + b * 33, 34);
    if(v.n === 3){ for(let i = 0; i < 4; i++) s += ball(cx + 42 * Math.cos(i * Math.PI / 2), cy + 42 * Math.sin(i * Math.PI / 2), 31); for(const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s += ball(cx + a * 25, cy + b * 25, 27); }
    if(v.n >= 4){ const rings = v.n === 4 ? [[10, 54, 20], [5, 24, 19], [1, 0, 17]] : [[16, 60, 14], [10, 37, 14], [5, 16, 13], [1, 0, 11]]; for(const [k, d, r] of rings) for(let i = 0; i < k; i++) s += ball(cx + d * Math.cos(i * 2 * Math.PI / k + d), cy + d * Math.sin(i * 2 * Math.PI / k + d), r); }
    // 세포 하나의 부피를 막대로
    s += D.t(272, 34, '세포 수', {c: FC.sub}) + D.t(272, 58, `${N}개`, {b: 1, s: 19}) + D.t(272, 94, '세포 하나의 부피', {c: FC.sub}) + D.r(212, 104, 120, 16, {f: FC.soft, r: 4}) + D.r(212, 104, Math.max(3, 120 / N), 16, {f: '#f08c00', r: 4}) + D.t(272, 142, N === 1 ? '수정란 그대로' : `수정란의 1/${N}`, {b: 1, c: FC.amber});
    return s + D.t(272, 172, '전체 부피', {c: FC.sub}) + D.r(212, 180, 120, 16, {f: '#f08c00', r: 4}) + D.t(110, 212, v.n ? `${N}세포기` : '수정란', {b: 1, s: 14});
  },
  say: v => v.n ? `난할 ${v.n}번으로 세포가 ${2 ** v.n}개가 되었습니다.${v.n >= 3 ? ' 뒤쪽 세포는 가려서 다 보이지 않습니다.' : ''}` : '수정란은 세포 한 개입니다.',
});

const GT = ['RR', 'Rr', 'rr'];
const pea = (x, y, r, round, yel) => { const o = {f: yel ? '#ffd43b' : '#69b36b', c: yel ? '#a87b00' : '#2f6b34', w: 1.6}; if(round) return D.c(x, y, r, o); const pts = Array.from({length: 24}, (_, i) => { const a = i * Math.PI / 12, q = r * (i % 2 ? .84 : 1.06); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }); return D.pl(pts, {z: 1, ...o}) + D.p(`M${fr(x - r * .4)} ${fr(y - r * .1)}q${fr(r * .3)} ${fr(-r * .4)} ${fr(r * .7)} 0`, {c: o.c, w: 1.2}); };
fig('m13-21', '멘델의 유전 원리', {
  h: 260, see: '어버이의 생식세포가 나뉜 뒤 자손에서 다시 만나 표의 칸을 채웁니다.',
  ctl: [{k:'m', label:'형질', opts:['모양 한 가지', '모양과 색깔'], val:0}, {k:'a', label:'어버이 1', opts:GT, val:1, when: v => !v.m}, {k:'b', label:'어버이 2', opts:GT, val:1, when: v => !v.m}],
  draw(v){
    if(!v.m){
      const A = GT[v.a], B = GT[v.b], x0 = 150, y0 = 76, w = 78; let s = '';
      s += D.t(228, 22, `어버이 1  ${A}`, {b: 1}) + pea(292, 17, 9, A[0] === 'R', 1) + D.t(16, 150, `어버이 2`, {b: 1, a: 'start'}) + D.t(16, 172, B, {b: 1, a: 'start', s: 15}) + pea(50, 167, 9, B[0] === 'R', 1);
      for(let i = 0; i < 2; i++) s += D.c(x0 + w * i + w / 2, 52, 15, {f: '#e7f1fb', c: FC.blue}) + D.t(x0 + w * i + w / 2, 57, A[i], {b: 1, s: 15}) + D.c(120, y0 + w * i + w / 2, 15, {f: '#fdecef', c: '#b03a5b'}) + D.t(120, y0 + w * i + w / 2 + 5, B[i], {b: 1, s: 15});
      for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ const g = [A[i], B[j]].sort().join(''), x = x0 + i * w, y = y0 + j * w; s += D.r(x, y, w, w, {f: '#fff', c: FC.sub, r: 0}) + pea(x + w / 2, y + 30, 17, g[0] === 'R', 1) + D.t(x + w / 2, y + 68, g, {b: 1, s: 15}); }
      return s + D.t(66, 214, '생식세포', {c: FC.sub}) + D.t(180, 252, 'R 둥근 모양(우성), r 주름진 모양(열성)', {c: FC.sub});
    }
    const G = ['RY', 'Ry', 'rY', 'ry'], x0 = 96, y0 = 50, w = 46; let s = D.t(188, 16, '어버이 1  RrYy', {b: 1}) + D.t(6, 134, '어버이 2', {b: 1, a: 'start'}) + D.t(6, 154, 'RrYy', {b: 1, a: 'start'});
    G.forEach((g, i) => { s += D.t(x0 + w * i + w / 2, 42, g, {b: 1, c: FC.blue}) + D.t(82, y0 + w * i + w / 2 + 5, g, {b: 1, c: '#b03a5b'}); });
    G.forEach((g, i) => G.forEach((q, j) => { const rd = g[0] === 'R' || q[0] === 'R', ye = g[1] === 'Y' || q[1] === 'Y'; s += D.r(x0 + i * w, y0 + j * w, w, w, {f: '#fff', c: FC.sub, w: 1.2, r: 0}) + pea(x0 + i * w + w / 2, y0 + j * w + w / 2, 14, rd, ye); }));
    return s + [[1, 1, 9], [1, 0, 3], [0, 1, 3], [0, 0, 1]].map(([r, y, n], i) => pea(306, 74 + i * 46, 12, r, y) + D.t(328, 79 + i * 46, n, {b: 1, a: 'start', s: 16})).join('') + D.t(188, 252, 'R 둥근, r 주름진, Y 노란색, y 초록색', {c: FC.sub});
  },
  say: v => {
    if(v.m) return '둥글고 노란색, 둥글고 초록색, 주름지고 노란색, 주름지고 초록색이 9 : 3 : 3 : 1로 나옵니다. 모양과 색깔은 서로 영향을 주지 않고 유전됩니다.';
    const A = GT[v.a], B = GT[v.b]; let n = 0; for(const a of A) for(const b of B) if(a === 'R' || b === 'R') n++;
    return n === 4 ? '자손은 모두 둥근 모양입니다.' : n === 0 ? '자손은 모두 주름진 모양입니다.' : `둥근 모양과 주름진 모양이 ${n === 2 ? '1 : 1' : '3 : 1'}로 나옵니다.`;
  },
});

fig('m13-21', '사람의 유전 연구', {
  h: 260, see: '부모에게 없는 형질이 자녀에게 나타난 곳을 찾으면 어느 쪽이 열성인지 알 수 있습니다.',
  ctl: [{k:'s', label:'추론 단계', opts:['가계도', '우열 찾기', '유전자형'], val:0}],
  draw(v){
    // [번호, x, y, 남자?, 마른 귀지?, 유전자형]
    const P = [[1, 96, 40, 1, 0, 'Aa'], [2, 176, 40, 0, 0, 'Aa'], [3, 72, 120, 0, 1, 'aa'], [4, 200, 120, 1, 0, 'Aa'], [5, 290, 120, 0, 1, 'aa'], [6, 214, 200, 1, 0, 'Aa'], [7, 276, 200, 0, 1, 'aa']];
    let s = D.l(96, 40, 176, 40) + D.l(136, 40, 136, 80) + D.l(72, 80, 200, 80) + D.l(72, 80, 72, 120) + D.l(200, 80, 200, 120) + D.l(200, 120, 290, 120) + D.l(245, 120, 245, 160) + D.l(214, 160, 276, 160) + D.l(214, 160, 214, 200) + D.l(276, 160, 276, 200);
    if(v.s === 1) s += D.p('M50 16H222V60H102V146H42V60H50Z', {c: FC.red, d: '6 4', w: 2, f: '#fff5f5'}) + D.l(96, 40, 176, 40) + D.l(136, 40, 136, 60) + D.l(72, 80, 72, 120);
    for(const [n, x, y, m, dry, g] of P){
      const o = {f: dry ? '#7d8fb3' : '#fff', c: FC.ink, w: 2}; s += m ? D.r(x - 15, y - 15, 30, 30, {...o, r: 1}) : D.c(x, y, 16, o);
      s += D.t(x, y + 5, n, {b: 1, c: dry ? '#fff' : FC.ink}) + (v.s === 2 ? D.t(x + 21, y + 16, g, {b: 1, a: 'start', c: FC.red, s: 14, halo: 1}) : '');
    }
    s += D.r(18, 180, 16, 16, {c: FC.ink, r: 1}) + D.t(42, 193, '남자', {a: 'start', c: FC.sub}) + D.c(86, 188, 8.5, {c: FC.ink}) + D.t(100, 193, '여자', {a: 'start', c: FC.sub}) + D.r(18, 206, 16, 16, {f: '#fff', c: FC.ink, r: 1}) + D.t(42, 219, '젖은 귀지', {a: 'start', c: FC.sub}) + D.r(18, 230, 16, 16, {f: '#7d8fb3', c: FC.ink, r: 1}) + D.t(42, 243, '마른 귀지', {a: 'start', c: FC.sub});
    return s;
  },
  say: v => ['1과 2는 젖은 귀지인데 자녀 3은 마른 귀지입니다. (꾸며 낸 가족)', '젖은 귀지인 부모에게서 마른 귀지인 자녀가 나왔으므로 마른 귀지가 열성입니다.', '열성인 3, 5, 7은 aa입니다. 자녀가 aa인 1, 2, 4와 어머니가 aa인 6은 a를 하나씩 가지므로 Aa입니다.'][v.s],
});
}
