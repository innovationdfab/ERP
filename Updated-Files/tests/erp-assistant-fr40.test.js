import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {openOriginalRecognition} from '../src/erp-assistant-voice.js';
class Recognition {
 static instances=[];
 constructor(){Recognition.instances.push(this);}
 start(){this.onstart?.();}
 abort(){this.aborted=true;}
}
const latest=()=>Recognition.instances.at(-1);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
test('FR34 final-only receiver accepts original result shape even without isFinal',()=>{
 const texts=[];let ready=0;const capture=openOriginalRecognition({Recognition,onText:t=>texts.push(t),onReady:()=>ready++,onError:e=>assert.fail(e.message)});const r=latest();assert.equal(ready,1);assert.equal(r.lang,'en-IN');assert.equal(r.interimResults,false);assert.equal(r.continuous,false);r.onresult({results:[[{transcript:'Good morning'}]]});r.onresult({results:[[{transcript:'Good morning'}]]});assert.deepEqual(texts,['Good morning']);capture.stop();assert.equal(r.aborted,true);assert.equal(r.onresult,null);
});
test('receiver waits until ERP processing and playback are finished before rearming',async()=>{
 let busy=false;const texts=[];const capture=openOriginalRecognition({Recognition,isBusy:()=>busy,retryMs:10,onText:t=>{texts.push(t);busy=true;},onError:e=>assert.fail(e.message)});try{const r=latest();r.onresult({results:[[{transcript:'hello'}]]});r.onend();await wait(35);assert.equal(latest(),r);busy=false;await wait(35);assert.notEqual(latest(),r);assert.deepEqual(texts,['hello']);}finally{capture.stop();}
});
test('network or permission errors are exposed and do not silently switch to audio capture',()=>{const errors=[];const capture=openOriginalRecognition({Recognition,onText:()=>assert.fail(),onError:e=>errors.push(e.message)});const r=latest();r.onerror({error:'network'});assert.deepEqual(errors,['Speech recognition: network']);assert.equal(r.aborted,true);capture.stop();});
test('X stop and typed pause discard late native events',async()=>{const capture=openOriginalRecognition({Recognition,retryMs:10,onText:()=>assert.fail('late result'),onError:e=>assert.fail(e.message)});const r=latest(),late=r.onresult;capture.pause();late({results:[[{transcript:'late'}]]});capture.stop();await wait(25);assert.equal(latest(),r);});
test('UI records actual audio and shows transcribed text before processing ERP intent',()=>{const ui=fs.readFileSync(new URL('../src/erp-assistant.jsx',import.meta.url),'utf8');assert.match(ui,/const instance=openRecordedRecognition/);assert.match(ui,/onAudio:\(audio,meta\)=>.*void run\(\{audio/);assert.match(ui,/setHeard\(q\);setPhase\('Working…'\)/);assert.match(ui,/onReady:.*setMic\(true\);setPhase\(wakeOnlyRef.current\?'Standby · say Hey DFAB':'Listening'\)/);});
