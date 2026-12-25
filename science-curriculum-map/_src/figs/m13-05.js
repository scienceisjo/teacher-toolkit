/* 힘의 작용 (중1) — 나란한 두 힘까지, 가속도라는 말은 쓰지 않는다 */
fig('m13-05', '힘과 힘의 표시', {
  h: 210, see: '화살표가 시작하는 점, 가리키는 쪽, 길이가 각각 힘의 작용점, 방향, 크기입니다.',
  ctl: [{k:'f', label:'힘의 크기', min:1, max:5, step:1, val:3, unit:'N'},
    {k:'d', label:'힘의 방향', opts:['오른쪽', '왼쪽', '위쪽', '비스듬히'], val:0}],
  draw(v){
    const u = 26, L = v.f * u, a = [0, Math.PI, -Math.PI / 2, -Math.PI / 6][v.d];
    const ox = [150, 210, 150, 130][v.d], oy = [100, 100, 156, 150][v.d];
    const bx = [ox - 62, ox, ox - 31, ox - 62][v.d], by = [oy - 26, oy - 26, oy, oy - 12][v.d];
    const x2 = ox + L * Math.cos(a), y2 = oy + L * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a);
    let s = D.gd(20, 340, by + 52) + D.r(bx, by, 62, 52, {f: FC.wood, c: '#8d6b3f'});
    s += D.a(ox, oy, x2, y2, {w: 6}) + D.c(ox, oy, 5, {f: FC.ink});
    for(let i = 1; i < v.f; i++){ const px = ox + i * u * Math.cos(a), py = oy + i * u * Math.sin(a); s += D.l(px - nx * 6, py - ny * 6, px + nx * 6, py + ny * 6, {c: '#fff', w: 1.6}); }
    const lab = [[ox - 4, oy + 21, 'middle'], [ox + 4, oy + 21, 'middle'], [ox + 12, oy + 16, 'start'], [ox - 6, oy + 22, 'middle']][v.d];
    s += D.t(lab[0], lab[1], '작용점', {b: 1, a: lab[2], halo: 1});
    const m = [[(ox + x2) / 2, oy - 16, 'middle'], [(ox + x2) / 2, oy - 16, 'middle'], [ox + 14, (oy + y2) / 2, 'start'], [(ox + x2) / 2 + 14, (oy + y2) / 2 + 24, 'start']][v.d];
    s += D.t(m[0], m[1], `크기 ${v.f} N`, {b: 1, c: FC.red, a: m[2], halo: 1});
    return s + D.l(20, 20, 20 + u, 20, {w: 2}) + D.l(20, 16, 20, 24) + D.l(20 + u, 16, 20 + u, 24) + D.t(54, 25, '한 칸이 1 N', {a: 'start', c: FC.sub});
  },
  say: v => `${['오른쪽으로', '왼쪽으로', '위쪽으로', '오른쪽 위로'][v.d]} ${v.f} N인 힘입니다.`,
});

