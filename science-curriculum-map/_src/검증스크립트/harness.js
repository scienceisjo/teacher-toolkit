// 검증 스크립트 공통 하네스
// 브라우저 없이 node에서 앱의 JS를 실행해 내부 함수·데이터를 꺼내 쓴다.
// (브라우저 미리보기가 자주 멈춰서 이 경로가 더 신뢰할 만하다)
const fs = require('fs'), vm = require('vm');

// 빌드 결과물 = 배포본. 이 파일 기준 두 단계 위(science-curriculum-map/index.html).
// 다른 파일을 검사하려면 환경변수 SCM_APP 에 경로를 준다.
const APP = process.env.SCM_APP || require('path').join(__dirname, '..', '..', 'index.html');

function makeEl() {
  return {
    innerHTML: '', value: '', textContent: '', checked: false, hidden: false,
    style: { setProperty(k, v) { this[k] = v; }, getPropertyValue(k) { return this[k] || ''; } },
    dataset: {},
    classList: {
      _s: new Set(),
      add(x) { this._s.add(x); }, remove(x) { this._s.delete(x); },
      toggle(x, f) { f === undefined ? (this._s.has(x) ? this._s.delete(x) : this._s.add(x))
                                     : (f ? this._s.add(x) : this._s.delete(x)); },
      contains(x) { return this._s.has(x); },
    },
    querySelector: () => null, querySelectorAll: () => [],
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    setAttribute(k, v) { this['_' + k] = v; }, getAttribute(k) { return this['_' + k]; },
    removeAttribute(k) { delete this['_' + k]; }, blur() {}, select() {},
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 390, height: 120, bottom: 120, right: 390 }),
    scrollIntoView() {}, focus() {}, appendChild() {}, closest: () => null, contains: () => false,
  };
}

/**
 * 앱을 node vm에서 실행한다.
 * @param {string} bridge - 노출할 내부 심볼. 예: 'DATA,byId,renderLineage'
 * @param {object} opt    - { svgCapture:true 면 #cmap.innerHTML을 잡아 ctx.__SVG로 노출 }
 * @returns {{B:object, ctx:object, els:object, html:string}}
 */
function boot(bridge, opt = {}) {
  const html = fs.readFileSync(APP, 'utf8');
  const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const els = {};
  let SVG = '';

  if (opt.svgCapture) {
    const cmap = makeEl();
    Object.defineProperty(cmap, 'innerHTML', { get: () => SVG, set: v => { SVG = v; } });
    cmap.setAttribute = function (k, v) { if (k === 'viewBox') this._vb = v; };
    els.cmap = cmap;
  }

  const ctx = {
    console,
    setTimeout: f => { if (typeof f === 'function') f(); }, clearTimeout() {},
    requestAnimationFrame: f => { if (typeof f === 'function') f(); },
    localStorage: {
      _d: {},
      getItem(k) { return this._d[k] ?? null; },
      setItem(k, v) { this._d[k] = v; },
      removeItem(k) { delete this._d[k]; },
    },
    location: { hash: '', href: 'x' },
    history: { replaceState() {}, pushState() {}, back() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    document: {
      getElementById: id => els[id] || (els[id] = makeEl()),
      querySelector: () => makeEl(), querySelectorAll: () => [],
      body: makeEl(), addEventListener() {}, createElement: makeEl,
    },
    window: { addEventListener() {}, innerWidth: 1400 },
    navigator: { clipboard: { writeText: () => Promise.resolve() } },
    fetch: () => Promise.resolve({ ok: true, json: async () => [{ today: 0, total: 0 }] }),
  };
  ctx.window = Object.assign(ctx.window, ctx);
  vm.createContext(ctx);
  vm.runInContext(js + `\n;globalThis.__B={${bridge}};`, ctx);

  Object.defineProperty(ctx, '__SVG', { get: () => SVG });
  return { B: ctx.__B, ctx, els, html };
}

// 결과 집계용
function reporter() {
  let fail = 0;
  const ok = (cond, msg) => { console.log((cond ? '✅ ' : '❌ ') + msg); if (!cond) fail++; };
  const done = () => {
    console.log(fail ? `\n=== ${fail}건 실패 ===` : '\n=== 전체 통과 ===');
    process.exit(fail ? 1 : 0);
  };
  return { ok, done, get fail() { return fail; } };
}

module.exports = { boot, reporter, makeEl, APP };
