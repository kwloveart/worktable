# 둘째 바퀴 시험지(다시 적음) — 02 는 손님 날짜가 2027년 2월이라 그 뒤에는 「늦음」이 되어 틀린다. 날짜만 2099년으로 바꿨다
# 상황은 시뮬팀 기록 M3 · J1 · J6 에 적힌 그대로 옮겼다. 쓰는 법: python3 02_받을돈.py <작업대 폴더 또는 주소>
import sys, os, json
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.expanduser('~/.claude/skills/mosa-team/scripts'))
from chrome import Chrome
from urllib.parse import quote
b = sys.argv[1].rstrip('/') + '/'
U = b if b.startswith('http') else 'file://' + quote(os.path.abspath(b) + '/')
HELP = r"""
const z=ms=>new Promise(r=>setTimeout(r,ms)), PNG='data:image/png;base64,AAAA', W=n=>Math.round(n).toLocaleString('ko-KR');
const rows=n=>[...document.querySelectorAll('#app table tr')].filter(t=>t.textContent.includes(n)), tx=t=>t?t.textContent:'';
const got=t=>/받음 \d+\/\d+/.test(tx(t)), T=n=>HG.total(HG.quotes().find(q=>q.손님===n)).합계, Q=n=>HG.quotes().find(q=>q.손님===n);
async function make(name,o){o=o||{};const q=HG.saveQuote({손님:name,동네:'시험동',공사:'식탁',항목:[],줄:HG.linesFromCheck(null)}),id=q.id;
  const l=HG.quote(id);l.줄.forEach(x=>{if(x.구분==='재료'){x.매입가=100000;x.수량=1}});HG.saveQuote(l);
  await HG.send(id);await HG.sign(id,name);
  HG.saveContract(id,{착공일:o.시작||'2099-02-01',완공일:o.끝||'2099-02-20',지급:o.지급||[{때:'계약할 때(계약금)',비율:50},{때:'설치를 끝내고 함께 확인한 날(잔금)',비율:50}],하자:'1년',특약:''});
  await HG.sendContract(id);
  if(!o.서명안함){const r=await HG.signContract(id,name,PNG,true,HG.quote(id).계약.보낸지문);if(!r.ok)throw new Error(r.why)}
  if(o.입금){const p=HG.quote(id);p.입금=[{날짜:HG.today(0),금액:o.입금==='계약금'?Math.round(HG.total(p).합계/2):o.입금,메모:'시험'}];HG.saveQuote(p)}
  return id}
const SAMPLE=()=>JSON.stringify([MP.receivables().filter(r=>/^(D|F|C)\d$/.test(r.key)).map(r=>[r.key,r.금액,r.약속,r.상태]),MP.balanceSheet().통장,MP.balanceSheet().자산합,MP.flow().끝,MP.flow(true).끝,MP.vat().낼]);
"""
WAS = '[[["D0",1760000,"2026-11-07","받음"],["D1",1760000,"2026-11-28","늦음"],["F0",1320000,"2026-11-20","받음"],["F1",1320000,"2026-12-12","기다림"],["C0",490534,"2026-11-21","받음"],["C1",490534,"2026-12-09","기다림"]],3770000,17515534,-1139045,-4709579,408479]'
out = []
with Chrome() as c:
    c.cmd('Page.addScriptToEvaluateOnNewDocument', source="window.__e=[];addEventListener('error',e=>__e.push(e.message));window.alert=()=>{};window.confirm=()=>true;")
    c.size(1280, 900)
    def J(s): return c.js("(async()=>{" + HELP + "try{" + s + "}catch(e){return '오류 '+e.message}})()")
    def go(p): c.go(U + 'time.html'); c.go(U + p); J("await z(500)")
    def t(k, n, s): out.append((k, n, J(s)))
    A, S = '고칠 것', '그대로'
    go('receive.html')
    J("localStorage.__ids=JSON.stringify([await make('시험갑'),await make('시험을',{시작:'2026-09-01',끝:'2026-09-10'}),await make('시험병',{입금:100000}),await make('시험정',{입금:'계약금'}),await make('시험무',{서명안함:1}),await make('시험기',{지급:[{때:'계약금',비율:30},{때:'중도금',비율:33},{때:'잔금',비율:37}]})])")
    go('receive.html')
    t(A, '새로 서명한 계약의 계약금 · 잔금이 나온다', "const r=rows('시험갑'),n=T('시험갑'),a=Math.round(n/2);return n>0&&r.length===2&&tx(r[0]).includes(W(a))&&tx(r[1]).includes(W(n-a))")
    t(A, '서명된 계약이 여럿이면 모두 나온다', "return ['시험갑','시험을','시험병','시험정','시험기'].every(n=>rows(n).length>0)")
    t(A, '날짜가 지난 잔금은 오늘 기준으로 「늦음」이 뜬다', "const r=rows('시험을');return /\\d+일 늦음/.test(tx(r[r.length-1]))&&!/늦음/.test(tx(rows('시험갑')[1]))")
    t(A, '계약금의 일부만 받으면 「받음」이 아니고 남은 돈이 보인다', "const r=rows('시험병')[0],a=Math.round(T('시험병')/2);return !!r&&!got(r)&&tx(r).includes(W(a-100000))")
    t(A, '견적 칸에 적은 입금이 「받을 돈」에 받음으로 나온다', "const r=rows('시험정');return got(r[0])&&!got(r[1])&&r.length===2")
    t(A, '대금을 세 번으로 나눠도 줄의 합이 계약 금액과 같다', "const r=rows('시험기').map(x=>Number(((x.children[2]||{}).textContent||'').match(/[\\d,]+/)[0].replace(/,/g,'')));return r.length===3&&r.reduce((a,b)=>a+b,0)===T('시험기')")
    t(S, '손님이 아직 서명하지 않은 계약은 나오지 않는다', "return rows('시험무').length===0")
    t(S, '견본 돈 숫자(통장 · 재무상태 · 돈 길 · 부가세)는 그대로다', "const s=SAMPLE();return s===%s||s" % json.dumps(WAS, ensure_ascii=False))
    J("const b=rows('시험갑')[1]&&rows('시험갑')[1].querySelector('[data-got]');if(b)b.click()"); go('receive.html')
    t(A, '「받음 표시」를 누르면 견적 칸의 남은 잔액도 줄어든다', "return HG.jobCost(Q('시험갑')).남은잔액<T('시험갑')&&HG.jobCost(Q('시험갑')).받은돈>0")
    t(S, '돈을 받아도 계약 금액과 서명은 그대로다', "const q=Q('시험정');return HG.contractSigned(q)&&HG.total(q).합계===T('시험갑')&&q.계약.서명.지문===q.계약.보낸지문")
    J("const b=[...document.querySelectorAll('[data-got]')].find(x=>x.closest('tr').textContent.includes('가상고객 D'));b.click()"); go('receive.html')
    t(S, '견본의 「받음 표시」는 전처럼 통장에 더해진다', "return MP.balanceSheet().통장===3770000+1760000&&MP.receivables().find(r=>r.key==='D1').상태==='받음'")
    J("localStorage.removeItem('mabeop.money.paid')")
    ids = json.loads(J("return localStorage.__ids"))
    go('quote.html#' + ids[0] + '/cost')
    t(S, '견적 칸에서 입금을 적을 수 있다', "const n=(Q('시험갑').입금||[]).length;document.querySelector('#payAmt').value='70000';document.querySelector('#payMemo').value='잘못 적음';document.querySelector('[data-pay]').click();await z(150);const p=Q('시험갑').입금;return p.length===n+1&&p[n].금액===70000")
    t(A, '잘못 적은 입금을 「입금 취소」로 되돌리고, 줄은 남는다', "const f=()=>HG.jobCost(Q('시험갑')).받은돈,a=f(),b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='입금 취소').pop();if(!b)return false;b.click();await z(150);return f()===a-70000&&document.querySelector('#app').textContent.includes('잘못 적음')")
    J("const a=JSON.parse(localStorage['mabeop.quotes']);a.find(q=>q.id==='demoSigned').입금=[{날짜:'2026-11-21',금액:100000,메모:'일부'}];localStorage['mabeop.quotes']=JSON.stringify(a)"); go('receive.html')
    t(A, '견본 계약도 일부만 받았으면 「받음」으로 치지 않는다', "return MP.receivables().find(r=>r.key==='C0').상태!=='받음'")
    t(S, '화면 오류가 없다', "return __e.length===0")
for k, n, r in out: print('O' if r is True else 'X', k, '|', n, '' if r in (True, False) else r)
g = lambda k: '%d/%d' % (sum(r is True for a, _, r in out if a == k), sum(a == k for a, _, _ in out))
print('점수', '%d/%d' % (sum(r is True for *_, r in out), len(out)), '· 고칠 것', g('고칠 것'), '· 그대로 있어야 할 것', g('그대로'))
