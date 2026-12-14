import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
import {followupReadPlan,transactionOverviewPlan,summarizeTransactions} from '../src/erp-assistant-model.js';
import {parseScreen,validateScreenPlan,executeScreen} from '../src/erp-assistant-screen.js';

test('FR57 continuous recognition streams new speech and never replays previous final results',()=>{
 let r,starts=0;class Recognition{constructor(){r=this;}start(){starts++;this.onstart?.();}abort(){this.aborted=true;}}
 const interim=[],final=[];const capture=openEnglishRecognition({Recognition,allowBargeIn:true,keepListening:true,isBusy:()=>true,onInterim:t=>interim.push(t),onText:t=>final.push(t)});
 const result=(text,isFinal)=>Object.assign([{transcript:text}],{isFinal});
 try{assert.equal(r.continuous,true);assert.equal(r.lang,'en-IN');assert.equal(r.maxAlternatives,1);const first=result('Open Masters',true);r.onresult({results:[first]});r.onresult({results:[first,result('Next',false)]});assert.equal(interim.at(-1),'Next');assert.deepEqual(final,['Open Masters']);r.onresult({results:[first,result('Next page',true)]});assert.deepEqual(final,['Open Masters','Next page']);r.onresult({results:[first,result('Next page',true)]});assert.equal(final.length,2);assert.equal(starts,1);assert.equal(r.aborted,undefined);const late=r.onresult;capture.stop();late({results:[first,result('Next page',true),result('Save',true)]});assert.equal(final.length,2);assert.equal(r.aborted,true);}finally{capture.stop();}
});
test('FR57 context follow-ups retain the exact source, company and status filters',()=>{
 const last={action:'count',page:'Purchase Orders',date:'today',term:'ABB',status:'approved'};
 assert.deepEqual(followupReadPlan('What about yesterday?',last,['Purchase Orders']),{...last,date:'yesterday'});
 assert.deepEqual(followupReadPlan('Show them',last,['Purchase Orders']),{...last,action:'list'});
 assert.deepEqual(followupReadPlan('What is the total amount?',last,['Purchase Orders']),{...last,action:'total'});
 assert.equal(followupReadPlan('Show them',last,['Home']),null);assert.equal(followupReadPlan('Show them',{...last,action:'save'},['Purchase Orders']),null);assert.equal(followupReadPlan('Approve them',last,['Purchase Orders']),null);
});
test('FR57 cross-module overview includes authorized transaction sources and reports unreadable modules honestly',()=>{
 const knowledge={entries:[{page:'Sales Enquiries',fields:['Date'],sections:['Workflow']},{page:'Purchase Orders',fields:['Date'],sections:['Workflow']},{page:'Work Order',fields:['Date'],sections:['Workflow']},{page:'Products',fields:[],sections:[]}]};
 const plan=transactionOverviewPlan('Give me a summary for today',knowledge,['Sales Enquiries','Purchase Orders','Products']);assert.deepEqual(plan,{date:'today',pages:['Sales Enquiries','Purchase Orders']});
 const summary=summarizeTransactions(plan,page=>{if(page==='Purchase Orders')throw Error('offline');return [{date:'2026-12-14'},{date:'2026-12-13'},{date:''}];},'2026-12-14');assert.match(summary.text,/1 matching records across 1 readable modules/);assert.match(summary.text,/Sales Enquiries: 1/);assert.match(summary.text,/1 undated records excluded/);assert.match(summary.text,/Could not read: Purchase Orders/);assert.doesNotMatch(summary.text,/Work Order|Products/);
 assert.equal(transactionOverviewPlan('Approve transactions',knowledge,['Sales Enquiries']),null);
});
test('FR57 exact screen inspection and optional-field clear are locally validated',()=>{
 assert.deepEqual(parseScreen('What controls are available on this page?'),{operation:'inspect',target:'controls'});
 assert.deepEqual(parseScreen('How many visible rows?'),{operation:'inspect',target:'rows'});
 assert.deepEqual(validateScreenPlan(parseScreen('Read value of Product description field')),{action:'screen',operation:'inspect',target:'field',label:'Product description'});
 assert.deepEqual(validateScreenPlan(parseScreen('Clear Product description field')),{action:'screen',operation:'clear_field',label:'Product description'});
 assert.throws(()=>validateScreenPlan({operation:'inspect',target:'arbitrary'}));assert.throws(()=>validateScreenPlan({operation:'clear_field'}));
});
test('FR57 read and clear field respect active screen, edit permissions and required validation',async()=>{
 const oldDoc=globalThis.document,oldStyle=globalThis.getComputedStyle;const events=[];
 class El{constructor(tag,text='',name=''){this.tagName=tag;this.innerText=text;this.textContent=text;this.name=name;this.type='text';this.isConnected=true;this.classList={contains:()=>false};}getClientRects(){return [{}];}closest(){return null;}getAttribute(k){return k==='aria-label'?this.name||null:null;}querySelectorAll(){return [];}checkValidity(){return !this.required||!!this.value;}dispatchEvent(e){events.push(e.type);}}
 class Field extends El{constructor(name,value){super('INPUT','',name);this.v=value;}get value(){return this.v;}set value(v){this.v=v;}}
 const heading=new El('H1','Edit Product'),field=new Field('Product description','Old'),secret=new Field('Password','secret-value');secret.type='password';const root=new El('MAIN');root.querySelectorAll=s=>s==='h1,h2'?[heading]:s==='input,select,textarea'?[field,secret]:[];globalThis.document={querySelector:s=>s==='.page-transition-shell>.content'?root:null,querySelectorAll:()=>[]};globalThis.getComputedStyle=()=>({visibility:'visible'});
 try{const options={page:'Products',root,isCurrent:()=>true,canAction:a=>['view','edit'].includes(a)};
 assert.equal(await executeScreen({operation:'inspect',target:'field',label:'Product description'},options),'Product description: Old.');
 await assert.rejects(executeScreen({operation:'inspect',target:'field',label:'Password'},options),/restricted/);
 await assert.rejects(executeScreen({operation:'clear_field',label:'Product description'},{...options,canAction:a=>a==='view'}));assert.equal(field.value,'Old');field.required=true;await assert.rejects(executeScreen({operation:'clear_field',label:'Product description'},options),/required/);field.required=false;
 assert.match(await executeScreen({operation:'clear_field',label:'Product description'},options),/Cleared.*unsaved/);assert.equal(field.value,'');assert.deepEqual(events,['input','change']);assert.equal(secret.value,'secret-value');
 }finally{if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;if(oldStyle===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldStyle;}
});
