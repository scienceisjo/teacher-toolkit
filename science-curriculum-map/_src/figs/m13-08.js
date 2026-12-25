/* 물질의 특성 (중2) */
fig('m13-08', '물질의 특성', {
  h: 230, see: '물의 양을 늘리면 끓기까지 오래 걸리지만, 끓는 온도는 100 ℃로 같습니다.',
  ctl: [{k:'m', label:'물의 양', opts:['100 mL', '200 mL', '300 mL'], val:0}],
  draw(v){
    const A = [100, 200, 300][v.m], C = [FC.green, FC.blue, FC.red]; let s = D.bk(30, 60, 96, 104, 26 + v.m * 26, '#cfe8fb') + D.fl(78, 206, 34) + D.t(78, 44, `${A} mL, ${A} g`, {b: 1}) + D.th(112, 50, 96, .9);
    const gx = 190, gy = 196, X = q => gx + q * 15, Y = T => gy - T * 1.32; s += D.ax(gx, gy, 160, 158, '시간(분)', '온도(℃)') + D.t(gx - 6, Y(100) + 5, '100', {a: 'end', c: FC.sub}) + D.t(gx - 6, Y(20) + 5, '20', {a: 'end', c: FC.sub});
    [0, 1, 2].forEach(i => { const tb = 2.2 * (i + 1); s += D.pl([[X(0), Y(20)], [X(tb), Y(100)], [X(9.6), Y(100) + (i - 1) * 1.6]], {c: i === v.m ? C[i] : '#d5dbe1', w: i === v.m ? 3.6 : 2}); });
    return s + D.c(X(2.2 * (v.m + 1)), Y(100), 5, {f: C[v.m], c: '#fff'}) + D.t(X(2.2 * (v.m + 1)) + 4, Y(100) + 22, '끓기 시작', {a: v.m === 2 ? 'middle' : 'start', b: 1, c: C[v.m], halo: 1});
  },
  say: v => `부피와 질량은 물의 양에 따라 달라져 물질의 특성이 아니고, 끓는 온도 100 ℃는 물질의 특성입니다.`,
});

{
const MT = [['철', 7.9, '#adb5bd'], ['알루미늄', 2.7, '#dee2e6'], ['얼음', .92, '#d0ebff'], ['나무', .6, '#e0b88a']];
fig('m13-08', '밀도', {
  h: 230, see: '크기를 바꾸면 질량과 부피가 함께 변하지만 밀도는 그대로이고, 밀도가 물보다 작은 물질만 뜹니다.',
  ctl: [{k:'m', label:'물질', opts: MT.map(m => m[0]), val:0}, {k:'V', label:'부피', min:10, max:40, step:10, val:20, unit:'cm³'}],
  draw(v){
    const [n, d, c] = MT[v.m], a = 24 + v.V * .8, M = d * v.V, top = d < 1 ? 80 - a * (1 - d) : 176 - a; let s = D.bk(24, 40, 160, 138, 98, '#cfe8fb') + D.r(104 - a / 2, top, a, a, {f: c, c: FC.ink, w: 2}) + (d < 1 ? D.r(104 - a / 2, 80, a, a * d, {f: '#74b3e0', o: .28, r: 0}) : '') + D.t(104, top + a / 2 + 5, n, {b: 1});
    s += D.t(104, 200, '물의 밀도 1 g/cm³', {c: FC.sub}) + D.t(276, 56, '질량', {c: FC.sub}) + D.t(276, 78, `${num(M)} g`, {b: 1, s: 17}) + D.l(222, 90, 330, 90, {w: 2.4}) + D.t(276, 110, `${v.V} cm³`, {b: 1, s: 17}) + D.t(276, 130, '부피', {c: FC.sub});
    return s + D.r(216, 146, 120, 44, {f: '#fff5f5', c: FC.red}) + D.t(276, 174, `${num(d, 2)} g/cm³`, {b: 1, s: 17, c: FC.red}) + D.t(276, 210, '밀도', {b: 1, c: FC.red});
  },
  say: v => `${MT[v.m][0]}의 밀도는 부피와 관계없이 ${num(MT[v.m][1], 2)} g/cm³입니다. 물보다 ${MT[v.m][1] < 1 ? '작아 뜹니다' : '커서 가라앉습니다'}. (밀도는 어림값)`,
});
}