fig('m13-05', '합력과 힘의 평형', {
  h: 200, see: '두 힘의 크기를 같게 맞추면 합력이 0이 되어 평형을 이룹니다.',
  ctl: [{k:'m', label:'두 힘의 방향', opts:['반대 방향', '같은 방향'], val:0},
    {k:'a', label:'힘 가', min:1, max:5, step:1, val:5, unit:'N'}, {k:'b', label:'힘 나', min:1, max:5, step:1, val:3, unit:'N'}],
  draw(v){
    const u = 22, R = v.m ? v.a + v.b : v.a - v.b;
    let s = D.gd(20, 340, 118);
    if(v.m){
      s += D.r(40, 66, 60, 52, {f: FC.wood, c: '#8d6b3f'}) + D.a(100, 80, 100 + v.a * u, 80, {c: FC.blue, w: 5}) + D.a(100, 104, 100 + v.b * u, 104, {c: FC.green, w: 5});
      s += D.t(108 + v.a * u, 85, `가 ${v.a} N`, {b: 1, c: FC.blue, a: 'start'}) + D.t(108 + v.b * u, 109, `나 ${v.b} N`, {b: 1, c: FC.green, a: 'start'});
      s += D.t(70, 154, '합력', {b: 1}) + D.a(100, 149, 100 + R * u, 149, {w: 7}) + D.t(100, 178, `${v.a} + ${v.b} = ${R} N`, {a: 'start', b: 1, c: FC.red, s: 15});
    } else {
      s += D.r(150, 66, 60, 52, {f: FC.wood, c: '#8d6b3f'}) + D.a(210, 92, 210 + v.a * u, 92, {c: FC.blue, w: 5}) + D.a(150, 92, 150 - v.b * u, 92, {c: FC.green, w: 5});
      s += D.t(210 + v.a * u / 2, 78, `가 ${v.a} N`, {b: 1, c: FC.blue}) + D.t(150 - v.b * u / 2, 78, `나 ${v.b} N`, {b: 1, c: FC.green});
      s += D.a(180, 149, 180 + R * u, 149, {w: 7}) + (R ? '' : D.c(180, 149, 5, {f: FC.red})) + D.t(R > 0 ? 166 : 194, 154, '합력', {b: 1, a: R > 0 ? 'end' : 'start'});
      s += D.t(180, 180, R ? `${Math.max(v.a, v.b)} − ${Math.min(v.a, v.b)} = ${Math.abs(R)} N` : `${v.a} − ${v.b} = 0`, {b: 1, c: FC.red, s: 15});
    }
    return s + D.t(180, 30, v.m ? '나란한 두 힘이 같은 쪽으로' : '나란한 두 힘이 서로 반대쪽으로', {c: FC.sub});
  },
  say: v => v.m ? `합력은 오른쪽으로 ${v.a + v.b} N입니다.` : v.a === v.b ? '합력이 0입니다. 두 힘은 평형을 이룹니다.' : `합력은 큰 힘 쪽인 ${v.a > v.b ? '오른쪽' : '왼쪽'}으로 ${Math.abs(v.a - v.b)} N입니다.`,
});

fig('m13-05', '중력과 무게', {
  h: 250, see: '지구와 달을 바꾸면 용수철저울이 가리키는 무게만 달라지고, 윗접시저울로 잰 질량은 그대로입니다.',
  ctl: [{k:'p', label:'재는 장소', opts:['지구', '달'], val:0}, {k:'m', label:'물체의 질량', min:1, max:6, step:1, val:3, unit:'kg'}],
  draw(v){
    const g = v.p ? 9.8 / 6 : 9.8, W = v.m * g, y = 74 + W * .95, sz = 22 + v.m * 3;
    let s = D.r(0, 218, 360, 32, {f: v.p ? '#dee2e6' : '#d8f0dc', r: 0}) + D.l(0, 218, 360, 218, {c: v.p ? '#868e96' : FC.green, w: 2});
    if(v.p) s += D.e(40, 234, 16, 5, {f: '#ced4da'}) + D.e(300, 238, 22, 5, {f: '#ced4da'});
    s += D.t(180, 240, v.p ? '달' : '지구', {b: 1, s: 14});
    // 용수철저울
    s += D.l(52, 14, 128, 14, {w: 3}) + D.sp(90, 14, 90, y, 8, 9);
    s += D.r(90 - sz / 2, y, sz, sz, {f: FC.metal, c: '#5c677d'}) + D.a(90, y + sz / 2, 90, y + sz / 2 + 14 + W * .8, {w: 5}) + D.c(90, y + sz / 2, 3.5, {f: FC.ink}) + D.t(107, y + sz + 14, '중력', {a: 'start', b: 1, c: FC.red});
    for(let i = 0; i <= 6; i++) s += D.l(128, 74 + i * 9.31, i % 2 ? 133 : 137, 74 + i * 9.31, {c: FC.sub, w: 1.2});
    s += D.l(100, y, 128, y, {c: FC.red, w: 2}) + D.t(142, y + 5, `${num(W)} N`, {a: 'start', b: 1, c: FC.red, s: 15}) + D.t(142, 30, '무게', {a: 'start', b: 1});
    // 윗접시저울
    s += D.l(276, 208, 276, 120, {w: 3}) + D.l(250, 210, 302, 210, {w: 4}) + D.l(224, 122, 328, 122, {w: 3});
    s += D.p('M206 112Q224 124 242 112', {w: 2.4}) + D.p('M310 112Q328 124 346 112', {w: 2.4});
    s += D.r(224 - sz / 2.6, 112 - sz / 1.3, sz / 1.3, sz / 1.3, {f: FC.metal, c: '#5c677d'});
    for(let i = 0; i < v.m; i++) s += D.r(312 + (i % 3) * 11, 100 - Math.floor(i / 3) * 13, 10, 12, {f: '#f0c36d', c: '#8d6b3f', w: 1.2, r: 1.5});
    return s + D.t(276, 30, '질량', {b: 1}) + D.t(276, 50, `${v.m} kg`, {b: 1, c: FC.blue, s: 15});
  },
  say: v => v.p ? `달에서 잰 무게는 약 ${num(v.m * 9.8 / 6)} N으로, 지구에서 잰 ${num(v.m * 9.8)} N의 약 1/6입니다.` : `무게는 9.8 × ${v.m} = ${num(v.m * 9.8)} N입니다.`,
});

