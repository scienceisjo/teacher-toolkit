/* 물질과 에너지 용액의 성질 — 비휘발성·비전해질의 묽은 용액만 */
{
const W2 = (x, y, k, g) => D.mol('H2O', x, y, k, g), HB = (a, b, c, d) => D.l(a, b, c, d, {c: '#e8590c', w: 3.2, d: '1.5 6'});
fig('물에-02', '수소 결합', {
  h: 246, dur: 6, see: '가운데 물 분자의 산소와 수소가 각각 이웃 분자의 어느 원자와 이어지는지 봅니다.',
  ctl: [{k:'n', label:'이웃한 분자 수', min:0, max:4, step:1, val:4, unit:'개'}],
  draw(v, t){
    const b = i => 2.4 * Math.sin(TAU * (t / 6 + i / 4)), X = 180, Y = 90; const N = [[66, 128, .62, 158, 106, 98, 121], [294, 128, -.62, 202, 106, 262, 121], [110, 30, -.95, 170, 80, 133, 44], [250, 30, .95, 190, 80, 227, 44]]; let s = N.slice(0, v.n).map(([x, y, g, a, c, d, e], i) => { const q = b(i); return HB(a, c, d + q * .6, e + q * .4) + W2(x + q, y, 1.75, i < 2 ? (i ? 1.9 : -1.9) : g); }).join('') + W2(X, Y, 2.1, 0) + D.t(X, 94, 'O', {b: 1, s: 15, c: '#fff'}) + D.t(159, 109, 'H', {b: 1}) + D.t(201, 109, 'H', {b: 1}) + D.t(180, 160, '주황 점선: 수소 결합', {b: 1, c: '#c2410c'});
    return s + D.t(180, 194, `가운데 물 분자의 수소 결합 ${v.n}개`, {b: 1, s: 17}) + D.t(180, 226, v.n === 4 ? '물 분자 하나가 이룰 수 있는 최대 수' : 'H는 O와, O는 H와 이어짐', {b: 1, s: 17, c: FC.red});
  },
  say: () => '물 분자의 H 2개와 O의 비공유 전자쌍 2개가 각각 수소 결합 1개씩을 이룹니다. 공유 결합보다는 훨씬 약합니다.',
});

const HEXP = (() => { const P = [], r = 23; for(let j = 0; j < 4; j++) for(let i = 0; i < 4; i++){ const cx = 24 + i * r * Math.sqrt(3) + (j % 2 ? r * Math.sqrt(3) / 2 : 0), cy = 22 + j * r * 1.5; for(let k = 0; k < 6; k++){ const x = cx + r * Math.sin(k * TAU / 6), y = cy + r * Math.cos(k * TAU / 6); if(x > 8 && x < 160 && y > 4 && y < 128 && !P.some(p => Math.hypot(p[0] - x, p[1] - y) < 3)) P.push([x, y]); } } return P; })();
const RHO = [[0, .99984], [2, .99994], [4, .99997], [6, .99994], [8, .99985], [10, .9997], [12, .9995]], RH = T => { for(let i = 0; i < RHO.length - 1; i++) if(T <= RHO[i + 1][0]) return lerp(RHO[i][1], RHO[i + 1][1], (T - RHO[i][0]) / 2); return .9995; };
fig('물에-02', '물과 얼음의 밀도', {
  h: 246, dur: 6, see: '같은 수의 분자가 차지하는 공간이 얼음과 물에서 어떻게 다른지 봅니다.',
  ctl: [{k:'m', label:'보기', opts:['분자 배열', '온도와 밀도'], val:0}, {k:'s', label:'상태', opts:['얼음', '물'], val:0, when: v => v.m === 0}, {k:'T', label:'온도', min:0, max:12, step:1, val:4, unit:'°C', when: v => v.m === 1}],
  draw(v, t){
    if(v.m){ const X = T => 66 + T * 22, Y = r => 40 + (1 - r) * 180000, r = RH(v.T); let s = D.ax(66, 142, 284, 118, '온도(°C)', '밀도(g/mL)') + [0, 4, 8].map(T => D.t(X(T), 160, T, {c: FC.sub})).join('') + [1, .9998, .9996].map(q => D.t(60, Y(q) + 5, q === 1 ? '1.0000' : q.toFixed(4), {a: 'end', c: FC.sub}) + D.l(66, Y(q), 340, Y(q), {c: FC.soft})).join('') + D.pl(Array.from({length: 49}, (_, i) => [X(i / 4), Y(RH(i / 4))]), {c: FC.blue, w: 3.4}) + D.c(X(v.T), Y(r), 7, {f: FC.red, c: '#fff', w: 2}); return s + D.t(180, 194, `${v.T} °C의 밀도 ${r.toFixed(5)} g/mL`, {b: 1, s: 16}) + D.t(180, 226, v.T === 4 ? '밀도가 가장 큼' : v.T < 4 ? '4 °C로 갈수록 밀도가 커짐' : '온도가 높을수록 밀도가 작아짐', {b: 1, s: 19, c: FC.red}); }
    const N = HEXP.length, ice = v.s === 0, k = ice ? 1 : .96; let s = D.r(14, 10, 162, 132, {f: '#f4faff', c: FC.line, r: 4}); const P = HEXP.map(([x, y], i) => { if(ice){ const [a, b] = jig(i, t / 6, .8, 3); return [18 + x + a, 12 + y + b]; } const [a, b] = jig(i, t / 6, 5, 2), c = i % 5, r = Math.floor(i / 5); return [32 + c * 31 + (rnd(i) - .5) * 12 + a, 34 + r * 25 + (rnd(i + 60) - .5) * 10 + b * .6]; }); s += HEXP.map((p, i) => HEXP.slice(i + 1).map((q, j) => { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); return ice && e < 26 ? D.l(...P[i], ...P[i + 1 + j], {c: '#ffa94d', w: 1.8, d: '2 3'}) : ''; }).join('')).join('') + P.map(([x, y], i) => D.mol('H2O', x, clamp(y, 18, 136), .62, i * 1.1)).join(''); s += D.t(268, 34, `물 분자 ${N}개`, {b: 1, c: FC.sub}) + D.r(236, 50, 64, 86, {c: FC.line, r: 0, d: '4 3'}) + D.r(236, ice ? 50 : 57, 64, ice ? 86 : 79, {f: ice ? '#d0ebff' : '#74c0fc', c: '#1c5d99', r: 0}) + D.t(268, 98, ice ? '1.09 mL' : '1.00 mL', {b: 1, s: 14}) + D.t(268, 156, '0 °C, 1 g의 부피', {b: 1, c: FC.sub}); return s + D.t(180, 194, ice ? '육각형 구조 안에 빈 공간이 있음' : '구조가 무너져 분자가 빈 곳을 채움', {b: 1, s: 15}) + D.t(180, 226, `밀도 ${ice ? '0.917' : '1.000'} g/mL`, {b: 1, s: 19, c: FC.red});
  },
  say: v => v.m ? '겨울에 호수의 물은 4 °C가 될 때까지 가라앉고, 더 차가운 물이 위에 있어 표면부터 업니다.' : '물이 얼면 부피가 약 9% 늘어나므로 얼음이 물에 뜹니다. (분자 배열은 평면으로 줄여 나타냄)',
});

