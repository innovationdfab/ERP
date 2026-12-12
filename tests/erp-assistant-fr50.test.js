import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
class Recognition { static all=[];constructor(){Recognition.all.push(this);}start(){this.onstart?.();}abort(){this.aborted=true;} }
const latest=()=>Recognition.all.at(-1);
const event=(text,isFinal)=>({results:[Object.assign([{transcript:text}],{isFinal})]});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('English native recognition streams interim text but only executes final text once',()=>{const drafts=[],commands=[];const c=openEnglishRecognition({Recognition,onInterim:t=>drafts.push(t),onText:t=>commands.push(t)});try{const r=latest();assert.equal(r.lang,'en-IN');assert.equal(r.interimResults,true);r.onresult(event('open purchase',false));assert.deepEqual(commands,[]);const late=r.onresult;late(event('open purchase orders',true));late(event('duplicate',true));assert.deepEqual(drafts,['open purchase','open purchase orders']);assert.deepEqual(commands,['open purchase orders']);assert.equal(r.aborted,true);}finally{c.stop();}});
test('recognition resumes after processing and playback, not while busy',async()=>{let busy=false;const c=openEnglishRecognition({Recognition,retryMs:5,isBusy:()=>busy,onText:()=>busy=true});try{const r=latest();r.onresult(event('hello',true));await wait(25);assert.equal(latest(),r);busy=false;await wait(25);assert.notEqual(latest(),r);}finally{c.stop();}});
test('stop rejects late events and permission errors are surfaced',()=>{const errors=[];const c=openEnglishRecognition({Recognition,onText:()=>assert.fail('late command'),onError:e=>errors.push(e.message)});const r=latest(),late=r.onresult;r.onerror({error:'not-allowed'});late(event('approve',true));assert.match(errors[0],/not-allowed/);assert.equal(r.aborted,true);c.stop();});