fig('m13-05', '탄성력', {
  h: 220, see: '용수철 끝을 옮긴 쪽과 탄성력의 방향은 늘 반대이고, 변형된 길이가 2배면 탄성력도 2배입니다.',
  ctl: [{k:'x', label:'누르기, 당기기', min:-4, max:8, step:1, val:4, fmt: x => x ? `${Math.abs(x)} cm ${x > 0 ? '당김' : '누름'}` : '그대로'}],
  draw(v){
    const x0 = 118, x = x0 + v.x * 9, F = Math.abs(v.x) * .5, gx = 238, gy = 186, ux = 12.5, uy = 25;
    let s = D.r(14, 48, 8, 62, {f: '#868e96', r: 1}) + D.gd(14, 214, 110) + D.l(x0, 34, x0, 118, {c: FC.line, d: '4 4'}) + D.t(x0, 28, '처음 자리', {c: FC.sub});
    s += D.sp(22, 84, x, 84, 9, 12) + D.r(x, 68, 20, 32, {f: FC.wood, c: '#8d6b3f'});
    if(v.x){
      const d = v.x > 0 ? 1 : -1;
      s += D.a(x + 10, 84, x + 10 - d * F * 15, 84, {w: 6}) + D.t(78, 142, `탄성력 ${num(F)} N`, {b: 1, c: FC.red});
      s += D.a(x0, 160, x, 160, {c: FC.blue, w: 3}) + D.t(78, 182, `변형된 길이 ${Math.abs(v.x)} cm`, {b: 1, c: FC.blue});
    } else s += D.t(78, 142, '탄성력 없음', {b: 1, c: FC.sub});
    s += D.a(gx, gy, gx, 62, {c: FC.ink, w: 1.8}) + D.a(gx, gy, 352, gy, {c: FC.ink, w: 1.8}) + D.l(gx, gy, gx + 8 * ux, gy - 4 * uy, {c: FC.red, w: 2.4});
    s += D.l(gx + Math.abs(v.x) * ux, gy, gx + Math.abs(v.x) * ux, gy - F * uy, {c: FC.line, d: '3 3'}) + D.l(gx, gy - F * uy, gx + Math.abs(v.x) * ux, gy - F * uy, {c: FC.line, d: '3 3'});
    return s + D.c(gx + Math.abs(v.x) * ux, gy - F * uy, 5.5, {f: FC.red, c: '#fff'}) + D.t(gx + 4, 54, '탄성력(N)', {c: FC.sub}) + D.t(296, 206, '변형된 길이(cm)', {c: FC.sub});
  },
  say: v => v.x ? `${v.x > 0 ? '오른쪽으로 당기면' : '왼쪽으로 누르면'} 탄성력은 ${v.x > 0 ? '왼쪽' : '오른쪽'}으로 ${num(Math.abs(v.x) * .5)} N입니다. (2 cm에 1 N인 용수철)` : '변형되지 않은 용수철에는 탄성력이 생기지 않습니다.',
});

