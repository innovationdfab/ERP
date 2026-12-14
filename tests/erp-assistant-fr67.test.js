import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
import {parseRowReference} from '../src/erp-assistant-control.js';
import {readFileSync} from 'node:fs';
function fixture(t){
 t.mock.timers.enable({apis:['setTimeout']});
 let r,starts=0,incomplete=0;const commands=[],interim=[];
 class Recognition{constructor(){r=this;}start(){starts++;this.onstart?.();}abort(){this.aborted=true;}}
 const capture=openEnglishRecognition({Recognition,keepListening:true,allowBargeIn:true,utterancePauseMs:650,activeFinalPauseMs:1500,finalWaitMs:2500,startupMs:4500,speechHealthMs:12000,onText:x=>commands.push(x),onInterim:x=>interim.push(x),onIncomplete:()=>incomplete++});
 t.after(()=>{capture.stop();t.mock.timers.reset();});
 const part=(transcript,isFinal=true)=>Object.assign([{transcript}],{isFinal});
 return {capture,commands,interim,part,get r(){return r;},get starts(){return starts;},get incomplete(){return incomplete;}};
}
test('FR67 joins finalized fragments and waits for remaining interim text',t=>{
 const f=fixture(t),a=f.part('Open purchase'),b=f.part('orders');f.r.onspeechstart();f.r.onresult({results:[a,f.part('or',false)]});t.mock.timers.tick(900);assert.deepEqual(f.commands,[]);f.r.onresult({results:[a,b]});f.r.onspeechend();t.mock.timers.tick(649);assert.deepEqual(f.commands,[]);t.mock.timers.tick(1);assert.deepEqual(f.commands,['Open purchase orders']);assert.equal(f.interim.at(-1),'Open purchase orders');f.r.onresult({results:[a,b]});t.mock.timers.tick(1000);assert.equal(f.commands.length,1);
});
test('FR67 final without speech-end recovers quickly and accepts the next instruction',t=>{
 const f=fixture(t),a=f.part('Open Masters');f.r.onspeechstart();f.r.onresult({results:[a]});t.mock.timers.tick(1500);assert.deepEqual(f.commands,['Open Masters']);f.r.onspeechstart();f.r.onresult({results:[a,f.part('Select list')]});f.r.onspeechend();t.mock.timers.tick(650);assert.deepEqual(f.commands,['Open Masters','Select list']);assert.equal(f.starts,1);
});
test('FR67 incomplete final prefix is discarded on missing final, then listening reconnects',t=>{
 const f=fixture(t),old=f.r,late=old.onresult;old.onspeechstart();old.onresult({results:[f.part('Open purchase'),f.part('ord',false)]});old.onspeechend();t.mock.timers.tick(2500);assert.equal(f.incomplete,1);assert.deepEqual(f.commands,[]);assert.equal(old.aborted,true);t.mock.timers.tick(80);late({results:[f.part('Save')]});f.r.onresult({results:[f.part('Open Vendors')]});t.mock.timers.tick(650);assert.deepEqual(f.commands,['Open Vendors']);
});
test('FR67 native end restarts without discarding a complete final or replaying stale commands',t=>{
 const f=fixture(t),old=f.r,late=old.onresult;old.onresult({results:[f.part('Open Purchase Orders')]});old.onend();t.mock.timers.tick(80);assert.notEqual(f.r,old);late({results:[f.part('Open Vendors')]});t.mock.timers.tick(570);assert.deepEqual(f.commands,['Open Purchase Orders']);f.r.onresult({results:[f.part('Click third row')]});t.mock.timers.tick(650);assert.deepEqual(f.commands,['Open Purchase Orders','Click third row']);
});
test('FR67 stop discards pending finals; explicit item and line references retain their ordinal position',t=>{
 const f=fixture(t);f.r.onresult({results:[f.part('Open Purchase Orders')]});f.capture.stop();t.mock.timers.tick(2000);assert.deepEqual(f.commands,[]);for(const q of ['Select item two','Click second line','Select the second item']){const r=parseRowReference(q);assert.equal(r.row,2,q);assert.equal(r.position,true,q);}
});
test('FR67 production component enables assembled recognition and protects active-page routing',()=>{
 const s=readFileSync(new URL('../src/erp-assistant.jsx',import.meta.url),'utf8');assert.match(s,/utterancePauseMs:450/);assert.match(s,/const trySearch=!scopedAction&&searchIntent/);assert.match(s,/activeMenu\.current\|\|menuContext\.current/);assert.match(s,/routePage!==latest\.current\.currentPage/);assert.match(s,/onIncomplete:/);
});
