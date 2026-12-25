/* 열 (중1) — 열량을 식으로 계산하지 않는다 */
fig('m13-03', '온도와 입자 운동', {
  h: 220, dur: 12, still: 4, see: '온도를 높이면 입자가 더 활발하게 움직이고, 잉크가 더 빨리 퍼집니다.',
  ctl: [{k:'T', label:'물의 온도', min:10, max:90, step:10, val:30, unit:'℃'}],
  draw(v, t){
    const q = t / 12, k = clamp((v.T - 10) / 80, 0, 1), sp = clamp(t / 12 * (.55 + k * 2.6), 0, 1);
    let s = D.bk(24, 50, 116, 140, 118, '#e3f2fd') + span(34, i => { const x0 = 82, y0 = 82, x = 32 + rnd(i) * 100, y = 82 + rnd(i + 60) * 98; return D.c(lerp(x0, x, sp), lerp(y0, y, sp), 5 + 5 * sp, {f: '#364fc7', o: .5 - .26 * sp}); });
    s += D.t(82, 32, '잉크를 떨어뜨린 물', {b: 1}) + D.c(256, 122, 78, {f: '#f1f8ff', c: '#8fb8de', w: 2}) + D.p('M140 118L180 100M140 126L180 144', {c: FC.line, d: '4 4'}) + D.t(256, 32, '입자 모형', {b: 1});
    gas(15, q, 206, 72, 100, 100, 1.5 + k * 9).forEach(([x, y]) => { s += D.c(x, y, 8, {f: hot(k), c: '#fff', w: 1.4}); });
    return s;
  },
  say: v => `${v.T} ℃: 입자가 ${v.T <= 30 ? '느리게' : v.T <= 60 ? '조금 빠르게' : '빠르게'} 움직입니다.`,
});

fig('m13-03', '열평형', {
  h: 230, dur: 10, scrub: 1, still: 4, see: '뜨거운 물의 온도는 내려가고 찬물의 온도는 올라가다가, 두 선이 만난 뒤에는 온도가 그대로입니다.',
  ctl: [{k:'H', label:'뜨거운 물의 처음 온도', min:40, max:80, step:10, val:80, unit:'℃'}],
  draw(v, t){
    const m = (v.H + 20) / 2, f = x => (v.H - m) * Math.exp(-x * .55), a = m + f(t), b = m - f(t), q = t / 10, K = T => clamp((T - 10) / 75, 0, 1);
    let s = D.r(16, 62, 62, 92, {f: mix('#ffffff', hot(K(a)), .28), c: FC.ink, r: 2}) + D.r(78, 62, 62, 92, {f: mix('#ffffff', hot(K(b)), .28), c: FC.ink, r: 2});
    gas(6, q, 26, 74, 42, 68, 2 + K(a) * 9).forEach(([x, y]) => { s += D.c(x, y, 5.5, {f: hot(K(a))}); }); gas(6, q, 88, 74, 42, 68, 2 + K(b) * 9, 20).forEach(([x, y]) => { s += D.c(x, y, 5.5, {f: hot(K(b))}); });
    s += D.t(47, 50, `${Math.round(a)} ℃`, {b: 1, c: FC.red}) + D.t(109, 50, `${Math.round(b)} ℃`, {b: 1, c: FC.blue}) + D.t(47, 174, '뜨거운 물', {}) + D.t(109, 174, '찬물', {});
    s += Math.round(a) !== Math.round(b) ? D.a(78 - (a - b) * .3 - 8, 196, 78 + (a - b) * .3 + 8, 196, {c: '#e8590c', w: 6}) + D.t(78, 220, '열', {b: 1, c: '#b35c00'}) : D.t(78, 204, '열평형', {b: 1, c: FC.green, s: 15});
    const gx = 184, gy = 188, X = x => gx + x * 15.5, Y = T => gy - T * 1.62; s += D.ax(gx, gy, 166, 146, '시간(분)', '온도(℃)');
    const cur = g => D.pl(Array.from({length: 41}, (_, i) => { const x = t * i / 40; return [X(x), Y(g(x))]; }), {c: g === hi ? FC.red : FC.blue, w: 2.6}), hi = x => m + f(x), lo = x => m - f(x);
    return s + D.l(gx, Y(m), X(10), Y(m), {c: FC.line, d: '4 4'}) + cur(hi) + cur(lo) + D.c(X(t), Y(a), 4.5, {f: FC.red}) + D.c(X(t), Y(b), 4.5, {f: FC.blue});
  },
  say: (v, t) => (v.H - 20) * Math.exp(-t * .55) < 1 ? `두 물의 온도가 약 ${num((v.H + 20) / 2)} ℃로 같아졌습니다. (양이 같은 두 물)` : '열이 뜨거운 물에서 찬물로 이동하고 있습니다. (양이 같은 두 물)',
});

