const H=document.querySelector('header'),$=s=>document.querySelector(s);
const sc=()=>H.classList.toggle('small',scrollY>60);addEventListener('scroll',sc,{passive:true});sc();
$('.sb').onclick=()=>{if(H.classList.toggle('s-open'))$('.search input').focus({preventScroll:true})};$('.x').onclick=()=>H.classList.remove('s-open');$('.search').onsubmit=e=>e.preventDefault();
$('.burger').onclick=e=>e.currentTarget.setAttribute('aria-expanded',H.classList.toggle('m-open'));
document.querySelectorAll('.plus').forEach(b=>b.onclick=()=>b.setAttribute('aria-expanded',b.nextElementSibling.classList.toggle('on')));
document.querySelectorAll('a[href="#"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));