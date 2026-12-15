{
const Q=[
{id:'now',ch:'지금',part:'첫째 다리',q:'지금 무엇을 하는 사람인가요?',h:'배우는 곳, 하루를 어떻게 보내는지, 전에 하던 일도 좋습니다.',more:'어제 하루를 떠올려 보세요. 아침에 공방에 들어가서 맨 먼저 무엇을 했나요?',alt:'요즘 일주일 가운데 시간을 가장 많이 쓰는 일은 무엇인가요?',ex:'낮에는 목공 학원에서 배우고, 저녁에는 카페에서 일합니다. 전에는 물류 창고에서 3년 일했습니다.'},
{id:'why',ch:'지금',part:'둘째 다리',q:'가구목수가 되기로 마음먹은 순간이 있었나요?',h:'이유보다 장면부터 떠올려 보세요. 언제, 어디였고, 누가 있었나요?',more:'그때 눈앞에 무엇이 보였나요? 누가 무슨 말을 했나요?',alt:'목공을 배우겠다고 처음 입 밖에 꺼낸 것은 언제, 누구에게였나요?',ex:'이사하면서 버리려던 책상을 사포로 밀어 봤습니다. 검은 때가 벗겨지고 나뭇결이 나왔는데, 그날 새벽까지 손을 못 멈췄습니다.'},
{id:'first',ch:'손',part:'셋째 다리',q:'손으로 처음 만든 것은 무엇인가요?',h:'작은 것일수록 좋습니다. 어떤 나무였는지, 지금 어디에 있는지도요.',more:'다 만들고 손으로 쓸어 봤을 때 어떤 느낌이었나요?',alt:'가장 최근에 깎거나 자른 나무를 떠올려 보세요. 무엇을 하던 중이었나요?',ex:'젓가락 받침 두 개입니다. 크기가 서로 다른데 어머니가 아직도 쓰십니다.'},
{id:'miss',ch:'손',part:'넷째 다리',q:'크게 망친 적이 있나요? 그때 무엇을 배웠나요?',h:'무엇을 하다가 어디서 틀어졌는지부터 적어 주세요.',more:'망친 걸 알아챈 바로 그 순간, 무엇을 했나요?',alt:'요즘 자꾸 막히는 작업은 무엇인가요?',ex:'장부 구멍을 반대쪽에 팠습니다. 그 뒤로는 톱을 들기 전에 먹금에 손가락을 대고 한 번 더 읽습니다.'},
{id:'word',ch:'손',part:'첫째 가로대',q:'배우면서 들은 말 가운데 아직 남아 있는 한마디는요?',h:'들은 그대로 적어 주세요. 이름 대신 “선생님”, “옆자리 형”처럼 적으면 됩니다.',more:'그 말을 들었을 때 무엇을 하고 있었나요?',alt:'스스로에게 자주 하는 말이 있나요?',ex:'“날이 안 들면 힘을 주지 말고 날을 갈아.” 손목이 아프다고 했을 때 선생님이 하신 말입니다.'},
{id:'who',ch:'손님',part:'둘째 가로대',q:'누구를 위해 가구를 만들고 싶나요?',h:'한 사람을 떠올려 보세요. 그 사람의 집 어디에 놓일 가구인가요?',more:'그 사람은 지금 무엇이 불편할까요?',alt:'가구 하나를 선물한다면 누구에게 무엇을 주고 싶나요?',ex:'작은 집에 사는 부부입니다. 식탁 하나로 밥도 먹고 일도 해야 해서, 딱 맞는 크기를 못 찾는 분들이요.'},
{id:'find',ch:'손님',part:'셋째 가로대',q:'그 사람은 어디에서, 어떤 말로 당신을 찾을까요?',h:'동네 이웃, 당근, 구글, 인스타. 검색창에 칠 말도 떠오르는 대로 적어 주세요.',more:'검색창에 칠 말을 세 개만 적어 본다면요?',alt:'당신이 손님이라면 목수를 어디서 먼저 찾아보겠어요?',ex:'동네 당근에서 먼저 찾을 것 같습니다. “작은 식탁 맞춤”, “좁은 주방 식탁” 같은 말로요.'},
{id:'keep',ch:'약속',part:'넷째 가로대',q:'일할 때 꼭 지키는 것 세 가지는 무엇인가요?',h:'지금 공방에서 정말 지키는 것만 적어 주세요. 아직 두 개면 두 개도 괜찮습니다.',more:'그걸 지키려다 손해 보거나 늦어진 적이 있나요?',alt:'다른 사람 작업을 볼 때 가장 먼저 눈이 가는 곳은 어디인가요?',ex:'재고 나서 한 번 더 잽니다. 쓴 자리는 쓸고 나옵니다. 모르면 모른다고 합니다.'},
{id:'reply',ch:'약속',part:'앉는 판',q:'첫 문의가 왔습니다. 맨 먼저 무엇을 물어보겠어요?',h:'손님에게 실제로 보낼 말처럼 적어 보세요.',more:'그걸 가장 먼저 묻는 까닭은 무엇인가요?',alt:'반대로, 손님이 당신에게 가장 먼저 물어볼 것은 무엇일까요?',ex:'“지금 쓰시는 식탁에서 뭐가 제일 불편하세요?”라고 묻겠습니다. 크기는 그다음에 여쭤봅니다.'},
{id:'next',ch:'다음',part:'쐐기',q:'1년 뒤, 손님이 당신을 어떤 한 문장으로 기억하면 좋을까요?',h:'손님이 친구에게 당신을 소개하는 말이라고 생각해 보세요.',more:'그 말을 들으려면 앞으로 1년 동안 무엇을 해야 할까요?',alt:'1년 뒤 오늘, 어디에서 무엇을 만들고 있으면 좋겠나요?',ex:'“그 사람은 고쳐 달라고 하면 꼭 와.” 이 말이면 됩니다.'}
];
const KEY='kw.interview',$=(s,e=document)=>e.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const app=$('#app'),PUB=(window.INTERVIEW||{}).답||{};
const local=location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let S={};
if(local)try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
Q.forEach(q=>{if(!S[q.id])S[q.id]={t:PUB[q.id]||'',no:false}});
let saved=true;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));saved=true}catch(e){saved=false}};
const has=q=>S[q.id].t.trim(),risky=t=>/01[016789][-. ]?\d{3,4}[-. ]?\d{4}|0\d{1,2}[-. ]\d{3,4}[-. ]\d{4}|\d{6}[-– ]?[1-4]\d{6}|\d+동\s?\d+호|[\w.+-]+@[\w-]+\.\w+/.test(t);