fig('m13-03', '전도, 대류, 복사', {
  h: 220, dur: 6, still: 4, see: '입자가 떨림만 전하는지, 직접 옮겨 가는지, 물질이 없어도 열이 가는지를 비교합니다.',
  ctl: [{k:'m', label:'열의 이동', opts:['전도', '대류', '복사'], val:0}],
  draw(v, t){
    const q = t / 6; let s = '';
    if(v.m === 0){
      s += D.r(50, 84, 280, 46, {f: '#eef1f4', c: '#868e96', r: 6}) + D.fl(68, 186, 42, q) + D.r(52, 186, 32, 16, {f: '#868e96'});
      for(let i = 0; i < 13; i++) for(let j = 0; j < 2; j++){ const k = clamp(1.25 * q * 1.5 - i / 13 * 1.1 + .25, 0, 1), d = jig(i * 2 + j, q, 1 + k * 4.2, 10); s += D.c(66 + i * 20.6 + d[0], 97 + j * 20 + d[1], 6.5, {f: hot(k)}); }
      return s + D.a(110, 62, 300, 62, {c: '#e8590c', w: 5}) + D.t(205, 48, '떨림이 이웃한 입자로 전달됨', {b: 1}) + D.t(196, 156, '금속 막대', {c: FC.sub});
    }
    if(v.m === 1){
      s += D.bk(100, 40, 160, 126, 106, '#e3f2fd') + D.fl(180, 206, 32, q);
      for(let i = 0; i < 24; i++){ const L = i % 2, u = (i / 24 + q) % 1, a = u * TAU, x = 180 + (L ? 1 : -1) * (38 - 30 * Math.cos(a)), y = 113 - 38 * Math.sin(a); s += D.c(x, y, 5.5, {f: hot(clamp(1 - Math.abs(x - 180) / 74 + .1, 0, 1))}); }
      return s + D.a(180, 142, 180, 86, {c: FC.red, w: 4}) + D.a(116, 88, 116, 142, {c: FC.blue, w: 4}) + D.a(244, 88, 244, 142, {c: FC.blue, w: 4}) + D.t(180, 26, '데워진 물이 직접 올라가고 찬물이 내려옴', {b: 1});
    }
    s += D.sun(62, 104, 28); for(let r = 0; r < 3; r++){ const y = 78 + r * 26; s += D.pl(Array.from({length: 60}, (_, i) => [108 + i * 2.6, y + 5 * Math.sin(TAU * (i / 12 - q * 6))]), {c: '#f08c00', w: 2.6}); }
    s += D.a(262, 104, 284, 104, {c: '#f08c00', w: 4}) + D.c(318, 104, 28, {f: '#a5d8ff', c: FC.blue}) + D.p('M302 92q10 -10 18 0t16 4M304 116q12 8 26 0', {c: FC.green, w: 3});
    return s + D.t(62, 164, '태양', {b: 1}) + D.t(318, 164, '지구', {b: 1}) + D.t(186, 50, '사이에 물질이 없어도 열이 이동함', {b: 1});
  },
  say: v => ['전도: 금속 막대의 한쪽을 데우면 반대쪽까지 뜨거워집니다.', '대류: 주전자 바닥만 데워도 물이 골고루 뜨거워집니다.', '복사: 태양의 열이 지구까지 옵니다.'][v.m],
});

fig('m13-03', '비열', {
  h: 230, see: '같은 열을 받아도 비열이 큰 물은 온도가 적게 오르고, 비열이 작은 식용유는 많이 오릅니다.',
  ctl: [{k:'t', label:'가열한 시간', min:0, max:8, step:1, val:4, unit:'분'}],
  draw(v){
    const w = 20 + 4 * v.t, o = 20 + 8.4 * v.t; let s = '';
    for(const [x, T, n, c] of [[24, w, '물', '#cfe8fb'], [98, o, '식용유', '#ffe8a3']]) s += D.bk(x, 80, 54, 78, 58, c) + D.th(x + 27, 58, 84, clamp(T / 100, 0, 1)) + D.t(x + 27, 46, `${Math.round(T)} ℃`, {b: 1, c: FC.red}) + D.r(x - 6, 160, 66, 12, {f: v.t ? '#ff922b' : '#adb5bd', c: FC.ink}) + D.t(x + 27, 192, n, {b: 1});
    const gx = 196, gy = 188, X = m => gx + m * 17.5, Y = T => gy - T * 1.52;
    s += D.ax(gx, gy, 154, 146, '시간(분)', '온도(℃)') + D.pl([[X(0), Y(20)], [X(v.t), Y(o)]], {c: '#b35c00', w: 3}) + D.pl([[X(0), Y(20)], [X(v.t), Y(w)]], {c: FC.blue, w: 3}) + D.c(X(v.t), Y(o), 4.5, {f: '#b35c00'}) + D.c(X(v.t), Y(w), 4.5, {f: FC.blue});
    if(v.t > 1) s += D.t(X(v.t) - 8, Y(o) - 6, '식용유', {b: 1, c: '#b35c00', a: 'end', halo: 1}) + D.t(X(v.t) - 2, Y(w) + 19, '물', {b: 1, c: FC.blue, halo: 1});
    return s + D.t(88, 218, '같은 질량, 같은 세기로 가열', {c: FC.sub});
  },
  say: v => v.t ? `${v.t}분 동안 물은 ${4 * v.t} ℃, 식용유는 ${Math.round(8.4 * v.t)} ℃ 올랐습니다. (값은 예시)` : '두 액체 모두 20 ℃에서 시작합니다.',
});

