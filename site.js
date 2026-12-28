/* clean addresses: kachka.ie/pricing instead of kachka.ie/pricing.html */
if(/(^|\.)kachka\.ie$/.test(location.hostname)){
const c=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,''),h=location.hash==='#top'?'':location.hash;
if(c!==location.pathname||h!==location.hash)history.replaceState(null,'',c+location.search+h);
}
/* the logo on the page you are already on: just go up */
document.querySelectorAll('nav a.logo').forEach(a=>a.addEventListener('click',e=>{
if(e.metaKey||e.ctrlKey||e.shiftKey)return;
const u=new URL(a.href),p=x=>x.replace(/index\.html$/,'');
if(p(u.pathname)!==p(location.pathname))return;
e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
history.replaceState(null,'',location.pathname+location.search);
}));
{
document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.lang button').forEach(x=>x.classList.toggle('on',x.textContent===b.textContent))}));
const nav=document.querySelector('nav'),bg=document.getElementById('burger');
bg.addEventListener('click',()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.innerHTML=o?'<i class="ti ti-x"></i>':'<i class="ti ti-menu-2"></i>'});
document.querySelectorAll('#mm a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');bg.setAttribute('aria-expanded',false);bg.innerHTML='<i class="ti ti-menu-2"></i>'}));
const f=document.getElementById('nl'),m=document.getElementById('msg');
f.addEventListener('submit',e=>{e.preventDefault();const em=document.getElementById('em').value.trim();
if(!/^\S+@\S+\.\S+$/.test(em)){m.textContent='Enter a valid email address.';return}
if(!document.getElementById('ok').checked){m.textContent='Tick the box to agree first.';return}
const b=f.querySelector('button');b.disabled=true;m.textContent='…';
const fd=new FormData();fd.append('EMAIL',em);fd.append('email_address_check','');fd.append('locale',(document.documentElement.lang||'en').slice(0,2));
fetch('https://0c93bd8e.sibforms.com/serve/MUIFAIv5AtKe0ahDEg3b_4Bw0PVzZDBbSfSY8ziB5Zk4t9lk1neb6dKQEOxKlkSxxOVw6-XTH_MwRLXY2Wmer2AFVkg6QoBPY5QlbZOVxrm-nulUzQfuUTQCPBJHp7q91VABeh5pwEnwyO56gphSLhjmneB5eiLGQwwvzKcoXCIj_lIWfu6QOSnOEV4BIUzcM2Z37tkTZq__8lM6_A==',{method:'POST',body:fd,mode:'no-cors'})
.then(()=>{m.textContent="you're nearly in! check your inbox and confirm 🐤";f.reset()})
.catch(()=>{m.textContent='oops, something went wrong. please try again in a minute.'})
.finally(()=>{b.disabled=false});});

if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
const sel='h2,.hd p,.role,.card,.ps img,.mc,.pc,.ac,.wc,.sc,.bc,.road>div,.pmv>div,.vals>div,.oth li,.fix li,.ck li,.sv2,.chn,.duo img,.ads img,.demo figure,.wsg img,.pp li,.idg>div,.sw>div,.prod img,.c1 .g img,.kit>div,.feat>div,.usp>div,.req span,.g>img,.g>figure,.sp img,.sg .sv,.pl li,.type>div,.dd li,.fc h3,footer h2,.st,.covers img';
const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('nav,.mm,.ph,.hero,.strip,.strip2,.bkc,.h2o,.stg,.cform2'));
els.forEach(e=>{const p=e.parentElement,sib=[...p.children].filter(c=>els.includes(c));const n=sib.indexOf(e);e.classList.add('rv');if(n>0)e.style.transitionDelay=Math.min(n,8)*70+'ms'});
const ro=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('inv');ro.unobserve(x.target);setTimeout(()=>x.target.style.transitionDelay='',1200)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
els.forEach(e=>ro.observe(e));
}
}

/* Contact and consultation forms. Web3Forms emails each message to hello@kachka.ie.
   The key is public by design: it can only send mail to that inbox.
   Without a key, or if sending fails, the visitor gets a ready-written email instead. */
window.KACHKA_FORM_KEY='dfcc3d93-5779-4d97-9bfc-a7ec98c27f5b';
window.kachkaSend=async(subject,name,email,message)=>{
const stop=new AbortController(),t=setTimeout(()=>stop.abort(),15000);
try{
const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:window.KACHKA_FORM_KEY,subject,from_name:'kachka.ie',name,email,replyto:email,message,botcheck:''})});
const j=await r.json().catch(()=>({}));
return r.ok&&j.success!==false;
}catch(e){return false}finally{clearTimeout(t)}
};