{
const KN = [13, 21, 32, 46, 64, 86, 110, 138, 169], NC = [36, 36, 36, 36, 36, 37, 37, 38, 38], NM = ['질산 칼륨', '염화 나트륨'];
fig('m13-08', '용해도', {
  h: 240, see: '온도를 낮추면 녹을 수 있는 양이 줄어들어, 녹지 못한 만큼 고체로 가라앉습니다.',
  ctl: [{k:'m', label:'용질', opts: NM, val:0}, {k:'T', label:'물의 온도', min:0, max:80, step:10, val:60, unit:'℃'}],
  draw(v){
    const S = [KN, NC][v.m], i = v.T / 10, sol = S[i], out = Math.max(0, 100 - sol), n = Math.round(out / 3.4); let s = D.bk(22, 58, 114, 124, 104, mix('#e3f2fd', '#ffe8cc', v.T / 80 * .6)) + D.th(118, 64, 92, .1 + v.T / 100);
    let row = 0, c = 0; s += span(n, j => { const w = 11 - Math.floor(row * .5); const x = 79 + (c - (w - 1) / 2) * 9.4, y = 176 - row * 8.4; if(++c >= w){ c = 0; row++; } return D.r(x - 4, y - 4, 8, 8, {f: '#fff', c: '#5c7cfa', w: 1.4, r: 1}); });
    s += D.t(79, 30, `물 100 g에 ${NM[v.m]}`, {b: 1}) + D.t(79, 48, '100 g을 넣음', {b: 1}) + D.t(79, 206, `녹은 양 ${Math.min(100, sol)} g`, {b: 1, c: FC.blue}) + D.t(79, 228, `남은 고체 ${out} g`, {b: 1, c: out ? FC.red : FC.sub});
    const gx = 200, gy = 200, X = a => gx + a * 1.76, Y = a => gy - a * .92; s += D.ax(gx, gy, 152, 164, '온도(℃)', '용해도') + [KN, NC].map((L, m) => D.pl(L.map((a, j) => [X(j * 10), Y(a)]), {c: m === v.m ? FC.red : '#ced4da', w: m === v.m ? 3.4 : 2})).join('') + D.l(gx, Y(100), X(80), Y(100), {c: FC.blue, d: '5 4'}) + D.t(gx - 5, Y(100) + 5, '100', {a: 'end', c: FC.blue});
    return s + D.c(X(v.T), Y(sol), 6, {f: FC.red, c: '#fff'}) + D.l(X(v.T), gy, X(v.T), Y(sol), {c: FC.sub, d: '4 4'});
  },
  say: v => `${v.T} ℃에서 ${NM[v.m]}의 용해도는 약 ${[KN, NC][v.m][v.T / 10]}입니다. ${v.m ? '온도에 따른 변화가 작습니다.' : '온도가 높을수록 크게 늘어납니다.'} 기체는 온도가 높을수록 적게 녹습니다.`,
});
}

{
const SB = [['물', 0, 100], ['에탄올', -114, 78]];
fig('m13-08', '녹는점과 끓는점', {
  h: 240, dur: 10, scrub: 1, still: 7, see: '그래프의 수평한 두 구간이 녹는점과 끓는점입니다. 양을 바꾸면 구간의 길이는 달라지지만 온도는 그대로입니다.',
  ctl: [{k:'m', label:'물질', opts:['물', '에탄올'], val:0}, {k:'g', label:'양', opts:['적게', '많게'], val:0}],
  draw(v, t){
    const [n, mp, bp] = SB[v.m], k = v.g ? 1 : .62, P = [[0, mp - 24], [1 * k, mp], [3.6 * k, mp], [6.2 * k, bp], [9.6 * k, bp], [9.6 * k + .4, bp + 12]], x = Math.min(t, P[5][0]); let T = P[5][1];
    for(let i = 5; i > 0; i--) if(x <= P[i][0]) T = lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
    const gx = 62, gy = 208, X = a => gx + a * 21, Y = a => gy - 10 - (a + 140) * .66; let s = D.ax(gx, gy, 286, 184, '가열 시간', '온도(℃)');
    s += D.l(gx, Y(bp), 330, Y(bp), {c: '#f3b4b4', d: '5 4'}) + D.l(gx, Y(mp), 330, Y(mp), {c: '#a9c8ea', d: '5 4'}) + D.t(gx - 6, Y(bp) + 5, num(bp), {a: 'end', b: 1, c: FC.red}) + D.t(gx - 6, Y(mp) + 5, num(mp), {a: 'end', b: 1, c: FC.blue});
    s += D.pl(P.map(p => [X(p[0]), Y(p[1])]), {c: '#d5dbe1', w: 3}) + D.pl([...P.filter(p => p[0] < x), [x, T]].map(p => [X(p[0]), Y(p[1])]), {w: 3.6}) + D.c(X(x), Y(T), 6, {f: FC.red, c: '#fff'});
    return s + D.t(326, Y(bp) - 9, '끓는점', {b: 1, c: FC.red, a: 'end'}) + D.t(326, Y(mp) + 20, '녹는점', {b: 1, c: FC.blue, a: 'end'});
  },
  say: v => `${SB[v.m][0]}의 녹는점은 ${num(SB[v.m][1])} ℃, 끓는점은 ${SB[v.m][2]} ℃입니다. 양이 달라도 같습니다. (1기압)`,
});
}