fig('m13-05', '마찰력', {
  h: 210, dur: 6, see: '면이 거칠수록, 쌓은 나무 도막이 많을수록 힘 센서의 값이 커집니다.',
  ctl: [{k:'s', label:'바닥 면', opts:['유리', '나무', '사포'], val:1}, {k:'n', label:'나무 도막', min:1, max:3, step:1, val:1, unit:'개'}],
  draw(v, t){
    const F = [1, 2, 4][v.s] * v.n / 2, off = (t * 20) % 24, y = 140;
    let s = D.r(0, y, 360, 34, {f: ['#d9eef7', '#ecd3ab', '#c9b7a0'][v.s], r: 0}) + D.l(0, y, 360, y, {c: ['#5c9ab5', '#8d6b3f', '#5f4f3c'][v.s], w: 2});
    for(let i = -1; i < 16; i++){
      const x = i * 24 - off + 24;
      if(v.s === 0) s += D.l(x, y + 24, x + 9, y + 12, {c: '#fff', w: 2});
      if(v.s === 1) s += D.p(`M${fr(x)} ${y + 15}q6 -5 12 0t12 0`, {c: '#c39b62', w: 1.4});
      if(v.s === 2) s += D.pl([[x, y], [x + 4, y - 4], [x + 8, y], [x + 12, y - 4], [x + 16, y], [x + 20, y - 4], [x + 24, y]], {c: '#5f4f3c', w: 1.8}) + D.c(x + 6, y + 12, 1.6, {f: '#7d6a52'}) + D.c(x + 17, y + 22, 1.6, {f: '#7d6a52'});
    }
    const by = y - (v.s === 2 ? 4 : 1);
    for(let i = 0; i < v.n; i++) s += D.r(112, by - 26 * (i + 1), 70, 25, {f: FC.wood, c: '#8d6b3f'});
    s += D.l(182, by - 13, 238, by - 13, {w: 2}) + D.r(238, by - 25, 62, 24, {f: '#fff', c: FC.ink, r: 5}) + D.t(269, by - 8, `${num(F)} N`, {b: 1, c: FC.blue, s: 14}) + D.l(300, by - 13, 316, by - 13, {w: 2});
    s += D.a(316, by - 13, 346, by - 13, {c: FC.blue, w: 5}) + D.t(269, by - 34, '힘 센서', {c: FC.sub});
    s += D.a(112, by - 6, 112 - F * 15, by - 6, {w: 6}) + D.t(60, by - 22, '마찰력', {b: 1, c: FC.red});
    s += D.a(118, 32, 176, 32, {c: FC.sub, w: 2.4}) + D.t(147, 24, '운동 방향', {c: FC.sub});
    return s + D.t(180, 196, `바닥: ${['유리', '나무', '사포'][v.s]}`, {b: 1});
  },
  say: v => `일정한 빠르기로 끌 때 힘 센서가 ${num([1, 2, 4][v.s] * v.n / 2)} N이면 마찰력도 ${num([1, 2, 4][v.s] * v.n / 2)} N입니다. (값은 예시)`,
});

fig('m13-05', '부력', {
  h: 250, see: '추가 물에 잠기는 동안 힘 센서의 값이 줄고, 모두 잠긴 뒤에는 더 깊이 넣어도 값이 그대로입니다.',
  ctl: [{k:'d', label:'추를 넣은 깊이', min:0, max:12, step:1, val:4, unit:'cm'}],
  draw(v){
    const f = Math.min(1, v.d / 8), B = f, W = 2.7, u = 8.5, H = 8 * u, wl = 134 - f * 7, bot = wl + v.d * u, top = bot - H;
    let s = D.r(75, wl, 130, 236 - wl, {f: FC.water, r: 0}) + D.p('M74 104V237H206V104', {w: 2.4}) + D.l(75, wl, 205, wl, {c: '#4a90c2', w: 2});
    s += D.l(140, 40, 140, top, {w: 1.8}) + D.r(120, top, 40, H, {f: '#adb5bd', c: '#495057'});
    if(f > 0) s += D.r(120, Math.max(top, wl), 40, bot - Math.max(top, wl), {f: '#74b3e0', o: .55, r: 2});
    s += D.r(104, 12, 72, 28, {f: '#fff', c: FC.ink, r: 5}) + D.t(140, 31, `${num(W - B, 2)} N`, {b: 1, c: FC.blue, s: 15}) + D.t(96, 31, '힘 센서', {a: 'end', c: FC.sub});
    if(f > 0) s += D.a(140, bot + 1, 140, bot + 1 - 12 - B * 40, {w: 6}) + D.t(170, clamp(bot - 8, wl + 14, 222), '부력', {a: 'start', b: 1, c: FC.red});
    // 막대: 공기 중의 무게 = 센서 값 + 부력
    const k = 44, bx = 268, by = 206;
    s += D.r(bx, by - (W - B) * k, 42, (W - B) * k, {f: '#a9cbe8', c: FC.blue, r: 0}) + D.r(bx, by - W * k, 42, B * k, {f: '#f3b4b4', c: FC.red, r: 0}) + D.l(250, by, 330, by, {w: 2});
    s += D.t(bx + 21, by - (W - B) * k / 2 + 5, '센서', {}) + (B > .3 ? D.t(bx + 21, by - W * k + B * k / 2 + 5, '부력', {b: 1, c: FC.red}) : '');
    return s + D.t(289, 226, '무게 2.7 N', {b: 1});
  },
  say: v => { const b = Math.min(1, v.d / 8); return v.d === 0 ? '물에 넣기 전에는 2.7 N이고 물의 부력이 없습니다.' : `2.7 − ${num(2.7 - b, 2)} = ${num(b, 2)} N이 부력입니다.${v.d >= 8 ? ' 추가 모두 잠겨 부력이 더 커지지 않습니다.' : ''}`; },
});

