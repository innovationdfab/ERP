import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
test('FR69 playback completion reconnects an ended recognizer immediately, not an active one',t=>{
 t.mock.timers.enable({apis:['setTimeout']});let r,starts=0;const commands=[];
 class Recognition{constructor(){r=this;}start(){starts++;this.onstart?.();}abort(){}}
 const capture=openEnglishRecognition({Recognition,allowBargeIn:true,keepListening:true,utterancePauseMs:450,retryMs:40,onText:q=>commands.push(q)});
 t.after(()=>{capture.stop();t.mock.timers.reset();});
 const initial=r;capture.ensureListening();assert.equal(r,initial);assert.equal(starts,1);
 r.onend();capture.ensureListening();assert.notEqual(r,initial);assert.equal(starts,2);t.mock.timers.tick(40);assert.equal(starts,2);
 const item=Object.assign([{transcript:'Number two'}],{isFinal:true});r.onspeechstart();r.onresult({results:[item]});capture.ensureListening();r.onspeechend();t.mock.timers.tick(450);assert.deepEqual(commands,['Number two']);assert.equal(starts,2);
 capture.stop();capture.ensureListening();assert.equal(starts,2);
});
