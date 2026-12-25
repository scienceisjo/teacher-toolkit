/* 물질과 에너지 반응 속도 — 적분 속도식은 유도하지 않는다 */
{
fig('물에-04', '반응 속도', {
  h: 246, see: '시간 간격을 줄일수록 빨간 직선이 곡선과 어떻게 만나는지 봅니다.',
  ctl: [{k:'t', label:'시각', min:0, max:40, step:10, val:10, unit:'초'}, {k:'d', label:'시간 간격', opts:['20초', '10초', '순간'], val:0}],
  draw(v){
    const f = x => Math.exp(-x / 30), X = x => 44 + x * 4.6, Y = c => 146 - c * 116, a = v.t, d = [20, 10, 0][v.d], b = a + d, k = d ? (f(b) - f(a)) / d : -f(a) / 30; let s = D.ax(44, 146, 304, 124, '시간(초)', '[A](M)') + [20, 40].map(x => D.t(X(x), 162, x, {c: FC.sub})).join('') + D.t(38, Y(1) + 5, '1', {a: 'end', c: FC.sub}) + D.pl(Array.from({length: 65}, (_, i) => [X(i), Y(f(i))]), {c: FC.blue, w: 3.2}); if(d) s += D.l(X(a), Y(f(a)), X(b), Y(f(b)), {c: FC.red, w: 3}) + D.pl([[X(a), Y(f(a))], [X(a), Y(f(b))], [X(b), Y(f(b))]], {c: FC.sub, d: '4 3'}) + D.c(X(b), Y(f(b)), 5, {f: FC.red, c: '#fff'}); else { const e = 13; s += D.l(X(a - e * (a ? 1 : 0)), Y(f(a) + k * -e * (a ? 1 : 0)), X(a + e * 1.4), Y(f(a) + k * e * 1.4), {c: FC.red, w: 3}); } s += D.c(X(a), Y(f(a)), 5.5, {f: FC.red, c: '#fff', w: 2}) + D.t(250, 40, d ? `${a}초~${b}초` : `${a}초인 순간`, {b: 1, s: 15});
    return s + D.t(180, 194, d ? `(${num(f(a), 2)} − ${num(f(b), 2)}) M ÷ ${d}초` : '접선의 기울기로 구함', {b: 1, s: 16}) + D.t(180, 226, `${d ? '평균' : '순간'} 반응 속도 ${num(-k, 4)} M/s`, {b: 1, s: 19, c: FC.red});
  },
  say: () => '반응이 진행될수록 반응물의 농도가 줄어 곡선의 기울기가 완만해집니다. A의 계수가 1인 반응의 예시입니다.',
});

const RL = [['반응 가', 2, 0], ['반응 나', 1, 1], ['반응 다', 1, 0]];
fig('물에-04', '반응 속도식', {
  h: 250, see: '한 물질의 농도만 2배로 바꾼 두 실험을 골라 속도가 몇 배가 되었는지 비교합니다.',
  ctl: [{k:'r', label:'반응', opts: RL.map(a => a[0]), val:0}, {k:'e', label:'비교할 실험', opts:['1과 2', '1과 3'], val:0}],
  draw(v){
    const [n, m, k] = RL[v.r], E = [[.1, .1], [.2, .1], [.1, .2]], V = ([a, b]) => 1 * (a / .1) ** m * (b / .1) ** k, hi = v.e ? 2 : 1, X = [38, 104, 170, 246]; let s = D.r(8, 6, 280, 28, {f: '#eef3f8', r: 4}) + ['실험', '[A] (M)', '[B] (M)', '초기 속도'].map((q, i) => D.t(X[i], 25, q, {b: 1})).join('') + E.map((e, i) => { const y = 58 + i * 34, on = i === 0 || i === hi; return (on ? D.r(8, y - 20, 280, 29, {f: '#fff5f5', c: '#ffa8a8', r: 4}) : '') + [i + 1, num(e[0]), num(e[1]), num(V(e))].map((q, j) => D.t(X[j], y, q, {b: 1, s: 15, c: !on ? FC.sub : j === hi && i === hi ? FC.red : FC.ink})).join('') + D.r(298, y - 16, 12 * V(e), 21, {f: on ? '#ff8787' : '#dee2e6', c: FC.ink, r: 0, w: 1.2}); }).join(''); const r = V(E[hi]), o = v.e ? k : m, w = v.e ? 'B' : 'A';
    return s + D.t(180, 164, `[${w}]만 2배로 하면 속도가 ${r}배`, {b: 1, s: 16}) + D.t(180, 194, `2${SUP(o)} = ${r} → ${w}에 대해 ${o}차`, {b: 1, s: 16}) + D.t(180, 228, `v = k[A]${m === 1 ? '' : SUP(m)}${k ? '[B]' : ''}`, {b: 1, s: 22, c: FC.red});
  },
  say: () => '반응 차수는 화학 반응식의 계수와 다를 수 있어 실험으로 정합니다. (농도와 속도는 예시, 속도의 단위 ×10⁻³ M/s)',
});

fig('물에-04', '1차 반응의 반감기', {
  h: 246, dur: 8, scrub: 1, still: 4, see: '농도가 절반이 되는 데 걸리는 시간이 구간마다 같은지 봅니다.',
  ctl: [{k:'c', label:'처음 농도', min:.4, max:1.6, step:.4, val:1.6, unit:'M'}, {k:'h', label:'반감기', min:10, max:30, step:10, val:20, unit:'초'}],
  draw(v, t){
    const T = t * 10, X = x => 44 + x * 3.7, Y = c => 146 - c * 76, f = x => v.c * Math.pow(.5, x / v.h), n = Math.floor(T / v.h + 1e-9), F = c => { const r = num(c, c < .1 ? 3 : 2); return (Math.abs(+r - c) > 1e-6 ? '약 ' : '') + r; }; let s = D.ax(44, 146, 306, 124, '시간(초)', '농도(M)') + D.pl(Array.from({length: 81}, (_, i) => [X(i), Y(f(i))]), {c: FC.line, w: 2.4}) + D.pl(Array.from({length: 61}, (_, i) => [X(T * i / 60), Y(f(T * i / 60))]), {c: FC.red, w: 3.6}); for(let i = 1; i <= Math.min(4, Math.floor(80 / v.h)); i++){ const x = i * v.h; s += D.l(X(x), 146, X(x), Y(f(x)), {c: FC.blue, d: '3 3'}) + D.l(44, Y(f(x)), X(x), Y(f(x)), {c: FC.blue, d: '3 3', w: 1.1}) + (x < 66 ? D.t(X(x), 162, x, {c: FC.sub}) : ''); } s += D.c(X(T), Y(f(T)), 6, {f: FC.red, c: '#fff', w: 2}); const N = 32, L = Math.round(N * Math.pow(.5, T / v.h)); s += span(N, i => D.c(214 + (i % 8) * 16, 22 + Math.floor(i / 8) * 15, 5.6, {f: i < L ? '#ff8787' : '#dee2e6', c: '#fff', w: 1}));
    return s + D.t(180, 194, `${num(T, 0)}초 뒤의 농도 ${F(f(T))} M`, {b: 1, s: 16}) + D.t(180, 226, n ? `반감기 ${n}번: ${num(v.c)} × (1/2)${SUP(n)} = ${F(v.c * .5 ** n)}` : '반감기가 한 번 지나기 전', {b: 1, s: 17, c: FC.red});
  },
  say: () => '1차 반응의 반감기는 처음 농도를 바꾸어도 변하지 않습니다. 방사성 원소의 붕괴도 이 규칙을 따라 연대 측정에 씁니다.',
});

fig('물에-04', '유효 충돌', {
  h: 246, dur: 5, scrub: 1, still: 4.4, see: '방향과 에너지 가운데 하나만 맞을 때 충돌한 뒤에 어떻게 되는지 봅니다.',
  ctl: [{k:'d', label:'충돌 방향', opts:['알맞음', '어긋남'], val:0}, {k:'e', label:'에너지', opts:['충분함', '부족함'], val:0}],
  draw(v, t){
    const ok = !v.d && !v.e, sp = v.e ? .62 : 1, u = clamp(t / 2, 0, 1), w = clamp((t - 2) / .6, 0, 1), z = clamp((t - 2.6) / 2.4, 0, 1), Y = 82, B = (e, x, y) => D.c(x, y, {C: 17, O: 17, N: 18}[e], {f: ATOM[e][0], c: '#343a40', w: 1.4}) + D.t(x, y + 5, e, {b: 1, c: '#fff'}), far = v.e ? 40 : 56; let xl = lerp(120 - far, 140, ease(u)), xr = lerp(232 + far, 212, ease(u)), s = ''; const bk = ok ? 0 : z * (v.e ? 34 : 60); if(t >= 2.6 && !ok){ xl = 140 - bk; xr = 212 + bk; } const o = ok && t >= 2.3; if(!v.d){ const CO = [[xl - 26, Y, 'O'], [xl, Y, 'C']], NO = [[xr, Y, 'O'], [xr + 23, Y - 15, 'N'], [xr + 47, Y, 'O']]; if(o){ const k = z * 40, X = 165 - k, R = 226 + k * 1.1; s += D.l(X - 28, Y, X + 28, Y, {w: 6, c: '#868e96'}) + B('O', X - 28, Y) + B('O', X + 28, Y) + B('C', X, Y) + D.l(R, Y - 12, R + 25, Y, {w: 6, c: '#868e96'}) + B('N', R, Y - 12) + B('O', R + 25, Y); } else s += D.l(CO[0][0], Y, CO[1][0], Y, {w: 6, c: '#868e96'}) + CO.map(([x, y, e]) => B(e, x, y)).join('') + NO.map(([x, y, e]) => B(e, x, y)).join(''); } else s += B('C', xl - 26, Y) + B('O', xl, Y) + [[xr, Y - 15, 'N'], [xr - 20, Y + 10, 'O'], [xr + 24, Y, 'O']].map(([x, y, e]) => B(e, x + 12, y)).join(''); if(t > 1.8 && t < 2.8) s += D.c(176, Y, 42 + 10 * Math.sin(w * Math.PI), {c: ok ? FC.red : FC.line, w: 3, d: '4 5'}); if(t < 1.8) s += D.a(xl - 20, 126, xl - 20 + 46 * sp, 126, {c: FC.blue, w: v.e ? 3 : 6}) + D.a(xr + 30, 126, xr + 30 - 46 * sp, 126, {c: FC.blue, w: v.e ? 3 : 6}); s += D.t(180, 24, t < 2 ? 'CO + NO₂' : ok && t > 2.3 ? 'CO₂ + NO' : 'CO + NO₂', {b: 1, s: 16}) + D.t(180, 156, t < 1.8 ? '접근' : t < 2.6 ? '충돌' : ok ? '반응함' : '튕겨 나감', {b: 1, c: FC.sub});
    return s + D.t(180, 194, `방향: ${v.d ? '어긋남' : '알맞음'}, 에너지: ${v.e ? '부족함' : '충분함'}`, {b: 1, s: 16}) + D.t(180, 226, ok ? '유효 충돌: 반응이 일어남' : '반응이 일어나지 않음', {b: 1, s: 19, c: FC.red});
  },
  say: () => 'CO의 C가 NO₂의 O에 부딪쳐야 새 결합이 생깁니다. 방향과 에너지가 모두 맞아야 합니다.',
});

const HUMP = (E, H, o = {}) => { const x0 = o.x0 ?? 60, W = o.W ?? 240, y0 = o.y0, K = o.K, P = []; for(let i = 0; i <= 60; i++){ const u = i / 60, g = u < .5 ? ease(u / .5) : 1 - ease((u - .5) / .5), e = u < .5 ? E * g : H + (E - H) * g; P.push([x0 + W * u, y0 - e * K]); } return P; };
fig('물에-04', '활성화 에너지', {
  h: 246, see: '빨간 화살표(정반응)와 파란 화살표(역반응)의 길이 차이가 무엇과 같은지 봅니다.',
  ctl: [{k:'E', label:'정반응의 활성화 에너지', min:60, max:140, step:20, val:100, unit:'kJ'}, {k:'H', label:'반응 엔탈피', min:-60, max:40, step:20, val:-40, unit:'kJ'}],
  draw(v){
    const K = .62, y0 = 114, P = HUMP(v.E, v.H, {y0, K}), Er = v.E - v.H, yT = y0 - v.E * K, yH = y0 - v.H * K; let s = D.a(28, 164, 28, 10, {c: FC.ink, w: 1.8}) + D.t(36, 16, '엔탈피', {a: 'start', c: FC.sub}) + D.l(40, y0, 60, y0, {c: FC.ink, w: 3}) + D.pl([[36, y0], ...P, [346, yH]], {c: FC.ink, w: 3.4}) + D.l(48, yT, 336, yT, {c: FC.line, d: '5 4'}) + D.a(48, y0, 48, yT + 1, {w: 5}) + D.a(312, yH, 312, yT + 1, {c: FC.blue, w: 5}) + D.t(62, y0 + 20, '반응물', {b: 1}) + D.t(304, yH + 20, '생성물', {b: 1}) + D.t(57, lerp(yT, y0, .4) + 5, `${v.E}`, {b: 1, a: 'start', c: FC.red, s: 15}) + D.t(320, (yH + yT) / 2 + 5, `${Er}`, {b: 1, a: 'start', c: FC.blue, s: 15});
    return s + D.t(180, 196, `ΔH = ${v.E} − ${Er} = ${v.H > 0 ? '+' : ''}${num(v.H, 0)} kJ`, {b: 1, s: 18, c: FC.red}) + D.t(180, 228, v.E >= 120 ? '활성화 에너지가 커서 반응이 느림' : v.E <= 80 ? '활성화 에너지가 작아 반응이 빠름' : v.H ? (v.H < 0 ? '발열 반응' : '흡열 반응') : '반응 엔탈피가 0인 반응', {b: 1, s: 16});
  },
  say: () => '반응 엔탈피가 같아도 활성화 에너지는 다를 수 있습니다. 반응의 빠르기는 활성화 에너지와 관련이 있습니다. (값은 예시)',
});

const MB = (T, e) => Math.pow(300 / T, 1.5) * Math.sqrt(e) * Math.exp(-e * 300 / T);
fig('물에-04', '농도, 온도와 반응 속도', {
  h: 246, dur: 6, see: '농도를 바꿀 때는 입자의 수를, 온도를 바꿀 때는 빨간 넓이를 봅니다.',
  ctl: [{k:'m', label:'보기', opts:['농도', '온도'], val:1}, {k:'c', label:'농도', min:1, max:4, step:1, val:2, unit:'배', when: v => v.m === 0}, {k:'T', label:'절대 온도', min:300, max:600, step:100, val:400, unit:'K', when: v => v.m === 1}],
  draw(v, t){
    if(v.m === 0){ const n = v.c * 7, A = gas(n, t / 6, 36, 24, 178, 122, 7), Q = gas(n, t / 6, 36, 24, 178, 122, 7, 60); let h = 0; const st = A.map(([a, b]) => { const i = Q.findIndex(([c, d]) => Math.hypot(a - c, b - d) < 15); if(i >= 0){ h++; return D.c((a + Q[i][0]) / 2, (b + Q[i][1]) / 2, 15, {f: '#ffe066', o: .8}); } return ''; }).join(''); let s = D.r(26, 14, 198, 142, {f: '#f8fafc', c: FC.ink, w: 2.4}) + st + A.map(([a, b]) => D.c(a, b, 6.5, {f: '#ff8787', c: '#fff', w: 1})).join('') + Q.map(([a, b]) => D.c(a, b, 6.5, {f: '#4dabf7', c: '#fff', w: 1})).join('') + D.r(272, 14, 46, 142, {f: '#f8f9fa', c: FC.sub, r: 0}) + D.r(272, 156 - v.c ** 2 * 8.6, 46, v.c ** 2 * 8.6, {f: '#ffa94d', r: 0}) + D.t(295, 172, '충돌 횟수', {b: 1, c: '#a34a00'}); return s + D.t(180, 200, v.c === 1 ? '두 물질의 처음 농도' : `두 물질의 농도를 각각 ${v.c}배로 함`, {b: 1, s: 15}) + D.t(180, 230, v.c === 1 ? '처음의 충돌 횟수' : `충돌 횟수 ${v.c ** 2}배, 반응이 빨라짐`, {b: 1, s: 18, c: FC.red}); }
    const X = e => 40 + e * 42, Y = p => 146 - p * 258, C = (T, e0 = 0) => Array.from({length: 61}, (_, i) => { const e = e0 + (7.2 - e0) * i / 60; return [X(e), Y(MB(T, e))]; }), Ea = 3.4, fr0 = T => { let a = 0, b = 0; for(let e = .01; e < 24; e += .02){ const p = MB(T, e); b += p; if(e > Ea) a += p; } return a / b; }, r = fr0(v.T) / fr0(300); let s = D.ax(40, 146, 308, 124, '분자의 운동 에너지', '분자 수') + (v.T > 300 ? D.pl(C(300), {c: '#74c0fc', w: 2.4, d: '6 4'}) + D.t(150, 26, '점선: 300 K', {b: 1, c: FC.blue}) : '') + D.pl([[X(Ea), 146], ...C(v.T, Ea), [X(7.2), 146]], {z: 1, f: '#ff8787', c: null, o: .8}) + D.pl(C(v.T), {c: FC.red, w: 3.2}) + D.l(X(Ea), 146, X(Ea), 44, {w: 2, d: '4 3'}) + D.t(X(Ea) + 4, 40, '활성화 에너지', {b: 1, a: 'start'}); return s + D.t(180, 194, '빨간 넓이: 반응할 수 있는 분자', {b: 1, s: 15}) + D.t(180, 226, v.T === 300 ? '전체의 일부만 반응할 수 있음' : `300 K일 때의 ${num(r, 1)}배`, {b: 1, s: 19, c: FC.red});
  },
  say: v => v.m ? '온도가 높으면 곡선이 낮고 넓게 퍼지며, 활성화 에너지보다 큰 에너지를 가진 분자가 많아집니다. (예시)' : '같은 부피에 입자가 많을수록 자주 충돌합니다. 노란 원은 충돌한 자리입니다. (입자 수는 예시)',
});

fig('물에-04', '촉매', {
  h: 246, dur: 4, see: '촉매를 넣을 때 산의 높이는 달라지고 양 끝의 높이는 그대로인지 봅니다.',
  ctl: [{k:'m', label:'보기', opts:['과산화 수소 분해', '쓰이는 곳'], val:0}, {k:'k', label:'촉매', opts:['없음', '정촉매', '부촉매'], val:1, when: v => v.m === 0}, {k:'u', label:'사례', opts:['효소', '배기가스 정화'], val:0, when: v => v.m === 1}],
  draw(v, t){
    if(v.m){ if(v.u === 0){ const u = (t % 4) / 4, a = seg(u, 0, .35), b = seg(u, .55, 1); let s = D.p('M116 146Q100 96 132 70Q146 60 156 74V98H204V74Q214 60 228 70Q260 96 244 146Q180 162 116 146Z', {f: '#d3f9d8', c: '#2b8a3e', w: 2.4}) + (u < .55 ? D.r(157, lerp(16, 60, a), 46, 37, {f: '#ffa94d', c: FC.ink}) + D.l(180, lerp(16, 60, a), 180, lerp(53, 97, a), {w: 2}) : D.r(157 - 60 * b, 60 - 40 * b, 23, 37, {f: '#ffa94d', c: FC.ink}) + D.r(180 + 60 * b, 60 - 40 * b, 23, 37, {f: '#ffa94d', c: FC.ink})) + D.t(180, 132, '효소', {b: 1, s: 15, c: FC.green}) + D.t(66, 60, u < .55 ? '기질' : '생성물', {b: 1, c: '#a34a00'}); return s + D.t(180, 194, '효소는 몸속에서 촉매로 작용함', {b: 1, s: 16}) + D.t(180, 226, '반응 뒤에도 그대로 다시 쓰임', {b: 1, s: 18, c: FC.red}); } let s = D.r(96, 34, 168, 104, {f: '#e9ecef', c: FC.ink, r: 12, w: 2.4}) + span(5, i => D.r(112, 46 + i * 17, 136, 8, {f: '#ffd43b', c: '#a37a00', r: 2, w: 1})) + D.t(180, 158, '백금, 팔라듐, 로듐', {b: 1, c: FC.sub}) + D.a(262, 86, 288, 86, {c: FC.green, w: 5}) + D.a(66, 86, 94, 86, {c: FC.sub, w: 5}) + [['CO', 44], ['NO', 72], ['남은 연료', 100]].map(([q, y]) => D.t(36, y + 14, q, {b: 1, c: FC.red})).join('') + [['CO₂', 44], ['N₂', 72], ['H₂O', 100]].map(([q, y]) => D.t(318, y + 14, q, {b: 1, c: FC.green})).join('') + D.flow([[100, 59], [260, 59]], 5, t * 1.5, {r: 3.4, f: '#868e96'}) + D.flow([[100, 93], [260, 93]], 5, t * 1.5, {r: 3.4, f: '#868e96'}); return s + D.t(180, 194, '촉매 표면에서 해로운 기체가 반응함', {b: 1, s: 15}) + D.t(180, 226, '해가 적은 기체로 바뀌어 나옴', {b: 1, s: 18, c: FC.red}); }
    const E = [75, 48, 98][v.k], K = 1.05, y0 = 116, o = {y0, K, x0: 40, W: 150}, sp = [.12, 1, .03][v.k], H = -42; let s = D.a(20, 166, 20, 8, {c: FC.ink, w: 1.8}) + D.t(27, 14, '엔탈피', {a: 'start', c: FC.sub}) + (v.k ? D.pl(HUMP(75, H, o), {c: FC.line, w: 2.4, d: '5 4'}) : '') + D.pl([[26, y0], ...HUMP(E, H, o), [204, y0 - H * K]], {c: [FC.ink, FC.red, FC.blue][v.k], w: 3.4}) + D.t(58, y0 + 19, '2H₂O₂', {b: 1}) + D.t(122, 158, '2H₂O + O₂', {b: 1}); const h = 66 * sp; s += D.r(256, 30, 52, 128, {f: '#fff', c: FC.ink, w: 2.2, r: 3}) + D.r(257.5, 118, 49, 39, {f: '#d0ebff', r: 0}) + D.r(257.5, 118 - h, 49, h, {f: '#f1f3f5', r: 0}) + span(Math.round(40 * sp) + 1, i => D.c(262 + rnd(i) * 40, 152 - ((rnd(i + 40) + t / 4 * (1 + Math.floor(rnd(i) * 2))) % 1) * (30 + h), 2 + rnd(i + 9) * 3, {f: '#fff', c: '#74a9d8', w: 1})) + D.t(282, 22, '산소 거품', {b: 1, c: FC.sub});
    return s + D.t(180, 196, ['활성화 에너지가 그대로임', '활성화 에너지가 작아짐', '활성화 에너지가 커짐'][v.k], {b: 1, s: 16}) + D.t(180, 228, ['거품이 천천히 생김', '반응이 빨라짐, ΔH는 그대로', '반응이 느려짐, ΔH는 그대로'][v.k], {b: 1, s: 18, c: FC.red});
  },
  say: v => v.m ? ['소화 효소는 음식물이 몸속 온도에서 빠르게 분해되도록 합니다.', '자동차 배기가스 정화 장치 안에서 일어나는 반응입니다.'][v.u] : '이산화 망가니즈는 정촉매로 작용합니다. 촉매의 질량은 반응 전과 뒤에 같습니다.',
});
}
