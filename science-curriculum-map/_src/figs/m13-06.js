/* 기체의 성질 (중1) — 압력, 부피, 온도 사이의 식과 계산은 고등학교에서 다룬다 */
fig('m13-06', '압력', {
  h: 230, see: '힘이 클수록, 힘을 받는 면적이 좁을수록 스펀지가 깊이 눌립니다.',
  ctl: [{k:'F', label:'누르는 힘', min:1, max:3, step:1, val:2, fmt: x => ['작게', '중간', '크게'][x - 1]}, {k:'a', label:'닿는 면', opts:['넓은 면', '좁은 면'], val:0}],
  draw(v){
    const w = v.a ? 44 : 110, h = v.a ? 88 : 46, P = v.F * (v.a ? 2.5 : 1), d = 5 + P * 5.6, x = 138, y = 140; let s = D.gd(14, 262, 204);
    s += D.p(`M26 ${y}H${x - w / 2 - 22}Q${x - w / 2 - 4} ${y} ${x - w / 2} ${y + d}H${x + w / 2}Q${x + w / 2 + 4} ${y} ${x + w / 2 + 22} ${y}H250V204H26Z`, {f: '#ffe066', c: '#c79100', w: 2}) + span(16, i => D.e(44 + rnd(i) * 190, 190 - rnd(i + 5) * 8, 3.4, 2.2, {f: '#e6b800'}));
    s += D.r(x - w / 2, y + d - h, w, h, {f: FC.wood, c: '#8d6b3f'}) + D.a(x, y + d - h - 14 - v.F * 9, x, y + d - h - 1, {w: 4 + v.F}) + D.t(x + 20, y + d - h - 8 - v.F * 4, '힘', {b: 1, c: FC.red, a: 'start'}) + D.t(56, 128, '스펀지', {b: 1});
    return s + D.r(294, 54, 34, 150, {f: '#f1f3f5', c: FC.line, r: 0}) + D.r(294, 204 - P * 19.6, 34, P * 19.6, {f: '#ff8787', r: 0}) + D.t(311, 42, '압력', {b: 1, c: FC.red});
  },
  say: v => `${['작은', '중간', '큰'][v.F - 1]} 힘이 ${v.a ? '좁은' : '넓은'} 면적에 작용합니다. ${v.a ? '같은 힘이라도 넓은 면일 때보다 압력이 큽니다.' : '같은 힘이라도 좁은 면일 때보다 압력이 작습니다.'}`,
});

fig('m13-06', '기체의 압력', {
  h: 220, dur: 12, still: 3, see: '입자가 벽에 부딪칠 때마다 벽을 밉니다. 입자가 많으면 부딪치는 횟수가 늘어 압력이 커집니다.',
  ctl: [{k:'n', label:'입자 수', min:6, max:36, step:6, val:18, unit:'개'}],
  draw(v, t){
    const X = 28, Y = 40, W = 186, H = 142; let s = D.r(X, Y, W, H, {f: '#f8fbff', c: FC.ink, w: 3});
    gas(v.n, t / 12, X + 8, Y + 8, W - 16, H - 16, 5).forEach(([x, y]) => { s += D.c(x, y, 6.4, {f: '#1c7ed6', c: '#fff', w: 1.2}); const e = 13; if(x < X + e) s += D.a(X, y, X - 20, y, {w: 3}); else if(x > X + W - e) s += D.a(X + W, y, X + W + 20, y, {w: 3}); if(y < Y + e) s += D.a(x, Y, x, Y - 20, {w: 3}); else if(y > Y + H - e) s += D.a(x, Y + H, x, Y + H + 20, {w: 3}); });
    const g = Math.PI * (1 - v.n / 40), c = [296, 130]; s += D.p('M250 130A46 46 0 0 1 342 130', {c: '#ced4da', w: 9}) + D.l(c[0], c[1], c[0] + 38 * Math.cos(g), c[1] - 38 * Math.sin(g), {c: FC.red, w: 4}) + D.c(c[0], c[1], 6, {f: FC.ink});
    return s + D.t(296, 66, '압력', {b: 1, c: FC.red}) + D.t(256, 154, '작음', {c: FC.sub}) + D.t(336, 154, '큼', {c: FC.sub}) + D.t(290, 200, '화살표는 벽을 미는 힘', {c: FC.sub});
  },
  say: v => `입자 ${v.n}개가 벽에 ${v.n < 14 ? '드물게' : v.n < 26 ? '자주' : '매우 자주'} 부딪칩니다. 압력은 모든 방향으로 작용합니다.`,
});