fig('m13-03', '열팽창', {
  h: 220, dur: 6, see: '온도를 높이면 입자 사이의 거리가 멀어지고 부피가 커집니다. 커지는 정도는 물질마다 다릅니다.',
  ctl: [{k:'m', label:'보기', opts:['입자 모형', '물과 에탄올', '바이메탈'], val:0}, {k:'T', label:'온도', min:20, max:80, step:10, val:50, unit:'℃'}],
  draw(v, t){
    const q = t / 6, k = (v.T - 20) / 60; let s = '';
    if(v.m === 0){
      const g = 24 + k * 6, w = g * 7; s += D.r(180 - w / 2 - 6, 110 - g * 2.5 - 6, w + 12, g * 5 + 12, {f: '#fff5f0', c: '#c98a3b', w: 2, r: 4}) + D.r(180 - 90, 110 - 66, 180, 132, {c: FC.line, d: '5 4', r: 4});
      for(let i = 0; i < 7; i++) for(let j = 0; j < 5; j++){ const d = jig(i * 5 + j, q, 1 + k * 3.4, 8); s += D.c(180 + (i - 3) * g + d[0], 110 + (j - 2) * g + d[1], 8.5, {f: hot(.15 + k * .85)}); }
      return s + D.t(180, 24, '점선은 20 ℃일 때의 크기', {c: FC.sub});
    }
    if(v.m === 1){
      for(const [x, n, r, c] of [[110, '물', 14, '#74b3e0'], [250, '에탄올', 62, '#f4a6b5']]){ const top = 112 - 6 - r * k; s += D.p(`M${x - 7} 30V112L${x - 40} 178Q${x - 44} 190 ${x - 32} 190H${x + 32}Q${x + 44} 190 ${x + 40} 178L${x + 7} 112V30`, {f: '#fff', w: 2.2}) + D.p(`M${x - 5} 112L${x - 38} 178Q${x - 41} 188 ${x - 32} 188H${x + 32}Q${x + 41} 188 ${x + 38} 178L${x + 5} 112V${fr(top)}H${x - 5}Z`, {f: c, c: null}) + D.l(x - 20, 106, x + 20, 106, {c: FC.sub, d: '3 3'}) + D.l(x + 6, top, x + 24, top, {c: FC.red, w: 2}) + D.t(x, 211, n, {b: 1}); }
      return s + D.t(180, 110, '처음 높이', {c: FC.sub}) + D.t(180, 24, '같은 부피의 액체를 데움', {c: FC.sub});
    }
    const L = 210, th = k * 1.1, arc = off => Array.from({length: 31}, (_, i) => { const u = i / 30, a = th * u, R = th > .001 ? L / th : 0; return th > .001 ? [78 + (R + off) * Math.sin(a), 74 + R - (R + off) * Math.cos(a)] : [78 + L * u, 74 - off]; });
    s += D.r(48, 52, 32, 44, {f: '#868e96', c: FC.ink}) + D.pl(arc(5), {c: '#d9480f', w: 9}) + D.pl(arc(-5), {c: '#5c7cfa', w: 9}) + D.fl(190, 214, 30 * (k > 0 ? 1 : 0) + .01, q);
    return s + D.t(180, 30, '많이 팽창하는 금속', {b: 1, c: '#b8410c'}) + D.t(100, 140, '적게 팽창하는 금속', {b: 1, c: '#364fc7'}) + (k > .1 ? '' : D.t(200, 176, '20 ℃에서는 곧은 모양', {c: FC.sub}));
  },
  say: v => v.m === 0 ? '입자의 크기나 수는 그대로이고 입자 사이의 거리만 멀어집니다.' : v.m === 1 ? '온도 변화가 같을 때 에탄올이 물보다 많이 팽창합니다.' : v.T > 20 ? '두 금속이 팽창하는 정도가 달라 적게 팽창하는 쪽으로 휩니다.' : '두 금속의 길이가 같아 곧습니다.',
});