fig('m13-08', '순물질과 혼합물', {
  h: 230, see: '물은 끓는 동안 온도가 일정하지만, 소금물은 끓는 동안 온도가 계속 올라갑니다.',
  ctl: [{k:'n', label:'물에 녹인 소금', min:0, max:3, step:1, val:0, fmt: x => ['없음', '조금', '중간', '많이'][x]}],
  draw(v){
    let s = D.c(86, 110, 68, {f: '#f1f8ff', c: '#8fb8de', w: 2}); const P = []; for(let r = 0; r < 5; r++) for(let c = 0; c < 5; c++){ const x = 86 + (c - 2) * 24 + (r % 2 ? 7 : -5), y = 110 + (r - 2) * 25; if(Math.hypot(x - 86, y - 110) < 56) P.push([x, y]); }
    P.forEach(([x, y], i) => { const na = (i * 7) % P.length < v.n * 3; s += na ? D.c(x, y, 9, {f: i % 2 ? '#ffd43b' : '#b197fc', c: FC.ink, w: 1.2}) : D.mol('H2O', x, y, .72, i); });
    s += D.t(86, 28, v.n ? '소금물' : '물', {b: 1, s: 15}) + D.tag(86, 202, v.n ? '혼합물' : '순물질', {f: v.n ? '#fff4e6' : '#e7f5ff', c: v.n ? '#e8890c' : '#4a90d9', t: v.n ? '#9a4b00' : FC.blue});
    const gx = 208, gy = 190, X = a => gx + a * 14, Y = T => gy - 10 - (T - 80) * 4.6; s += D.ax(gx, gy, 144, 150, '시간', '온도(℃)') + D.t(gx - 6, Y(100) + 5, '100', {a: 'end', c: FC.sub}) + D.l(gx, Y(100), X(9.6), Y(100), {c: FC.line, d: '4 4'});
    if(v.n) s += D.pl([[X(0), Y(80)], [X(4), Y(100)], [X(9.4), Y(100)]], {c: '#a9c8ea', w: 3});
    const b = 100 + v.n * 1.1; return s + D.pl([[X(0), Y(80)], [X(4 + v.n * .2), Y(b)], [X(9.4), Y(b + v.n * 1)]], {c: v.n ? '#e8590c' : FC.blue, w: 3.6}) + D.t(X(7), Y(100) + 22, '물', {b: 1, c: FC.blue}) + (v.n ? D.t(X(7), Y(b + v.n) - 8, '소금물', {b: 1, c: '#b8410c', halo: 1}) : '');
  },
  say: v => v.n ? '물과 소금이 본래의 성질을 지닌 채 섞여 있고, 섞인 비율에 따라 끓는 온도가 달라집니다.' : '물은 한 가지 물질로 이루어져 끓는점이 100 ℃로 일정합니다.',
});

