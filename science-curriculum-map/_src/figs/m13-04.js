/* 물질의 상태 변화 (중1) */
{
const CS = ['#4263eb', '#1c7ed6', '#e8590c'];
// 상태 st 일 때 i 번째 입자의 자리. (X,Y,W,H) 는 그릇 안쪽
const at = (st, i, q, X, Y, W, H, n = 20) => {
  if(st === 0){ const d = jig(i, q, 1.3, 8); return [X + W / 2 + (i % 5 - 2) * 16 + d[0], Y + H - 9 - Math.floor(i / 5) * 16 + d[1]]; }
  if(st === 1){ const c = Math.max(4, Math.floor(W / 19)), d = jig(i, q, 4.5, 3); return [X + 10 + (i % c) * (W - 20) / (c - 1) + (rnd(i) - .5) * 5 + d[0], Y + H - 11 - Math.floor(i / c) * 17 + (rnd(i + 9) - .5) * 4 + d[1]]; }
  return gas(n, q, X + 8, Y + 8, W - 16, H - 16, 5)[i];
};
const dots = (a, b, k, q, X, Y, W, H, n = 20) => span(n, i => { const p = at(a, i, q, X, Y, W, H, n), r = at(b, i, q, X, Y, W, H, n); return D.c(clamp(lerp(p[0], r[0], k), X + 7, X + W - 7), clamp(lerp(p[1], r[1], k), Y + 7, Y + H - 7), 7, {f: mix(CS[a], CS[b], k), c: '#fff', w: 1.2}); });

fig('m13-04', '확산', {
  h: 220, dur: 8, scrub: 1, still: 4, see: '아무도 젓거나 부채질하지 않아도 입자가 스스로 움직여 전체로 퍼집니다.',
  ctl: [{k:'m', label:'보기', opts:['향수 냄새', '물에 떨어뜨린 잉크'], val:0}],
  draw(v, t){
    const q = t / 8, d = Math.sqrt(q); let s = '';
    if(v.m === 0){
      s += D.r(12, 26, 336, 156, {f: '#f8fbff', c: FC.line}) + gas(26, q, 20, 34, 320, 140, 4).map(p => D.c(p[0], p[1], 4, {f: '#ccd6e0'})).join('');
      s += D.r(30, 144, 32, 36, {f: '#e5dbff', c: '#7048e8', r: 5}) + D.r(40, 134, 12, 10, {f: '#7048e8', r: 2}) + D.c(318, 128, 20, {f: '#ffd8b5', c: '#8a4b1e'}) + D.p('M299 126l-7 8h8', {c: '#8a4b1e', w: 2}) + D.c(311, 122, 2.4, {f: FC.ink}) + D.p('M298 181Q298 150 318 150T340 181', {f: '#a5d8ff', c: FC.blue});
      s += span(44, i => { const j = jig(i, q, 7 * d, 3), x = lerp(46, 26 + rnd(i) * 262, d) + j[0], y = lerp(128, 38 + rnd(i + 70) * 132, d) + j[1]; return D.c(x, y, 4.6, {f: '#7048e8', c: '#fff', w: 1}); });
      return s + D.t(180, 206, '보라색은 향수 입자, 회색은 공기 입자', {c: FC.sub});
    }
    s += D.bk(96, 26, 168, 154, 138, '#e3f2fd') + gas(30, q, 104, 50, 152, 122, 3).map(p => D.c(p[0], p[1], 4, {f: '#a9cdea'})).join('');
    s += span(44, i => { const j = jig(i, q, 6 * d, 3), x = lerp(180, 108 + rnd(i) * 144, d) + j[0], y = lerp(54, 56 + rnd(i + 70) * 112, d) + j[1]; return D.c(x, clamp(y, 50, 174), 4.6, {f: '#364fc7', c: '#fff', w: 1}); });
    return s + D.t(180, 206, '진한 파란색은 잉크 입자, 연한 색은 물 입자', {c: FC.sub});
  },
  say: (v, t) => (t < 2.5 ? '입자가 한곳에 모여 있습니다.' : t < 5.5 ? '입자가 사방으로 퍼지고 있습니다.' : '입자가 전체에 고르게 퍼졌습니다.') + (v.m ? ' 물 전체의 색이 같아집니다.' : ' 멀리 있는 사람도 냄새를 맡습니다.'),
});

fig('m13-04', '증발', {
  h: 230, dur: 8, scrub: 1, still: 4, see: '액체 속이 아니라 표면에 있던 입자가 날아가고, 저울의 값이 줄어듭니다.',
  draw(v, t){
    const X = 100, Y = 96, W = 160, q = t / 8, gone = i => .25 + i * .52; let s = D.r(X, Y + 26, W, 54, {f: '#fff0d9', r: 0}) + D.p(`M${X - 4} ${Y}H${X}V${Y + 80}H${X + W}V${Y}H${X + W + 4}`, {w: 2.2}), left = 0;
    for(let i = 0; i < 30; i++){ const row = Math.floor(i / 10), c = row === 0 ? (i * 7) % 10 : i % 10, j = jig(i, q, 2.6, 4), x = X + 11 + c * 15.3 + j[0], y = Y + 34 + row * 17 + j[1], T = i < 14 ? gone(i) : 99; const out = t > T; if(!out) left++; if(!out){ s += D.c(x, y, 7, {f: '#f08c00', c: '#fff', w: 1.2}); continue; } const u = (t - T) / 1.7, yy = y - u * 112; if(yy > 14) s += D.c(x + 16 * Math.sin(u * 5 + i), yy, 7, {f: '#ffc078', c: '#e8890c', w: 1.2}); }
    return s + D.sc(180, Y + 82, 176, num(6 - (30 - left) * .2) + ' g') + D.t(56, 140, '아세톤', {b: 1}) + D.t(312, 60, '날아간 입자', {b: 1, c: '#b35c00'});
  },
  say: (v, t) => { const n = Array.from({length: 14}, (_, i) => t > .25 + i * .52).filter(Boolean).length; return n ? `표면의 입자가 날아가 질량이 6 g에서 ${num(6 - n * .2)} g으로 줄었습니다. (값은 예시)` : '아세톤 6 g을 그릇에 담아 저울에 올렸습니다. (값은 예시)'; },
});

fig('m13-04', '입자 운동', {
  h: 220, dur: 12, still: 5, see: '밀어 주는 것이 없어도 입자는 멈추지 않고, 움직이는 방향도 저마다 다릅니다.',
  ctl: [{k:'m', label:'표시', opts:['움직이는 방향', '한 입자가 지나간 길'], val:0}],
  draw(v, t){
    const q = t / 12, B = [56, 32, 248, 146], P = u => gas(14, u, B[0], B[1], B[2], B[3], 5), p = P(q), r = P(q + .0008); let s = D.r(46, 22, 268, 166, {f: '#f8fbff', c: FC.ink, w: 2});
    if(v.m) s += D.pl(Array.from({length: 110}, (_, i) => P(q - .4 + i * .4 / 109)[0]), {c: '#f5a3a3', w: 2.4});
    p.forEach(([x, y], i) => { const dx = r[i][0] - x, dy = r[i][1] - y, L = Math.hypot(dx, dy); if(!v.m && L > .01){ const ex = x + dx / L * 27, ey = y + dy / L * 27; if(ex > 48 && ex < 312 && ey > 24 && ey < 186) s += D.a(x, y, ex, ey, {c: '#868e96', w: 2.4}); } s += D.c(x, y, 8, {f: v.m && i ? '#c5d3e0' : i ? '#1c7ed6' : FC.red, c: '#fff', w: 1.4}); });
    return s + D.t(180, 210, '기체 입자 모형', {c: FC.sub});
  },
  say: v => v.m ? '빨간 입자는 벽에 부딪칠 때마다 방향이 바뀌고, 멈추지 않습니다.' : '확산과 증발은 입자가 이렇게 스스로 운동하기 때문에 일어납니다.',
});

fig('m13-04', '물질의 세 가지 상태', {
  h: 230, dur: 10, still: 3, see: '그릇을 바꾸어도 고체는 모양과 부피가, 액체는 부피가 그대로이고, 기체는 그릇을 가득 채웁니다.',
  ctl: [{k:'s', label:'상태', opts:['고체', '액체', '기체'], val:0}, {k:'g', label:'그릇', opts:['좁은 그릇', '넓은 그릇'], val:0}],
  draw(v, t){
    const W = v.g ? 236 : 104, X = 180 - W / 2, Y = 24, H = 126, q = t / 10; let s = '';
    if(v.s === 1) s += D.r(X, Y + H - (v.g ? 40 : 74), W, v.g ? 40 : 74, {f: '#d7ebfb', r: 0}); if(v.s === 0) s += D.r(180 - 42, Y + H - 67, 84, 67, {f: '#dbe4ff', c: '#4263eb', r: 2});
    s += dots(v.s, v.s, 0, q, X, Y, W, H) + D.p(`M${X} ${Y}V${Y + H}H${X + W}V${Y}`, {w: 2.4}) + (v.s === 2 ? D.l(X - 5, Y, X + W + 5, Y, {w: 5, c: '#868e96'}) : '');
    return s + [['입자 사이의 거리', ['매우 가까움', '비교적 가까움', '매우 멂']], ['입자의 배열', ['규칙적임', '불규칙함', '매우 불규칙함']], ['입자의 운동', ['제자리에서 진동', '비교적 자유로움', '매우 활발함']]].map(([a, b], i) => D.t(62 + i * 118, 184, a, {c: FC.sub}) + D.t(62 + i * 118, 208, b[v.s], {b: 1, s: 14, c: CS[v.s]})).join('');
  },
  say: v => ['고체는 모양과 부피가 일정합니다.', '액체는 부피는 일정하지만 담는 그릇에 따라 모양이 달라집니다.', '기체는 모양과 부피가 일정하지 않고 그릇을 가득 채웁니다.'][v.s],
});

{
const CH = [['융해', 0, 1, '얼음이 녹아 물이 됩니다.'], ['응고', 1, 0, '물이 얼어 얼음이 됩니다.'], ['기화', 1, 2, '젖은 빨래가 마릅니다.'], ['액화', 2, 1, '차가운 컵 표면에 물방울이 맺힙니다.'], ['승화', 0, 2, '드라이아이스의 크기가 점점 작아집니다.'], ['승화', 2, 0, '겨울철 나뭇잎에 서리가 생깁니다.']], NM = ['고체', '액체', '기체'], AT = [[216, 172], [326, 172], [271, 58]];
fig('m13-04', '상태 변화', {
  h: 220, dur: 6, scrub: 1, still: 3.4, see: '상태가 변할 때 입자의 배열과 입자 사이의 거리가 달라집니다.',
  ctl: [{k:'c', label:'변화', opts:['융해', '응고', '기화', '액화', '승화(고체→기체)', '승화(기체→고체)'], val:0}],
  draw(v, t){
    const [n, a, b] = CH[v.c], k = seg(t, 1, 5); let s = D.r(14, 40, 152, 134, {f: '#f8fbff', c: FC.ink, w: 2}) + dots(a, b, k, t / 6, 15, 41, 150, 132);
    CH.forEach(([m, f, g], i) => { const [x1, y1] = AT[f], [x2, y2] = AT[g], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, ox = -uy * 6, oy = ux * 6, on = i === v.c; s += D.a(x1 + ux * 28 + ox, y1 + uy * 24 + oy, x2 - ux * 28 + ox, y2 - uy * 24 + oy, {c: on ? FC.red : '#cfd6dd', w: on ? 4.5 : 2.4}); });
    AT.forEach(([x, y], i) => { s += D.tag(x, y, NM[i], {f: i === (k < .5 ? a : b) ? CS[i] : '#fff', c: CS[i], t: i === (k < .5 ? a : b) ? '#fff' : CS[i]}); });
    return s + D.t(90, 28, n, {b: 1, s: 16, c: FC.red}) + D.t(90, 196, `${NM[a]}에서 ${NM[b]}로`, {b: 1}) + D.t(271, 124, n, {b: 1, c: FC.red, s: 15});
  },
  say: v => `${CH[v.c][0]}: ${CH[v.c][3]}`,
});
}

fig('m13-04', '상태 변화와 질량, 부피', {
  h: 230, dur: 6, scrub: 1, still: 5, see: '입자의 수는 그대로여서 저울의 값이 변하지 않고, 입자 사이의 거리가 달라져 부피만 변합니다.',
  ctl: [{k:'m', label:'상태 변화', opts:['액체 양초가 굳을 때', '물이 얼 때', '아세톤이 기화할 때'], val:0}],
  draw(v, t){
    const k = seg(t, .8, 5), q = t / 6; let s = '', vol;
    if(v.m < 2){
      const H = lerp(68, [58, 76][v.m], k), Y = 166 - H; vol = H / 68; s += D.r(52, Y, 96, H, {f: v.m ? mix('#cfe8fb', '#e7f5ff', k) : mix('#ffe8b8', '#fff3d6', k), r: 0});
      s += span(20, i => { const c = i % 5, r = Math.floor(i / 5), sx = 100 + (c - 2) * (v.m ? 19 : 16), sy = 166 - 9 - r * (v.m ? 18.5 : 14.4), p = at(1, i, q, 52, 90, 96, 76), j = jig(i, q, 1, 6); return D.c(lerp(p[0], sx + j[0], k), lerp(p[1], sy + j[1], k), 6.6, {f: v.m ? '#1c7ed6' : '#e8890c', c: '#fff', w: 1.2}); }) + D.p('M52 62V166H148V62', {w: 2.2});
    } else {
      const R = lerp(14, 60, k); vol = 1 + 2.2 * k; s += D.e(100, 166 - R, lerp(56, 76, k), R, {f: '#fff4e6', c: '#e8890c', w: 2}); const g = gas(20, q, 50, 64, 100, 84, 5); s += span(20, i => { const x = 58 + (i % 10) * 9.3, y = 158 - Math.floor(i / 10) * 11; return D.c(lerp(x, g[i][0], k), lerp(y, g[i][1], k), 5, {f: '#e8890c', c: '#fff', w: 1}); });
    }
    s += D.sc(100, 168, 150, '50.0 g');
    const bar = (x, h, c, l) => D.r(x, 176 - h, 28, h, {f: c, c: FC.ink, w: 1.2, r: 0}) + D.t(x + 14, 193, l, {c: FC.sub}); s += D.l(204, 176, 350, 176, {w: 2});
    s += bar(208, 46, '#ced4da', '처음') + bar(240, 46, '#74c0fc', '지금') + bar(286, 46, '#ced4da', '처음') + bar(318, 46 * vol, '#ffa94d', '지금') + D.t(238, 215, '질량', {b: 1, c: FC.blue}) + D.t(316, 215, '부피', {b: 1, c: '#b35c00'});
    return s;
  },
  say: v => ['질량은 그대로이고 부피는 줄어듭니다. 물질 대부분이 응고할 때 이렇습니다.', '질량은 그대로이고 부피는 늘어납니다. 물은 다른 물질과 달리 얼 때 부피가 커집니다.', '질량은 그대로이고 부피는 크게 늘어납니다. 실제로는 그림보다 훨씬 많이 늘어납니다.'][v.m],
});

fig('m13-04', '상태 변화와 열에너지', {
  h: 240, dur: 10, scrub: 1, still: 3, see: '계속 가열하거나 냉각해도 상태가 변하는 동안에는 온도가 일정합니다.',
  ctl: [{k:'m', label:'실험', opts:['얼음을 가열할 때', '수증기를 냉각할 때'], val:0}],
  draw(v, t){
    const PT = [[0, -20], [1.5, 0], [4, 0], [6.3, 100], [9, 100], [10, 118]], P = v.m ? PT.map(([a, b]) => [10 - a, b]).reverse() : PT, f = x => { for(let i = 1; i < 6; i++) if(x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[5][1]; };
    const u = v.m ? 10 - t : t, a = u < 4 ? 0 : 1, b = a + 1, k = u < 4 ? clamp((u - 1.5) / 2.5, 0, 1) : clamp((u - 6.3) / 2.7, 0, 1), T = f(t); let s = D.r(20, 50, 124, 104, {f: '#f8fbff', c: FC.ink, w: 2}) + dots(a, b, k, t / 10, 21, 51, 122, 102, 18);
    s += D.t(82, 36, `${Math.round(T)} ℃`, {b: 1, s: 16, c: FC.red}) + (v.m ? span(3, i => D.a(48 + i * 34, 160, 48 + i * 34, 188, {c: FC.blue, w: 4})) : D.fl(56, 192, 30, t / 10) + D.fl(82, 192, 34, t / 10 + .3) + D.fl(108, 192, 30, t / 10 + .6)) + D.t(82, 214, v.m ? '열에너지를 잃음' : '열에너지를 얻음', {b: 1, c: v.m ? FC.blue : '#b8410c'});
    const gx = 206, gy = 200, X = q => gx + q * 13.6, Y = q => gy - 12 - (q + 20) * 1.02; s += D.ax(gx, gy, 146, 166, '시간', '온도(℃)') + D.t(gx - 6, Y(0) + 5, '0', {a: 'end', c: FC.sub}) + D.t(gx - 6, Y(100) + 5, '100', {a: 'end', c: FC.sub}) + D.pl(P.map(p => [X(p[0]), Y(p[1])]), {c: '#e3b3b3', w: 3});
    s += D.pl([...P.filter(p => p[0] < t), [t, T]].map(p => [X(p[0]), Y(p[1])]), {c: FC.red, w: 3.4}) + D.c(X(t), Y(T), 5.4, {f: FC.red, c: '#fff'}); const mid = z => X(v.m ? 10 - z : z);
    return s + D.t(mid(2.75), Y(0) - 9, v.m ? '응고' : '융해', {b: 1, c: '#b8410c', halo: 1}) + D.t(mid(7.6), Y(100) + 20, v.m ? '액화' : '기화', {b: 1, c: '#b8410c', halo: 1});
  },
  say: (v, t) => { const u = v.m ? 10 - t : t, c = (u > 1.5 && u < 4) || (u > 6.3 && u < 9); return c ? (v.m ? '상태가 변하면서 열에너지를 방출하므로 온도가 일정합니다.' : '흡수한 열에너지가 상태를 변화시키는 데 쓰여 온도가 일정합니다.') : `상태는 그대로이고 온도가 ${v.m ? '내려갑니다' : '올라갑니다'}.`; },
});
}
