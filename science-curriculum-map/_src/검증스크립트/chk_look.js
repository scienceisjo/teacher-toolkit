// 겉모습의 약속: 이모지 대신 직접 그린 아이콘, 너무 작은 글자 없음, 「~로 자란다」 표현 없음
const fs = require('fs'), path = require('path');
const { reporter, APP } = require('./harness');
const { ok, done } = reporter();
const root = path.dirname(APP), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const clean = t => t.replace(/data:(image|font)\/[^"')]+/g, '');
const EMO = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u{FE0F}\u2610-\u2612\u21E4\u21E5\u21BA\u21BB]/gu;
for (const f of ['index.html', 'flow/index.html', 'about/index.html', 'intro/index.html']) {
  const t = clean(read(f)), hit = [...new Set(t.match(EMO) || [])];
  ok(!hit.length, `${f}: 이모지 ${hit.length}종 ${hit.join(' ')}`);
  const ids = [...t.matchAll(/<symbol id="ic-([a-z]+)"/g)].map(m => m[1]), set = new Set(ids);
  const use = new Set([...t.matchAll(/href="#ic-([a-z]+)"/g), ...t.matchAll(/\bico\('([a-z]+)'/g)].map(m => m[1]));
  const miss = [...use].filter(n => !set.has(n));
  ok(!miss.length && set.size === ids.length, `${f}: 쓰는 아이콘 ${use.size}종이 모두 있고 이름이 겹치지 않는다 ${miss.join(' ')}`);
}
const app = clean(read('index.html')), css = /<style>([\s\S]*?)<\/style>/.exec(app)[1];
const small = [...css.matchAll(/font-size:(\d+(?:\.\d+)?)px/g)].map(m => +m[1]).filter(v => v > 0 && v < 11);
ok(!small.length, `11px 보다 작은 글자 크기 ${small.length}곳 (고치기 전 96곳 가운데 일부는 8.5px)`);
const grow = [...app.matchAll(/.{0,24}(?:으로|[가-힣]로|데로|까지) 자(?:란다|라며|라는|랍니다|라고).{0,8}/g)].map(m => m[0]).filter(s => !/식물|빙정|빙하|결정|몸/.test(s));
ok(!grow.length, `「~로 자란다」 표현 ${grow.length}건 ${grow.slice(0, 2).join(' / ')}`);
done();
