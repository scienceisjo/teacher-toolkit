// 방문자 카운트 — 첫 방문 bump / 재방문 조회 / 오프라인 폴백
const { boot, reporter } = require('./harness');
const { B, ctx, els, html } = boot('VISITS,fetchVisits,initVisits,renderVisits,fmt');
const { ok, done } = reporter();

let calls = [];
ctx.fetch = (url, opts) => { calls.push({ url, opts });
  return Promise.resolve({ ok: true, json: async () => [{ today: 12, total: 5340 }] }); };

(async () => {
  await new Promise(r => setTimeout(r, 50));
  ok(B.VISITS.url && B.VISITS.anonKey, '프로젝트 URL/anon key가 채워져 있음');

  ctx.localStorage._d = {}; calls = [];
  await B.initVisits();
  ok(calls.length === 1, `첫 방문 요청 1건 (${calls.length}건)`);
  const c = calls[0];
  ok(c.url.endsWith('/rest/v1/rpc/bump_visit'), `첫 방문은 bump_visit (${c.url.split('/').pop()})`);
  ok(c.opts.headers.apikey === B.VISITS.anonKey, 'apikey 헤더 정확');
  // publishable 키(sb_publishable_…)는 JWT 가 아니라서 apikey 헤더로만 보낸다.
  ok(!('Authorization' in c.opts.headers), 'Authorization 헤더는 보내지 않음');
  ok(JSON.parse(c.opts.body).p_site === 'science-curriculum-map', 'site 파라미터 정확');
  const full = h => /VISIT/.test(h) && /TOTAL/.test(h) && /TODAY/.test(h) && /5,340/.test(h) && />12</.test(h);
  // 방문자 수는 첫 화면 통계 줄에만 둔다. 머리글 배지는 지도·단원 화면의 높이를 가져가서 뺐다.
  ok(!/id="visitBadge"/.test(html) && !els.visitBadge, '머리글에는 방문자 배지가 없음');
  ok(els.visitHub && !els.visitHub.hidden && full(els.visitHub.innerHTML), '허브 스트립 VISIT/TOTAL/TODAY');
  ok(ctx.localStorage._d.scm_visitDay, `오늘 날짜 저장: ${ctx.localStorage._d.scm_visitDay}`);

  calls = []; await B.initVisits();
  ok(calls.length === 1 && calls[0].url.endsWith('/rest/v1/rpc/get_visits'), '같은 날 재방문은 get_visits');

  ctx.localStorage._d.scm_visitDay = '2020-01-01'; calls = [];
  await B.initVisits();
  ok(calls[0].url.endsWith('/rest/v1/rpc/bump_visit'), '날짜 바뀌면 다시 bump');

  ctx.fetch = () => Promise.reject(new Error('offline'));
  const before = els.visitHub.innerHTML;
  let threw = false;
  try { await B.initVisits(); } catch (e) { threw = true; }
  ok(!threw && before === els.visitHub.innerHTML, '오프라인이어도 예외 없음, 화면 유지');

  ctx.fetch = () => Promise.resolve({ ok: false, status: 500, json: async () => ({}) });
  threw = false;
  try { await B.fetchVisits(true); } catch (e) { threw = true; }
  ok(!threw, 'HTTP 실패에도 throw 안 함');
  done();
})();