fig('m13-08', '혼합물의 분리', {
  h: 240, dur: 6, scrub: 1, still: 4, see: '카놀라유, 녹말, 소금, 물이 섞인 혼합물을 물질의 특성이 다른 점을 이용해 차례로 나눕니다.',
  ctl: [{k:'m', label:'순서', opts:['1. 카놀라유 나누기', '2. 녹말 나누기', '3. 소금과 물 나누기'], val:0}],
  draw(v, t){
    const k = seg(t, .6, 5.2), on = t > .6 && t < 5.2; let s = '';
    if(v.m === 0){ // 분별 깔때기
      const lv = lerp(56, 4, k), W = y => clamp(14 + (150 - y) * .56, 5, 44), yb = 150, tr = (y1, y2, f) => D.p(`M${180 - W(y1)} ${y1}L${180 + W(y1)} ${y1}L${180 + W(y2)} ${y2}L${180 - W(y2)} ${y2}Z`, {f, c: null});
      s += tr(yb - lv - 30, yb - lv, '#ffd43b') + tr(yb - lv, yb, '#d7e9f7') + span(12, i => { const y = yb - 5 - rnd(i) * Math.max(0, lv - 10); return lv > 14 ? D.c(180 + (rnd(i + 3) - .5) * W(y) * 1.4, y, 2.4, {f: '#fff', c: '#868e96', w: .8}) : ''; });
      s += D.p('M130 40H230L194 150V172H166V150Z', {w: 2.4}) + D.r(152, 153, 56, 7, {f: '#868e96', r: 3}) + (on ? D.l(180, 172, 180, 214, {c: '#8fc1e6', w: 4}) : '') + D.bk(138, 178, 84, 46, 40 * k, '#d7e9f7');
      s += D.t(262, 66, '카놀라유', {b: 1, a: 'start', c: '#8a6100'}) + D.l(214, 72, 256, 62, {c: FC.sub}) + D.t(76, 208, '물, 소금, 녹말', {b: 1, c: FC.blue}) + D.t(268, 130, '밀도 차이', {b: 1, s: 16, c: FC.red, a: 'start'});
    } else if(v.m === 1){ // 거름
      const n = 18; s += D.p('M124 58H236L184 132V170H176V132Z', {f: '#fff', w: 2.4}) + D.pl([[134, 62], [180, 126], [226, 62]], {c: '#c79100', w: 3}) + D.p(`M${fr(lerp(144, 176, k))} ${fr(lerp(74, 118, k))}H${fr(lerp(216, 184, k))}L180 122Z`, {f: '#d7e9f7', c: null});
      s += span(n, i => { const u = i / (n - 1) * 2 - 1, y0 = 84 + rnd(i) * 26, y1 = 119 - Math.abs(u) * 34; return D.c(180 + lerp((rnd(i + 5) - .5) * 26, u * 27, k), lerp(y0, y1, k), 3.4, {f: '#fff', c: '#868e96', w: 1.2}); });
      s += (on ? D.l(180, 170, 180, 214, {c: '#8fc1e6', w: 3, d: '5 5'}) : '') + D.bk(138, 178, 84, 46, 40 * k, '#d7e9f7') + D.t(262, 82, '녹말', {b: 1, a: 'start'}) + D.l(206, 88, 256, 78, {c: FC.sub}) + D.t(76, 208, '물, 소금', {b: 1, c: FC.blue}) + D.t(300, 130, '용해도 차이', {b: 1, s: 16, c: FC.red}) + D.t(70, 82, '거름종이', {b: 1, c: '#8a6100'}) + D.l(100, 78, 140, 72, {c: FC.sub});
    } else { // 증류
      s += D.c(82, 118, 40, {f: '#fff', c: FC.ink, w: 2.4}); const lv = lerp(34, 6, k), yy = 158 - lv - 2, hw = Math.sqrt(Math.max(0, 38 * 38 - (yy - 118) ** 2)); s += D.p(`M${fr(82 - hw)} ${fr(yy)}H${fr(82 + hw)}A38 38 0 0 1 ${fr(82 - hw)} ${fr(yy)}Z`, {f: '#d7e9f7', c: null}) + span(12, i => D.r(82 + (i % 6 - 2.5) * 6 - 2, 150 - Math.floor(i / 6) * 5, 4, 4, {f: '#fff', c: '#5c7cfa', w: 1, r: 0}));
      s += D.r(74, 44, 16, 36, {f: '#fff', w: 2.4, c: FC.ink, r: 2}) + D.fl(82, 204, 34, t / 6) + D.p('M90 56L262 130', {c: FC.ink, w: 12}) + D.p('M90 56L262 130', {c: '#fff', w: 8}) + D.p('M140 66L236 108L228 128L132 86Z', {f: '#a5d8ff', c: FC.blue, o: .55});
      s += on ? span(6, i => { const u = (i / 6 + t / 2) % 1; return D.c(90 + u * 172, 56 + u * 74, 3, {f: u < .4 ? '#ff922b' : '#1c7ed6'}); }) + D.l(264, 134, 264, 200, {c: '#8fc1e6', w: 3, d: '4 6'}) : '';
      s += D.bk(230, 160, 70, 54, 44 * k, '#cfe8fb') + D.t(30, 190, '소금', {b: 1}) + D.l(38, 176, 66, 154, {c: FC.sub}) + D.t(326, 200, '물', {b: 1, c: FC.blue}) + D.t(206, 60, '찬물로 식힘', {b: 1, a: 'start', c: FC.blue}) + D.t(306, 96, '끓는점 차이', {b: 1, s: 16, c: FC.red});
    }
    return s;
  },
  say: v => ['카놀라유는 물보다 밀도가 작아 위에 뜨므로, 아래층의 액체를 먼저 받아 냅니다.', '소금은 물에 녹고 녹말은 녹지 않으므로, 거름종이 위에 녹말이 남습니다.', '물이 먼저 끓어 나오므로 식혀서 모으면 물을, 남은 고체에서 소금을 얻습니다.'][v.m],
});
