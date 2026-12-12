import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extractWakeCommand,createUtteranceDetector,wavBase64} from '../src/erp-assistant-voice.js';
import {parseScreen,validateScreenPlan,matchNamedRows,recordTermMentioned} from '../src/erp-assistant-screen.js';
import {validateInputWav} from '../supabase/functions/erp-assistant-intent/voice-format.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('FR45 wake phrase only activates at start of an utterance; no unrelated text is executed',()=>{
 assert.deepEqual(extractWakeCommand('Hey DFAB'),{command:''});assert.deepEqual(extractWakeCommand('Hey, D F A B, open purchase orders'),{command:'open purchase orders'});
 assert.deepEqual(extractWakeCommand('hey d-fab, வாடிக்கையாளர்களைத் திற'),{command:'வாடிக்கையாளர்களைத் திற'});
 for(const s of ['','open purchase orders','he said Hey DFAB','hey dfabricate','hey other assistant','DFAB open orders'])assert.equal(extractWakeCommand(s),null,s);
});
test('FR45 named company and header commands parse locally without guessing values',()=>{
 assert.deepEqual(parseScreen('open ABB company row'),{operation:'open_named_row',term:'ABB'});
 assert.deepEqual(parseScreen('open ABB compay row'),{operation:'open_named_row',term:'ABB'});
 assert.deepEqual(parseScreen('read ABB company row'),{operation:'read_named_row',term:'ABB'});
 assert.deepEqual(parseScreen('open notifications'),{operation:'shell',target:'notifications'});
 assert.deepEqual(parseScreen('click pending button'),{operation:'shell',target:'pending'});
 assert.deepEqual(parseScreen('close pending tasks'),{operation:'shell',target:'close_pending'});
 assert.deepEqual(parseScreen('read this page'),{operation:'read'});
 assert.equal(parseScreen('open 3rd row'),null); // numeric row remains routed to workspace handler
 assert.throws(()=>validateScreenPlan({operation:'shell',target:'logout'}),/Unknown/);
 assert.throws(()=>validateScreenPlan({operation:'open_named_row',term:''}),/Specify/);
});
test('FR45 named matching prefers an exact identifier or unique company prefix and refuses ambiguous or fuzzy values',()=>{
 const records=[{id:'A',values:[{text:'ABB India Limited',name:true},{text:'C-001',name:false}]},{id:'B',values:[{text:'ABB Power Systems',name:true},{text:'C-002',name:false}]},{id:'C',values:[{text:'Acme Ltd',name:true},{text:'C-003',name:false}]}];
 assert.equal(recordTermMentioned('Open ABB company row','ABB'),true);assert.equal(recordTermMentioned('Open ABBC company row','ABB'),false);assert.equal(recordTermMentioned('Open ABB row','ABB India Limited'),false);assert.equal(matchNamedRows(records,'ABB India').id,'A');assert.equal(matchNamedRows(records,'c-002').id,'B');
 assert.throws(()=>matchNamedRows(records,'ABB'),/More than one/);assert.throws(()=>matchNamedRows(records,'ABX'),/No matching/);assert.throws(()=>matchNamedRows(records,'C-00'),/No matching/);assert.throws(()=>matchNamedRows(records,'password'),/non-confidential/);
});
test('FR45 long speech is not discarded at 16 seconds and submits after 450 ms of silence',()=>{
 const detect=createUtteranceDetector({silenceMs:450});let events=[];
 for(let t=25;t<=200;t+=25)events.push(detect(.001,.001,t));
 for(let t=225;t<=21000;t+=25)events.push(detect(.015,.02,t));
 assert.equal(events.filter(e=>e.kind==='finish').length,0);assert.ok(events.some(e=>e.kind==='speech'));
 for(let t=21025;t<=21475;t+=25)events.push(detect(.001,.001,t));
 assert.equal(events.find(e=>e.kind==='finish')?.reason,'silence');
});
test('FR45 long cap requests transcript review rather than stopping or executing truncated audio',()=>{
 const detect=createUtteranceDetector({maxSpeechMs:45000,initialNoise:.001});let last;
 for(let t=25;t<=45500;t+=25){last=detect(.01,.02,t);if(last.kind==='finish')break;}
 assert.equal(last.kind,'finish');assert.equal(last.reason,'maximum');
 const v=read('src/erp-assistant-voice.js'),ui=read('src/erp-assistant.jsx');assert.doesNotMatch(v,/Voice instruction exceeded 16 seconds/);
 assert.match(v,/finish\(event.reason==='maximum'\?'review':'send'\)/);assert.match(v,/requiresReview:disposition==='review'/);
 assert.match(ui,/if\(requiresReview\|\|voice.transcript.length>=2000\)\{reviewPending.current=true/);assert.match(ui,/No ERP action has been executed/);assert.match(ui,/Discard and listen/);
});
test('FR45 expanded audio validation accepts 25 seconds only under the new bound',()=>{
 const audio=wavBase64([new Float32Array(16000*25).fill(.001)],16000);
 assert.throws(()=>validateInputWav(audio),/length/);assert.equal(validateInputWav(audio,2050000),25);
});
test('FR45 explicit standby consent, stop, cancellation, and private history guards are wired',()=>{
 const ui=read('src/erp-assistant.jsx');assert.match(ui,/onClick=\{\(\)=>startMic\('standby'\)\}/);assert.match(ui,/Detected speech is sent to Gemini/);
 assert.match(ui,/if\(!wake\)\{q='';res=\{text:'',standbyIgnored:true\};return res;/);
 assert.match(ui,/if\(res\?\.standbyIgnored\|\|res\?\.wakeActivated\)/);assert.match(ui,/capture.current\?\.stop\(\)/);assert.match(ui,/micEpoch.current\+\+/);
 assert.match(ui,/info\?\.voice_protocol!==45\|\|info.release!=='FR45'/);assert.match(ui,/if\(!localView\)await api.refresh\(\)/);assert.match(ui,/erp_assistant_delete_all/);
});
