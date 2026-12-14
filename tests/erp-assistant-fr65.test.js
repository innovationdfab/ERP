import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
import {localPlan} from '../src/erp-assistant-model.js';
function nativeFixture(t,options={}){
 t.mock.timers.enable({apis:['setTimeout']});
 const instances=[],commands=[],errors=[];let reconnects=0;
 class Recognition{constructor(){instances.push(this);}start(){this.onstart?.();}abort(){this.aborted=true;}}
 const capture=openEnglishRecognition({Recognition,keepListening:true,allowBargeIn:true,idleMs:25000,retryMs:80,finalWaitMs:4000,onText:t=>commands.push(t),onError:e=>errors.push(e.message),onReconnect:()=>reconnects++,...options});
 t.after(()=>{capture.stop();t.mock.timers.reset();});
 const result=(text,final=true)=>({results:[Object.assign([{transcript:text}],{isFinal:final})]});
 return {instances,commands,errors,capture,result,get latest(){return instances.at(-1);},get reconnects(){return reconnects;}};
}
test('FR65 silently stalled idle recognition reconnects and accepts a later command, not a stale event',t=>{
 const f=nativeFixture(t);const first=f.latest,late=first.onresult;
 t.mock.timers.tick(25000);assert.equal(first.aborted,true);assert.equal(f.reconnects,1);
 t.mock.timers.tick(80);assert.notEqual(f.latest,first);late(f.result('Open Vendors'));assert.deepEqual(f.commands,[]);
 f.latest.onresult(f.result('Open Purchase Orders'));assert.deepEqual(f.commands,['Open Purchase Orders']);
 f.capture.stop();t.mock.timers.tick(60000);assert.equal(f.instances.length,2);
});
test('FR65 end-of-speech without a final transcript recovers; partial words never execute',t=>{
 const f=nativeFixture(t);const first=f.latest;first.onspeechstart();first.onresult(f.result('Open purchase',false));
 t.mock.timers.tick(30000);assert.equal(f.latest,first);assert.deepEqual(f.commands,[]);
 first.onspeechend();t.mock.timers.tick(4000);assert.equal(first.aborted,true);t.mock.timers.tick(80);
 f.latest.onresult(f.result('Open Vendors'));assert.deepEqual(f.commands,['Open Vendors']);
});
test('FR65 repeated network failures reconnect with backoff; permission denial stops retries',t=>{
 const f=nativeFixture(t);
 for(let i=1;i<=4;i++){f.latest.onerror({error:'network'});t.mock.timers.tick(i*250);}
 assert.equal(f.instances.length,5);assert.deepEqual(f.errors,[]);
 f.latest.onerror({error:'not-allowed'});t.mock.timers.tick(60000);assert.equal(f.instances.length,5);assert.match(f.errors[0],/not-allowed/);
});
test('FR65 mentioning a page in a question is not an instruction to open it',()=>{
 const pages=['Purchase Orders','Vendors','Sales Enquiries'];
 for(const q of ['Why did you open Purchase Orders?','Open a record from Purchase Orders','Open Purchase Orders for ABB','Open Sales Enquiries instead of Purchase Orders'])assert.equal(localPlan(q,pages),null,q);
 assert.equal(localPlan('Open Purchase Orders',pages).page,'Purchase Orders');
 assert.equal(localPlan('Navigate to enquiry page',pages).page,'Sales Enquiries');
});
