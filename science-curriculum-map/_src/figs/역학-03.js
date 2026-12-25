/* 역학과 에너지 탄성파와 소리 — 파동 방정식은 도입하지 않는다. 소리의 속력 340 m/s 로 셈함 */
{
const WV = (x0, x1, y, A, L, p, o = {}) => D.pl(Array.from({length: Math.round((x1 - x0) / 3) + 1}, (_, i) => [x0 + i * 3, y - A * Math.sin(TAU * (i * 3 / L - p))]), {w: 2.4, ...o});
fig('역학-03', '단진동', {
  h: 246, dur: 40, still: .3, see: '변위 화살표와 가속도 화살표의 방향이 늘 반대인지 봅니다.',
  ctl: [{k:'m', label:'추의 질량', min:1, max:4, step:1, val:1, unit:'kg'}, {k:'k', label:'용수철 상수', min:10, max:40, step:10, val:10, unit:'N/m'}],
  draw(v, t){
    const T = TAU * Math.sqrt(v.m / v.k), n = Math.round(40 / T), g = TAU * n * t / 40, A = 40, X = 84, Y = 92, y = Y - A * Math.cos(g), x = X + A * Math.sin(g), r = 9 + v.m * 2; let s = D.c(X, Y, A, {c: '#74c0fc', w: 2}) + D.l(X, Y, x, y, {c: FC.line}) + D.c(X, Y, 3, {f: FC.ink}) + D.l(26, Y, 340, Y, {c: FC.line, d: '5 4'}) + D.l(x, y, 206 - r, y, {c: FC.sub, d: '3 4', w: 1.4}) + D.c(x, y, 7, {f: '#4dabf7', c: '#fff'}); s += D.r(180, 6, 52, 8, {f: '#868e96', r: 0}) + D.sp(206, 14, 206, y - r, 8, 8, {w: 1.2 + v.k / 14}) + D.r(206 - r, y - r, 2 * r, 2 * r, {f: '#ffd8a8', c: FC.ink}); s += D.a(252, Y, 252, y, {c: FC.blue, w: 5}) + D.a(286, y, 286, y + (Y - y) * .9, {c: FC.red, w: 5}) + D.t(252, 162, '변위', {b: 1, c: FC.blue}) + D.t(290, 162, '가속도', {b: 1, c: FC.red}) + D.t(84, 162, '등속 원운동', {b: 1, c: FC.blue}) + D.t(206, 162, '그림자', {b: 1, c: FC.sub});
    return s + D.t(180, 194, `T = 2π√(m/k) = 2π√(${v.m} ÷ ${v.k})`, {b: 1, s: 16}) + D.t(180, 226, `주기 ${num(T, 2)}초`, {b: 1, s: 20, c: FC.red});
  },
  say: () => '원운동하는 점의 높이와 추의 높이가 늘 같습니다. 가속도의 크기는 변위에 비례하고, 주기는 진폭과 관계가 없습니다.',
});

fig('역학-03', '탄성파의 진행', {
  h: 246, dur: 16, see: '빨간 고리가 파동을 따라 이동하는지, 제자리에서 진동하는지 봅니다.',
  ctl: [{k:'m', label:'파동', opts:['횡파', '종파'], val:0}, {k:'f', label:'진동수', min:1, max:4, step:1, val:2, unit:'Hz'}, {k:'w', label:'용수철', opts:['팽팽함', '느슨함'], val:0}],
  draw(v, t){
    const V = v.w ? 2 : 4, L = V / v.f, K = 76, Lp = L * K, p = v.f * t / 8, y0 = 78, N = 76; let s = ''; const A = v.m ? Math.min(Lp / TAU * .72, 9) : 28, P = i => { const x = 28 + i * 4.05, q = A * Math.sin(TAU * ((x - 28) / Lp - p)); return v.m ? [x + q, y0] : [x, y0 - q]; }; if(v.m) s += D.l(28, y0, 332, y0, {c: FC.soft, w: 2}) + span(N, i => { const [x, y] = P(i); return D.e(x, y, 2, 24, {c: i === 38 ? FC.red : '#5c677d', w: i === 38 ? 3.4 : 1.5}); }); else s += D.l(28, y0, 332, y0, {c: FC.line, d: '4 4'}) + span(N, i => { const [x, y] = P(i); return D.e(x, y, 2.4, 10, {c: i === 38 ? FC.red : '#5c677d', w: i === 38 ? 3.4 : 1.5}); });
    const e = Math.min(30 + Lp, 332); s += D.a(214, 24, 296, 24, {c: FC.blue, w: 5}) + D.t(168, 29, '진행 방향', {b: 1, c: FC.blue}) + D.t(76, 29, v.m ? '진동: ↔' : '진동: ↕', {b: 1, c: FC.red}) + D.l(30, 124, e, 124, {w: 2}) + D.l(30, 118, 30, 130, {w: 2}) + D.l(e, 118, e, 130, {w: 2}) + D.t(clamp((30 + e) / 2, 74, 300), 148, `파장 ${num(L, 2)} m`, {b: 1});
    return s + D.t(180, 192, `v = fλ = ${v.f} × ${num(L, 2)} = ${V} m/s`, {b: 1, s: 17}) + D.t(180, 224, v.m ? '진동 방향이 진행 방향과 나란함' : '진동 방향이 진행 방향과 수직임', {b: 1, s: 17, c: FC.red});
  },
  say: v => `속력은 매질이 정하므로 진동수를 키우면 파장이 짧아집니다. ${v.m ? '소리는 종파입니다.' : '지진파의 S파는 횡파입니다.'} (8배 느리게 나타냄)`,
});

const PU = d => Math.exp(-(d * d) / 260);
fig('역학-03', '탄성파의 투과와 반사', {
  h: 246, dur: 6, scrub: 1, still: 4.2, see: '경계에 닿은 뒤 되돌아오는 파동의 위아래가 뒤집히는지 봅니다.',
  ctl: [{k:'m', label:'보기', opts:['줄의 끝', '두 줄의 경계', '초음파 검사'], val:0}, {k:'e', label:'끝의 상태', opts:['고정된 끝', '자유로운 끝'], val:0, when: v => v.m === 0}, {k:'b', label:'오른쪽 줄', opts:['무거운 줄', '가벼운 줄'], val:0, when: v => v.m === 1}, {k:'d', label:'경계의 깊이', min:3, max:12, step:3, val:6, unit:'cm', when: v => v.m === 2}],
  draw(v, t){
    if(v.m === 2){ const Y = 40 + v.d * 9, T = 2 * v.d / 100 / 1500 * 1e6, u = t / 6, q = u / (v.d / 12 * .95) * 2, y = q < 1 ? lerp(40, Y, q) : lerp(Y, 40, Math.min(1, q - 1)); let s = D.r(20, 40, 150, 124, {f: '#ffe3d0', c: '#c98a5e', r: 0}) + D.r(74, 14, 42, 26, {f: '#ced4da', c: FC.ink}) + D.t(50, 30, '탐촉자', {b: 1}) + D.p(`M20 ${Y}Q95 ${Y - 10} 170 ${Y}V164H20Z`, {f: '#ffc9c9', c: '#a61e1e'}) + D.t(134, clamp(Y + 20, 0, 160), '장기', {b: 1, c: '#a61e1e'}) + (q >= 2 ? '' : span(3, i => D.p(`M${80 - i * 2} ${fr(y + (q < 1 ? -1 : 1) * i * 6)}q${15 + i * 2} ${q < 1 ? 8 : -8} ${30 + i * 4} 0`, {c: q < 1 ? FC.blue : FC.red, w: 2.6}))); s += D.l(196, 128, 346, 128, {w: 2}) + D.t(346, 146, '시간', {a: 'end', c: FC.sub}) + D.pl(Array.from({length: 76}, (_, i) => { const x = 196 + i * 2, g = a => Math.exp(-((x - a) ** 2) / 14); return [x, 128 - 60 * g(210) - (q >= 2 ? 34 * g(210 + v.d * 9) : 0)]; }), {c: FC.ink, w: 2}) + D.t(218, 52, '보낸 신호', {b: 1, a: 'start', c: FC.blue}) + (q >= 2 ? D.t(clamp(210 + v.d * 9, 246, 316), 84, '돌아온 신호', {b: 1, c: FC.red}) : ''); return s + D.t(180, 192, `깊이 = 1500 × ${num(T, 0)} μs ÷ 2`, {b: 1, s: 16}) + D.t(180, 224, `경계까지의 깊이 ${v.d} cm`, {b: 1, s: 19, c: FC.red}); }
    const B = v.m ? 180 : 318, c1 = v.m ? 40 : 90, x0 = 60, c = c1 * t, y0 = 84, A = 40; let R, Tn = 0, k = 1; if(v.m){ k = v.b ? 2 : .5; R = (k - 1) / (k + 1); Tn = 1 + R; } else R = v.e ? 1 : -1; const Y = x => { let y = x <= B ? PU(x - x0 - c) + R * PU(2 * B - x - x0 - c) : Tn * PU((x - B) / k + B - x0 - c); return y0 - A * y; }, P = (a, b) => Array.from({length: Math.round((b - a) / 3) + 1}, (_, i) => [a + i * 3, Y(a + i * 3)]); let s = D.l(24, y0, 340, y0, {c: FC.line, d: '4 4', w: 1.2}) + D.pl(P(24, B), {c: FC.blue, w: v.m && v.b ? 6 : 3}); if(v.m) s += D.pl(P(B, 339), {c: FC.amber, w: v.b ? 2 : 7}) + D.l(B, 28, B, 146, {c: FC.sub, d: '5 4'}) + D.t(100, 24, v.b ? '무거운 줄' : '가벼운 줄', {b: 1, c: FC.blue}) + D.t(262, 24, v.b ? '가벼운 줄' : '무거운 줄', {b: 1, c: FC.amber}); else s += v.e ? D.l(B, 30, B, 142, {c: FC.sub, w: 4}) + D.c(B, Y(B), 6, {f: '#fff', c: FC.ink, w: 2.4}) : D.r(B, 34, 18, 100, {f: '#adb5bd', c: FC.ink, r: 0}) + D.c(B, y0, 5, {f: FC.ink}); const hit = (B - x0) / c1, z = t < hit - .35 ? 0 : t < hit + .35 ? 1 : 2; s += D.t(110, 154, ['경계로 진행함', '경계에 닿음', v.m ? '일부 반사, 일부 투과' : '반사되어 돌아옴'][z], {b: 1, c: FC.sub});
    return s + D.t(180, 192, v.m ? (v.b ? '가벼운 줄로 갈 때' : '무거운 줄로 갈 때') : (v.e ? '끝이 자유롭게 움직임' : '끝이 움직이지 못함'), {b: 1, s: 15}) + D.t(180, 224, R > 0 ? '반사파의 위상이 그대로임' : '반사파의 위상이 반대로 바뀜', {b: 1, s: 18, c: FC.red});
  },
  say: v => ['고정된 끝에서는 위상이 반대로 바뀌고, 자유로운 끝에서는 그대로입니다.', '투과한 파동의 위상은 바뀌지 않고, 줄의 굵기에 따라 속력과 파장이 달라집니다.', '같은 원리로 부품 속의 금을 찾는 비파괴 검사를 합니다. (몸속 소리의 속력은 약 1500 m/s)'][v.m],
});

fig('역학-03', '도플러 효과', {
  h: 246, dur: 8, still: 4.6, see: '움직이는 음원의 앞쪽과 뒤쪽에서 파면 사이의 간격을 비교합니다.',
  ctl: [{k:'w', label:'음원의 속력', min:0, max:170, step:34, val:68, unit:'m/s'}],
  draw(v, t){
    const b = v.w / 340, C = 62, X = q => 180 + b * C * (q - 4) * .8, x = X(t), c = C, p = .32; let s = '<clipPath id="dpC"><rect x="8" y="6" width="344" height="154"/></clipPath>' + D.r(8, 6, 344, 154, {f: '#eef5fc', r: 0}) + '<g clip-path="url(#dpC)">'; for(let k = Math.floor(t / p); k > t / p - 13; k--){ const r = c * .8 * (t - k * p); s += D.c(X(k * p), 82, r, {c: '#1c7ed6', w: 1.7, o: clamp(1.25 - r / 210, .2, 1)}); } s += '</g>' + D.r(x - 19, 74, 38, 15, {f: '#ffa94d', c: FC.ink}) + D.p(`M${fr(x - 10)} 74l5 -9h12l5 9`, {f: '#fff', c: FC.ink}) + D.c(x - 10, 90, 4.5, {f: FC.ink}) + D.c(x + 10, 90, 4.5, {f: FC.ink}) + (v.w ? D.a(x + 21, 80, x + 21 + 8 + b * 50, 80, {w: 5}) : ''); s += D.man(28, 72, .4) + D.man(332, 72, .4) + D.tag(46, 24, '뒤쪽') + D.tag(314, 24, '앞쪽');
    const f1 = 340 * 500 / (340 - v.w), f2 = 340 * 500 / (340 + v.w); return s + D.t(180, 188, `앞쪽: 340 × 500 ÷ (340 − ${v.w}) = ${num(f1, 0)} Hz`, {b: 1, s: 16, c: FC.red}) + D.t(180, 212, `뒤쪽: 340 × 500 ÷ (340 + ${v.w}) = ${num(f2, 0)} Hz`, {b: 1, s: 16, c: FC.blue}) + D.t(180, 237, v.w ? '앞쪽은 높은 소리, 뒤쪽은 낮은 소리' : '양쪽에서 같은 높이의 소리', {b: 1, s: 15});
  },
  say: () => '원래 소리는 500 Hz입니다. 속력 측정기는 자동차에 반사된 파동의 진동수 변화로 속력을 구합니다.',
});

fig('역학-03', '음파의 간섭', {
  h: 250, dur: 4, see: '두 파동의 마루와 마루가 만날 때와 마루와 골이 만날 때 합쳐진 파동의 크기를 비교합니다.',
  ctl: [{k:'m', label:'보기', opts:['두 스피커', '소음 제거'], val:0}, {k:'y', label:'듣는 위치', min:0, max:3, step:.1, val:1.2, unit:'m', when: v => v.m === 0}, {k:'L', label:'소리의 파장', min:.4, max:.8, step:.2, val:.4, unit:'m', when: v => v.m === 0}, {k:'n', label:'제거 기능', opts:['끔', '켬'], val:1, when: v => v.m === 1}],
  draw(v, t){
    const q = t; if(v.m){ const S = (x, y) => WV(x, x + 150, y, 17, 50, q, {c: FC.blue}); let s = D.t(16, 28, '바깥 소음', {b: 1, a: 'start', c: FC.blue}) + S(100, 24) + D.t(16, 80, '만든 소리', {b: 1, a: 'start', c: v.n ? FC.amber : FC.sub}) + WV(100, 250, 76, v.n ? 17 : 0, 50, q + .5, {c: v.n ? FC.amber : FC.line}) + D.l(16, 104, 262, 104, {c: FC.line}) + D.t(16, 138, '들리는 소리', {b: 1, a: 'start', c: FC.red}) + WV(100, 250, 134, v.n ? 3 : 17, 50, q, {c: FC.red, w: 3}); s += D.c(310, 84, 30, {f: FC.skin, c: FC.sub}) + D.p('M280 78Q280 44 310 44Q340 44 340 78', {c: FC.ink, w: 5}) + D.r(272, 72, 16, 30, {f: '#495057'}) + D.r(332, 72, 16, 30, {f: '#495057'}); return s + D.t(180, 196, v.n ? '위상이 반대인 소리를 만들어 중첩시킴' : '소음이 그대로 들림', {b: 1, s: 15}) + D.t(180, 228, v.n ? '상쇄 간섭: 소리가 작아짐' : '제거 기능이 꺼져 있음', {b: 1, s: 18, c: FC.red}); }
    const d1 = Math.hypot(6, v.y - 1), d2 = Math.hypot(6, v.y + 1), df = d2 - d1, k = df / v.L, A = Math.abs(Math.cos(Math.PI * k)), K = 28, Yo = 58, P = (x, y) => [26 + x * K, Yo + y * K * .82 + 0], [px, py] = P(6, v.y), a = P(0, 1), b = P(0, -1), near = Math.abs(k - Math.round(k)), z = A > .9 ? 0 : A < .35 ? 1 : 2; let s = '<clipPath id="snC"><rect x="8" y="4" width="196" height="150"/></clipPath>' + D.r(8, 4, 196, 150, {f: '#f4f8fc', r: 0}) + '<g clip-path="url(#snC)">' + [a, b].map(([x, y], j) => span(9, i => D.e(x, y, ((i + q % 1) * v.L) * K, ((i + q % 1) * v.L) * K * .82, {c: j ? '#ffc078' : '#91c5f2', w: 1.4}))).join('') + '</g>' + D.l(...a, px, py, {c: FC.blue, w: 2.4}) + D.l(...b, px, py, {c: FC.amber, w: 2.4}) + [a, b].map(([x, y], j) => D.r(x - 12, y - 9, 12, 18, {f: j ? '#ffa94d' : '#74c0fc', c: FC.ink}) + D.pl([[x, y - 6], [x + 7, y - 12], [x + 7, y + 12], [x, y + 6]], {z: 1, f: j ? '#ffa94d' : '#74c0fc', c: FC.ink})).join('') + D.c(px, py, 9, {f: FC.skin, c: FC.ink}); s += WV(218, 348, 26, 15, 52, q, {c: FC.blue}) + WV(218, 348, 68, 15, 52, q - k, {c: FC.amber}) + D.l(216, 92, 350, 92, {c: FC.line}) + D.pl(Array.from({length: 44}, (_, i) => { const x = i * 3; return [218 + x, 126 - 14 * (Math.sin(TAU * (x / 52 - q)) + Math.sin(TAU * (x / 52 - q + k)))]; }), {c: FC.red, w: 3});
    return s + D.t(180, 182, `경로차 ${num(d2, 2)} − ${num(d1, 2)} = ${num(df, 2)} m`, {b: 1, s: 15}) + D.t(180, 206, `경로차는 반파장의 ${num(2 * k, 1)}배`, {b: 1, s: 16}) + D.t(180, 236, z > 1 ? '보강과 상쇄의 중간' : `${z ? '상쇄' : '보강'} 간섭${Math.abs(2 * k - Math.round(2 * k)) < .05 ? '' : '에 가까움'}: 소리가 ${z ? '작음' : '큼'}`, {b: 1, s: 19, c: FC.red});
  },
  say: v => v.m ? '바깥 소음을 마이크로 받아 위상이 반대인 소리를 내보냅니다.' : '경로차가 반파장의 짝수 배이면 보강 간섭, 홀수 배이면 상쇄 간섭입니다. (두 스피커는 같은 위상의 소리를 냄)',
});

fig('역학-03', '정상파', {
  h: 246, dur: 4, still: .1, see: '전혀 움직이지 않는 마디와 가장 크게 진동하는 배를 찾습니다.',
  ctl: [{k:'m', label:'종류', opts:['현', '양쪽이 열린 관', '한쪽이 닫힌 관'], val:0}, {k:'n', label:'진동 모양', min:1, max:4, step:1, val:2, fmt: x => `${x}번째`}],
  draw(v, t){
    const n = v.m === 2 ? 2 * v.n - 1 : v.n, W = 288, x0 = 36, y0 = 78, A = 34, h = Math.cos(TAU * t), F = u => v.m === 0 ? Math.sin(Math.PI * n * u) : v.m === 1 ? Math.cos(Math.PI * n * u) : Math.sin(Math.PI * n * u / 2), C = k => Array.from({length: 97}, (_, i) => [x0 + W * i / 96, y0 - A * k * F(i / 96)]), L = v.m === 2 ? 4 / n : 2 / n, V = v.m ? 340 : 200, no = [], an = []; for(let i = 0; i <= n; i++){ if(v.m === 0) no.push(i / n); if(v.m === 0 && i < n) an.push((i + .5) / n); if(v.m === 1){ an.push(i / n); if(i < n) no.push((i + .5) / n); } if(v.m === 2 && i <= (n - 1) / 2){ no.push(2 * i / n); an.push((2 * i + 1) / n); } } let s = v.m ? D.l(x0, y0 - 44, x0 + W, y0 - 44, {w: 4}) + D.l(x0, y0 + 44, x0 + W, y0 + 44, {w: 4}) + (v.m === 2 ? D.l(x0, y0 - 44, x0, y0 + 44, {w: 6}) : '') : D.r(x0 - 14, y0 - 30, 14, 60, {f: '#adb5bd', c: FC.ink}) + D.r(x0 + W, y0 - 30, 14, 60, {f: '#adb5bd', c: FC.ink}); s += D.pl(C(1), {c: '#ffc9c9', d: '4 4'}) + D.pl(C(-1), {c: '#ffc9c9', d: '4 4'}) + D.pl(C(h), {c: FC.red, w: 3.4}) + no.map(u => D.c(x0 + W * u, y0, 5, {f: FC.blue, c: '#fff'})).join('') + an.map(u => D.l(x0 + W * u, y0 - 7, x0 + W * u, y0 + 7, {c: FC.green, w: 2.4})).join(''); s += D.t(110, 150, '파란 점: 마디', {b: 1, c: FC.blue}) + D.t(250, 150, '초록 선: 배', {b: 1, c: FC.green});
    return s + D.t(180, 192, v.m === 2 ? `λ = 4l/${n} = 4 × 1 ÷ ${n} = ${num(L, 2)} m` : `λ = 2l/${n} = 2 × 1 ÷ ${n} = ${num(L, 2)} m`, {b: 1, s: 16}) + D.t(180, 224, `진동수 ${V} ÷ ${num(L, 2)} = ${num(V / L, 0)} Hz`, {b: 1, s: 19, c: FC.red});
  },
  say: v => v.m ? '길이 1 m인 관입니다. 곡선은 공기의 진동 정도를 나타내며, 막힌 곳은 마디, 열린 곳은 배가 됩니다.' : '길이 1 m인 현입니다. 양 끝이 마디가 되는 파장만 정상파를 만듭니다. (현의 파동 속력은 예시 값 200 m/s)',
});
}