const CPS = [['물', 4.2, '#74c0fc'], ['에탄올', 2.4, '#ffc078'], ['식용유', 2, '#ffe066'], ['철', .45, '#adb5bd']], STN = [['물', 73, '#74c0fc', 1], ['에탄올', 22, '#ffc078', .3], ['헥세인', 18, '#d8f5a2', .2]];
fig('물에-02', '물의 비열과 표면 장력', {
  h: 246, dur: 6, see: '같은 열을 받을 때 온도가 가장 적게 오르는 물질을 찾습니다.',
  ctl: [{k:'m', label:'보기', opts:['비열', '표면 장력'], val:0}, {k:'q', label:'가한 열량', min:0, max:8, step:2, val:6, unit:'kJ', when: v => v.m === 0}, {k:'l', label:'액체', opts: STN.map(a => a[0]), val:0, when: v => v.m === 1}],
  draw(v, t){
    if(v.m === 0){ let s = D.l(24, 138, 340, 138, {w: 2}); s += CPS.map(([n, c, f], i) => { const dT = v.q * 1000 / 100 / c, h = Math.min(112, dT * .62), x = 62 + i * 78; return D.r(x - 22, 138 - h, 44, h, {f, c: FC.ink, r: 0}) + (dT * .62 > 112 ? D.pl([[x - 26, 40], [x - 8, 32], [x + 8, 40], [x + 26, 32]], {c: '#fff', w: 5}) : '') + D.t(x, 132 - h, `${num(dT, 0)} °C`, {b: 1}) + D.t(x, 156, n, {b: 1}) + D.t(x, 172, `${num(c, 2)}`, {c: FC.sub}); }).join(''); return s + D.t(180, 198, `100 g에 ${v.q} kJ을 가할 때 오른 온도`, {b: 1, s: 16}) + D.t(180, 228, '비열이 큰 물의 온도가 가장 적게 오름', {b: 1, s: 16, c: FC.red}); }
    const [n, g, f, k] = STN[v.l], w = 44 + (1 - k) * 34, h = 58 * (.42 + .58 * k), Y = 140; let s = D.r(18, Y, 176, 8, {f: '#dee2e6', c: FC.ink, r: 0}) + D.p(`M${106 - w * .82} ${Y}C${fr(106 - w * 1.2)} ${fr(Y - h * .7)} ${106 - w * .7} ${fr(Y - h * 1.15)} 106 ${fr(Y - h * 1.15)}S${fr(106 + w * 1.2)} ${fr(Y - h * .7)} ${106 + w * .82} ${Y}Z`, {f, c: FC.ink}) + D.t(106, 168, `판 위의 ${n} 방울`, {b: 1, c: FC.sub}); s += D.r(214, 60, 134, 92, {f, r: 0, o: .5}) + D.l(214, 60, 348, 60, {c: FC.ink, w: 2}) + [[246, 74, [[-1, 0], [1, 0], [-.7, .7], [.7, .7], [0, 1]]], [312, 118, [[-1, 0], [1, 0], [-.7, .7], [.7, .7], [0, 1], [0, -1], [-.7, -.7], [.7, -.7]]]].map(([x, y, L]) => L.map(([a, b]) => D.a(x + a * 9, y + b * 9, x + a * (14 + 14 * k + 4), y + b * (14 + 14 * k + 4), {c: FC.red, w: 2.4})).join('') + D.c(x, y, 8, {f: '#1c7ed6', c: '#fff'})).join('') + D.t(262, 46, '표면의 분자는 안쪽으로 끌림', {b: 1}); return s + D.t(180, 194, `${n}의 표면 장력 ${g} mN/m`, {b: 1, s: 16}) + D.t(180, 226, v.l ? '분자 사이의 힘이 약해 넓게 퍼짐' : '수소 결합이 작용해 둥글게 뭉침', {b: 1, s: 18, c: FC.red});
  },
  say: v => v.m ? '표면의 분자는 위쪽에 이웃이 없어 안쪽으로 끌리므로 액체의 겉넓이가 작아집니다. (방울 모양은 과장함)' : '이름 아래의 수는 비열(J/g·°C)입니다. 물은 분자 사이의 수소 결합 때문에 온도가 잘 변하지 않습니다.',
});