const fit=f=>document.querySelectorAll('.part').forEach(e=>e.classList.toggle('on',!!f(+e.dataset.p)));
let eye;

function story(sam){
 const ok=i=>sam?1:has(Q[i])&&!S[Q[i].id].no,list=Q.map((q,i)=>i).filter(ok);let ch='',h='';
 list.forEach(i=>{const q=Q[i];if(q.ch!==ch)h+=`<p class="chp">${ch=q.ch}</p>`;h+=`<article class="qa" data-i="${i}"><h2>${q.q}</h2><p class="ans">${esc(sam?q.ex:S[q.id].t)}</p></article>`});
 if(list.length<Q.length)h+=`<p class="wait">${list.length?'다음 질문에는 아직 답하는 중입니다. 답이 하나 늘 때마다 의자도 한 토막씩 맞춰집니다.':'아직 실린 답이 없습니다.'}</p>`;
 app.innerHTML=`<section class="duo"><img src="https://e4sm4iwtrxi.exactdn.com/wp-content/uploads/2022/07/OVO.jpg?strip=all" alt="도면과 그림 도구가 놓인 책상"><div class="txt cov"><h1>묻고, 답하다</h1><p>가구목수가 되려고 배우는 사람에게 열 가지를 물었습니다. 답 하나에 나무 한 토막, 다 모이면 의자가 됩니다.</p>${sam?'<span class="sam">견본입니다. 지어낸 사람의 지어낸 답입니다.</span>':''}</div></section><div class="iv"><aside class="seat">${stool()}<p id="cap"></p></aside><div>${h}</div></div><section class="band"><div><p>더 묻고 싶은 것이 있나요?</p><a class="btn wh" href="index.html#contact"><span>문의하기</span><svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></a></div></section>`;
 const seen=new Set,cap=$('#cap'),show=i=>{seen.add(i);fit(k=>seen.has(k));cap.innerHTML=`<b>${Q[i].part}</b>${list.filter(k=>seen.has(k)).length} / ${Q.length}`};
 cap.innerHTML=`<b>먹금만 그은 의자</b>0 / ${Q.length}`;
 const arts=[...app.querySelectorAll('.qa')],chk=()=>arts.forEach((a,n)=>{const i=+a.dataset.i,end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;if(!seen.has(i)&&(end||a.getBoundingClientRect().top<innerHeight*.72))show(i)});
 eye=chk;requestAnimationFrame(()=>setTimeout(chk,250));
}

