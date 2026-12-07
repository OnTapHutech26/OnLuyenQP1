((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ElasticPhysics=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
  'use strict';
  // A damped step response, measured in seconds; a small natural overshoot.
  function response(t,damping=.76,frequency=16){
    const wd=frequency*Math.sqrt(1-damping*damping);
    return 1-Math.exp(-damping*frequency*t)*(Math.cos(wd*t)+damping*frequency/wd*Math.sin(wd*t));
  }
  function samples(duration=560,damping=.76){
    const n=Math.ceil(duration/1000*60),values=[];
    for(let i=0;i<=n;i++)values.push({offset:i/n,value:i===n?1:response(i/n*duration/1000,damping)});
    return values;
  }
  function rubber(distance,limit=100){return Math.sign(distance)*limit*(1-1/(1+Math.abs(distance)*.55/limit));}
  function step(position,velocity,target,dt,stiffness=360,damping=30){
    const count=Math.max(1,Math.ceil(dt/.008)),h=dt/count;
    for(let i=0;i<count;i++){velocity+=(stiffness*(target-position)-damping*velocity)*h;position+=velocity*h;}
    return {position,velocity};
  }
  return {response,samples,rubber,step};
});
