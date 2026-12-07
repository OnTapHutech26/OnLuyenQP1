'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const E=require('../assets/bank-engine.js'),P=require('../assets/elastic-physics.js'),{generateCatalog}=require('../scripts/build.cjs');
const root=path.resolve(__dirname,'..'),raw=JSON.parse(fs.readFileSync(path.join(root,'banks/kinh_te_chinh_tri.json'))),regRaw=JSON.parse(fs.readFileSync(path.join(root,'study_modes.json'))),registry=E.normalizeRegistry(regRaw),bank=E.normalizeBank(raw,registry);
assert.equal(bank.questions.length,230);assert.equal(bank.totalQuestionCount,233);assert.equal(bank.referenceQuestions.length,3);assert.equal(bank.topics.length,6);
assert.equal(fs.readdirSync(path.join(root,'banks')).filter(x=>x.endsWith('.json')&&x!=='catalog.json').length,1);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const mode=engine=>bank.modes.find(m=>m.engine===engine);
for(let seed=1;seed<=100;seed++){
 for(const [m,n]of [[mode('all'),230],[mode('sample'),20],[mode('exam'),50]]){
  const q=E.select(bank,m,{},'all',rng(seed));assert.equal(q.length,n);assert.equal(new Set(q.map(x=>x.id)).size,n);
  assert.ok(q.every(x=>x.isOriginal&&x.options[x.answerIndex].text===raw.questions.find(y=>y.id===x.id).answerText));
  if(m.engine==='exam'){const c=bank.topics.map(t=>q.filter(x=>x.topicId===t.id).length);assert.ok(Math.max(...c)-Math.min(...c)<=1);}
 }
}
const prev=E.select(bank,mode('exam'),{},'all',rng(99)),wrong=prev.slice(0,15),correct=prev.slice(15),history={questions:{},lastExam:{wrongIds:wrong.map(q=>q.id),correctIds:correct.map(q=>q.id)}};
for(const q of prev)history.questions[q.id]={fingerprint:q.fingerprint,lastCorrect:!wrong.includes(q),lastSeen:Date.now(),streak:1};
const next=E.select(bank,mode('exam'),history,'all',rng(51));assert.ok(next.filter(q=>wrong.includes(q)).length>=10);
const unavoidable=bank.topics.reduce((n,t)=>n+Math.max(0,next.filter(q=>q.topicId===t.id).length-bank.questions.filter(q=>q.topicId===t.id&&!correct.includes(q)).length),0);
assert.ok(next.filter(q=>correct.includes(q)).length<=Math.max(3,unavoidable));
assert.equal(E.select(bank,mode('mistakes'),history).length,15);
assert.throws(()=>E.select(bank,mode('exam'),{},'bai_1'),/chưa đủ/);
for(const q of bank.questions)for(const [i,refs]of Object.entries(q.optionReferences||{}))assert.ok(refs.length&&refs.every(n=>n>=0&&n<4)&&Number(i)<4);
assert.ok(raw.questions.some(q=>q.verificationStatus==='lms_verified_conflict'));assert.ok(raw.questions.every(q=>q.verificationStatus!=='provisional'));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ktct-catalog-'));
try{
 fs.mkdirSync(path.join(temp,'banks'));fs.writeFileSync(path.join(temp,'study_modes.json'),JSON.stringify(regRaw));
 for(let i=1;i<=12;i++)fs.writeFileSync(path.join(temp,'banks',i+'.json'),JSON.stringify({...raw,subject:{id:'course_'+i,title:'Môn '+i}}));
 assert.equal(generateCatalog(temp).banks.length,12);fs.unlinkSync(path.join(temp,'banks/2.json'));assert.equal(generateCatalog(temp).banks.length,11);
}finally{fs.rmSync(temp,{recursive:true,force:true});}
let state={position:.25,velocity:2};for(let i=0;i<120;i++)state=P.step(state.position,state.velocity,1,1/60);assert.ok(Math.abs(state.position-1)<.0001);
assert.equal(P.response(0),0);assert.ok(P.samples().some(x=>x.value>1));assert.equal(P.samples().at(-1).value,1);
assert.ok(P.rubber(20)>0&&P.rubber(20)<20&&P.rubber(200)>P.rubber(20)&&P.rubber(200)<100);assert.equal(P.rubber(-20),-P.rubber(20));
console.log('PASS: đủ 233 câu (230 chấm + 3 đối chiếu), 300 lượt bốc, 6 bài, chống trùng, ưu tiên lỗi, tự thêm/xóa môn, nguồn đáp án và vật lý đàn hồi.');
