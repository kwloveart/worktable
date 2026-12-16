/* 적는 창(팝업) — 「＋ … 남기기」 단추가 여는 창. 저장은 하지 않고 적은 값만 넘깁니다(저장 = store.js).
 * Popup.open({ 제목, 설명, 칸: [{ key, 이름, type, 값, 예, 도움, 꼭 }], 저장: function (값들) { … } })
 *   저장 에서 오류를 내면 창을 닫지 않고 그 까닭을 보여 줍니다.
 */
(function (root) {
  'use strict';
  var css = '.pop{border:0;border-radius:16px;padding:0;width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 32px);color:var(--ink);font-family:var(--font);box-shadow:0 18px 50px rgba(0,0,0,.25)}' +
    '.pop::backdrop{background:rgba(20,32,27,.5)}.pop form{padding:20px 22px}.pop h2{margin:0 0 4px;font-family:var(--font-display);font-size:20px;color:var(--navy)}' +
    '.pop p{margin:0 0 12px;font-size:13px;color:var(--muted)}.pop label{display:block;margin-bottom:12px;font-size:13.5px;font-weight:600}' +
    '.pop input{display:block;width:100%;margin-top:4px;padding:9px 12px;border:1px solid var(--edge-strong);border-radius:8px;background:#fff;color:var(--ink);font:inherit;font-size:16px;font-weight:400}' +
    '.pop input:focus{outline:2px solid var(--copper);outline-offset:0}.pop label small{display:block;margin-top:3px;font-weight:400;color:var(--muted2)}' +
    '.pop .err{margin:0 0 12px;padding:8px 12px;border-radius:8px;background:var(--error-bg);color:var(--error-ink)}.pop .err:empty{display:none}' +
    '.pop .go{display:flex;justify-content:flex-end;gap:8px}.btn-plain{border:1px solid var(--edge-strong);border-radius:10px;background:#fff;color:var(--ink);font:inherit;font-size:13.5px;font-weight:600;padding:8px 14px;cursor:pointer}' +
    '.btn-del{border:0;background:none;color:var(--red);font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer;padding:0 4px}.addbar{display:flex;justify-content:flex-end;margin-bottom:14px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function open(o) {
    var esc = root.Shell.esc, d = document.createElement('dialog');
    d.className = 'pop'; d.setAttribute('aria-labelledby', 'popt');
    d.innerHTML = '<form novalidate><h2 id="popt">' + esc(o.제목) + '</h2><p>' + esc(o.설명) + '</p>' +
      o.칸.map(function (f, i) {
        return '<label>' + esc(f.이름) + (f.꼭 ? '' : ' <span style="font-weight:400;color:var(--muted2)">(안 적어도 됨)</span>') +
          '<input name="f' + i + '" type="' + (f.type || 'text') + '"' + (f.type === 'number' ? ' min="0" step="any" inputmode="decimal"' : '') +
          ' value="' + esc(f.값) + '" placeholder="' + esc(f.예) + '">' + (f.도움 ? '<small>' + esc(f.도움) + '</small>' : '') + '</label>';
      }).join('') +
      '<div class="err" role="alert"></div><div class="go"><button type="button" class="btn-plain">취소</button><button type="submit" class="btn-fix">저장</button></div></form>';
    document.body.appendChild(d);
    var form = d.querySelector('form'), err = d.querySelector('.err'), ok = d.querySelector('[type=submit]');
    /* 적은 것이 있으면 묻고 닫는다 — Esc · 뒤로 · 취소 모두 */
    function leave() {
      var typed = [].some.call(form.querySelectorAll('input'), function (el) { return el.value !== el.defaultValue || el.validity.badInput; });
      if (!typed || confirm('적은 것이 저장되지 않았습니다. 닫을까요?')) d.close();
    }
    d.querySelector('.btn-plain').addEventListener('click', leave);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); leave(); } });
    d.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });
    d.addEventListener('close', function () { d.remove(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (ok.disabled) return;
      err.textContent = ''; ok.disabled = true;
      new Promise(function (done) {
        var v = {};
        o.칸.forEach(function (f, i) {
          var el = form.elements['f' + i], t = el.value.trim();
          if (el.validity.badInput) throw new Error('「' + f.이름 + '」에는 숫자만 적습니다.');
          if (f.꼭 && !t) throw new Error('「' + f.이름 + '」 칸을 적어 주십시오.');
          if (f.type === 'number') { t = Number(t || 0); if (!(t >= 0)) throw new Error('「' + f.이름 + '」에는 0 이상의 숫자를 적습니다.'); }
          v[f.key] = t;
        });
        done(o.저장(v));
      }).then(function () { d.close(); }, function (x) { err.textContent = x.message; ok.disabled = false; });
    });
    d.showModal();
  }

  /* 「새로」 표시와 지우기 — 새로 적은 줄에만 붙는다(처음 자료는 화면에서 지울 수 없다) */
  function mark(x) { return x._새로 ? ' ' + root.Shell.tag('done', '새로') + ' <button type="button" class="btn-del" data-del="' + root.Shell.esc(x._id) + '">지우기</button>' : ''; }
  function button(t) { return '<div class="addbar"><button type="button" class="btn-fix" data-add>' + root.Shell.esc(t) + '</button></div>'; }
  /* 화면 하나를 잇는다 — 추가 단추 · 지우기 단추 · 다시 그리기 */
  function wire(app, draw, add) {
    app.addEventListener('click', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-add')) add();
      var id = t.getAttribute('data-del');
      if (id && confirm('이 줄을 지울까요? 되돌릴 수 없습니다.')) {
        root.Store.remove(id).then(function () { return root.Store.open(draw); }, function (x) { alert('지우지 못했습니다. ' + x.message); });
      }
    });
    root.Store.open(draw);
  }
  root.Popup = { open: open, mark: mark, button: button, wire: wire };
})(window);
