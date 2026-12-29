/* 저장 장치 — 화면에서 새로 적은 줄을 저장하고 꺼내 옵니다.
 *
 * ★처음 자료는 data.js 에 그대로 있습니다. 여기는 「새로 적은 줄」만 맡습니다.
 * ★화면은 Store.open · Store.add · Store.remove 만 부릅니다. 저장 장소가 바뀌어도 화면 파일은 고치지 않습니다.
 *
 * 지금 — 이 브라우저 안(localStorage)에 저장합니다. 다른 브라우저 · 폰에서는 안 보이고, 방문 기록(웹사이트 데이터)을 지우면 함께 지워집니다.
 * 나중 — 아래 「설정」에 수파베이스 주소와 공개 키를 넣으면 수파베이스 표 wb_rows 에 저장합니다.
 *        브라우저에 있던 줄은 저절로 옮겨 가지 않습니다(지워지지도 않습니다).
 *
 * 수파베이스 표 만들기
 *   create table wb_rows (
 *     id uuid primary key default gen_random_uuid(),   -- 한 줄을 골라 지울 때 씁니다
 *     kind text not null, data jsonb not null, created_at timestamptz not null default now()
 *   );
 *   alter table wb_rows enable row level security;     -- 꼭 켭니다
 * ★공개 키는 누구나 볼 수 있는 키입니다. 「누가 읽고 쓸 수 있나」(RLS 정책)를 정해야 저장이 됩니다.
 *   아무나 되게 열면 내 기록을 남이 보고 지울 수 있으니, 연결할 때 로그인과 함께 정합니다.
 * ★비밀 키(sb_secret_… · service_role)는 절대 넣지 않습니다. 넣으면 아래에서 막습니다.
 */
(function (root) {
  'use strict';
  var 설정 = {
    주소: '',     /* 예) https://○○○○.supabase.co */
    공개키: ''    /* 예) sb_publishable_… */
  };
  var TABLE = 'wb_rows', KEY = 'kiwoong.worktable.rows.v1';

  /* ── 저장 장소 1: 이 브라우저 ── */
  function keep(a) { if (!root.Safe.write(KEY, a, true)) throw new Error(root.Safe.why()); } /* 까닭은 적는 창이 보여 준다 */
  var local = {
    read: function () {
      var t = localStorage.getItem(KEY), a = [];
      try { if (t) a = JSON.parse(t); } catch (e) { throw new Error('저장된 자료가 깨져 있어 그대로 두었습니다. 「백업」 화면에서 되살릴 수 있습니다'); }
      if (!Array.isArray(a)) throw new Error('저장된 자료의 모양이 이상합니다');
      return a;
    },
    list: function () { return local.read(); },
    add: function (kind, data) {
      var a = local.read(); /* 읽지 못하면 여기서 멈춘다 — 있던 자료를 덮어쓰지 않으려고 */
      var row = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), kind: kind, data: data, created_at: new Date().toISOString() };
      a.push(row);
      keep(a);
      return row;
    },
    remove: function (id) {
      keep(local.read().filter(function (r) { return r.id !== id; }));
    }
  };

  /* ── 저장 장소 2: 수파베이스 ── */
  function secret(k) {
    if (/^sb_secret_/.test(k)) return true;
    try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch (e) { return false; }
  }
  function call(method, query, body) {
    var k = 설정.공개키;
    if (secret(k)) return Promise.reject(new Error('비밀 키가 들어 있습니다. 공개 키로 바꾸십시오'));
    var h = { apikey: k, 'Content-Type': 'application/json', Prefer: 'return=representation' };
    if (/^eyJ/.test(k)) h.Authorization = 'Bearer ' + k; /* 옛 모양의 공개 키(anon) */
    return fetch(설정.주소.replace(/\/+$/, '') + '/rest/v1/' + TABLE + query, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (!r.ok) throw new Error('수파베이스가 받지 않았습니다(' + r.status + ')'); return r.json(); });
  }
  var supa = {
    list: function () { return call('GET', '?select=id,kind,data,created_at&order=created_at.asc'); },
    add: function (kind, data) { return call('POST', '', { kind: kind, data: data }).then(function (a) { return a[0]; }); },
    remove: function (id) {
      return call('DELETE', '?id=eq.' + encodeURIComponent(id)).then(function (a) { if (!a.length) throw new Error('지워진 줄이 없습니다'); });
    }
  };

  function place() { return 설정.주소 && 설정.공개키 ? supa : local; }
  function run(name, a, b) { return new Promise(function (ok) { ok(place()[name](a, b)); }); }

  /* ── 처음 자료(data.js) + 새로 적은 줄 합치기 ── */
  var first = {};
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  /* 그 주가 시작한 날 — data.js 의 「12/7~12/13」에는 해가 없어서, 한 달 넘게 앞날이면 작년으로 본다 */
  function weekStart(w) {
    if (w.시작) return w.시작;
    var m = /^(\d+)\/(\d+)/.exec(w.주 || ''); if (!m) return '';
    var now = new Date(), d = new Date(now.getFullYear(), m[1] - 1, +m[2]);
    if (d - now > 31 * 86400000) d.setFullYear(d.getFullYear() - 1);
    return iso(d);
  }
  /* 오늘이 든 주 · 지난주 · 그 밖을 날짜로 가린다 — 맨 윗줄이라고 「이번 주」가 아니다 */
  function monday(d, plus) { return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + (plus || 0))); }
  function weekName(w) {
    var s = weekStart(w), now = new Date();
    return s === monday(now) ? '이번 주' : s === monday(now, -7) ? '지난주' : s > monday(now) ? '앞으로의 주' : '마지막으로 적은 주';
  }
  var ORDER = { 시간: function (a, b) { var x = weekStart(a), y = weekStart(b); return x < y ? 1 : x > y ? -1 : 0; } }; /* 최근 주가 맨 위 */
  function merge(rows) {
    rows.forEach(function (r) { if (!first[r.kind]) first[r.kind] = (root.WB[r.kind] || []).slice(); });
    Object.keys(first).forEach(function (k) {
      var mine = rows.filter(function (r) { return r.kind === k; }).reverse().map(function (r) { return Object.assign({}, r.data, { _새로: true, _id: r.id }); });
      root.WB[k] = mine.concat(first[k]);
      if (ORDER[k]) root.WB[k].sort(ORDER[k]);
    });
  }

  var Store = {
    설정: 설정,
    오류: '',
    /* 저장된 줄을 꺼내 WB 에 합친 뒤 화면을 그린다. 못 꺼내도 처음 자료로 그린다 */
    open: function (draw) {
      return run('list').then(function (rows) { merge(rows); Store.오류 = ''; }, function (e) { Store.오류 = e.message; }).then(draw);
    },
    add: function (kind, data) { return run('add', kind, data); },
    remove: function (id) { return run('remove', id); },
    where: function () { return place() === supa ? '수파베이스' : '이 브라우저'; },
    /* 화면 맨 위에 붙일 알림 — 문제가 없으면 빈 글 */
    notice: function () { return Store.오류 ? '<div class="note"><b>새로 적은 줄을 꺼내지 못했습니다.</b> 지금은 처음 자료만 보입니다. (' + root.Shell.esc(Store.오류) + ')</div>' : ''; },
    weekStart: weekStart,
    weekName: weekName,
    monday: monday,
    iso: iso
  };
  root.Store = Store;
})(window);
