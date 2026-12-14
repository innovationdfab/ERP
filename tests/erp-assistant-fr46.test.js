import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWakeBuffer,createUtteranceDetector,extractWakeCommand} from '../src/erp-assistant-voice.js';
const ui=readFileSync(new URL('../src/erp-assistant.jsx',import.meta.url),'utf8');
test('FR46 captures one follow-up while checking a standalone wake phrase',()=>{
 const queue=createWakeBuffer();assert.equal(queue.canRecord(),true);assert.equal(queue.offer('first',{page:'Home'}),true);assert.equal(queue.canRecord(),false);assert.equal(queue.offer('second',{}),false);assert.deepEqual(queue.finish(true),{audio:'first',meta:{page:'Home'}});assert.equal(queue.finish(true),null);assert.equal(queue.canRecord(),false);
});
test('FR46 rejected wake phrases and manual stop discard queued audio',()=>{
 const rejected=createWakeBuffer();rejected.offer('unrelated',{});assert.equal(rejected.finish(false),null);const cancelled=createWakeBuffer();cancelled.offer('cancelled',{});cancelled.discard();assert.equal(cancelled.finish(true),null);assert.equal(cancelled.offer('late',{}),false);
});
test('FR46 handles common wake phrase transcriptions without fuzzy activation',()=>{
 for(const phrase of ['Hey DFAB','Hey D.F.A.B.','Hey Dee Fab','Hey D-FAB'])assert.deepEqual(extractWakeCommand(phrase),{command:''},phrase);
 assert.deepEqual(extractWakeCommand('Hey Dee Fab, open purchase orders'),{command:'open purchase orders'});
 for(const phrase of ['hey default','hey dfabricate','please hey dfab','hey fab'])assert.equal(extractWakeCommand(phrase),null);
});
test('FR46 immediate speech during initial calibration is recovered on the first pause',()=>{
 const detector=createUtteranceDetector({silenceMs:450});const events=[];
 for(let t=25;t<=900;t+=25){const level=t<=400?.002:.00002;events.push({t,...detector(level,level,t)});}
 assert.ok(events.some(e=>e.kind==='speech'));assert.equal(events.find(e=>e.kind==='finish')?.t,850);
});
test('FR46 steady startup room noise still does not upload a recording',()=>{
 const detector=createUtteranceDetector();const events=[];for(let t=25;t<=12000;t+=25)events.push(detector(.003,.003,t));assert.equal(events.some(e=>e.kind==='speech'||e.kind==='finish'),false);assert.equal(events.at(-1).kind,'idle');
});
test('FR47 keeps recorder paused while interpreting or speaking and removes wake queue from runtime',()=>{
 assert.match(ui,/isBusy:\(\)=>speaking.current\|\|processing.current/);assert.doesNotMatch(ui,/wakeCheck|wakeOnlyRef/);assert.match(ui,/if\(!valid\(\)\|\|!micEnabled.current\)return/);assert.match(ui,/function stopMic\(cancel=true,clearSession=true\)\{[^\n]*micEpoch.current\+\+/);assert.match(ui,/function dispatchTurn\(q,source\)[\s\S]*?const id=\+\+seq\.current;[\s\S]*?void run\(\{text:q,source,id\}\)/);
});

test('FR49 detects quiet speech below the old absolute gate without sending idle noise',()=>{const d=createUtteranceDetector({silenceMs:450}),events=[];for(let t=25;t<=1200;t+=25){const level=t>=300&&t<=750?.000035:.000009;events.push({t,...d(level,level,t)});}assert.equal(events.find(e=>e.kind==='speech')?.startMs,300);assert.equal(events.find(e=>e.kind==='finish')?.t,1200);});
test('FR49 recovers an utterance beginning during calibration even after a long first sentence',()=>{const d=createUtteranceDetector({silenceMs:450}),events=[];for(let t=25;t<=3450;t+=25){const level=t<=3000?.002:.00002;events.push({t,...d(level,level,t)});}assert.ok(events.some(e=>e.kind==='speech'));assert.equal(events.find(e=>e.kind==='finish')?.t,3450);});