fig('물에-02', '몰랄 농도', {
  h: 246, see: '온도를 바꿀 때 몰랄 농도와 몰 농도 가운데 값이 달라지는 쪽을 찾습니다.',
  ctl: [{k:'n', label:'포도당', min:.5, max:3, step:.5, val:1, unit:'mol'}, {k:'w', label:'물', min:.5, max:2, step:.5, val:1, unit:'kg'}, {k:'T', label:'온도', min:20, max:80, step:20, val:20, unit:'°C'}],
  draw(v){
    const rho = {20: .998, 40: .992, 60: .983, 80: .972}[v.T], V = v.w / rho + v.n * .112, m = v.n / v.w, M = v.n / V, H = 20 + V * 44; let s = D.bk(26, 20, 116, 132, H, mix('#d0ebff', '#ffe3e3', (v.T - 20) / 90)) + span(Math.round(v.n * 8), i => D.c(38 + (i % 8) * 13.4 + (rnd(i) - .5) * 5, 146 - Math.floor(i / 8) * (H - 14) / Math.max(1, Math.ceil(v.n)) - rnd(i + 9) * 6, 4.6, {f: '#ffa94d', c: '#a34a00', w: 1})) + D.t(84, 168, `용액 ${num(V, 3)} L`, {b: 1}); s += D.th(166, 40, 82, v.T / 90) + D.box(268, 52, 158, 60, ['몰랄 농도', `${num(v.n)} mol ÷ ${num(v.w)} kg`], {f: '#fff5f5', c: FC.red}) + D.box(268, 124, 158, 60, ['몰 농도', `${num(v.n)} mol ÷ ${num(V, 3)} L`], {f: '#eef5fc', c: FC.blue});
    return s + D.t(180, 200, `몰랄 농도 ${num(m, 2)} m`, {b: 1, s: 19, c: FC.red}) + D.t(180, 230, `몰 농도 ${num(M, 3)} M`, {b: 1, s: 17, c: FC.blue});
  },
  say: () => '온도가 오르면 용액의 부피가 늘어 몰 농도는 작아집니다. 질량은 변하지 않으므로 몰랄 농도는 그대로입니다.',
});