fig('m13-06', '기체의 압력과 부피 관계', {
  h: 240, dur: 12, still: 3, see: '추를 올려 압력을 높이면 부피가 작아집니다. 입자의 수와 빠르기는 그대로입니다.',
  ctl: [{k:'n', label:'추', min:0, max:3, step:1, val:1, unit:'개'}],
  draw(v, t){
    const p = 1 + v.n, h = 132 / p, y = 208 - h; let s = D.r(34, y, 104, h, {f: '#eaf4fd', r: 0}) + gas(12, t / 12, 42, y + 7, 88, h - 14, 5).map(a => D.c(a[0], a[1], 6, {f: '#1c7ed6', c: '#fff', w: 1.2})).join('');
    s += D.p('M34 50V208H138V50', {w: 3}) + D.r(35, y - 12, 102, 12, {f: '#adb5bd', c: FC.ink, r: 0}) + span(v.n, i => D.r(62, y - 12 - (i + 1) * 21, 48, 20, {f: '#868e96', c: FC.ink, r: 3})) + D.t(86, 230, '온도는 일정함', {c: FC.sub});
    const gx = 196, gy = 206, X = a => gx + a * 33, Y = a => gy - 132 / a; s += D.ax(gx, gy, 156, 156, '압력', '부피') + D.pl(Array.from({length: 41}, (_, i) => { const a = .95 + i * .085; return [X(a), Y(a)]; }), {c: '#e3b3b3', w: 3}) + span(4, i => D.c(X(i + 1), Y(i + 1), 4, {f: '#fff', c: FC.red}));
    return s + D.l(X(p), gy, X(p), Y(p), {c: FC.sub, d: '4 4'}) + D.l(gx, Y(p), X(p), Y(p), {c: FC.sub, d: '4 4'}) + D.c(X(p), Y(p), 6, {f: FC.red, c: '#fff'});
  },
  say: v => v.n ? '입자 사이의 거리가 가까워지고, 입자가 벽에 부딪치는 횟수가 늘어났습니다.' : '추를 올리지 않아 대기압만 누르고 있습니다.',
});

fig('m13-06', '기체의 온도와 부피 관계', {
  h: 240, dur: 12, still: 3, see: '온도를 높이면 입자가 더 빠르게 움직여 피스톤을 밀어 올리고 부피가 커집니다.',
  ctl: [{k:'T', label:'온도', min:0, max:100, step:10, val:30, unit:'℃'}],
  draw(v, t){
    const h = 92 * (273 + v.T) / 273, y = 196 - h, k = v.T / 100; let s = D.r(34, y, 104, h, {f: mix('#e7f5ff', '#ffe3e3', k), r: 0}) + gas(12, t / 12, 42, y + 7, 88, h - 14, 3 + k * 7).map(a => D.c(a[0], a[1], 6, {f: hot(k), c: '#fff', w: 1.2})).join('');
    s += D.p('M34 44V196H138V44', {w: 3}) + D.r(35, y - 12, 102, 12, {f: '#adb5bd', c: FC.ink, r: 0}) + D.r(74, y - 28, 24, 16, {f: '#868e96', c: FC.ink, r: 2}) + D.t(86, 220, '누르는 압력은 일정함', {c: FC.sub}) + D.l(24, 104, 34, 104, {c: FC.sub, w: 2});
    const gx = 200, gy = 196, X = a => gx + a * 1.36, Y = a => gy - 92 * (273 + a) / 273; s += D.ax(gx, gy, 152, 148, '온도(℃)', '부피') + D.l(X(0), Y(0), X(100), Y(100), {c: '#e3b3b3', w: 3}) + D.l(X(0), Y(0), X(v.T), Y(v.T), {c: FC.red, w: 3.4});
    return s + D.l(X(v.T), gy, X(v.T), Y(v.T), {c: FC.sub, d: '4 4'}) + D.c(X(v.T), Y(v.T), 6, {f: FC.red, c: '#fff'}) + D.t(gx, gy + 18, '0', {c: FC.sub});
  },
  say: v => `${v.T} ℃: 부피가 ${v.T ? '0 ℃일 때보다 커졌습니다' : '가장 작습니다'}. 0 ℃일 때의 부피가 0은 아닙니다.`,
});
