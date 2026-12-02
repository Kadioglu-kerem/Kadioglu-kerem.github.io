(() => {
  'use strict';
  let language=window.__keremLanguage==='tr'?'tr':'en';
  const dictionary={en:{},tr:{}};
  let copyStatusKey='';
  function t(key,values={}){
    const text=dictionary[language][key]??dictionary.en[key]??key;
    return String(text).replace(/\{(\w+)\}/g,(match,name)=>Object.hasOwn(values,name)?String(values[name]):match);
  }
  function apply(root=document){
    const texts=[...root.querySelectorAll('[data-i18n]')];
    if(root instanceof Element&&root.matches('[data-i18n]'))texts.unshift(root);
    for(const node of texts){const key=node.dataset.i18n;if(!Object.hasOwn(dictionary.en,key)&&!Object.hasOwn(dictionary.tr,key))continue;const html=t(key);if(node.innerHTML!==html)node.innerHTML=html;}
    const attributes=[...root.querySelectorAll('[data-i18n-attr]')];
    if(root instanceof Element&&root.matches('[data-i18n-attr]'))attributes.unshift(root);
    for(const node of attributes)for(const pair of node.dataset.i18nAttr.split(',')){const at=pair.indexOf(':');if(at<1)continue;const attribute=pair.slice(0,at).trim(),key=pair.slice(at+1).trim();if(Object.hasOwn(dictionary.en,key)||Object.hasOwn(dictionary.tr,key))node.setAttribute(attribute,t(key));}
    document.documentElement.lang=language;
    document.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)));
    document.querySelectorAll('meta[property="og:locale"]').forEach(meta=>{meta.content=language==='tr'?'tr_TR':'en_US'});
    if(copyStatusKey){const status=document.getElementById('copy-status');if(status)status.textContent=t(copyStatusKey);}
  }
  function setLanguage(next,{persist=true,announce=false}={}){
    if(next!=='en'&&next!=='tr')return;
    language=next;
    if(persist){try{localStorage.setItem('kerem-portfolio.language',next);}catch{}}
    const url=new URL(location.href);
    if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==next){url.searchParams.set('lang',next);history.replaceState(null,'',url);}
    apply();
    document.dispatchEvent(new CustomEvent('portfolio:languagechange',{detail:{language}}));
    if(announce){const status=document.getElementById('language-status');if(status)status.textContent=t('language.changed');}
  }
  window.KeremPortfolio={t,getLanguage:()=>language,setLanguage,apply,has:(key,locale=language)=>Object.hasOwn(dictionary[locale]||{},key),register(values){for(const locale of ['en','tr'])Object.assign(dictionary[locale],values[locale]||{});apply();}};

  function start(){
    const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('main-nav');
    function setMenu(open){if(!menu||!nav)return;menu.setAttribute('aria-expanded',String(open));menu.dataset.i18nAttr=`aria-label:nav.${open?'close':'open'}`;menu.setAttribute('aria-label',t(open?'nav.close':'nav.open'));nav.classList.toggle('is-open',open);}
    menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
    nav?.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
    const compact=matchMedia('(max-width:860px)');compact.addEventListener('change',()=>{if(!compact.matches)setMenu(false);});
    document.addEventListener('click',event=>{const button=event.target.closest('[data-language]');if(button)setLanguage(button.dataset.language,{announce:true});});
    window.addEventListener('storage',event=>{if(event.key==='kerem-portfolio.language'&&(event.newValue==='en'||event.newValue==='tr'))setLanguage(event.newValue,{persist:false});});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')setMenu(false);});

    const tabs=[...document.querySelectorAll('[data-skill]')];
    function activateSkill(key,focus=false){
      for(const tab of tabs){const active=tab.dataset.skill===key;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;const panel=document.getElementById(tab.getAttribute('aria-controls'));if(panel)panel.hidden=!active;if(active&&focus)tab.focus({preventScroll:true});}
    }
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>activateSkill(tab.dataset.skill));
      tab.addEventListener('keydown',event=>{let target;if(event.key==='ArrowRight')target=(index+1)%tabs.length;else if(event.key==='ArrowLeft')target=(index-1+tabs.length)%tabs.length;else if(event.key==='Home')target=0;else if(event.key==='End')target=tabs.length-1;else return;event.preventDefault();activateSkill(tabs[target].dataset.skill,true);});
    });

    const dialogOpeners=new WeakMap();
    document.querySelectorAll('[data-open-project]').forEach(button=>button.addEventListener('click',()=>{
      const dialog=document.getElementById(`project-${button.dataset.openProject}`);if(!dialog)return;
      document.querySelectorAll('dialog[open]').forEach(other=>other.close());setMenu(false);dialogOpeners.set(dialog,button);dialog.showModal();document.body.classList.add('dialog-open');dialog.querySelector('[data-close-project]')?.focus({preventScroll:true});
    }));
    document.querySelectorAll('[data-close-project]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog')?.close()));
    document.querySelectorAll('.project-dialog').forEach(dialog=>{
      dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();});
      dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');const opener=dialogOpeners.get(dialog);if(opener?.isConnected)opener.focus({preventScroll:true});});
    });

    const copy=document.getElementById('copy-email');
    copy?.addEventListener('click',async()=>{
      const email='keremkadioglu9@gmail.com';let copied=false;
      try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(email);copied=true;}}catch{}
      if(!copied){const input=document.createElement('textarea');input.value=email;input.setAttribute('readonly','');input.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(input);input.select();try{copied=document.execCommand('copy');}catch{}input.remove();copy.focus({preventScroll:true});}
      copyStatusKey=copied?'contact.copied':'contact.copyFailed';document.getElementById('copy-status').textContent=t(copyStatusKey);
    });

    if('IntersectionObserver'in window){
      const links=[...document.querySelectorAll('.main-nav a')];
      const locationObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const id=entry.target.id;for(const link of links){if(link.hash===`#${id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}},{rootMargin:'-20% 0px -65% 0px',threshold:0});
      document.querySelectorAll('#top,#work,#experience,#about,#contact').forEach(section=>locationObserver.observe(section));
      const reduced=matchMedia('(prefers-reduced-motion:reduce)');
      if(!reduced.matches){
        const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}},{rootMargin:'0px 0px -20px 0px',threshold:.06});
        document.querySelectorAll('[data-reveal]').forEach(node=>revealObserver.observe(node));document.documentElement.classList.add('motion-ready');
        reduced.addEventListener('change',()=>{if(reduced.matches){document.documentElement.classList.remove('motion-ready');revealObserver.disconnect();}});
      }
    }
    apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
