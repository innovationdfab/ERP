import test from 'node:test';
import assert from 'node:assert/strict';
import {createBargeInDetector,openBargeInMonitor,openEnglishRecognition} from '../src/erp-assistant-english.js';

test('FR68 sustained near-field speech cuts playback; transient noise does not',()=>{
 let speaking=false,interruptions=0;
 const detect=createBargeInDetector({isSpeaking:()=>speaking,onSpeech:()=>{interruptions++;speaking=false;}});
 for(let i=0;i<40;i++)detect(.003);speaking=true;
 for(let i=0;i<4;i++)detect(.04);detect(.001);assert.equal(interruptions,0);
 for(let i=0;i<5;i++)detect(.04);assert.equal(interruptions,1);
 for(let i=0;i<20;i++)detect(.04);assert.equal(interruptions,1);
});
test('FR68 monitor releases microphone even when permission resolves after stop',async()=>{
 let resolve,stopped=0;const mediaDevices={getUserMedia:()=>new Promise(r=>resolve=r)};
 const monitor=openBargeInMonitor({mediaDevices,AudioContextClass:class{},onSpeech:()=>assert.fail('unexpected speech'),isSpeaking:()=>true});
 monitor.stop();resolve({getTracks:()=>[{stop(){stopped++;}}]});await Promise.resolve();assert.equal(stopped,1);
});
test('FR68 fast complete command, no execution while interim remains, no microphone restart',t=>{
 t.mock.timers.enable({apis:['setTimeout']});let r,starts=0,onsets=0;const commands=[];
 class Recognition{constructor(){r=this;}start(){starts++;this.onstart?.();}abort(){}}
 const capture=openEnglishRecognition({Recognition,keepListening:true,allowBargeIn:true,utterancePauseMs:450,activeFinalPauseMs:1000,onSpeech:()=>onsets++,onText:q=>commands.push(q)});
 t.after(()=>{capture.stop();t.mock.timers.reset();});
 const part=(transcript,isFinal=true)=>Object.assign([{transcript}],{isFinal});
 const a=part('Open purchase');r.onresult({results:[a,part('ord',false)]});assert.equal(onsets,1);t.mock.timers.tick(1200);assert.deepEqual(commands,[]);
 r.onresult({results:[a,part('orders')]});r.onspeechend();t.mock.timers.tick(449);assert.deepEqual(commands,[]);t.mock.timers.tick(1);assert.deepEqual(commands,['Open purchase orders']);assert.equal(starts,1);
});