let at=0,deep=false,other=false;
function interview(){
 eye=null;
 if(at>=Q.length)return review();
 const q=Q[at],s=S[q.id],first=!Q.some(has)||(at===0&&!deep);
 app.innerHTML=`<div class="iv" style="padding-top:44px"><aside class="seat">${stool()}<p><b>${q.part}</b>${Q.filter(has).length} / ${Q.length} 맞춤</p></aside><div class="ask">
 <p class="num">${at+1}번째 질문 · ${q.ch}</p>${deep?`<p class="said">${esc(s.t)}</p>`:''}
 <h2 tabindex="-1">${deep?q.more:other?q.alt:q.q}</h2>
 <p class="hint">${deep?'짧게 덧붙여도 되고, 이대로 넘어가도 됩니다.':other?'괜찮습니다. 다른 쪽으로 다시 물어볼게요.':q.h}</p>
 <textarea id="t" aria-label="내 답" placeholder="말하듯이 편하게 적어 주세요">${deep?'':esc(s.t)}</textarea><p class="warn" id="w" hidden></p>
 <label class="chk"><input type="checkbox" id="no" ${s.no?'checked':''}><span>이 답은 비공개로 둡니다. 홈페이지에 실리지 않습니다.</span></label>
 <div class="btns"><button type="button" class="ib fill" id="ok">${deep?'덧붙이고 다음':'답하기'}</button>${deep?'<button type="button" class="ib" id="skip">이대로 다음</button>':`${other?'':'<button type="button" class="ib" id="idk">잘 모르겠어요</button>'}<button type="button" class="ib" id="skip">다음에 답하기</button>`}${at||deep?'<button type="button" class="ib" id="back">앞 질문</button>':''}</div>
 ${deep?'':`<details><summary>답을 어떻게 적을지 막막하면 (지어낸 예)</summary><p>${q.ex}</p></details>`}
 ${first?'<p class="hint" style="margin-top:26px">질문은 열 개입니다. 쓰는 대로 이 브라우저에 저장되어서, 창을 닫았다가 이어서 해도 됩니다.</p>':''}</div></div>`;
 fit(i=>has(Q[i]));
 const t=$('#t'),w=$('#w'),no=$('#no'),base=s.t;
 const put=()=>{s.t=deep?(t.value.trim()?base+'\n'+t.value.trim():base):t.value;s.no=no.checked;const r=risky(s.t);if(r&&!s.no){s.no=no.checked=true}w.hidden=!r&&saved;save();if(r)w.textContent='연락처나 주소, 번호 같은 것이 보여서 비공개로 바꿨습니다. 공개하려면 그 부분을 지워 주세요.';else if(!saved){w.hidden=false;w.textContent='이 브라우저에 저장되지 않습니다. 창을 닫기 전에 마지막 화면에서 파일로 받아 주세요.'}};
 t.oninput=put;no.onchange=put;
 const go=n=>{at=Math.max(0,n);deep=other=false;turn()};
 $('#ok').onclick=()=>{if(!deep&&!t.value.trim()){w.hidden=false;w.textContent='한 줄만 적어도 됩니다. 떠오르지 않으면 “잘 모르겠어요”를 눌러 주세요.';t.focus();return}put();if(!deep&&s.t.trim().length<45){deep=true;other=false;turn()}else go(at+1)};
 $('#skip').onclick=()=>{if(deep){s.t=base;save()}go(at+1)};
 const idk=$('#idk');if(idk)idk.onclick=()=>{other=true;turn()};
 const back=$('#back');if(back)back.onclick=()=>deep?(deep=false,turn()):go(at-1);
}
const turn=()=>{interview();scrollTo(0,0);const h=$('.ask h2');if(h)h.focus({preventScroll:true})};

