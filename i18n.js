/* Kachka language switch: EN · UA · RU.
   English pages are in the main folder. The Ukrainian and Russian pages in /ua and /ru are made
   from them by tools/build_languages.py, so edit the English page and run that script.
   This file remembers the choice, moves between versions and translates text that scripts add. */
(function(){
  var KEY='kachka-lang', CODES={EN:'en',UA:'uk',RU:'ru'};
  var lang='en';
  var root=document.documentElement, DIR={en:'',uk:'ua/',ru:'ru/'};
  if(/^(uk|ru)$/.test(root.lang))lang=root.lang;

  var ATTRS=['alt','aria-label','placeholder','title'];
  var txt=new WeakMap(), att=new WeakMap(), D=null, loading=null, obs=null;
  var norm=function(s){return s.replace(/\s+/g,' ').trim()};
  var RULES=[
    [/^(\d+) h (\d+) min$/,{uk:'$1 год $2 хв',ru:'$1 ч $2 мин'}],
    [/^(\d+) min$/,{uk:'$1 хв',ru:'$1 мин'}],
    [/^(.*): (strong|mixed|weak|missing)$/,null]
  ];
  function tr(s){
    var k=norm(s); if(!k||lang==='en'||!D)return null;
    var d=D[lang]; if(d[k]!=null)return d[k];
    for(var i=0;i<RULES.length;i++){var m=k.match(RULES[i][0]);if(!m)continue;
      if(RULES[i][1])return k.replace(RULES[i][0],RULES[i][1][lang]);
      var a=d[m[1]],b=d[m[2]];if(a||b)return (a||m[1])+': '+(b||m[2]);}
    return null;
  }
  function skip(el){return !el||el.closest('script,style,noscript,[data-noi18n],[data-i18n-html]')||(el.closest('svg')&&!el.closest('text,textPath'))}
  function doText(n){
    var p=n.parentElement; if(skip(p))return;
    var r=txt.get(n);
    if(!r||n.data!==r.out){r={en:n.data,out:n.data};txt.set(n,r)}
    var out=r.en, t=tr(r.en);
    if(t!=null){var m=r.en.match(/^(\s*)[\s\S]*?(\s*)$/);out=m[1]+t+m[2]}
    r.out=out; if(n.data!==out)n.data=out;
  }
  function doAttrs(el){
    if(skip(el))return;
    var r=att.get(el); if(!r){r={};att.set(el,r)}
    ATTRS.forEach(function(a){
      if(!el.hasAttribute(a))return;
      var v=el.getAttribute(a), s=r[a];
      if(!s||v!==s.out){s={en:v,out:v};r[a]=s}
      var t=tr(s.en), out=t!=null?t:s.en;
      s.out=out; if(v!==out)el.setAttribute(a,out);
    });
  }
  function walk(node){
    if(node.nodeType===3){doText(node);return}
    if(node.nodeType!==1)return;
    doAttrs(node);
    var w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;
    while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doAttrs(n)}
  }
  function buttons(){
    document.querySelectorAll('.lang button').forEach(function(b){
      var on=CODES[b.textContent.trim()]===lang;
      b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
    });
  }
  var htm=new WeakMap();
  function doHtml(){
    document.querySelectorAll('[data-i18n-html]').forEach(function(el){
      if(!htm.has(el))htm.set(el,el.innerHTML);
      var h=lang!=='en'&&D&&D[lang]['html:'+el.getAttribute('data-i18n-html')];
      el.innerHTML=h||htm.get(el);
    });
  }
  function apply(){
    root.lang=lang;
    if(lang==='en'){buttons();try{document.dispatchEvent(new CustomEvent('kachka:lang',{detail:lang}))}catch(e){}return} /* nothing to translate */
    if(obs)obs.disconnect();
    doHtml();
    walk(root);
    buttons();
    if(obs)obs.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    try{document.dispatchEvent(new CustomEvent('kachka:lang',{detail:lang}))}catch(e){}
  }
  function load(cb){
    if(D||lang==='en'){cb();return}
    if(!loading){loading=[];var s=document.createElement('script');
      var me=document.querySelector('script[src*="i18n.js"]');
      s.src=(me?me.getAttribute('src').replace(/i18n\.js.*$/,''):'')+'i18n-data.'+lang+'.js';
      s.onload=function(){D=window.KACHKA_I18N||null;var q=loading;loading=null;q.forEach(function(f){f()})};
      s.onerror=function(){lang='en';var q=loading;loading=null;q.forEach(function(f){f()})};
      document.head.appendChild(s);}
    loading.push(cb);
  }
  window.kachkaLang=function(){return lang};
  window.setKachkaLang=function(l){
    try{localStorage.setItem(KEY,l)}catch(e){}
    if(l===lang)return;
    var q=new URLSearchParams(location.search);q.delete('lang');q=q.toString();
    location.href=(lang==='en'?'':'../')+DIR[l]+(location.pathname.split('/').pop()||(DIR[l]||lang!=='en'?'./':''))+(q?'?'+q:'')+location.hash;
  };
  function init(){
    obs=new MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type==='characterData')doText(m.target);
        else if(m.type==='attributes')doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    });
    document.addEventListener('click',function(e){
      var f=e.target.closest&&e.target.closest('a[data-lang]');
      if(f){try{localStorage.setItem(KEY,f.dataset.lang)}catch(x){}return}
      var b=e.target.closest&&e.target.closest('.lang button'); if(!b)return;
      var c=CODES[b.textContent.trim()]; if(c)window.setKachkaLang(c);
    });
    load(apply);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
