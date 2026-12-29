/* 자료 지킴이 — 이 브라우저에 저장하는 일을 한곳에서 맡습니다. (2026-12-29)
 *
 * ★저장이 안 되면 화면 위에 크게 알립니다. 조용히 넘어가지 않습니다.
 * ★저장된 자료가 깨져 있으면 덮어쓰지 않고 저장을 멈춥니다. 깨진 자료도 그대로 둡니다.
 * ★백업 파일 만들기 · 되살리기는 backup.html 이 여기 있는 것을 불러 씁니다.
 * link.js · store.js · money-parts.js 보다 먼저 부릅니다.
 */
(function (root) {
  'use strict';
  /* 자료 이름표 — 모양: 줄=목록, 묶음=이름과 값, 글=글자 그대로 */
  var KNOWN = {
    'mabeop.quotes': ['견적 · 계약 · 제안서', '줄'],
    'mabeop.inbox': ['문의함(이 브라우저)', '줄'],
    'kiwoong.worktable.rows.v1': ['화면에서 새로 적은 줄', '줄'],
    'mabeop.asset.v1': ['내 자산', '묶음'],
    'mabeop.money.tools': ['공구 대장(돈)', '줄'],
    'mabeop.money.paid': ['받은 돈 표시', '묶음'],
    'mabeop.money.smslog': ['문자 기록', '줄'],
    'mabeop.money.ded': ['부가세 공제 체크', '묶음'],
    'mabeop.money.risk': ['내가 넘어질 곳', '글'],
    'mabeop.demo': ['시연 자료 판 번호', '글']
  };
  var KEEP = 'kiwoong.worktable.keep.';   /* 옮겨 둔 깨진 자료 */
  var LAST = 'kiwoong.worktable.backup.at';
  var KIND = '내 작업대 백업', fails = 0, why = '';

  function name(k) { return KNOWN[k] ? KNOWN[k][0] : k.indexOf(KEEP) === 0 ? '옮겨 둔 깨진 자료' : k; }
  /* 백업할 자료인가 — 로그인 열쇠(kiwoong.cloud.login)는 어떤 때에도 넣지 않는다 */
  function mine(k) { return !!KNOWN[k] || k.indexOf(KEEP) === 0 || (k.indexOf('mabeop.') === 0 && !/login|token|key/i.test(k)); }
  function raw(k) { return localStorage.getItem(k); }

  /* 글자를 자료로 — 깨졌으면 { 깨짐: true } */
  function parse(k, t) {
    var shape = KNOWN[k] && KNOWN[k][1];
    if (t == null) return { 빈: true };
    if (!shape || shape === '글') return { 값: t };
    try {
      var v = JSON.parse(t);
      if (v === null) return { 빈: true };
      if (shape === '줄' ? !Array.isArray(v) : (typeof v !== 'object' || Array.isArray(v))) return { 깨짐: true };
      return { 값: v };
    } catch (e) { return { 깨짐: true }; }
  }

  /* ── 알림 ── */
  function alarm(head, body) {
    function show() {
      var el = document.getElementById('safe-alarm');
      if (!el) {
        el = document.createElement('div'); el.id = 'safe-alarm'; el.setAttribute('role', 'alert');
        el.style.cssText = 'position:fixed;z-index:9999;left:12px;right:12px;top:12px;max-width:640px;margin:0 auto;background:#7C2619;color:#fff;border-radius:12px;padding:14px 16px;font:15px/1.6 "IBM Plex Sans KR","Malgun Gothic",system-ui,sans-serif;word-break:keep-all;box-shadow:0 6px 24px rgba(0,0,0,.35)';
        document.documentElement.appendChild(el); /* 화면이 body 를 새로 그려도 남아 있게 */
      }
      el.innerHTML = '<b style="display:block;font-size:17px"></b><span></span><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' +
        '<a href="backup.html" style="background:#fff;color:#7C2619;font-weight:700;text-decoration:none;border-radius:8px;padding:8px 14px">백업 화면 열기</a>' +
        '<button type="button" style="background:none;color:#fff;border:1px solid #fff;border-radius:8px;padding:8px 14px;font:inherit;cursor:pointer">알겠습니다</button></div>';
      el.querySelector('b').textContent = head; el.querySelector('span').textContent = body;
      el.querySelector('button').onclick = function () { el.remove(); };
    }
    if (document.documentElement) show(); else document.addEventListener('DOMContentLoaded', show);
  }
  function failed(k, reason, quiet) {
    fails++; why = reason;
    if (quiet) return false;
    var a = ['저장하지 못했습니다 — ' + name(k), '방금 바꾼 것은 남지 않았습니다. ' + reason];
    alarm(a[0], a[1]);
    try { sessionStorage.setItem('safe-alarm', JSON.stringify([Date.now(), a[0], a[1]])); } catch (e) {} /* 화면이 바로 넘어가도 다음 화면에서 다시 알린다 */
    return false;
  }
  var BROKEN = '전에 저장한 자료가 깨져 있어서, 덮어쓰지 않으려고 저장을 멈췄습니다. 백업 화면에서 되살릴 수 있습니다.';

  /* ── 읽기 · 쓰기 ── */
  function read(k, def) {
    var p; try { p = parse(k, raw(k)); } catch (e) { return def; }
    return '값' in p ? p.값 : def;
  }
  function put(k, text, quiet) {
    try {
      if (parse(k, raw(k)).깨짐) return failed(k, BROKEN, quiet);
      localStorage.setItem(k, text);
      if (raw(k) !== text) throw new Error('다시 읽은 값이 다릅니다');
      return true;
    } catch (e) {
      return failed(k, /quota/i.test(e.name + e.message) || e.code === 22 ? '브라우저의 저장 공간이 가득 찼습니다. 먼저 백업한 뒤 큰 사진을 줄여 주세요.' : '브라우저가 저장을 막았습니다. 비공개 창이거나 저장이 꺼져 있을 수 있습니다.', quiet);
    }
  }
  function write(k, v, quiet) { return put(k, KNOWN[k] && KNOWN[k][1] === '글' ? String(v) : JSON.stringify(v), quiet); }
  function remove(k) {
    try { if (parse(k, raw(k)).깨짐) return failed(k, BROKEN); localStorage.removeItem(k); return true; } catch (e) { return failed(k, '브라우저가 저장을 막았습니다.'); }
  }

  /* ── 살펴보기 ── */
  function keys() { var a = []; for (var i = 0; i < localStorage.length; i++) if (mine(localStorage.key(i))) a.push(localStorage.key(i)); return a.sort(); }
  function look(k, t) {
    var p = parse(k, t), v = p.값;
    return { key: k, 이름: name(k), 깨짐: !!p.깨짐, 없음: t == null, 건: Array.isArray(v) ? v.length : null, 크기: (t || '').length };
  }
  function list() { return keys().map(function (k) { return look(k, raw(k)); }); }
  function broken() { try { return list().filter(function (x) { return x.깨짐; }); } catch (e) { return []; } }
  /* 깨진 자료를 지우지 않고 옆으로 옮긴다 — 그래야 새로 적을 수 있다 */
  function setAside(k) {
    try {
      var t = raw(k); if (!parse(k, t).깨짐) return false;
      var to = KEEP + k + '.' + Date.now();
      localStorage.setItem(to, t); if (raw(to) !== t) return false;
      localStorage.removeItem(k); return true;
    } catch (e) { return false; }
  }

  /* ── 백업 · 되살리기 ── */
  function make() {
    var o = {}; keys().forEach(function (k) { o[k] = raw(k); });
    return { 종류: KIND, 판: 1, 만든때: new Date().toISOString(), 자료: o };
  }
  /* 파일을 믿지 않고 하나씩 확인한다. 하나라도 이상하면 아무것도 바꾸지 않는다 */
  function open(text) {
    var f; try { f = JSON.parse(text); } catch (e) { throw new Error('백업 파일이 아니거나 파일이 깨졌습니다'); }
    if (!f || f.종류 !== KIND || f.판 !== 1 || !f.자료 || typeof f.자료 !== 'object' || Array.isArray(f.자료)) throw new Error('이 작업대에서 만든 백업 파일이 아닙니다');
    var ks = Object.keys(f.자료); if (!ks.length) throw new Error('백업 파일이 비어 있습니다');
    ks.forEach(function (k) { if (!mine(k) || typeof f.자료[k] !== 'string') throw new Error('모르는 자료가 들어 있습니다: ' + k); });
    return f;
  }
  function restore(f) {
    /* 깨진 채로 백업된 자료는 되살리지 않는다 */
    var ks = Object.keys(f.자료).filter(function (k) { return !parse(k, f.자료[k]).깨짐; }), old = {};
    ks.forEach(function (k) { old[k] = raw(k); });
    try {
      ks.forEach(function (k) { localStorage.removeItem(k); });
      ks.forEach(function (k) { localStorage.setItem(k, f.자료[k]); if (raw(k) !== f.자료[k]) throw new Error('다시 읽은 값이 다릅니다'); });
      return ks.length;
    } catch (e) {
      ks.forEach(function (k) { localStorage.removeItem(k); });
      ks.forEach(function (k) { if (old[k] != null) localStorage.setItem(k, old[k]); });
      throw new Error('되살리지 못해서 원래대로 돌려놓았습니다. 저장 공간이 모자랄 수 있습니다');
    }
  }

  root.Safe = {
    read: read, write: write, remove: remove, list: list, look: look, broken: broken, setAside: setAside,
    make: make, open: open, restore: restore, LAST: LAST,
    fails: function () { return fails; }, why: function () { return why; }
  };

  /* 화면을 열 때마다 — 깨진 자료가 있거나, 바로 앞 화면에서 저장에 실패했으면 알린다 */
  try {
    var was = JSON.parse(sessionStorage.getItem('safe-alarm') || 'null'); sessionStorage.removeItem('safe-alarm');
    if (was && Date.now() - was[0] < 15000) alarm(was[1], was[2]);
  } catch (e) {}
  var bad = broken();
  if (bad.length && !/backup\.html$/.test(location.pathname)) alarm('저장된 자료가 깨져 있습니다 — ' + bad.map(function (x) { return x.이름; }).join(', '), '이 자료는 덮어쓰지 않고 그대로 두었습니다. 백업 화면에서 되살리거나 옆으로 옮길 수 있습니다.');
})(window);
