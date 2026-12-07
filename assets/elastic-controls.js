(()=>{
  'use strict';
  const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),running=new Map();
  const enabled=()=>root.dataset.effects!=='off'&&!reduced.matches;
  const selector='.home-tile,.generic-mode,.option,.button,.mm-btn,.back-button,.modal-action,.question-nav-trigger,.study-dock-icon';
  let held=null,pointer=null,start=null;
  function cancel(el){const a=running.get(el);if(a){a.cancel();running.delete(el);}}
  function release(animate=true){
    if(!held)return;const el=held;held=null;pointer=null;start=null;
    const scale=parseFloat(getComputedStyle(el).scale)||.975;el.classList.remove('spring-press');
    cancel(el);if(!animate||!enabled()||!el.isConnected)return;
    const a=el.animate(ElasticPhysics.samples(560).map(({offset,value})=>({offset,scale:String(scale+(1-scale)*value)})),{duration:560,easing:'linear'});
    running.set(el,a);a.finished.catch(()=>{}).then(()=>{if(running.get(el)===a)running.delete(el);});
  }
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||!enabled())return;
    const el=e.target.closest(selector);if(!el||el.disabled||el.closest('[inert]'))return;
    release(false);cancel(el);held=el;pointer=e.pointerId;start=[e.clientX,e.clientY];el.classList.add('spring-press');
  },{passive:true});
  document.addEventListener('pointermove',e=>{if(held&&e.pointerId===pointer&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>9)release();},{passive:true});
  window.addEventListener('pointerup',e=>{if(e.pointerId===pointer)release();},{passive:true});
  window.addEventListener('pointercancel',()=>release(false),{passive:true});
  function stop(){release(false);for(const a of running.values())a.cancel();running.clear();}
  window.addEventListener('blur',stop);window.addEventListener('pagehide',stop);
  new MutationObserver(()=>{if(!enabled())stop();}).observe(root,{attributes:true,attributeFilter:['data-effects']});
  reduced.addEventListener('change',()=>{if(reduced.matches)stop();});
})();
