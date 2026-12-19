{
document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.lang button').forEach(x=>x.classList.toggle('on',x.textContent===b.textContent))}));
const nav=document.querySelector('nav'),bg=document.getElementById('burger');
bg.addEventListener('click',()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.innerHTML=o?'<i class="ti ti-x"></i>':'<i class="ti ti-menu-2"></i>'});
document.querySelectorAll('#mm a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');bg.setAttribute('aria-expanded',false);bg.innerHTML='<i class="ti ti-menu-2"></i>'}));
const f=document.getElementById('nl'),m=document.getElementById('msg');
f.addEventListener('submit',e=>{e.preventDefault();const em=document.getElementById('em').value.trim();
if(!/^\S+@\S+\.\S+$/.test(em)){m.textContent='Enter a valid email address.';return}
if(!document.getElementById('ok').checked){m.textContent='Tick the box to agree first.';return}
m.textContent='Preview only: this form is not connected to a mailing list yet.';});

if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
const sel='h2,.hd p,.role,.card,.ps img,.mc,.pc,.ac,.wc,.sc,.bc,.road>div,.pmv>div,.vals>div,.oth li,.fix li,.ck li,.sv2,.chn,.duo img,.ads img,.demo figure,.wsg img,.pp li,.idg>div,.sw>div,.prod img,.c1 .g img,.kit>div,.feat>div,.usp>div,.req span,.g>img,.g>figure,.sp img,.sg .sv,.pl li,.type>div,.dd li,.fc h3,footer h2,.st,.covers img';
const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('nav,.mm,.ph,.hero,.strip,.strip2,.bkc,.h2o,.stg,.cform2'));
els.forEach(e=>{const p=e.parentElement,sib=[...p.children].filter(c=>els.includes(c));const n=sib.indexOf(e);e.classList.add('rv');if(n>0)e.style.transitionDelay=Math.min(n,8)*70+'ms'});
const ro=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('inv');ro.unobserve(x.target);setTimeout(()=>x.target.style.transitionDelay='',1200)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
els.forEach(e=>ro.observe(e));
}
}