fig('m13-05', '알짜힘과 운동 상태', {
  h: 220, dur: 4, still: 3, see: '같은 시간마다 찍힌 공의 간격은 속력을, 늘어선 모양은 운동 방향을 나타냅니다.',
  ctl: [{k:'m', label:'알짜힘', opts:['0일 때', '운동 방향', '반대 방향', '방향에 수직', '비스듬히'], val:0}],
  draw(v, t){
    const P = [
      q => [40 + 70 * q, 128], q => [36 + 12 * q + 14.5 * q * q, 128], q => [36 + 128 * q - 15.5 * q * q, 128],
      q => [180 + 76 * Math.sin(q * Math.PI / 2), 114 - 76 * Math.cos(q * Math.PI / 2)], q => [44 + 68 * q, 184 - 132 * q + 33 * q * q],
    ][v.m], at = P(t), e = .01, b = P(t + e), vx = (b[0] - at[0]) / e, vy = (b[1] - at[1]) / e;
    const F = [[0, 0], [44, 0], [-44, 0], [(180 - at[0]) * .6, (114 - at[1]) * .6], [0, 46]][v.m];
    let s = v.m < 3 ? D.gd(16, 344, 142) : v.m === 3 ? D.c(180, 114, 76, {c: FC.soft, w: 2}) + D.c(180, 114, 3, {f: FC.sub}) : D.gd(16, 344, 198);
    for(let q = 0; q <= t + .001; q += .5){ const p = P(q); s += D.c(p[0], p[1], 11, {f: '#ffd8a8', c: '#e8a35c', w: 1.2, o: .75}); }
    s += D.c(at[0], at[1], 12, {f: '#ff922b', c: '#a34a00'});
    const up = v.m === 1 || v.m === 2 ? 22 : 0;      // 나란한 두 화살표가 겹치지 않게 속력을 위에 그린다
    s += D.a(at[0], at[1] - up, at[0] + vx * .42, at[1] - up + vy * .42, {c: FC.blue, w: 4}) + D.a(at[0], at[1], at[0] + F[0], at[1] + F[1], {w: 5});
    return s + D.a(16, 18, 42, 18, {c: FC.blue, w: 4}) + D.t(48, 23, '운동 방향과 속력', {a: 'start', c: FC.blue, b: 1}) + (v.m ? D.a(196, 18, 222, 18, {w: 5}) + D.t(228, 23, '알짜힘', {a: 'start', c: FC.red, b: 1}) : D.t(196, 23, '알짜힘 0', {a: 'start', c: FC.red, b: 1}));
  },
  say: v => ['운동 상태가 변하지 않습니다. 속력도 방향도 그대로입니다.', '속력만 변합니다. 공이 점점 빨라집니다.', '속력만 변합니다. 공이 점점 느려집니다.', '방향만 변합니다. 속력은 그대로입니다.', '속력과 방향이 모두 변합니다. 비스듬히 던진 공이 이렇게 움직입니다.'][v.m],
});
