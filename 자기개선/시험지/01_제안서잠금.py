# 첫 바퀴 시험지 — 서명한 뒤 제안서 바꾸기 (고치기 전에 적었다. 고치는 동안 바꾸지 않는다)
# 쓰는 법: python3 01_제안서잠금.py <작업대 폴더 또는 주소>   · 빈 브라우저에서 지어낸 손님으로만 돌린다
import sys, os, json
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.expanduser('~/.claude/skills/mosa-team/scripts'))
from chrome import Chrome
from urllib.parse import quote
b = sys.argv[1].rstrip('/') + '/'
U = b if b.startswith('http') else 'file://' + quote(os.path.abspath(b) + '/')
HELP = r"""
const z=ms=>new Promise(r=>setTimeout(r,ms)), $=s=>document.querySelector(s), PNG='data:image/png;base64,AAAA', C=o=>JSON.parse(JSON.stringify(o));
const wood=id=>HG.quote(id).제안.사양[0].내용, raw=()=>JSON.parse(localStorage['mabeop.quotes']);
async function make(upto){ // 초안 → 보냄 → 서명 까지 진짜 순서대로
  const q=HG.saveQuote({손님:'시험손님',동네:'시험동',공사:'식탁',항목:[],줄:HG.linesFromCheck(null)}), id=q.id;
  await HG.send(id); await HG.sign(id,'시험손님');
  const p=HG.demoProposal('시험손님'); p.사양[0].내용='시험나무 28T'; HG.saveProposal(id,p);
  HG.saveContract(id,{착공일:'2027-01-11',완공일:'2027-01-20',지급:[{때:'계약금',비율:50},{때:'잔금',비율:50}],하자:'1년',특약:''});
  if(upto>=1) await HG.sendContract(id);
  if(upto>=2){const r=await HG.signContract(id,'시험손님',PNG,true,HG.quote(id).계약.보낸지문); if(!r.ok) throw new Error('서명 실패 '+r.why)}
  return id }
function swap(id){const p=C(HG.proposal(id)); p.사양[0].내용='싼나무'; p.계획[0].크기='900'; p.포함=['없음']; return HG.saveProposal(id,p)}
"""
T = [ # (갈래, 이름, 코드 → true 면 맞음)
 ('고칠 것','서명한 뒤 나무 · 크기를 바꿔도 안 바뀐다',"const i=await make(2);swap(i);return wood(i)==='시험나무 28T'"),
 ('고칠 것','서명을 기다리는 동안에도 안 바뀐다',"const i=await make(1);swap(i);return wood(i)==='시험나무 28T'"),
 ('고칠 것','바꾸려 하면 안 됐다고 답한다',"const i=await make(2);return swap(i)===false"),
 ('고칠 것','서명 때의 제안서 내용을 계약에서 꺼내 볼 수 있다',"const i=await make(2);return JSON.stringify(HG.quote(i).계약).includes('시험나무 28T')"),
 ('그대로','계약서 초안일 때는 제안서를 고칠 수 있다',"const i=await make(0);swap(i);return wood(i)==='싼나무'"),
 ('그대로','초안으로 되돌리면 고치고 다시 보내 서명할 수 있다',"const i=await make(1);HG.unsendContract(i);swap(i);await HG.sendContract(i);const r=await HG.signContract(i,'시험손님',PNG,true,HG.quote(i).계약.보낸지문);return wood(i)==='싼나무'&&r.ok"),
 ('그대로','서명 뒤 공정 단계는 바꿀 수 있다',"const i=await make(2);HG.setStep(i,1,'진행');return HG.quote(i).제안.공정[1].상태==='진행'"),
 ('그대로','서명 뒤 손님이 색을 고를 수 있다',"const i=await make(2);const s=HG.quote(i).제안.선택;const r=HG.confirmProposal(i,s.map(c=>c.옵션[1].이름),'시험손님');const q=HG.quote(i).제안;return r.ok&&q.선택[0].고른것===s[0].옵션[1].이름&&q.고객확인.차액===80000"),
 ('그대로','서명 뒤 사진 · 요청 · 일지를 넣을 수 있다',"const i=await make(2);HG.addPhoto(i,{제목:'a',단계:'후',src:'x',공개:false});HG.addRequest(i,{종류:'하자',내용:'b',이름:'c'});HG.addLog(i,'d',true);const q=HG.quote(i);return q.사진.length+q.요청.length+q.일지.length===3"),
 ('그대로','서명하면 착공일이 공정 첫날이 된다',"const i=await make(2);return HG.quote(i).제안.시작일==='2027-01-11'"),
 ('그대로','예전에 서명한 계약의 확인번호가 바뀌지 않는다',"const i=await make(2),a=raw(),q=a.find(x=>x.id===i);q.계약={조건:q.계약.조건,상태:'서명',보낸지문:'old',서명:{이름:'a',시각:'b',지문:'old',그림:PNG}};localStorage['mabeop.quotes']=JSON.stringify(a);HG.addLog(i,'x',true);HG.setStep(i,0,'끝');return HG.quote(i).계약.서명.지문==='old'"),
 ('그대로','금액은 서명 뒤에도 그대로다',"const i=await make(2),t=HG.total(HG.quote(i)).합계,q=C(HG.quote(i));q.항목=[{이름:'x',금액:1}];HG.saveQuote(q);return t>0&&HG.total(HG.quote(i)).합계===t"),
]
out = []
with Chrome() as c:
    c.cmd('Page.addScriptToEvaluateOnNewDocument', source="window.__e=[];addEventListener('error',e=>__e.push(e.message));window.alert=()=>{};window.confirm=()=>true;")
    c.size(1280, 900)
    def J(s):
        return c.js("(async()=>{" + HELP + "try{" + s + "}catch(e){return '오류 '+e.message}})()")
    c.go(U + 'contract.html'); J("await z(700)")
    for k, n, s in T: out.append((k, n, J(s)))
    c.go(U + 'proposal.html'); J("await z(500)")
    i = J("return await make(2)")
    c.go(U + 'proposal.html#' + i); J("location.reload();return 1"); import time; time.sleep(1)
    out.append(('고칠 것', '제안서 화면의 나무 칸이 잠겨 있다', J("await z(300);const x=$('[data-r=\"사양:0:내용\"]');return x.value==='시험나무 28T'&&x.disabled")))
    out.append(('그대로', '제안서 화면에서 제작 사진 칸은 열려 있다', J("const x=$('[data-phdemo]');if(!x)return false;x.click();await z(100);return HG.quote('%s').사진.length===1" % i)))
    look = "await z(500);const t=$('#app').textContent;return /제안서[^.]{0,40}(다릅니다|바뀌었)/.test(t)"
    def page(): c.go(U + 'time.html'); c.go(U + 'contract.html#' + i)
    page(); a = J(look)
    J("const a=raw();a.find(x=>x.id==='%s').제안.사양[0].내용='몰래';localStorage['mabeop.quotes']=JSON.stringify(a)" % i)
    page(); d = J(look)
    out.append(('고칠 것', '누가 저장소를 몰래 바꾸면 계약서 화면에 표가 난다(안 바꿨을 때는 안 난다)', a is False and d is True))
    out.append(('그대로', '화면 오류가 없다', J("return __e.length===0")))
for k, n, r in out: print('O' if r is True else 'X', k, '|', n, '' if r in (True, False) else r)
g = lambda k: '%d/%d' % (sum(r is True for a, _, r in out if a == k), sum(a == k for a, _, _ in out))
print('점수', '%d/%d' % (sum(r is True for *_, r in out), len(out)), '· 고칠 것', g('고칠 것'), '· 그대로 있어야 할 것', g('그대로'))
