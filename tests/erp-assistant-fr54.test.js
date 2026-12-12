import test from 'node:test';
import assert from 'node:assert/strict';
import {wakeCommand,isPlaybackEcho,bossGreeting} from '../src/erp-assistant-interaction.js';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
import {parseScreen,validateScreenPlan,exactLink,executeScreen} from '../src/erp-assistant-screen.js';

test('FR54 wake command is explicit and preserves the following actual words',()=>{
 assert.equal(bossGreeting,'Hello boss.');assert.deepEqual(wakeCommand('Hey DFAB'),{command:''});assert.deepEqual(wakeCommand('Hey D F A B, open ABB/01 link'),{command:'open ABB/01 link'});assert.equal(wakeCommand('I said hey DFAB'),null);assert.equal(wakeCommand('Hey DFABrication'),null);
 assert.equal(isPlaybackEcho('Hello boss','Hello boss.'),true);assert.equal(isPlaybackEcho('purchase orders','Opening Purchase Orders.'),true);assert.equal(isPlaybackEcho('Open ABB/01 link','Hello boss.'),false);
});
test('FR54 native recognition can deliver final commands during busy processing and playback',async()=>{
 let r;class Recognition{constructor(){r=this;}start(){this.onstart?.();}abort(){}}
 const heard=[];const capture=openEnglishRecognition({Recognition,allowBargeIn:true,isBusy:()=>true,onText:t=>heard.push(t),retryMs:5});
 try{assert.equal(r.maxAlternatives,1);const first=r;first.onresult({results:[Object.assign([{transcript:'open'}, {transcript:'open masters'}],{isFinal:false})]});assert.deepEqual(heard,[]);first.onresult({results:[Object.assign([{transcript:'Open pending tasks'}],{isFinal:true})]});assert.deepEqual(heard,['Open pending tasks']);await new Promise(resolve=>setTimeout(resolve,30));assert.notEqual(r,first);r.onresult({results:[Object.assign([{transcript:'Open chat'}],{isFinal:true})]});assert.deepEqual(heard,['Open pending tasks','Open chat']);}finally{capture.stop();}
});
test('FR54 recognizes exact link labels and pending task controls without fuzzy rewrite',()=>{
 assert.deepEqual(validateScreenPlan(parseScreen('Open link named RPT-REGULAR-STOCK-LIST')),{action:'screen',operation:'open_link',label:'RPT-REGULAR-STOCK-LIST'});
 assert.deepEqual(parseScreen('Click ABB India link'),{operation:'open_link',label:'ABB India'});
 assert.deepEqual(parseScreen('Open pending things'),{operation:'shell',target:'pending'});
 assert.deepEqual(parseScreen('Open pending task WO/26/01'),{operation:'open_named_row',term:'WO/26/01'});
});
test('FR54 exact visible link click is scoped to current permitted screen, rejects duplicates, disabled and unsafe links',async()=>{
 const oldDoc=globalThis.document,oldStyle=globalThis.getComputedStyle;
 let clicked=0;const elements=[];
 const make=(text,{disabled=false}={})=>({tagName:'BUTTON',type:'button',isConnected:true,innerText:text,disabled,getClientRects:()=>[{}],getAttribute:()=>null,closest:selector=>selector==='tbody'?{}:null,querySelector:()=>null,click(){clicked++;}});
 const root={isConnected:true,getClientRects:()=>[{}],closest:()=>null,querySelectorAll:selector=>selector==='button.link-button,a[href]'?elements:[]};
 globalThis.document={querySelector:s=>s==='.page-transition-shell>.content'?root:null,querySelectorAll:()=>[]};globalThis.getComputedStyle=()=>({visibility:'visible'});
 try{const target=make('RPT-REGULAR-STOCK-LIST');elements.push(target,make('RPT/REGULAR/STOCK/LIST'),make('Delete record'),make('Disabled report',{disabled:true}));assert.equal(exactLink(root,'rpt-regular-stock-list'),target);assert.equal(exactLink(root,'RPT REGULAR STOCK LIST'),null);assert.equal(exactLink(root,'Delete record'),null);assert.equal(exactLink(root,'Disabled report'),null);
 const options={page:'Reports',root,isCurrent:()=>true,canAction:a=>a==='view'};assert.equal(await executeScreen({operation:'open_link',label:'RPT-REGULAR-STOCK-LIST'},options),'Opened RPT-REGULAR-STOCK-LIST.');assert.equal(clicked,1);
 await assert.rejects(executeScreen({operation:'open_link',label:'RPT-REGULAR-STOCK-LIST'},{...options,canAction:()=>false}),/unavailable/);await assert.rejects(executeScreen({operation:'open_link',label:'RPT-REGULAR-STOCK-LIST'},{...options,isCurrent:()=>false}),/changed/);elements.push(make('RPT-REGULAR-STOCK-LIST'));assert.throws(()=>exactLink(root,'RPT-REGULAR-STOCK-LIST'),/More than one/);assert.equal(clicked,1);
 }finally{if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;if(oldStyle===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldStyle;}
});
