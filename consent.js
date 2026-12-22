/* Kachka cookie banner.
   It asks first, and Google loads only after a yes. It runs on kachka.ie only. To preview it, add ?cookies=preview to any link. */
(()=>{
const here=document.currentScript.getAttribute('src').replace(/consent\.js.*$/,'');
const GOOGLE_ANALYTICS='G-C9FRFTJ9L7';  // looks like G-XXXXXXXXXX
const GOOGLE_ADS='';        // looks like AW-XXXXXXXXXX
const KEY='kachka-consent', SIX_MONTHS=182*864e5;
const demo=new URLSearchParams(location.search).get('cookies')==='preview';
if(!demo&&(!/(^|\.)kachka\.ie$/.test(location.hostname)||!GOOGLE_ANALYTICS&&!GOOGLE_ADS))return;
const hasA=!!GOOGLE_ANALYTICS, hasM=!!GOOGLE_ADS;

const read=()=>{if(demo)return null;try{const c=JSON.parse(localStorage.getItem(KEY));return c&&Date.now()-c.t<SIX_MONTHS?c:null}catch(e){return null}};
let choice=read(), started=false;

function google(c){
  if(demo||started||!(c.a&&GOOGLE_ANALYTICS||c.m&&GOOGLE_ADS))return;
  started=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments)};
  const ads=c.m?'granted':'denied';
  gtag('consent','default',{analytics_storage:c.a?'granted':'denied',ad_storage:ads,ad_user_data:ads,ad_personalization:ads});
  gtag('js',new Date());
  const ids=[c.a&&GOOGLE_ANALYTICS,c.m&&GOOGLE_ADS].filter(Boolean);
  ids.forEach(i=>gtag('config',i,i===GOOGLE_ANALYTICS?{cookie_expires:SIX_MONTHS/1000,cookie_update:false,allow_google_signals:!!c.m,allow_ad_personalization_signals:!!c.m}:{}));
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ids[0];document.head.append(s);
}
function clean(){
  const h=location.hostname.split('.').slice(-2).join('.');
  document.cookie.split(';').map(x=>x.split('=')[0].trim()).filter(n=>/^(_ga|_gid|_gat|_gcl)/.test(n)).forEach(n=>{
    ['','; domain=.'+h,'; domain='+location.hostname].forEach(d=>document.cookie=n+'=; Max-Age=0; path=/'+d)});
}
function save(a,m){
  const was=choice; choice={a,m,t:Date.now()};
  if(!demo){
    try{localStorage.setItem(KEY,JSON.stringify(choice))}catch(e){}
    if(was&&(was.a!==a||was.m!==m)&&started){if(!a||!m)clean();location.reload();return}
    google(choice);
  }
  close();
}

const css=document.createElement('style');
css.textContent=`
.ckb{position:fixed;z-index:60;left:clamp(12px,2vw,28px);bottom:clamp(12px,2vw,28px);width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 90px);display:flex;flex-direction:column;background:#0b0b0b;color:#fff;border:0;border-radius:26px;padding:26px;font:16px/1.5 Inter,system-ui,sans-serif;box-shadow:0 24px 60px -12px #0008;animation:ckin .6s cubic-bezier(.2,1.2,.3,1)}
@keyframes ckin{from{transform:translateY(120%)}}
.ckb .dk{position:absolute;right:22px;top:-58px;width:100px;pointer-events:none;animation:ckbob 3s ease-in-out infinite}
@keyframes ckbob{50%{transform:translateY(-5px) rotate(-3deg)}}
.ckb .sc{overflow:auto}
.ckb h2{font-size:30px;margin:0 0 10px;color:#F8E47A;padding-right:90px}
.ckb p{margin:0 0 18px}.ckb p a{color:#fff}
.ckb .bt{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ckb button{font:700 15px Inter,system-ui,sans-serif;border-radius:999px;min-height:48px;padding:8px 14px;cursor:pointer;border:2px solid #F8E47A;background:#F8E47A;color:#0b0b0b}
.ckb button.t{grid-column:1/-1;background:none;border-color:transparent;color:#fff;text-decoration:underline;min-height:40px}
.ckb :focus-visible{outline:3px solid #9FD3F0;outline-offset:2px}
.ckb label{display:grid;grid-template-columns:1fr auto;gap:4px 16px;align-items:center;border-top:1px solid #fff3;padding:14px 0;cursor:pointer}
.ckb label b{font-size:16px}.ckb label small{grid-column:1;font-size:14px;opacity:.75}
.ckb input{appearance:none;-webkit-appearance:none;grid-column:2;grid-row:1/3;width:52px;height:30px;margin:2px;border-radius:99px;background:#555;position:relative;cursor:pointer;transition:background .2s}
.ckb input::after{content:"";position:absolute;left:4px;top:4px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.ckb input:checked{background:#F8E47A}.ckb input:checked::after{transform:translateX(22px);background:#0b0b0b}
.ckb input:disabled{opacity:.5;cursor:default}
.ckb .ops{margin-bottom:12px}
@media(max-width:400px){.ckb{padding:22px}.ckb h2{font-size:26px}}
@media(prefers-reduced-motion:reduce){.ckb,.ckb .dk{animation:none}}`;

let box=null, back=null;
function close(){if(box){box.remove();box=null;if(back)back.focus();back=null}}
function open(details){
  close();
  box=document.createElement('section');box.className='ckb';box.setAttribute('aria-label','cookie choices');
  const on=k=>choice&&choice[k]?' checked':'';
  box.innerHTML=`<img class="dk" src="${here}assets/duck-clean.png" alt=""><div class="sc"><h2>quack, cookies?</h2>
<p><span>${hasM?"We'd like to use cookies to see what works on our site and in our ads. Your choice, and the site works either way.":"We'd like to use Google Analytics cookies to see which pages people like. Your choice, and the site works either way."}</span> <a href="privacy.html#cookies">read more</a></p>
<div class="ops"${details?'':' hidden'}>
<label><b>necessary</b><small>remembers your language and this choice</small><input type="checkbox" checked disabled></label>
${hasA?`<label><b>analytics</b><small>shows us which pages people like</small><input type="checkbox" id="cka"${on('a')}></label>`:''}
${hasM?`<label><b>advertising</b><small>shows us if our ads work</small><input type="checkbox" id="ckm"${on('m')}></label>`:''}
</div></div>
<div class="bt"><button type="button" data-c="no">no thanks</button><button type="button" data-c="yes">accept all</button><button type="button" class="t" data-c="${details?'save':'more'}">${details?'save my choice':'let me choose'}</button></div>`;
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;const c=b.dataset.c,q=i=>{const x=box.querySelector(i);return !!(x&&x.checked)};
    if(c==='yes')save(hasA,hasM);else if(c==='no')save(false,false);else if(c==='save')save(q('#cka'),q('#ckm'));
    else{const r=back;back=null;open(true);back=r;const f=box.querySelector('input:not(:disabled)');if(f)f.focus()}
  });
  document.body.append(box);
}
function init(){
  document.head.append(css);
  const l=document.querySelector('footer a[href="terms.html"]');
  if(l){const li=document.createElement('li'),a=document.createElement('a');a.href='#';a.textContent='cookie settings';
    a.addEventListener('click',e=>{e.preventDefault();back=a;open(true);box.querySelector('button').focus()});li.append(a);l.closest('ul').append(li)}
  if(choice)google(choice);else open(false);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
