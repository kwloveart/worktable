/* 공용 창고(수파베이스) 잇기 — 내 홈페이지 글과 홈페이지 문의.
 * ★아래 키는 공개 키라 보여도 됩니다. 지금은 샘플이라 문의함을 로그인 없이 씁니다. 손님 연락처만 로그인한 주인이 봅니다(창고 규칙 RLS).
 * ★비밀 키(sb_secret_…)와 비밀번호는 여기에 절대 적지 않습니다.
 * link.js · shell.js 뒤에 부릅니다. 문의함 · 견적은 예전처럼 HG.inbox / HG.setInquiry / HG.removeInquiry 만 부르면 됩니다.
 */
(function (root) {
  'use strict';
  var U = 'https://yaqzijredkyiyeabmzkf.supabase.co', K = 'sb_publishable_OKvNE17bVpgJK7ZRY3kQzw_lU3i5NQt', KEY = 'kiwoong.cloud.login';
  var UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/, rows = [], timers = {}, pend = {}, refreshing = null;
  function ses() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function keep(j) { localStorage.setItem(KEY, JSON.stringify({ a: j.access_token, r: j.refresh_token, t: Date.now() + (j.expires_in - 60) * 1000, e: j.user && j.user.email })); }
  function auth(path, body) {
    return fetch(U + '/auth/v1/' + path, { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error_code || j.msg || String(r.status)); e.status = r.status; throw e; } return j; }); });
  }
  function token() {
    var s = ses(); if (!s) return Promise.reject(new Error('로그인이 필요합니다'));
    if (Date.now() < s.t) return Promise.resolve(s.a);
    if (!refreshing) refreshing = auth('token?grant_type=refresh_token', { refresh_token: s.r }).then(function (j) { keep(j); return j.access_token; }, function (e) {
      if (e.status >= 400 && e.status < 500) { localStorage.removeItem(KEY); throw new Error('로그인이 끝났습니다. 다시 로그인해 주세요'); } throw new Error('인터넷 연결을 확인해 주세요');
    }).then(function (t) { refreshing = null; return t; }, function (e) { refreshing = null; throw e; });
    return refreshing;
  }
  function api(method, path, body, prefer) {
    return (ses() ? token() : Promise.resolve('')).then(function (t) {
      return fetch(U + '/rest/v1/' + path, { method: method, keepalive: method !== 'GET', headers: Object.assign({ apikey: K, 'Content-Type': 'application/json', Prefer: prefer || 'return=representation' }, t ? { Authorization: 'Bearer ' + t } : {}), body: body ? JSON.stringify(body) : undefined });
    }).then(function (r) { if (!r.ok) throw new Error('창고가 받지 않았습니다(' + r.status + ')'); return r.status === 204 ? [] : r.json(); });
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function when(s) { var d = new Date(s); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function fail(e) { alert('문의를 고치지 못했습니다. ' + e.message); }
  function patch(id) { clearTimeout(timers[id]); var b = pend[id]; delete pend[id]; if (b) api('PATCH', 'inquiries?id=eq.' + id + '&select=id', b).then(function (a) { if (!a.length) throw new Error('문의를 찾지 못했습니다'); }).catch(fail); }

  var H = root.HG, base = H && { inbox: H.inbox, set: H.setInquiry, del: H.removeInquiry };
  if (H) {
    H.inbox = function () { return rows.concat(base.inbox()); };
    H.setInquiry = function (id, p) {
      if (!UUID.test(id)) return base.set(id, p);
      rows.forEach(function (x) { if (x.id === id) for (var k in p) x[k] = p[k]; });
      var b = pend[id] || (pend[id] = {});
      if (p.상태 !== undefined) b.stage = p.상태;
      if (p.현장 !== undefined) b.site = p.현장;
      if (p.견적 !== undefined) b.quote_id = p.견적;
      clearTimeout(timers[id]);
      if (p.현장 !== undefined) timers[id] = setTimeout(function () { patch(id); }, 700); else patch(id); /* 글을 적는 동안은 모아서 보낸다 */
    };
    H.removeInquiry = function (id) {
      if (!UUID.test(id)) return base.del(id);
      /* 로그인 전에는 아주 지우지 않고 「지움」으로 감춘다 — 누가 눌러도 되살릴 수 있게 */
      return (ses() ? api('DELETE', 'inquiries?id=eq.' + id + '&select=id') : api('PATCH', 'inquiries?id=eq.' + id + '&select=id', { stage: '지움' })).then(function (a) { if (!a.length) throw new Error('지워진 문의가 없습니다'); rows = rows.filter(function (x) { return x.id !== id; }); });
    };
    root.addEventListener('pagehide', function () { Object.keys(pend).forEach(patch); });
  }
  var Cloud = {
    home: 'https://kwloveart-home.vercel.app',
    isCloud: function (id) { return UUID.test(id); },
    who: function () { var s = ses(); return s && s.e; },
    pull: function () {
      return api('GET', 'inquiries?select=id,created_at,name,kind,area,body,stage,site,quote_id' + (ses() ? ',contact' : '') + '&stage=neq.' + encodeURIComponent('지움') + '&order=created_at.desc&limit=500').then(function (a) {
        rows = a.map(function (r) { return { id: r.id, 이름: r.name, 연락처: r.contact || '연락처 가림', 종류: r.kind, 동네: r.area, 내용: r.body, 어디서: '내 홈페이지', 받은때: when(r.created_at), 상태: r.stage, 현장: r.site || {}, 견적: r.quote_id }; });
        return rows;
      });
    },
    content: function () { return fetch(U + '/rest/v1/site_content?select=key,value', { headers: { apikey: K } }).then(function (r) { if (!r.ok) throw new Error('홈페이지 글을 읽지 못했습니다'); return r.json(); }).then(function (a) { var o = {}; a.forEach(function (x) { o[x.key] = x.value; }); return o; }); },
    save: function (o) { var now = new Date().toISOString(); return api('POST', 'site_content?on_conflict=key', Object.keys(o).map(function (k) { return { key: k, value: o[k], updated_at: now }; }), 'resolution=merge-duplicates,return=representation'); },
    logout: function () { return token().then(function (t) { return fetch(U + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + t } }); }).catch(function () {}).then(function () { localStorage.removeItem(KEY); rows = []; }); },
    /* 로그인 칸 — el 안에 그리고, 로그인이 되면 ok() 를 부른다 */
    login: function (el, ok) {
      el.innerHTML = '<form class="card" id="lg"><h2>주인 로그인</h2><p style="margin:0 0 10px">이 작업대 주소는 누구나 열 수 있어서, 손님 연락처와 홈페이지 고치기는 로그인해야 쓸 수 있습니다. 나머지 문의 내용은 누구나 볼 수 있습니다.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end"><label>이메일<br><input name="e" type="email" autocomplete="username" required style="' + IN + '"></label><label>비밀번호<br><input name="p" type="password" autocomplete="current-password" minlength="8" required style="' + IN + '"></label>' +
        '<button class="btn-fix" name="in">로그인</button><button class="btn-fix" name="up" style="background:#fff;color:#7a3a01;border:1px solid #d8d3ca">처음이면 가입</button></div><p id="lgs" role="status" style="margin:10px 0 0"></p></form>';
      var f = el.querySelector('#lg'), s = el.querySelector('#lgs');
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var up = ev.submitter && ev.submitter.name === 'up', b = { email: f.e.value.trim(), password: f.p.value };
        s.textContent = '확인하는 중입니다.';
        auth(up ? 'signup' : 'token?grant_type=password', b).then(function (j) {
          if (j.access_token) { keep(j); ok(); return; }
          s.textContent = '확인 메일을 보냈습니다. 메일 안의 링크를 한 번 누른 뒤, 여기서 「로그인」을 눌러 주세요. 링크를 눌렀을 때 빈 화면이나 연결 오류가 떠도 확인은 된 것입니다.';
        }).catch(function (e) {
          s.textContent = { invalid_credentials: '이메일이나 비밀번호가 맞지 않습니다.', email_not_confirmed: '아직 메일 확인 전입니다. 받은 메일의 링크를 먼저 눌러 주세요.', weak_password: '비밀번호를 더 길게 정해 주세요.', over_email_send_rate_limit: '메일을 너무 자주 보냈습니다. 한 시간쯤 뒤에 다시 해 주세요.', user_already_exists: '이미 가입한 이메일입니다. 「로그인」을 눌러 주세요.' }[e.message] || '되지 않았습니다. (' + e.message + ')';
        });
      });
    }
  };
  var IN = 'width:230px;max-width:100%;font:inherit;font-size:16px;padding:7px 10px;border:1px solid #d8d3ca;border-radius:8px;background:#fff';
  root.Cloud = Cloud;
})(window);
