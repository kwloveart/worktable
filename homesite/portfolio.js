/* 맡아 온 일 — 나이테에서 「공개」로 고른 기록을 페이지를 열 때마다 읽어 보여 준다. */
(() => {
  const name = String(window.PF_NAME || '').trim(), id = s => document.getElementById(s);
  const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
  const say = t => { const s = id('pfSay'); s.textContent = t; s.hidden = false; };
  if (!name) { say('준비 중입니다.'); return; }
  const day = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? m[1] + '.' + m[2] + '.' + m[3] : ''; };
  const pic = (p, alt) => {
    if (!p || !/^https?:\/\//.test(p.url)) return null;
    const a = el('a'), i = el('img'); i.src = p.url; i.alt = alt; i.onerror = () => a.remove(); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; a.append(i); return a;
  };
  function card(e) {
    const li = el('li'), t = e.title || '제목 없는 기록', ps = (e.photos || []).map((p, k) => pic(p, t + ' 사진 ' + (k + 1))).filter(Boolean);
    if (ps.length) { ps[0].className = 'ph1'; li.append(ps[0]); }
    if (ps.length > 1) { const m = el('div', '', 'more'); m.append(...ps.slice(1)); li.append(m); }
    li.append(el('p', [day(e.date), e.kindLabel, e.project].filter(Boolean).join(' · '), 'meta'), el('h2', t));
    if (e.memo) li.append(el('p', e.memo, 'memo'));
    return li;
  }
  say('기록을 불러오는 중입니다.');
  fetch((window.PF_BASE || 'https://portal.baobabgroup.kr/api/campus/portfolio/public/') + encodeURIComponent(name), { cache: 'no-store' }).then(r => {
    if (r.status === 404) { say('지금은 공개하지 않았습니다.'); return; }
    if (!r.ok) throw 0;
    return r.json().then(d => {
      if (d.name) id('pfName').textContent = d.name;
      if (d.intro) { id('pfIntro').textContent = d.intro; id('pfIntro').hidden = false; }
      const all = d.entries || []; if (!all.length) { say('아직 공개한 기록이 없습니다.'); return; }
      id('pfSay').hidden = true;
      const works = [...new Set(all.map(e => e.project).filter(Boolean))], tabs = id('pfTabs');
      const show = w => { id('pfList').replaceChildren(...all.filter(e => !w || e.project === w).map(card)); [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.w === w)); };
      if (works.length) { ['', ...works].forEach(w => { const b = el('button', w || '모두'); b.type = 'button'; b.dataset.w = w; b.onclick = () => show(w); tabs.append(b); }); tabs.hidden = false; }
      show('');
    });
  }).catch(() => say('기록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.'));
})();