const file=(name,txt)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const dataJs=()=>'/* 홈페이지에 실리는 인터뷰 답. [공개]로 정한 답만 들어 있습니다. */\nwindow.INTERVIEW = '+JSON.stringify({답:Object.fromEntries(Q.filter(q=>has(q)&&!S[q.id].no).map(q=>[q.id,S[q.id].t.trim()]))},null,2)+';\n';
const md=()=>'# 나의 이야기\n\n'+Q.filter(has).map(q=>`## ${q.q}\n[${S[q.id].no?'비공개':'공개 가능'}]\n\n${S[q.id].t.trim()}\n`).join('\n');
function review(){
 const n=Q.filter(has).length,pub=Q.filter(q=>has(q)&&!S[q.id].no).length;
 app.innerHTML=`<div class="iv" style="padding-top:44px"><aside class="seat">${stool()}<p><b>${n===Q.length?'의자가 다 맞춰졌습니다':'아직 빈 자리가 있습니다'}</b>${n} / ${Q.length} 맞춤</p></aside><div class="ask"><h2 tabindex="-1">빠진 것이나 틀린 것이 있나요?</h2><p class="hint">내가 한 말이 맞는지 읽어 보고, 싣고 싶지 않은 답은 비공개로 바꿔 주세요.</p>
 <div class="out"><p>홈페이지에 실릴 답은 <b>${pub}개</b>입니다. 파일을 받아 이 홈페이지 폴더의 interview-data.js 와 바꾸면 실립니다.</p><div class="btns"><button type="button" class="ib fill" id="d1">홈페이지용 파일 받기</button><button type="button" class="ib" id="d2">나의이야기.md 받기</button><button type="button" class="ib" id="see">이야기로 보기</button></div></div>
 ${Q.map((q,i)=>`<div class="rev"><h3>${q.q}</h3><p>${has(q)?esc(S[q.id].t):'<span style="color:var(--sub)">아직 답하지 않았습니다.</span>'}</p><div class="btns">${has(q)?`<span class="tag ${S[q.id].no?'no':''}">${S[q.id].no?'비공개':'공개'}</span>`:''}<button type="button" data-e="${i}">${has(q)?'고치기':'답하기'}</button>${has(q)?`<button type="button" data-v="${i}">${S[q.id].no?'공개로 바꾸기':'비공개로 바꾸기'}</button>`:''}</div></div>`).join('')}</div></div>`;
 fit(i=>has(Q[i]));
 $('#d1').onclick=()=>file('interview-data.js',dataJs());$('#d2').onclick=()=>file('나의이야기.md',md());$('#see').onclick=()=>{location.hash='story'};
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{at=+b.dataset.e;deep=other=false;turn()});
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const s=S[Q[b.dataset.v].id];if(s.no&&risky(s.t)){alert('연락처나 주소, 번호 같은 것이 들어 있어 공개할 수 없습니다. 먼저 고쳐 주세요.');return}s.no=!s.no;save();const y=scrollY;review();scrollTo(0,y)});
}
function route(){
 const v=local?location.hash.slice(1):'story',m=v==='interview'||v==='sample'?v:'story';
 $('#mine').hidden=!local;document.querySelectorAll('.mine button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===m));
 if(m==='interview'){at=Q.findIndex(q=>!has(q));if(at<0)at=Q.length;deep=other=false;interview()}else story(m==='sample');
 scrollTo(0,0);
}
addEventListener('scroll',()=>eye&&eye(),{passive:true});addEventListener('resize',()=>eye&&eye());addEventListener('hashchange',route);
document.querySelectorAll('.mine button').forEach(b=>b.onclick=()=>{location.hash===('#'+b.dataset.go)?route():location.hash=b.dataset.go});
route();
}