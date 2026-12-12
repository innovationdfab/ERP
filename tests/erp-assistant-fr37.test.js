import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSpeechSegmenter} from '../src/erp-assistant-voice.js';
import {normalizeVoiceWav} from '../supabase/functions/erp-assistant-intent/voice-format.js';
const frame=level=>new Float32Array(128).fill(level);
test('quiet interrupted speech is captured and emitted exactly once',()=>{
 let starts=0,utterances=[];const segment=createSpeechSegmenter(.05,{onSpeech:()=>starts++,onUtterance:chunks=>utterances.push(chunks)});
 for(let i=0;i<20;i++)segment(frame(.0005));
 for(const n of [.008,.008,.001,.008,.008,.001,.008,.008])segment(frame(n));
 assert.equal(starts,1);for(let i=0;i<25;i++)segment(frame(.0005));assert.equal(utterances.length,1);assert.ok(utterances[0].some(f=>f[0]>.007));
});
test('quiet noise and a single transient do not trigger speech',()=>{let starts=0;const segment=createSpeechSegmenter(.05,{onSpeech:()=>starts++,onUtterance:()=>assert.fail('unexpected utterance')});for(let i=0;i<100;i++)segment(frame(.0008));segment(frame(.05));for(let i=0;i<100;i++)segment(frame(.0008));assert.equal(starts,0);});
test('speech during playback can interrupt while quieter speaker leakage does not',()=>{let starts=0,playing=true;const segment=createSpeechSegmenter(.05,{isSpeaking:()=>playing,onSpeech:()=>{starts++;playing=false;},onUtterance:()=>{}});for(let i=0;i<30;i++)segment(frame(.01));assert.equal(starts,0);for(let i=0;i<8;i++)segment(frame(.04));assert.equal(starts,1);});
test('cloud raw PCM becomes correctly framed WAV and WAV passes through',()=>{const pcm=Buffer.from([0,0,255,127,0,128]);const data=normalizeVoiceWav(pcm.toString('base64'),'audio/L16;codec=pcm;rate=24000');const wav=Buffer.from(data,'base64');assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt32LE(24),24000);assert.equal(wav.readUInt32LE(40),6);assert.deepEqual(wav.subarray(44),pcm);assert.equal(normalizeVoiceWav(data,'audio/wav'),data);assert.throws(()=>normalizeVoiceWav(pcm.toString('base64'),'audio/mp3'));});
test('recognized text is shown before intent validation, launcher toggles off, playback fallback is wired',()=>{const ui=fs.readFileSync(new URL('../src/erp-assistant.jsx',import.meta.url),'utf8');assert.match(ui,/setHeard\(q\);setPhase\('Working…'\)/);assert.match(ui,/if\(micEnabled.current\|\|opening.current\|\|capture.current\)\{stopMic\(\)/);assert.match(ui,/function closeChat\(\)\{stopMic\(\)/);assert.doesNotMatch(ui,/className="fr36-robot-dot"/);assert.match(ui,/synth.resume\(\);synth.speak\(u\)/);assert.match(ui,/decodeAudioData/);});
