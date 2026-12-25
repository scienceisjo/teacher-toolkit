/* 전기와 자기 (중2) — 합성 저항 계산, 자기력선, 전자기 유도는 다루지 않는다 */
{
const PL = (x, y, r = 8) => D.c(x, y, r, {f: '#ffe3e3', c: FC.red, w: 1.4}) + D.l(x - r * .5, y, x + r * .5, y, {c: FC.red, w: 1.8}) + D.l(x, y - r * .5, x, y + r * .5, {c: FC.red, w: 1.8});
const EL = (x, y, r = 6.5) => D.c(x, y, r, {f: '#1c7ed6', c: '#0b4a86', w: 1.2}) + D.l(x - r * .5, y, x + r * .5, y, {c: '#fff', w: 1.8});
// 네모 회로 위의 자리. u 는 0~1, 왼쪽 위에서 시계 방향
const loop = (u, x, y, w, h) => { let d = ((u % 1) + 1) % 1 * 2 * (w + h); if(d < w) return [x + d, y]; d -= w; if(d < h) return [x + w, y + d]; d -= h; if(d < w) return [x + w - d, y + h]; return [x, y + h - (d - w)]; };

fig('m13-14', '마찰 전기와 정전기 유도', {
  h: 220, dur: 6, scrub: 1, still: 5, see: '움직이는 것은 파란 전자뿐이고, 원자핵의 (+)전하는 제자리에 있습니다.',
  ctl: [{k:'m', label:'보기', opts:['마찰할 때', '금속에 가까이할 때'], val:0}],
  draw(v, t){
    let s = '';
    if(v.m === 0){
      const r = 26 * Math.sin(TAU * Math.min(t, 3) * 1) * (t < 3 ? 1 : 0), k = seg(t, .4, 3), up = 30 * seg(t, 3.2, 4.4);
      s += D.r(56 + r, 46 - up, 220, 34, {f: '#d0ebff', c: FC.blue, r: 8}) + D.r(90, 120, 170, 60, {f: '#e6c79c', c: '#8d6b3f', r: 16});
      s += span(5, i => PL(84 + r + i * 41, 54 - up)) + span(5, i => EL(84 + r + i * 41, 71 - up)) + span(5, i => PL(112 + i * 32, 164));
      s += span(5, i => { const go = i % 2 === 0, x = 112 + i * 32, y = 140; return go ? EL(lerp(x, 105 + r + i * 41, k), lerp(y, 71 - up, k)) : EL(x, y); });
      return s + D.t(326, 68 - up, t > 3 ? '(−)전기' : '빨대', {b: 1, c: t > 3 ? FC.blue : FC.ink}) + D.t(318, 154, t > 3 ? '(+)전기' : '털가죽', {b: 1, c: t > 3 ? FC.red : FC.ink}) + D.t(180, 208, t > 3 ? '전자를 얻은 빨대와 전자를 잃은 털가죽' : '서로 문지르는 동안 전자가 옮겨 감', {c: FC.sub});
    }
    const k = seg(t, .3, 3), e = seg(t, 1, 4), x = lerp(-90, 14, k);
    s += D.r(x, 92, 100, 28, {f: '#d0ebff', c: FC.blue, r: 8}) + span(4, i => EL(x + 24 + i * 20, 106)) + D.r(140, 76, 200, 60, {f: '#e9ecef', c: '#5c677d', r: 30});
    s += span(6, i => PL(166 + i * 29.6, 94)) + span(6, i => { const u = 166 + i * 29.6; return EL(lerp(u, 246 + i * 15.6, e), 118); });
    return s + D.t(64, 74, '(−)대전체', {b: 1, c: FC.blue}) + D.t(240, 60, '금속 막대', {b: 1}) + (e > .9 ? D.t(166, 160, '(+)전기', {b: 1, c: FC.red}) + D.t(306, 160, '(−)전기', {b: 1, c: FC.blue}) : '') + D.t(180, 200, '금속의 전자가 대전체에서 먼 쪽으로 밀려남', {c: FC.sub});
  },
  say: v => v.m ? '대전체와 가까운 쪽은 대전체와 다른 전기를, 먼 쪽은 같은 전기를 띱니다.' : '전자를 얻은 물체는 (−)전기를, 잃은 물체는 (+)전기를 띱니다.',
});

fig('m13-14', '전류와 전압', {
  h: 220, dur: 6, see: '전지를 더 연결해 전압을 높이면 전자가 더 빨리 흐르고 전구가 밝아집니다. 전류의 방향은 전자와 반대입니다.',
  ctl: [{k:'n', label:'전지', min:1, max:3, step:1, val:1, unit:'개'}],
  draw(v, t){
    const x = 60, y = 50, w = 240, h = 114, q = t / 6; let s = D.r(x, y, w, h, {c: '#868e96', w: 9, r: 0});
    s += span(18, i => { const p = loop(i / 18 + q * v.n, x, y, w, h); return EL(p[0], p[1], 5.5); });     // 전자는 전지의 (−)극에서 나와 (+)극으로
    s += D.r(180 - v.n * 17 - 6, y + h - 12, v.n * 34 + 12, 24, {f: '#fff', r: 0}) + D.bat(180, y + h, v.n) + D.lamp(180, y, 20, .2 + v.n * .26);
    s += D.t(180 - v.n * 17 - 16, y + h + 24, '(−)극', {c: FC.blue, b: 1}) + D.t(180 + v.n * 17 + 18, y + h + 24, '(+)극', {c: FC.red, b: 1});
    s += D.a(330, 70, 330, 146, {c: '#1c7ed6', w: 4}) + D.a(28, 70, 28, 146, {c: FC.red, w: 4}) ;
    return s + D.t(328, 58, '전자', {b: 1, c: '#1c7ed6'}) + D.t(28, 58, '전류', {b: 1, c: FC.red}) + D.t(180, 112, `전압 ${num(v.n * 1.5)} V`, {b: 1, s: 15});
  },
  say: v => `전지 ${v.n}개의 전압은 ${num(1.5 * v.n)} V입니다. 전류는 (+)극에서 나와 (−)극으로, 전자는 그 반대로 이동합니다.`,
});

fig('m13-14', '옴의 법칙', {
  h: 230, see: '전압을 2배로 하면 전류도 2배가 되고, 저항을 2배로 하면 전류는 절반이 됩니다.',
  ctl: [{k:'V', label:'전압', min:0, max:6, step:1, val:3, unit:'V'}, {k:'r', label:'저항', opts:['10 Ω', '20 Ω', '30 Ω'], val:0}],
  draw(v){
    const R = [10, 20, 30][v.r], I = v.V / R, gx = 176, gy = 188, X = V => gx + V * 26, Y = i => gy - i * 230;
    let s = D.r(26, 74, 108, 92, {c: '#5c677d', w: 3, r: 0}) + D.r(58, 60, 44, 28, {f: '#fff', r: 0}) + D.pl([[50, 74], [56, 66], [64, 82], [72, 66], [80, 82], [88, 66], [96, 82], [104, 66], [110, 74]], {w: 2.4}) + D.t(80, 48, `저항 ${R} Ω`, {b: 1});
    s += D.r(62, 158, 36, 16, {f: '#fff', r: 0}) + D.bat(80, 166, 1) + D.t(80, 200, `전압 ${v.V} V`, {b: 1, c: FC.blue}) + (I ? D.a(134, 100, 134, 104 + I * 70, {w: 5}) : '') + D.t(80, 124, `${num(I, 2)} A`, {b: 1, c: FC.red, s: 16});
    s += D.ax(gx, gy, 172, 150, '전압(V)', '전류(A)');
    [10, 20, 30].forEach((r, i) => { s += D.pl([[X(0), Y(0)], [X(6), Y(6 / r)]], {c: i === v.r ? FC.red : '#ced4da', w: i === v.r ? 3 : 1.8}); });
    return s + D.l(X(v.V), gy, X(v.V), Y(I), {c: FC.sub, d: '4 4'}) + D.l(gx, Y(I), X(v.V), Y(I), {c: FC.sub, d: '4 4'}) + D.c(X(v.V), Y(I), 5.5, {f: FC.red, c: '#fff'});
  },
  say: v => { const R = [10, 20, 30][v.r]; return `전류 = ${v.V} V ÷ ${R} Ω = ${num(v.V / R, 2)} A`.replace('0.33', '약 0.33').replace('0.17', '약 0.17').replace('0.07', '약 0.07').replace('0.03', '약 0.03').replace('0.13', '약 0.13'); },
});

fig('m13-14', '저항의 연결', {
  h: 220, dur: 6, see: '전구 두 개를 직렬로 이으면 어두워지고, 병렬로 이으면 한 개일 때와 밝기가 같습니다.',
  ctl: [{k:'m', label:'연결', opts:['전구 1개', '직렬 2개', '병렬 2개'], val:1}],
  draw(v, t){
    const x = 60, y = 54, w = 240, h = 110, q = t / 6, W = {c: '#868e96', w: 8, r: 0}; let s = '';
    const flow = (n, k, a, b, c, d) => span(n, i => { const p = loop(i / n - q * k, a, b, c, d); return D.c(p[0], p[1], 4.2, {f: '#ffd43b', c: '#a87b00', w: 1}); });
    if(v.m < 2){ s += D.r(x, y, w, h, W) + flow(v.m ? 10 : 20, v.m ? 2 : 2, x, y, w, h); s += v.m ? D.lamp(130, y, 21, .3) + D.lamp(230, y, 21, .3) : D.lamp(180, y, 21, .85); }
    else {
      s += D.r(x, y, w, h, W) + D.l(x, 108, x + w, 108, {c: '#868e96', w: 8});
      s += flow(20, 2, x, y, w, h) + span(12, i => { const u = (i / 12 + q * 3) % 1; return D.c(x + w - u * w, 108, 4.2, {f: '#ffd43b', c: '#a87b00', w: 1}); });
      s += D.lamp(180, y, 21, .85) + D.lamp(180, 108, 21, .85);
    }
    s += D.r(160, y + h - 12, 44, 24, {f: '#fff', r: 0}) + D.bat(181, y + h, 1);
    return s + D.t(180, 204, ['전체 저항: 전구 하나의 저항', '전체 저항이 커짐', '전체 저항이 작아짐'][v.m], {b: 1, c: [FC.ink, FC.red, FC.green][v.m], s: 14});
  },
  say: v => ['전구 하나에 전지의 전압이 모두 걸립니다.', '두 전구에 같은 전류가 흐르고, 전압은 나누어 걸립니다. 하나가 끊어지면 모두 꺼집니다.', '두 전구에 같은 전압이 걸립니다. 하나가 끊어져도 다른 하나는 켜져 있습니다.'][v.m],
});

{
const AP = [['LED 전구', 10, [['빛', .8, '#f59f00'], ['열', .2, '#e8590c']]], ['선풍기', 40, [['운동', .8, '#1c7ed6'], ['열', .15, '#e8590c'], ['소리', .05, '#7b2cbf']]], ['텔레비전', 100, [['빛', .5, '#f59f00'], ['소리', .15, '#7b2cbf'], ['열', .35, '#e8590c']]], ['전기다리미', 1200, [['열', 1, '#e8590c']]]];
fig('m13-14', '전기 에너지와 소비 전력', {
  h: 220, dur: 4, see: '전기 기구마다 전기 에너지가 바뀌는 종류와 1초 동안 쓰는 양이 다릅니다.',
  ctl: [{k:'a', label:'전기 기구', opts: AP.map(a => a[0]), val:1}],
  draw(v, t){
    const [n, W, out] = AP[v.a], q = t / 4, H = 86; let y = 100 - H / 2, s = D.r(16, 57, 96, H, {f: '#fff3bf', r: 0}) + D.t(58, 96, '전기', {b: 1}) + D.t(58, 114, '에너지', {b: 1});
    out.forEach(([nm, k, c], i) => { const h = H * k, ty = out.length === 1 ? 100 - h / 2 : 26 + i * (150 / out.length) + (150 / out.length - h) / 2; s += D.p(`M220 ${fr(y)}C262 ${fr(y)} 252 ${fr(ty)} 292 ${fr(ty)}V${fr(ty + h)}C252 ${fr(ty + h)} 262 ${fr(y + h)} 220 ${fr(y + h)}Z`, {f: c, c: null, o: .45}) + D.t(298, ty + h / 2 + 5, nm, {b: 1, a: 'start', c: c === '#f59f00' ? '#9a5b00' : c}); y += h; });
    s += span(5, i => { const u = (i / 5 + q) % 1; return D.c(20 + u * 92, 68 + (i * 37) % 66, 3.4, {f: '#f08c00'}); });
    s += D.r(112, 50, 108, 100, {f: '#fff', c: FC.ink, w: 2.2, r: 12}) + D.t(166, 95, n, {b: 1, s: 14}) + D.t(166, 119, `${W.toLocaleString()} W`, {b: 1, c: FC.red, s: 16});
    return s + D.t(180, 206, `1초 동안 전기 에너지 ${W.toLocaleString()} J 사용`, {b: 1});
  },
  say: v => `${AP[v.a][0]}: 전기 에너지가 주로 ${AP[v.a][2][0][0]} 에너지로 바뀝니다. (소비 전력과 비율은 예시)`,
});
}

fig('m13-14', '코일 주위의 자기장', {
  h: 230, see: '전류를 세게 하면 나침반 바늘이 더 크게 돌아가고, 전류의 방향을 바꾸면 바늘이 반대로 돌아갑니다.',
  ctl: [{k:'i', label:'전류', min:-3, max:3, step:1, val:2, fmt: x => x ? `${['', '약하게', '중간', '세게'][Math.abs(x)]} ${x > 0 ? '(가)' : '(나)'}` : '끔'}],
  draw(v){
    const cx = 180, cy = 104, a = 66, r = 26; let s = '';
    // 뒤쪽 도선 → 앞쪽 도선. (가)는 앞면에서 아래로 흐른다 → 오른쪽이 N극
    s += span(8, i => D.p(`M${fr(cx - a + i * 18.9)} ${cy + r}Q${fr(cx - a + i * 18.9 + 14)} ${cy} ${fr(cx - a + i * 18.9 + 9)} ${cy - r}`, {c: '#e0a96d', w: 4}));
    s += span(8, i => D.p(`M${fr(cx - a + i * 18.9 - 10)} ${cy - r}Q${fr(cx - a + i * 18.9 - 15)} ${cy} ${fr(cx - a + i * 18.9)} ${cy + r}`, {c: '#c2621b', w: 5}));
    if(v.i) s += span(3, i => { const x = cx - a + 25 + i * 38, d = v.i > 0 ? 1 : -1; return D.a(x, cy - d * 15, x, cy + d * 19, {c: '#fff', w: 3}); });
    const B = (x, y) => { let bx = 0, by = -.55; for(const [px, q] of [[cx + a + 6, 1], [cx - a - 6, -1]]){ const dx = x - px, dy = y - cy, d = Math.hypot(dx, dy) || 1; bx += q * v.i * 2600 * dx / d ** 3; by += q * v.i * 2600 * dy / d ** 3; } return Math.atan2(by, bx); };
    for(const [x, y] of [[42, 104], [318, 104], [92, 32], [180, 32], [268, 32], [92, 178], [180, 178], [268, 178]]){ const g = B(x, y), c = Math.cos(g), n = Math.sin(g); s += D.c(x, y, 19, {f: '#fff', c: '#5c677d', w: 2}) + D.pl([[x + 15 * c, y + 15 * n], [x - 5 * n, y + 5 * c], [x + 5 * n, y - 5 * c]], {z: 1, f: FC.red, c: null}) + D.pl([[x - 15 * c, y - 15 * n], [x - 5 * n, y + 5 * c], [x + 5 * n, y - 5 * c]], {z: 1, f: '#adb5bd', c: null}); }
    if(v.i) s += D.t(cx + a + 24, cy - 24, v.i > 0 ? 'N' : 'S', {b: 1, s: 17, c: v.i > 0 ? FC.red : FC.blue}) + D.t(cx - a - 26, cy - 24, v.i > 0 ? 'S' : 'N', {b: 1, s: 17, c: v.i > 0 ? FC.blue : FC.red});
    return s + D.t(180, 222, '나침반의 빨간 쪽이 N극', {c: FC.sub});
  },
  say: v => v.i ? `오른손 네 손가락을 전류의 방향으로 감아쥐면 엄지가 가리키는 ${v.i > 0 ? '오른쪽' : '왼쪽'}이 N극입니다.` : '전류가 흐르지 않으면 나침반이 모두 북쪽을 가리킵니다.',
});

fig('m13-14', '자기장에서 코일이 받는 힘', {
  h: 220, dur: 4, still: .35, see: '코일의 N극 쪽은 자석의 S극으로, S극 쪽은 자석의 N극으로 끌려 코일이 돕니다. 전류의 방향을 바꾸면 반대로 돕니다.',
  ctl: [{k:'d', label:'전류의 방향', opts:['처음', '반대로'], val:0}, {k:'i', label:'전류의 세기', min:0, max:3, step:1, val:1, fmt: x => ['끔', '약하게', '중간', '세게'][x]}],
  draw(v, t){
    const dir = v.d ? -1 : 1, th = v.i ? dir * TAU * v.i * t / 4 : 0, cx = 180, cy = 104, R = 50; let s = D.r(8, 56, 74, 96, {f: '#ffc9c9', c: FC.red, r: 4}) + D.r(278, 56, 74, 96, {f: '#c5dcf5', c: FC.blue, r: 4}) + D.t(45, 112, 'N', {b: 1, s: 24, c: FC.red}) + D.t(315, 112, 'S', {b: 1, s: 24, c: FC.blue});
    s += span(3, i => D.a(90, 74 + i * 30, 270, 74 + i * 30, {c: '#d5dbe1', w: 2.4})) + D.c(cx, cy, R, {c: FC.line, d: '3 5'});
    const P = [[cx + R * Math.cos(th + Math.PI), cy + R * Math.sin(th + Math.PI)], [cx + R * Math.cos(th), cy + R * Math.sin(th)]];
    // 정류자가 반 바퀴마다 전류의 방향을 바꾸어, 코일의 N극 쪽이 늘 오른쪽 자석의 S극으로 끌려간다: (처음) 위쪽이 N극
    const g = (Math.cos(th) >= 0 ? 1 : -1) * dir, n = [Math.sin(th) * g, -Math.cos(th) * g], half = (k, f, c, l) => D.pl([P[0], P[1], [P[1][0] + n[0] * 22 * k, P[1][1] + n[1] * 22 * k], [P[0][0] + n[0] * 22 * k, P[0][1] + n[1] * 22 * k]], {z: 1, f, c, w: 2}) + (l ? D.t(cx + n[0] * 11 * k, cy + n[1] * 11 * k + 5, l, {b: 1, s: 15, c}) : '');
    s += v.i ? half(1, '#ffc9c9', FC.red, 'N') + half(-1, '#c5dcf5', FC.blue, 'S') : half(1, '#f1f3f5', FC.sub, '') + half(-1, '#f1f3f5', FC.sub, ''); s += D.l(P[0][0], P[0][1], P[1][0], P[1][1], {c: '#c2621b', w: 5});
    if(v.i){ const A = Array.from({length: 9}, (_, i) => { const a = -Math.PI / 2 + dir * (-.5 + i / 8); return [cx + 76 * Math.cos(a), cy + 76 * Math.sin(a)]; }); s += D.pl(A.slice(0, 8), {w: 4}) + D.a(A[7][0], A[7][1], A[8][0] + (A[8][0] - A[7][0]) * .6, A[8][1] + (A[8][1] - A[7][1]) * .6, {w: 4}); }
    return s + D.t(180, 194, v.i ? '코일의 N극과 S극이 자석과 밀고 당김' : '코일에 N극과 S극이 생기지 않음', {b: 1}) + D.t(180, 214, '코일을 옆에서 본 모습', {c: FC.sub});
  },
  say: v => v.i ? `코일이 ${v.d ? '시계 반대 방향' : '시계 방향'}으로 돕니다. 반 바퀴마다 전류의 방향이 바뀌어 계속 돌며, 전동기의 원리입니다.` : '전류가 흐르지 않으면 코일은 힘을 받지 않습니다.',
});
}
