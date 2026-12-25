/* 화학 반응의 세계 산과 염기 — 완충 용액의 복잡한 pH 계산은 하지 않는다 */
{
const PHC = ['#d6263b', '#e8453c', '#f2703a', '#f79a3a', '#f9c13c', '#f4e04a', '#b9d94c', '#5fbf57', '#3fae8c', '#3a98b9', '#3b79c4', '#4a5fc1', '#5b48b0', '#5d379c', '#4c2784'];
const PC = p => mix(PHC[Math.floor(clamp(p, 0, 13.99))], PHC[Math.floor(clamp(p, 0, 13.99)) + 1], clamp(p, 0, 13.99) % 1), PX = p => 22 + p * 22.6;
const STRIP = y => span(28, i => D.r(PX(i / 2), y, 11.6, 14, {f: PC(i / 2 + .25), c: null, r: 0})) + D.r(PX(0), y, 316.4, 14, {c: FC.sub, r: 0, w: 1.2}), MK = (p, y) => D.p(`M${fr(PX(p))} ${y}L${fr(PX(p) - 6)} ${y - 9}H${fr(PX(p) + 6)}Z`, {f: FC.ink, c: null});
const SCI = x => { const e = Math.floor(Math.log10(x) + 1e-9); return `${num(x / 10 ** e, 1)}×10${SUP(e)}`; };
const HP = (x, y) => D.c(x, y, 13, {f: '#ffe066', c: FC.ink, w: 1.6}) + D.t(x, y + 5, 'H⁺', {b: 1});
const PAIR = [['HCl', 'H₂O', 'Cl⁻', 'H₃O⁺'], ['H₂O', 'NH₃', 'OH⁻', 'NH₄⁺'], ['HCl', 'NH₃', 'Cl⁻', 'NH₄⁺']];
fig('반응-01', '브뢴스테드-라우리 산과 염기', {
  h: 246, dur: 5, scrub: 1, still: 5, see: 'H⁺를 내놓는 쪽과 받는 쪽을 찾고, 물의 역할이 상대에 따라 바뀌는지 봅니다.',
  ctl: [{k:'r', label:'반응', opts:['HCl + 물', '물 + NH₃', 'HCl + NH₃(기체)'], val:0}],
  draw(v, t){
    const [a, b, c, d] = PAIR[v.r], u = ease(clamp((t - .8) / 1.8, 0, 1)), w = clamp((t - 2.8) / .8, 0, 1), BX = (x, y, s, r, f) => D.r(x - 58, y - 27, 116, 54, {f, c: FC.ink, w: 1.8, r: 8}) + D.t(x, y, s, {b: 1, s: 19}) + D.t(x, y + 19, r, {b: 1, c: FC.sub}); let s = BX(82, 40, a, '산', '#ffe3e3') + BX(278, 40, b, '염기', '#dbe4ff') + D.a(152, 40, 208, 40, {c: FC.line, w: 3}) + HP(lerp(154, 206, u), 40 - 14 * Math.sin(u * Math.PI)); if(w > 0) s += `<g opacity="${fr(w)}">` + D.a(82, 70, 82, 98, {c: FC.sub, w: 4}) + D.a(278, 70, 278, 98, {c: FC.sub, w: 4}) + BX(82, 130, c, '짝염기', '#dbe4ff') + BX(278, 130, d, '짝산', '#ffe3e3') + D.t(180, 126, 'H⁺ 1개', {b: 1}) + D.t(180, 144, '차이', {b: 1}) + '</g>';
    return s + D.t(180, 194, `${a}${a === 'H₂O' ? '는' : '은'} H⁺를 내놓고 ${b}는 받음`, {b: 1, s: 16}) + D.t(180, 226, `짝산-짝염기: ${a} / ${c}, ${d} / ${b}`, {b: 1, s: 17, c: FC.red});
  },
  say: v => ['물은 HCl에서 H⁺를 받으므로 염기입니다.', '물은 NH₃에 H⁺를 주므로 산입니다. 산도 염기도 되는 물은 양쪽성 물질입니다.', '물이 없는 기체 반응에서도 H⁺를 주고받는 것으로 산과 염기를 가립니다.'][v.r],
});

const KA = [['HF', 'F⁻', 6.8e-4], ['CH₃COOH', 'CH₃COO⁻', 1.8e-5], ['H₂CO₃', 'HCO₃⁻', 4.3e-7], ['NH₄⁺', 'NH₃', 5.6e-10]];
fig('반응-01', '이온화 상수', {
  h: 246, see: '강한 산을 고를수록 그 짝염기가 아래 축의 어느 쪽에 있는지 봅니다.',
  ctl: [{k:'a', label:'산', opts: KA.map(q => q[0]), val:1}],
  draw(v){
    const X = k => 336 + Math.log10(k) * 20.8, y1 = 52, y2 = 118; let s = D.t(12, y1 + 5, 'Ka', {b: 1, a: 'start', c: FC.red, s: 15}) + D.t(12, y2 + 5, 'Kb', {b: 1, a: 'start', c: FC.blue, s: 15}) + D.l(44, y1, 346, y1, {w: 2}) + D.l(44, y2, 346, y2, {w: 2}) + [-14, -10, -7, -4, 0].map(e => D.l(X(10 ** e), y1 - 4, X(10 ** e), y1 + 4, {w: 1.6}) + D.l(X(10 ** e), y2 - 4, X(10 ** e), y2 + 4, {w: 1.6})).join(''); KA.forEach(([a, b, k], i) => { const on = i === v.a, x = X(k), z = X(1e-14 / k); s += D.l(x, y1, z, y2, {c: on ? FC.ink : FC.line, w: on ? 2.4 : 1.2, d: on ? null : '3 4'}) + D.c(x, y1, on ? 7 : 5, {f: on ? FC.red : '#ffc9c9', c: '#fff'}) + D.c(z, y2, on ? 7 : 5, {f: on ? FC.blue : '#a5d8ff', c: '#fff'}) + D.t(x, i === 1 ? 18 : 38, a, {b: 1, c: on ? FC.red : FC.sub}) + D.t(z, i === 1 ? 160 : 140, b, {b: 1, c: on ? FC.blue : FC.sub}); }); s += [-14, -10, -7, -4, 0].map(e => D.t(X(10 ** e), 90, e ? `10${SUP(e)}` : '1', {c: FC.sub, halo: 1})).join(''); const [a, b, k] = KA[v.a];
    return s + D.t(180, 194, `${a} Ka ${SCI(k)}, ${b} Kb ${SCI(1e-14 / k)}`, {b: 1, s: 14}) + D.t(180, 226, 'Ka × Kb = Kw = 1.0×10⁻¹⁴', {b: 1, s: 19, c: FC.red});
  },
  say: () => '두 축 모두 오른쪽으로 갈수록 값이 크고 산이나 염기가 강합니다. 강한 산일수록 짝염기가 약합니다. (25 °C)',
});

fig('반응-01', '약산과 약염기의 pH', {
  h: 246, see: '평형에서 이온화한 양 x가 처음 농도 C와 견주어 얼마나 작은지 봅니다.',
  ctl: [{k:'m', label:'용질', opts:['아세트산', '암모니아'], val:0}, {k:'c', label:'처음 농도', opts:['0.01 M', '0.1 M', '1 M'], val:1}],
  draw(v){
    const C = [.01, .1, 1][v.c], x = Math.sqrt(C * 1.8e-5), p = -Math.log10(x), pH = v.m ? 14 - p : p, ps = v.m ? 14 + Math.log10(C) : -Math.log10(C), H = v.m ? ['', 'NH₃', 'NH₄⁺', 'OH⁻'] : ['', 'CH₃COOH', 'CH₃COO⁻', 'H₃O⁺'], CX = [38, 124, 216, 304], R = [['처음(M)', C, 0, 0], ['반응(M)', '−x', '+x', '+x'], ['평형(M)', `${C} − x`, 'x', 'x']]; let s = D.r(8, 6, 344, 25, {f: '#eef3f8', r: 4}) + H.map((q, i) => q && D.t(CX[i], 23, q, {b: 1})).join('') + R.map((r, j) => (j === 2 ? D.r(8, 80, 344, 25, {f: '#fff5f5', c: '#ffc9c9', r: 4}) : '') + r.map((q, i) => D.t(CX[i], 48 + j * 25 - (j === 2 ? 1 : 0), q, {b: 1, s: i ? 15 : 13, c: i ? FC.ink : FC.sub})).join('')).join(''); s += STRIP(136) + MK(pH, 135) + D.t(clamp(PX(pH), 60, 300), 122, `${v.m ? '암모니아수' : '아세트산'} ${num(pH, 1)}`, {b: 1, c: FC.red}) + D.l(PX(ps), 136, PX(ps), 154, {w: 3}) + D.t(clamp(PX(ps), 60, 300), 168, `${v.m ? '수산화 나트륨' : '염산'} ${num(ps, 0)}`, {b: 1});
    return s + D.t(180, 198, `x = √(${C} × 1.8×10⁻⁵) = ${SCI(x)} M`, {b: 1, s: 16}) + D.t(180, 229, `pH = ${num(pH, 1)}, 이온화도 ${num(x / C * 100, 1)}%`, {b: 1, s: 19, c: FC.red});
  },
  say: v => `x가 처음 농도보다 매우 작으므로 C − x를 C로 놓고 계산합니다. 같은 농도의 ${v.m ? '강염기' : '강산'}보다 pH가 7에 가깝습니다.`,
});

const TIT = [0, 1, 2].map(m => Array.from({length: 161}, (_, i) => { const V = i / 4, Ca = 2 / (20 + V), Cb = V * .1 / (20 + V); let a = 0, b = 14; for(let k = 0; k < 44; k++){ const p = (a + b) / 2, h = 10 ** -p, o = 1e-14 / h, f = m === 0 ? h + Cb - o - Ca : m === 1 ? h + Cb - o - Ca * 1.8e-5 / (1.8e-5 + h) : h + Cb * h / (h + 5.6e-10) - o - Ca; if(f > 0) a = p; else b = p; } return (a + b) / 2; })), TN = ['강산 + 강염기', '약산 + 강염기', '강산 + 약염기'], TS = ['두 지시약을 모두 쓸 수 있음', '페놀프탈레인이 알맞음', '메틸 오렌지가 알맞음'];
fig('반응-01', '중화 적정 곡선', {
  h: 246, see: '중화점의 pH가 7인지, 급격히 변하는 구간이 어느 지시약의 띠와 겹치는지 봅니다.',
  ctl: [{k:'m', label:'산과 염기', opts: TN, val:1}, {k:'V', label:'넣은 염기', min:0, max:40, step:2, val:20, unit:'mL'}],
  draw(v){
    const X = q => 42 + q * 4.9, Y = p => 148 - p * 9.2, P = TIT[v.m], p = P[v.V * 4]; let s = D.r(42, Y(10), 196, Y(8.2) - Y(10), {f: '#ffd6e8', r: 0}) + D.r(42, Y(4.4), 196, Y(3.1) - Y(4.4), {f: '#ffe8cc', r: 0}) + D.a(42, 148, 42, 12, {c: FC.ink, w: 1.8}) + D.a(42, 148, 254, 148, {c: FC.ink, w: 1.8}) + D.t(254, 166, '넣은 염기(mL)', {a: 'end', c: FC.sub}) + D.t(48, 14, 'pH', {a: 'start', c: FC.sub}) + [0, 7, 14].map(q => D.t(36, Y(q) + 5, q, {a: 'end', c: FC.sub})).join('') + D.l(42, Y(7), 238, Y(7), {c: FC.line, d: '4 4'}) + D.t(X(20), 166, 20, {c: FC.sub}) + D.pl(P.map((q, i) => [X(i / 4), Y(q)]), {c: FC.blue, w: 3}) + D.l(X(20), 148, X(20), Y(P[80]), {c: FC.sub, d: '3 3'}) + D.c(X(20), Y(P[80]), 5, {f: '#fff', c: FC.red, w: 2.4}) + D.c(X(v.V), Y(p), 6, {f: FC.red, c: '#fff', w: 2}); s += D.t(246, Y(9.1) + 5, '페놀프탈레인', {b: 1, a: 'start', c: '#c2255c'}) + D.t(246, Y(3.75) + 5, '메틸 오렌지', {b: 1, a: 'start', c: '#c25700'}) + D.t(246, 28, TN[v.m], {b: 1, a: 'start', c: FC.blue}) + D.t(246, 90, `중화점 pH ${num(P[80], 1)}`, {b: 1, a: 'start', c: FC.red});
    return s + D.t(180, 194, `염기 ${v.V} mL를 넣었을 때 pH ${num(p, 1)}`, {b: 1, s: 16}) + D.t(180, 226, TS[v.m], {b: 1, s: 19, c: FC.red});
  },
  say: () => '0.1 M 산 20 mL에 0.1 M 염기를 넣은 계산값입니다. 색 띠는 지시약의 색이 변하는 pH 범위입니다.',
});

const SLT = [['CH₃COONa', 'CH₃COO⁻', 'H₂O', 'CH₃COOH', 'OH⁻', 8.9, '염기성'], ['NaCl', 'Na⁺, Cl⁻', 'H₂O', 'Na⁺, Cl⁻', 'H₂O', 7, '중성'], ['NH₄Cl', 'NH₄⁺', 'H₂O', 'NH₃', 'H₃O⁺', 5.1, '산성']];
fig('반응-01', '염의 가수 분해', {
  h: 246, dur: 5, scrub: 1, still: 5, see: '염에서 나온 이온과 물 가운데 어느 쪽이 H⁺를 내놓는지 봅니다.',
  ctl: [{k:'s', label:'염', opts: SLT.map(q => q[0]), val:0}],
  draw(v, t){
    const [n, a, b, c, d, p, r] = SLT[v.s], N = v.s === 1, u = ease(clamp((t - 1) / 2, 0, 1)), z = !N && t > 3, q = N ? 7 : lerp(7, p, clamp((t - 3) / 1.4, 0, 1)), BX = (x, s, f) => D.r(x - 58, 26, 116, 48, {f, c: FC.ink, w: 1.8, r: 8}) + D.t(x, 57, s, {b: 1, s: 18}); let s = D.t(82, 16, z ? '반응한 뒤' : '염에서 나온 이온', {b: 1, c: FC.sub}) + D.t(278, 16, z ? '생긴 이온' : '물', {b: 1, c: FC.sub}) + BX(82, z ? c : a, '#fff3bf') + BX(278, z ? d : b, '#d0ebff') + (N ? D.t(180, 57, '+', {b: 1, s: 20}) : HP(v.s ? lerp(154, 206, u) : lerp(206, 154, u), 50 - 14 * Math.sin(u * Math.PI))); s += STRIP(118) + MK(q, 117) + D.t(clamp(PX(q), 40, 320), 102, `pH ${num(q, 1)}`, {b: 1, c: FC.red, s: 15}) + D.t(PX(1.4), 150, '산성', {b: 1}) + D.t(PX(7), 150, '중성', {b: 1}) + D.t(PX(12.6), 150, '염기성', {b: 1});
    return s + D.t(180, 194, N ? 'Na⁺과 Cl⁻은 물과 반응하지 않음' : `${a} + H₂O ⇌ ${c} + ${d}`, {b: 1, s: 16}) + D.t(180, 226, `${n} 수용액은 ${r}`, {b: 1, s: 19, c: FC.red});
  },
  say: v => ['약산의 짝염기는 물에서 H⁺를 받아 OH⁻을 만듭니다. (0.1 M, 25 °C)', '강산의 짝염기와 강염기의 양이온은 가수 분해하지 않습니다.', '약염기의 짝산은 물에 H⁺를 주어 H₃O⁺을 만듭니다. (0.1 M, 25 °C)'][v.s],
});

fig('반응-01', '완충 용액', {
  h: 246, see: '같은 양을 넣었을 때 물과 완충 용액의 pH가 각각 얼마나 변하는지 비교합니다.',
  ctl: [{k:'m', label:'넣는 것', opts:['산(H₃O⁺)', '염기(OH⁻)'], val:0}, {k:'n', label:'넣은 양', min:0, max:4, step:1, val:3, unit:'mmol'}],
  draw(v){
    const n = v.n, g = v.m ? -1 : 1, pw = n ? 7 - g * (7 - (3 - Math.log10(n))) : 7, A = 20 + g * n, B = 20 - g * n, pb = 6.4 + Math.log10(B / A), BK = (x, p, l) => D.r(x - 45, 42, 90, 86, {f: PC(p), c: null, r: 0}) + D.r(x - 40, 66, 80, 32, {f: '#fff', o: .9, r: 5}) + D.p(`M${x - 46} 22V124Q${x - 46} 130 ${x - 40} 130H${x + 40}Q${x + 46} 130 ${x + 46} 124V22`, {w: 2.4}) + D.t(x, 88, `pH ${num(p, 1)}`, {b: 1, s: 16}) + D.t(x, 149, l, {b: 1, s: 15}); let s = BK(62, pw, '물 1 L') + BK(172, pb, '완충 용액 1 L') + (n ? D.a(62, 6, 62, 38, {c: v.m ? FC.blue : FC.red, w: 5}) + D.a(172, 6, 172, 38, {c: v.m ? FC.blue : FC.red, w: 5}) : ''); const BR = (x, q, f, l) => D.r(x - 20, 130 - q * 4, 40, q * 4, {f, c: FC.ink, r: 0}) + D.l(x - 24, 50, x + 24, 50, {c: FC.sub, d: '3 3'}) + D.t(x, 122, q, {b: 1}) + D.t(x, 149, l, {b: 1}); s += D.l(238, 130, 352, 130, {w: 2}) + BR(268, A, '#ffa8a8', 'H₂CO₃') + BR(324, B, '#91a7ff', 'HCO₃⁻') + D.t(296, 20, '양(mmol)', {b: 1, c: FC.sub});
    return s + D.t(180, 194, n ? (v.m ? 'OH⁻ + H₂CO₃ → HCO₃⁻ + H₂O' : 'H₃O⁺ + HCO₃⁻ → H₂CO₃ + H₂O') : '산이나 염기를 넣기 전', {b: 1, s: 16}) + D.t(180, 226, n ? `물 ${num(Math.abs(pw - 7), 1)}, 완충 용액 ${num(Math.abs(pb - 6.4), 1)}만큼 변함` : '두 물질이 함께 들어 있음', {b: 1, s: 18, c: FC.red});
  },
  say: () => '혈액에서는 탄산과 탄산수소 이온이 넣어 준 산과 염기를 없애 pH를 7.4 가까이로 유지합니다. (양은 예시)',
});
}
