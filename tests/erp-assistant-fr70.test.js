import test from 'node:test';
import assert from 'node:assert/strict';
import {createMicDebug} from '../src/erp-assistant-mic-debug.js';
import {openEnglishRecognition,openBargeInMonitor} from '../src/erp-assistant-english.js';
test('FR70 diagnostics are opt-in, bounded, timestamped and cleared on close',()=>{
 let clock=1000;const debug=createMicDebug({limit:2,now:()=>clock});debug.emit('commit','private');assert.equal(debug.snapshot().events.length,0);debug.enable(true);clock+=50;debug.emit('speech-start');debug.emit('level',.05);clock+=100;debug.emit('interim-fragment','two');debug.emit('commit','number two');const snap=debug.snapshot();assert.deepEqual(snap.events.map(e=>e.type),['interim-fragment','commit']);assert.equal(snap.events[0].ms,150);assert.equal(snap.level.rms,.05);snap.events.pop();assert.equal(debug.snapshot().events.length,2);debug.enable(false);assert.equal(debug.snapshot().level,null);assert.equal(debug.snapshot().events.length,0);
});
test('FR70 recognizer diagnostics expose speech, final fragments, commit and network retry without changing commands',t=>{
 t.mock.timers.enable({apis:['setTimeout']});let r;const commands=[],events=[];
 class Recognition{constructor(){r=this;}start(){this.onstart?.();}abort(){}}
 const capture=openEnglishRecognition({Recognition,allowBargeIn:true,keepListening:true,utterancePauseMs:450,onText:q=>commands.push(q),onDebug:(type,detail)=>events.push([type,detail])});t.after(()=>{capture.stop();t.mock.timers.reset();});
 r.onaudiostart();r.onsoundstart();r.onspeechstart();r.onresult({results:[Object.assign([{transcript:'number'}],{isFinal:false})]});r.onresult({results:[Object.assign([{transcript:'number two'}],{isFinal:true})]});r.onspeechend();t.mock.timers.tick(450);assert.deepEqual(commands,['number two']);assert.ok(events.some(e=>e[0]==='interim-fragment'&&e[1]==='number'));assert.ok(events.some(e=>e[0]==='commit'&&e[1]==='number two'));r.onerror({error:'network'});assert.ok(events.some(e=>e[0]==='recognizer-error'&&e[1]==='network'));assert.ok(events.some(e=>e[0]==='reconnect'));
});
test('FR70 reports unavailable audio monitor',()=>{const events=[];const monitor=openBargeInMonitor({onSpeech:()=>{},isSpeaking:()=>false,mediaDevices:{},AudioContextClass:null,onDebug:type=>events.push(type)});assert.deepEqual(events,['monitor-unavailable']);monitor.stop();});
