/* 운동과 에너지 (중3) — 가속도라는 말을 쓰지 않고, 낙하 거리를 식으로 구하지 않는다 */
{
const car = (x, y, c = '#339af0', k = 1) => D.p(`M${fr(x - 22 * k)} ${fr(y - 6 * k)}h${fr(6 * k)}l${fr(6 * k)} ${fr(-9 * k)}h${fr(17 * k)}l${fr(7 * k)} ${fr(9 * k)}h${fr(8 * k)}v${fr(7 * k)}h${fr(-44 * k)}Z`, {f: c, c: FC.ink}) + D.c(x - 12 * k, y + 1, 5 * k, {f: '#343a40', c: '#fff', w: 1.2}) + D.c(x + 12 * k, y + 1, 5 * k, {f: '#343a40', c: '#fff', w: 1.2});
fig('m13-19', '속력과 등속 운동', {
  h: 250, dur: 5, scrub: 1, still: 3, see: '속력이 일정하면 이동 거리 그래프는 비스듬한 직선, 속력 그래프는 수평한 직선입니다.',
  ctl: [{k:'v', label:'속력', min:1, max:5, step:1, val:3, unit:'m/s'}],
  draw(v, t){
    const X = d => 34 + d * 11.6; let s = D.l(20, 62, 344, 62, {w: 2}) + span(6, i => D.l(X(i * 5), 62, X(i * 5), 68) + D.t(X(i * 5), 82, i * 5, {c: FC.sub})) + D.t(346, 98, '이동 거리(m)', {a: 'end', c: FC.sub});
    for(let i = 0; i <= Math.floor(t + 1e-6); i++) s += D.c(X(v.v * i), 62, 3.4, {f: FC.red}); s += car(X(v.v * t), 54);
    const g = (x0, yl, max, f) => { const y0 = 222, GX = q => x0 + q * 24, GY = y => y0 - y / max * 78; return D.ax(x0, y0, 138, 92, '시간(s)', yl) + D.pl([[GX(0), GY(f(0))], [GX(t), GY(f(t))]], {c: FC.red, w: 3}) + D.c(GX(t), GY(f(t)), 4.6, {f: FC.red}); };
    return s + g(32, '이동 거리(m)', 25, q => v.v * q) + g(206, '속력(m/s)', 5, () => v.v);
  },
  say: (v, t) => `${num(t)}초 동안 이동 거리 = ${v.v} × ${num(t)} = ${num(v.v * Number(t.toFixed(1)))} m`,
});

fig('m13-19', '속력이 일정하게 변하는 운동', {
  h: 240, dur: 4, scrub: 1, still: 3, see: '같은 시간 동안 속력이 같은 크기만큼 변하므로 시간-속력 그래프가 직선이고, 빗면이 가파를수록 많이 기웁니다.',
  ctl: [{k:'m', label:'공의 운동', opts:['내려갈 때', '올라갈 때'], val:0}, {k:'g', label:'빗면', opts:['완만함', '가파름'], val:0}],
  draw(v, t){
    const a = [1, 2][v.g], v0 = v.m ? a * 4 : 0, d = q => v.m ? v0 * q - a * q * q / 2 : a * q * q / 2, V = q => v.m ? v0 - a * q : a * q, L = 8 * a, k = 150 / L, th = [.28, .55][v.g];
    const bx = 14, by = 176, tip = [bx + 156, by - 156 * Math.tan(th)], P = q => { const u = v.m ? d(q) * k : 150 - d(q) * k, c = Math.cos(th), n = Math.sin(th); return [bx + 6 + u * c - 9 * n, by - 4 - u * n - 9 * c]; };
    let s = D.pl([[bx, by], [bx + 156, by], tip], {z: 1, f: '#eef1f4', c: '#5c677d', w: 2});
    for(let i = 0; i <= Math.floor(t + 1e-6); i++){ const p = P(i); s += D.c(p[0], p[1], 8, {f: '#ffd8a8', c: '#e8a35c', w: 1.2}); } const p = P(t); s += D.c(p[0], p[1], 9, {f: '#ff922b', c: '#a34a00'}) + D.t(92, 204, '1초마다 찍은 공의 자리', {c: FC.sub});
    const gx = 206, gy = 188, X = q => gx + q * 31, Y = y => gy - y * 15; s += D.ax(gx, gy, 142, 140, '시간(s)', '속력(m/s)') + D.l(X(0), Y(V(0)), X(4), Y(V(4)), {c: '#f3b4b4', w: 2, d: '5 4'}) + D.l(X(0), Y(V(0)), X(t), Y(V(t)), {c: FC.red, w: 3}) + D.c(X(t), Y(V(t)), 5, {f: FC.red});
    return s + span(4, i => D.c(X(i + 1), Y(V(i + 1)), 3, {f: '#fff', c: FC.red})) + D.t(102, 32, `지금 속력 ${num(V(t))} m/s`, {b: 1, c: FC.red, s: 14});
  },
  say: v => `속력이 1초마다 ${[1, 2][v.g]} m/s씩 ${v.m ? '줄어듭니다' : '늘어납니다'}. (값은 예시)`,
});

fig('m13-19', '자유 낙하 운동', {
  h: 260, dur: 3, scrub: 1, still: 2, see: '질량이 달라도 두 물체가 나란히 떨어지고, 속력은 1초마다 9.8 m/s씩 커집니다.',
  ctl: [{k:'m', label:'물체', opts:['쇠공과 나무공', '쇠공과 깃털'], val:0}],
  draw(v, t){
    const Y = q => 34 + 4.9 * q * q * 4.35; let s = D.gd(10, 176, 240);
    for(let i = 0; i <= Math.floor(t * 2 + 1e-6); i++){ const y = Y(i / 2); s += D.c(56, y, 10, {f: '#dee2e6', c: '#adb5bd', w: 1}) + D.c(110, y, v.m ? 5 : 10, {f: '#f3e3c7', c: '#d9bd8b', w: 1}); }
    const y = Y(t); s += D.c(56, y, 11, {f: '#868e96', c: FC.ink}) + (v.m ? D.p(`M110 ${fr(y - 13)}q11 12 0 26q-11 -14 0 -26M110 ${fr(y - 13)}v30`, {f: '#fff', c: FC.sub}) : D.c(110, y, 11, {f: '#e6b877', c: '#8d6b3f'}));
    if(t > .1) s += D.a(144, y, 144, Math.min(238, y + t * 14), {c: FC.blue, w: 4});
    s += D.t(56, 16, '쇠공', {b: 1}) + D.t(110, 16, ['나무공', '깃털'][v.m], {b: 1});
    const gx = 214, gy = 208, X = q => gx + q * 40, G = u => gy - u * 5; s += D.ax(gx, gy, 136, 164, '시간(s)', '속력(m/s)') + D.l(X(0), G(0), X(t), G(9.8 * t), {c: FC.red, w: 3});
    for(let i = 1; i <= 3; i++) s += D.l(gx - 4, G(9.8 * i), gx, G(9.8 * i)) + D.t(gx - 7, G(9.8 * i) + 5, num(9.8 * i), {a: 'end', c: FC.sub}) + (t >= i - 1e-6 ? D.c(X(i), G(9.8 * i), 4, {f: FC.red}) : '');
    return s + D.c(X(t), G(9.8 * t), 5, {f: FC.red, c: '#fff'});
  },
  say: (v, t) => `${num(t)}초일 때 속력은 ${num(9.8 * Math.round(t * 10) / 10)} m/s입니다.${v.m ? ' 공기가 없는 곳에서 떨어뜨린 모습입니다.' : ' 공기 저항이 없다고 봅니다.'}`,
});

fig('m13-19', '일과 에너지', {
  h: 230, see: '한 일의 양은 힘과 이동 거리를 두 변으로 하는 사각형의 넓이와 같습니다. 힘과 이동 방향이 수직이면 일은 0입니다.',
  ctl: [{k:'m', label:'힘의 방향', opts:['이동 방향', '이동 방향에 수직'], val:0}, {k:'F', label:'힘', min:1, max:5, step:1, val:3, unit:'N'}, {k:'s', label:'이동 거리', min:0, max:5, step:1, val:4, unit:'m'}],
  draw(v){
    const u = 28, x0 = 30, x1 = x0 + v.s * u, y = 128, W = v.m ? 0 : v.F * v.s; let s = '';
    if(v.m){ // 상자를 든 채 옆으로 걸어감
      const man = (x, o) => `<g opacity="${o}">` + D.c(x, 62, 9, {f: '#ffd8b5', c: '#8a4b1e'}) + D.l(x, 71, x, 102, {w: 4, c: FC.blue}) + D.l(x, 102, x - 8, y, {w: 4}) + D.l(x, 102, x + 8, y, {w: 4}) + D.l(x, 80, x + 20, 88, {w: 4, c: FC.blue}) + D.r(x + 12, 70, 20, 18, {f: FC.wood, c: '#8d6b3f'}) + `</g>`;
      s += man(x0, .35) + (v.s ? man(x1, 1) : '') + D.a(x1 + 22, 70, x1 + 22, 66 - v.F * 7, {w: 5}) + D.t(x1 + 32, 40, `${v.F} N`, {b: 1, c: FC.red, a: 'start'});
    } else s += D.r(x0 - 14, y - 30, 30, 30, {c: '#8d6b3f', d: '4 3'}) + D.r(x1 - 14, y - 30, 30, 30, {f: FC.wood, c: '#8d6b3f'}) + D.a(x1 + 16, y - 15, x1 + 20 + v.F * 9, y - 15, {w: 5}) + D.t(x1 + 24 + v.F * 9 > 190 ? 0 + x1 + 20 : x1 + 20, y - 38, `${v.F} N`, {b: 1, c: FC.red, a: 'start'});
    s += D.gd(10, 226, y); if(v.s) s += D.a(x0, y + 24, x1, y + 24, {c: FC.blue, w: 3}); s += D.t(x0 + 70, y + 48, `이동 거리 ${v.s} m`, {b: 1, c: FC.blue});
    const gx = 250, gy = 164, g = 18; s += D.ax(gx, gy, 104, 106, '거리(m)', '힘(N)') + (v.m ? '' : D.r(gx, gy - v.F * g, v.s * g, v.F * g, {f: '#ffd8a8', c: '#e8590c', r: 0}) + span(v.F * v.s, i => D.r(gx + (i % v.s) * g, gy - (Math.floor(i / v.s) + 1) * g, g, g, {c: '#e8a35c', w: 1, r: 0})));
    return s + D.t(180, 212, v.m ? '일 = 0 J' : `일 = ${v.F} N × ${v.s} m = ${W} J`, {b: 1, s: 16, c: '#b8410c'});
  },
  say: v => v.m ? '상자를 든 채 수평으로 걸으면 힘의 방향으로 움직이지 않으므로 상자에 한 일은 0입니다.' : v.s ? `상자에 ${v.F * v.s} J의 일을 했고, 그만큼 에너지가 전달됩니다.` : '물체가 움직이지 않으면 힘을 주어도 한 일은 0입니다.',
});

fig('m13-19', '중력에 의한 위치 에너지', {
  h: 240, see: '질량이나 높이를 2배로 하면 위치 에너지도 2배가 되고, 기준면을 바꾸면 같은 자리라도 값이 달라집니다.',
  ctl: [{k:'m', label:'질량', min:1, max:4, step:1, val:2, unit:'kg'}, {k:'h', label:'지면에서의 높이', min:2, max:5, step:1, val:4, unit:'m'}, {k:'b', label:'기준면', opts:['지면', '2 m 높이의 탁자'], val:0}],
  draw(v){
    const u = 34, gy = 212, r = 9 + v.m * 2.6, y = gy - v.h * u, b = v.b ? 2 : 0, H = v.h - b, E = 9.8 * v.m * H, by = gy - b * u;
    let s = D.gd(12, 238, gy) + D.r(126, gy - 2 * u, 92, 8, {f: FC.wood, c: '#8d6b3f'}) + D.l(136, gy - 2 * u + 8, 136, gy, {w: 4, c: '#8d6b3f'}) + D.l(208, gy - 2 * u + 8, 208, gy, {w: 4, c: '#8d6b3f'});
    s += D.l(12, by, 238, by, {c: FC.red, w: 2.4, d: '7 4'}) + D.t(14, by - 7, '기준면', {a: 'start', b: 1, c: FC.red, halo: 1}) + D.c(172, y - r, r, {f: '#adb5bd', c: '#495057'}) + D.t(172, y - r + 5, `${v.m}`, {b: 1});
    if(H) s += D.l(94, by, 94, y, {c: FC.blue, w: 2}) + D.l(88, y, 100, y, {c: FC.blue, w: 2}) + D.l(94, y, 160, y, {c: FC.line, d: '4 4'}) + D.t(86, (by + y) / 2 + 5, `${H} m`, {b: 1, c: FC.blue, a: 'end', halo: 1});
    return s + D.r(274, 40, 44, 172, {f: '#f1f3f5', c: FC.line, r: 0}) + D.r(274, 212 - E * .87, 44, E * .87, {f: '#ffa94d', r: 0}) + D.t(296, 28, `${num(E)} J`, {b: 1, c: '#b8410c', s: 15}) + D.t(296, 232, '위치 에너지', {b: 1});
  },
  say: v => `9.8 × ${v.m} × ${v.h - (v.b ? 2 : 0)} = ${num(9.8 * v.m * (v.h - (v.b ? 2 : 0)))} J`,
});

fig('m13-19', '운동 에너지', {
  h: 240, see: '질량이 2배면 운동 에너지도 2배, 속력이 2배면 운동 에너지는 4배가 됩니다.',
  ctl: [{k:'m', label:'질량', min:1, max:4, step:1, val:2, unit:'kg'}, {k:'v', label:'속력', min:0, max:6, step:1, val:3, unit:'m/s'}],
  draw(v){
    const E = .5 * v.m * v.v * v.v, gx = 190, gy = 196, X = q => gx + q * 24, Y = e => gy - e * 1.95;
    let s = D.gd(8, 168, 126) + car(54, 118, '#ff922b', .75 + v.m * .16) + (v.v ? D.a(60, 78, 60 + v.v * 15, 78, {c: FC.blue, w: 5}) : '') + D.t(88, 62, `${v.v} m/s`, {b: 1, c: FC.blue}) + D.t(54, 154, `${v.m} kg`, {b: 1});
    s += D.t(88, 200, `${num(E)} J`, {b: 1, s: 22, c: '#b8410c'}) + D.t(88, 178, '운동 에너지', {b: 1}) + D.ax(gx, gy, 158, 158, '속력(m/s)', '운동 에너지(J)');
    [1, 2, 3, 4].forEach(m => { s += D.pl(Array.from({length: 31}, (_, i) => [X(i / 5), Y(.5 * m * (i / 5) ** 2)]), {c: m === v.m ? FC.red : '#dee2e6', w: m === v.m ? 3 : 1.8}); });
    return s + D.l(X(v.v), gy, X(v.v), Y(E), {c: FC.sub, d: '4 4'}) + D.c(X(v.v), Y(E), 5.5, {f: FC.red, c: '#fff'});
  },
  say: v => `1/2 × ${v.m} × ${v.v}² = ${num(.5 * v.m * v.v * v.v)} J`,
});

fig('m13-19', '역학적 에너지 보존', {
  h: 250, dur: 6, scrub: 1, still: .9, see: '위치 에너지가 줄어든 만큼 운동 에너지가 늘어나고, 두 막대를 더한 높이는 늘 같습니다.',
  ctl: [{k:'m', label:'물체', opts:['떨어지는 공', '단진자'], val:0}],
  draw(v, t){
    let s = '', k;                                                    // k = 위치 에너지의 비율
    if(v.m === 0){ const q = (t % 3) / 3, y = 34 + 170 * q * q; k = 1 - q * q; s += D.gd(14, 190, 216) + D.l(40, 34, 40, 204, {c: FC.line, w: 2}) + span(5, i => D.l(35, 34 + i * 42.5, 45, 34 + i * 42.5, {c: FC.sub}) + D.t(30, 39 + i * 42.5, num(10 - i * 2.5), {a: 'end', c: FC.sub})) + D.c(110, y, 12, {f: '#ff922b', c: '#a34a00'}) + (q > .05 ? D.a(136, y, 136, Math.min(214, y + q * 40), {c: FC.blue, w: 4}) : '') + D.t(44, 20, '높이(m)', {c: FC.sub}); }
    else { const A = 1, th = A * Math.cos(TAU * t / 3), L = 150, P = a => [104 + L * Math.sin(a) * .92, 30 + L * Math.cos(a)], p = P(th); k = (1 - Math.cos(th)) / (1 - Math.cos(A)); s += D.l(60, 28, 148, 28, {w: 4}) + D.pl(Array.from({length: 21}, (_, i) => P(-A + i * A / 10)), {c: FC.line, d: '4 4'}) + D.l(104, 28, p[0], p[1], {w: 2}) + D.c(p[0], p[1], 12, {f: '#ff922b', c: '#a34a00'}) + D.t(104, 218, '가장 낮은 곳에서 가장 빠름', {c: FC.sub}); }
    const H = 150, y0 = 206, bx = [222, 266, 312], E = [k, 1 - k]; s += D.l(208, y0, 352, y0, {w: 2}) + D.l(208, y0 - H, 352, y0 - H, {c: FC.red, d: '5 4'});
    s += D.r(bx[0] - 14, y0 - H * E[0], 30, H * E[0], {f: '#4dabf7', r: 0}) + D.r(bx[1] - 14, y0 - H * E[1], 30, H * E[1], {f: '#ffa94d', r: 0}) + D.r(bx[2] - 10, y0 - H * E[0], 34, H * E[0], {f: '#4dabf7', r: 0}) + D.r(bx[2] - 10, y0 - H, 34, H * E[1], {f: '#ffa94d', r: 0});
    return s + D.t(bx[0], y0 + 20, '위치', {b: 1, c: FC.blue}) + D.t(bx[1], y0 + 20, '운동', {b: 1, c: '#b35c00'}) + D.t(bx[2] + 8, y0 + 20, '합', {b: 1}) + D.t(280, 34, `${num(98 * k, 0)} J + ${98 - Math.round(98 * k)} J = 98 J`, {b: 1, s: 14});
  },
  say: v => (v.m ? '양 끝에서는 위치 에너지가, 가장 낮은 곳에서는 운동 에너지가 가장 큽니다.' : '1 kg인 공이 10 m 높이에서 떨어질 때입니다.') + ' 공기 저항과 마찰은 없다고 봅니다.',
});
}