fig('물에-02', '증기 압력 내림', {
  h: 246, dur: 6, see: '표면을 차지한 주황 입자가 많아질수록 증발하는 화살표가 어떻게 되는지 봅니다.',
  ctl: [{k:'x', label:'용질의 몰 분율', min:0, max:.3, step:.1, val:.2}],
  draw(v, t){
    const P = 24 * (1 - v.x), BX = (x0, k, nm, p) => { const n = Math.round(12 * (1 - k)); return D.r(x0, 26, 130, 118, {f: '#fbfdff', c: FC.ink, w: 2.6, r: 5}) + D.r(x0 + 2, 88, 126, 54, {f: '#dcefff', r: 3}) + span(40, i => { const c = i % 10, r = Math.floor(i / 10), sol = k > 0 && Math.floor((c + r * 3 + 1) * k + .001) > Math.floor((c + r * 3) * k + .001), [a, b] = jig(i, t / 6, 1.2, 4); return D.c(x0 + 11 + c * 12 + a, 95 + r * 13 + b, 5.2, {f: sol ? '#ff922b' : '#4dabf7', c: sol ? '#a34a00' : '#fff', w: 1}); }) + gas(n, t / 6, x0 + 8, 34, 114, 46, 4, k ? 7 : 0).map(([a, b]) => D.c(a, b, 5, {f: '#4dabf7', c: '#fff', w: 1})).join('') + span(3, i => D.a(x0 + 35 + i * 30, 98, x0 + 35 + i * 30, 98 - 34 * (1 - k * 1.7), {w: 4})) + D.t(x0 + 65, 18, nm, {b: 1}) + D.t(x0 + 65, 164, `${num(p, 1)} mmHg`, {b: 1, s: 15}); }; let s = BX(30, 0, '순수한 물', 24) + BX(200, v.x, '용액', P);
    return s + D.t(180, 194, `ΔP = P용매 × X용질 = 24 × ${num(v.x)}`, {b: 1, s: 16}) + D.t(180, 226, v.x ? `증기 압력이 ${num(24 * v.x, 1)} mmHg 낮아짐` : '용질이 없어 차이가 없음', {b: 1, s: 18, c: FC.red});
  },
  say: () => '비휘발성 용질은 증발하지 않으면서 표면의 일부를 차지합니다. 25 °C의 물입니다. (몰 분율은 보기 쉽게 크게 잡음)',
});

fig('물에-02', '끓는점 오름과 어는점 내림', {
  h: 250, see: '농도를 높일 때 끓는점과 어는점이 각각 어느 쪽으로 움직이는지 봅니다.',
  ctl: [{k:'m', label:'몰랄 농도', min:0, max:3, step:.5, val:1, unit:'m'}],
  draw(v){
    const Tb = 100 + .51 * v.m, Tf = -1.86 * v.m, e = v.m * 9, C = d => Array.from({length: 41}, (_, i) => { const x = 104 + i * 5.4; return [x + d, 132 - 92 * Math.pow(i / 34, 2.3)]; }).filter(p => p[1] > 16 && p[0] < 346), xb = 104 + 34 * 5.4, tp = [104, 132], a = e * .55; let s = D.ax(40, 156, 308, 136, '온도', '압력') + D.l(40, 40, 340, 40, {c: FC.line, d: '5 4'}) + D.t(48, 34, '1기압', {a: 'start', c: FC.sub}); s += D.pl([[56, 150], tp], {c: FC.sub, w: 2.4}) + D.pl([tp, [98, 20]], {c: FC.blue, w: 3}) + D.pl(C(0), {c: FC.blue, w: 3}); if(v.m) s += D.pl(C(e), {c: FC.red, w: 3, d: '7 4'}) + D.pl([[104 - a, 132 + a * .38], [98 - a, 20]], {c: FC.red, w: 3, d: '7 4'}) + D.pl([[104 - a, 132 + a * .38], ...C(e).slice(0, 1)], {c: FC.red, w: 3, d: '7 4'}); s += D.c(xb, 40, 5, {f: FC.blue, c: '#fff'}) + D.c(99, 40, 5, {f: FC.blue, c: '#fff'}) + (v.m ? D.c(xb + e, 40, 5, {f: FC.red, c: '#fff'}) + D.c(99 - a, 40, 5, {f: FC.red, c: '#fff'}) + D.a(xb + 1, 26, xb + e + 6, 26, {w: 3}) + D.a(98, 26, 92 - a, 26, {w: 3}) : '') + D.t(64, 92, '고체', {b: 1, c: FC.sub}) + D.t(170, 74, '액체', {b: 1, c: FC.sub}) + D.t(270, 130, '기체', {b: 1, c: FC.sub}) + D.t(200, 172, '파랑: 물, 빨강: 용액', {b: 1, c: FC.ink, halo: 1});
    return s + D.t(180, 194, `끓는점 100 + 0.51 × ${num(v.m)} = ${num(Tb, 2)} °C`, {b: 1, s: 16, c: FC.red}) + D.t(180, 218, `어는점 0 − 1.86 × ${num(v.m)} = ${num(Tf, 2)} °C`, {b: 1, s: 16, c: FC.blue}) + D.t(180, 242, '비전해질 용질이 녹은 묽은 용액', {b: 1, c: FC.sub});
  },
  say: () => '부동액과 제설제는 어는점 내림을 이용합니다. (그래프에서 선이 옮겨진 정도는 과장함)',
});

