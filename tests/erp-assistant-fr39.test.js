import test from 'node:test';
import assert from 'node:assert/strict';
import {openBrowserRecognition} from '../src/erp-assistant-voice.js';
class Recognition {
 static latest;
 constructor(){Recognition.latest=this;}
 start(){this.onstart?.();}
 abort(){this.aborted=true;}
}
const result=(text,isFinal)=>({resultIndex:0,results:[Object.assign([{transcript:text}],{isFinal})]});
test('browser speech delivers interim and final text without audio threshold and ignores duplicate finals',()=>{
 const interim=[],final=[];const capture=openBrowserRecognition({Recognition,getLanguage:()=> 'ta-IN',onText:t=>final.push(t),onInterim:t=>interim.push(t),onError:e=>assert.fail(e.message)});const r=Recognition.latest;assert.equal(r.lang,'ta-IN');r.onresult(result('hello',false));r.onresult(result('hello there',true));r.onresult(result('hello there',true));assert.deepEqual(interim,['hello']);assert.deepEqual(final,['hello there']);capture.stop();assert.equal(r.aborted,true);assert.equal(r.onresult,null);
});
test('browser speech stops pending restart',()=>{let count=0;const capture=openBrowserRecognition({Recognition,onText:()=>count++,onError:e=>assert.fail(e.message),isSpeaking:()=>false});const r=Recognition.latest;r.onend();capture.stop();assert.equal(count,0);});
test('browser recognition failure is reported for fallback',()=>{const errors=[];const capture=openBrowserRecognition({Recognition,onText:()=>{},onError:e=>errors.push(e.message)});Recognition.latest.onerror({error:'network'});assert.deepEqual(errors,['Browser recognition: network']);capture.stop();});
