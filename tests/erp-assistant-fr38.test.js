import test from 'node:test';
import assert from 'node:assert/strict';
import {openVoiceCapture} from '../src/erp-assistant-voice.js';
test('legacy fallback receives short frames, reports input and releases microphone',async()=>{
 const oldAC=globalThis.AudioContext,oldNav=Object.getOwnPropertyDescriptor(globalThis,'navigator');let processor,stopped=0,levels=[],utterances=0,starts=0;
 const node=()=>({connect(){},disconnect(){}});
 const track={stop(){stopped++;}};
 class AC{state='running';sampleRate=48000;destination={};resume(){return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}createMediaStreamSource(){return node();}createGain(){return {...node(),gain:{value:1}};}createScriptProcessor(n){assert.equal(n,1024);processor=node();return processor;}}
 try{globalThis.AudioContext=AC;Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[track]})}}});const capture=await openVoiceCapture({onSpeech:()=>starts++,onUtterance:()=>utterances++,onError:e=>assert.fail(e.message),onLevel:v=>levels.push(v)});const feed=v=>processor.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(1024).fill(v)}});for(let i=0;i<25;i++)feed(.03);for(let i=0;i<60;i++)feed(.0001);assert.equal(starts,1);assert.equal(utterances,1);assert.ok(levels[0]>.02);capture.stop();capture.stop();assert.equal(stopped,1);assert.equal(processor.onaudioprocess,null);}finally{globalThis.AudioContext=oldAC;if(oldNav)Object.defineProperty(globalThis,'navigator',oldNav);else delete globalThis.navigator;}
});
