// 핵심개념 그림: 조절값의 끝과 끝, 움직임의 모든 구간에서 그림이 깨지지 않는지
// node chk_fig.js            전부
// node chk_fig.js h1-03 h2-01  그 단원만
// node chk_fig.js 2/4         단원을 4묶음으로 나눈 것 가운데 둘째. 네 개를 동시에 돌리면 전부 돌린 것과 같다
const { boot, reporter } = require('./harness');
const { B, html } = boot('DATA,CONCEPTS,FIG,figHtml,figVal');
const { ok, done } = reporter();
const W = 360, strip = s => s.replace(/<[^>]+>/g, '');
// 글자 폭 어림: 한글은 글자 크기의 0.95배, 그 밖은 0.58배, 빈칸은 0.32배
const width = (s, z) => [...s].reduce((a, c) => a + (/[가-힣]/.test(c) ? .95 : c === ' ' ? .32 : .58) * z, 0);
// 보이는 조절값의 모든 조합. 숨은 조절값은 처음 값으로 두고, 그 값이 그림을 바꾸지 않는지는 shown 으로 따로 본다
const first = ctl => Object.fromEntries((ctl || []).map(c => [c.k, c.val]));
const combos = ctl => (ctl || []).reduce((list, c) => {
  const vals = c.opts ? c.opts.map((_, i) => i) : Array.from({ length: Math.round((c.max - c.min) / c.step) + 1 }, (_, i) => c.min + i * c.step);
  return list.flatMap(v => c.when && !c.when(v) ? [v] : vals.map(x => ({ ...v, [c.k]: x })));
}, [first(ctl)]);
const ends = (ctl, v) => { const h = (ctl || []).filter(c => c.when && !c.when(v)); return h.length ? [c => c.opts ? 0 : c.min, c => c.opts ? c.opts.length - 1 : c.max].map(f => ({ ...v, ...Object.fromEntries(h.map(c => [c.k, f(c)])) })) : []; };
const arg = process.argv.slice(2), part = (arg[0] || '').match(/^(\d+)\/(\d+)$/), all = Object.entries(B.FIG);
const todo = part ? all.filter((_, i) => i % part[2] === part[1] - 1) : arg.length ? all.filter(([u]) => arg.includes(u)) : all;
const bad = [], out = [], small = [], hit = [], nosay = [], long = [], hid = []; let figs = 0, shots = 0;
for (const [uid, set] of todo) {
  const names = (B.CONCEPTS[uid] || { items: [] }).items.map(x => x.name);
  for (const [name, o] of Object.entries(set)) {
    figs++; const id = `${uid} ${name}`;
    if (!names.includes(name)) bad.push(`${id}: 이런 핵심개념이 없음`);
    if (!o.see || !o.h) bad.push(`${id}: 볼 것 문장이나 높이가 없음`);
    if (!B.figHtml(uid, name).includes('<svg')) bad.push(`${id}: 화면에 나오지 않음`);
    const ts = o.dur ? Array.from({ length: 41 }, (_, i) => o.dur * i / 40.01) : [0], seen = new Set();
    for (const v of combos(o.ctl)) for (const w of ends(o.ctl, v)) for (const t of [ts[0], ts[ts.length >> 1]]) if (o.draw(w, t) !== o.draw(v, t)) hid.push(id);
    for (const v of combos(o.ctl)) for (const t of ts) {
      let s = ''; shots++;
      try { s = o.draw(v, t); } catch (e) { bad.push(`${id} ${JSON.stringify(v)} ${t}: ${e.message}`); break; }
      if (/NaN|undefined|Infinity|null/.test(s)) bad.push(`${id} ${JSON.stringify(v)} t=${t.toFixed(2)}: 셈이 깨짐`);
      const say = o.say ? strip(o.say(v, t)) : ''; if (o.say && (!say || /NaN|undefined/.test(say))) nosay.push(id); if (say.length > 90) long.push(id);
      if (seen.has(s)) continue; // 앞에서 글자 자리까지 본 것과 똑같은 그림
      const box = [];
      for (const m of s.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" font-size="([\d.]+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g)) {
        const [x, y, z] = [+m[1], +m[2], +m[3]], w = width(m[5], z), l = m[4] === 'start' ? x : m[4] === 'end' ? x - w : x - w / 2;
        if (!m[5]) bad.push(`${id}: 빈 글자`);
        if (z < 13) small.push(`${id} 「${m[5]}」 ${z}`);
        if (l < -1 || l + w > W + 1 || y - z * .8 < -1 || y > o.h + 1) out.push(`${id} ${JSON.stringify(v)} 「${m[5]}」`);
        for (const b of box) if (l < b.r - 2 && l + w > b.l + 2 && y - z * .75 < b.b - 1 && y > b.t + 1) hit.push(`${id} ${JSON.stringify(v)} 「${m[5]}」×「${b.s}」`);
        box.push({ l, r: l + w, t: y - z * .75, b: y, s: m[5] });
      }
      seen.add(s);
    }
    if ((o.dur || o.ctl) && seen.size < 2) bad.push(`${id}: 조절해도 그림이 바뀌지 않음`);
  }
}
const show = a => [...new Set(a)].slice(0, 6).join(' / ');
ok(figs > 0 && !bad.length, `그림 ${figs}개를 ${shots.toLocaleString()}번 그려 깨진 것 ${bad.length}건 ${show(bad)}`);
ok(!out.length, `그림 밖으로 나간 글자 ${new Set(out).size}건 ${show(out)}`);
ok(!hit.length, `서로 겹친 글자 ${new Set(hit).size}건 ${show(hit)}`);
ok(!small.length, `13보다 작은 글자 ${new Set(small).size}건 ${show(small)}`);
ok(!nosay.length && !long.length, `결과 문장이 빈 그림 ${new Set(nosay).size}건, 90자를 넘는 그림 ${new Set(long).size}건 ${show([...nosay, ...long])}`);
ok(!hid.length, `숨은 조절값이 그림을 바꾸는 그림 ${new Set(hid).size}건 ${show(hid)}`);
const mh = B.DATA.units.filter(u => !/^e/.test(u.grade)), tot = mh.reduce((a, u) => a + B.CONCEPTS[u.id].items.length, 0);
const half = mh.filter(u => B.FIG[u.id] && B.CONCEPTS[u.id].items.some(x => !B.FIG[u.id][x.name])).map(u => u.id);
ok(!half.length, `그림을 만든 단원에서 빠진 핵심개념이 있는 단원 ${half.length}개 ${half.join(' ')}`);
console.log(`   중·고 핵심개념 ${tot}개 가운데 그림 ${all.reduce((a, [, s]) => a + Object.keys(s).length, 0)}개, 단원 ${all.length}/${mh.length}`);
done();