fig('물에-02', '삼투 현상', {
  h: 246, dur: 8, scrub: 1, still: 7, see: '파란 물 분자와 주황 용질 입자 가운데 막을 지나가는 것을 찾습니다.',
  ctl: [{k:'C', label:'포도당 용액', min:.01, max:.05, step:.01, val:.03, fmt: x => `${num(x, 2)} M`}, {k:'T', label:'온도', min:7, max:47, step:20, val:27, unit:'°C'}],
  draw(v, t){
    const pi = v.C * .082 * (v.T + 273), u = ease(clamp(t / 7, 0, 1)), h = pi * 26 * u, yL = 78 + h * .9, yR = 78 - h * .9; let s = D.p(`M70 ${fr(yL)}V152H290V${fr(yR)}H222V108H138V${fr(yL)}Z`, {f: '#d0ebff', c: null}) + D.p('M70 22V152H290V22M138 22V108H222V22', {w: 2.8}) + D.l(180, 108, 180, 152, {c: FC.purple, w: 5, d: '4 5'}) + D.t(180, 168, '반투막', {b: 1, c: FC.purple}) + span(Math.round(v.C * 500), i => { const [a, b] = jig(i, t / 8, 2.4, 3), n = Math.round(v.C * 500); const low = i % 3 === 0; return D.c(low ? 196 + rnd(i) * 26 + a : 236 + rnd(i) * 44 + a, low ? 120 + rnd(i + 8) * 24 + b : lerp(Math.max(yR + 12, 40), 142, (i + .5) / n) + b, 6, {f: '#ff922b', c: '#a34a00', w: 1.2}); }) + (u < .97 ? span(4, i => { const q = (t / 1.6 + i / 4) % 1; return D.c(lerp(148, 212, q), 118 + i * 9, 3.6, {f: '#1c7ed6', c: '#fff', w: .8}); }) : span(4, i => { const q = (t / 1.6 + i / 4) % 1; return D.c(i % 2 ? lerp(212, 148, q) : lerp(148, 212, q), 118 + i * 9, 3.6, {f: '#1c7ed6', c: '#fff', w: .8}); })) + (h > 3 ? D.l(140, yL, 330, yL, {c: FC.line, d: '4 3'}) + D.a(318, yL, 318, yR, {w: 4}) + D.l(290, yR, 330, yR, {c: FC.line, d: '4 3'}) : '') + D.t(104, 16, '물', {b: 1}) + D.t(256, 16, '용액', {b: 1});
    return s + D.t(180, 194, `π = CRT = ${num(v.C, 2)} × 0.082 × ${v.T + 273}`, {b: 1, s: 16}) + D.t(180, 226, `삼투압 ${num(pi, 2)}기압`, {b: 1, s: 19, c: FC.red});
  },
  say: () => '물이 농도가 높은 쪽으로 이동해 수면의 높이가 달라집니다. 배추를 소금에 절이면 물이 빠져나옵니다. (높이 차는 줄여 나타냄)',
});
}
