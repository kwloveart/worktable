#!/usr/bin/env python3
"""JSON 시험지를 빈 브라우저에서 돌린다.  python3 시험.py <작업대 폴더> <시험지.json>
시험지: {"번호":3,"제목":"…","항목":[{"갈래":"고칠 것|그대로","이름":"…","화면":"quote.html","준비":"JS(선택)","코드":"JS → return true 면 맞음"}]}
준비를 돌린 뒤 화면을 새로 열고 코드를 돌린다. 항목마다 저장소를 비우고 시작한다."""
import sys, os, json
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '도구'))
from chrome import Chrome
from urllib.parse import quote
HELP = r"""
const z=ms=>new Promise(r=>setTimeout(r,ms)), $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], PNG='data:image/png;base64,AAAA', C=o=>JSON.parse(JSON.stringify(o));
const Q=n=>HG.quotes().find(q=>q.손님===n), say=()=>($('#app')||document.body).textContent;
async function make(name,upto,o){ // upto 0 초안 · 1 견적 보냄 · 2 견적 확정 · 3 계약서 보냄 · 4 계약 서명
  o=o||{}; const q=HG.saveQuote({손님:name,동네:'시험동',공사:'식탁',항목:[],줄:HG.linesFromCheck(null)}),id=q.id;
  const l=HG.quote(id); l.줄.forEach(x=>{if(x.구분==='재료'){x.매입가=100000;x.수량=1}}); HG.saveQuote(l);
  if(upto>=1) await HG.send(id); if(upto>=2) await HG.sign(id,name);
  if(upto>=3){HG.saveContract(id,{착공일:'2099-02-01',완공일:'2099-02-20',지급:[{때:'계약할 때(계약금)',비율:50},{때:'설치를 끝내고 함께 확인한 날(잔금)',비율:50}],하자:'1년',특약:''}); await HG.sendContract(id)}
  if(upto>=4) await HG.signContract(id,name,PNG,true,HG.quote(id).계약.보낸지문);
  return id }
"""
START = "window.__e=[];addEventListener('error',e=>{if(e.message)__e.push(e.message)});window.alert=m=>{(window.__a=window.__a||[]).push(String(m))};window.confirm=()=>true;"
def run(base, sheet):
    d = json.load(open(sheet, encoding='utf-8')); U = 'file://' + quote(os.path.abspath(base) + '/'); out = []
    with Chrome() as c:
        c.cmd('Page.addScriptToEvaluateOnNewDocument', source=START); c.size(1280, 900)
        J = lambda s: c.js("(async()=>{" + HELP + "try{" + s + "}catch(e){return '오류 '+e.message}})()")
        for x in d['항목']:
            c.go(U + 'time.html'); J("localStorage.clear();sessionStorage.clear()")
            c.go(U + x['화면']); J("await z(500)"); r = J(x['준비']) if x.get('준비') else None
            if x.get('준비'): c.go(U + 'time.html'); c.go(U + x['화면']); J("await z(500)")
            r = r if isinstance(r, str) and r.startswith('오류') else J(x['코드'])
            out.append((x['갈래'], x['이름'], r))
    return out
if __name__ == '__main__':
    out = run(sys.argv[1], sys.argv[2])
    for k, n, r in out: print('O' if r is True else 'X', k, '|', n, '' if r in (True, False, None) else str(r)[:200])
    g = lambda k: '%d/%d' % (sum(r is True for a, _, r in out if a == k), sum(a == k for a, _, _ in out))
    print('점수', '%d/%d' % (sum(r is True for *_, r in out), len(out)), '· 고칠 것', g('고칠 것'), '· 그대로 있어야 할 것', g('그대로'))
