/* 홈페이지 ↔ 작업대 잇기. 글은 작업대 「내 홈페이지」에서 고친 것을 읽고, 문의는 작업대 「문의함」으로 보낸다.
   아래 키는 공개 키다. 지금은 샘플이라 문의 내용은 누구나 읽을 수 있고, 연락처만 주인이 읽는다(창고 규칙 RLS). */
(() => {
  const U = 'https://yaqzijredkyiyeabmzkf.supabase.co/rest/v1/', K = 'sb_publishable_OKvNE17bVpgJK7ZRY3kQzw_lU3i5NQt';
  const box = document.getElementById('ask'), band = document.getElementById('contact'), say = document.getElementById('asksay');
  const open = () => { box.hidden = false; };
  document.querySelectorAll('a[href="#contact"]').forEach(a => a.addEventListener('click', open));
  if (location.hash === '#contact') open();
  fetch(U + 'site_content?select=key,value', { headers: { apikey: K } }).then(r => r.ok ? r.json() : []).then(rows => {
    const v = {}; rows.forEach(r => { v[r.key] = r.value; });
    ['headline', 'intro', 'contact_line'].forEach(k => { const e = document.querySelector('[data-edit="' + k + '"]'); if (e && v[k] && v[k].trim()) e.textContent = v[k]; });
    if (v.notice && v.notice.trim()) { const n = document.getElementById('notice'); n.textContent = v.notice; n.hidden = false; }
    if (v.contact_open === 'off') { box.innerHTML = ''; const p = document.createElement('p'); p.textContent = '지금은 문의를 받지 않습니다.'; box.append(p); }
  }).catch(() => {});
  box.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(box), g = k => String(f.get(k) || '').trim(), b = box.querySelector('button');
    if (g('site')) return; /* 사람에게는 안 보이는 칸 — 채워져 있으면 로봇 */
    if (g('contact').length < 5 || g('body').length < 5) { say.textContent = '연락처와 내용을 조금 더 적어 주세요.'; return; }
    b.disabled = true; say.textContent = '보내는 중입니다.';
    fetch(U + 'inquiries', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ name: g('name'), contact: g('contact'), kind: g('kind'), area: g('area'), body: g('body') }) })
      .then(r => { if (!r.ok) throw 0; box.reset(); say.textContent = '문의를 보냈습니다. 고맙습니다.'; })
      .catch(() => { say.textContent = '보내지 못했습니다. 적은 글은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; })
      .then(() => { b.disabled = false; });
  });
})();
