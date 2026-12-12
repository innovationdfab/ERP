import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAssistantKnowledge} from '../src/erp-assistant-knowledge.js';
import {menuInstruction,correctedNavigationSpeech,mailboxInstruction,countEnquiryMail} from '../src/erp-assistant-navigation.js';
import {splitScreenSteps} from '../src/erp-assistant-screen.js';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
const menu=[{label:'Masters',children:[{label:'Products',children:[['List'],['Route Card']]},{label:'Other Masters',children:[['Quality Master']]},{label:'Production Masters',children:[['Process Master']]}]},{label:'Features',children:[['Enquiry Mail'],['Follow-up']]},{label:'Transactions',children:[{label:'Marketing',children:[['Sales Enquiries']]},{label:'Purchase',children:[['Purchase Orders']]}]},{label:'System',children:[{label:'Application',children:[['Masters'],['Users']]}]}];
const pages=['Products','Route Card','Quality Master','Process Master','Enquiry Mail','Follow-up','Sales Enquiries','Purchase Orders','Masters'];
const knowledge=buildAssistantKnowledge({pages,menu,resolvePage:p=>p==='List'?'Products':p});
test('main and nested menus use actual paths and never open System Masters accidentally',()=>{
 assert.equal(menuInstruction('master section',knowledge).path,'Masters');
 assert.equal(menuInstruction('Open masters',knowledge).kind,'group');
 assert.equal(menuInstruction('Open production master section',knowledge,'Masters').path,'Masters/Production Masters');
 assert.equal(menuInstruction('Open Other Masters',knowledge,'Masters').path,'Masters/Other Masters');
 assert.equal(menuInstruction('Select Quality Master',knowledge,'Masters/Other Masters').page,'Quality Master');
 assert.equal(menuInstruction('Open product list',knowledge,'Masters/Products').page,'Products');
 assert.equal(menuInstruction('Open Products page',knowledge).page,'Products');
 assert.equal(menuInstruction('Open Users',knowledge),null);
});
test('features enquiry means mailbox while transaction enquiry remains separate',()=>{
 assert.equal(menuInstruction('Features section',knowledge).path,'Features');
 assert.equal(menuInstruction('Select enquiry',knowledge,'Features').page,'Enquiry Mail');
 assert.equal(menuInstruction('Features section select enquiry',knowledge).page,'Enquiry Mail');
 assert.equal(menuInstruction('Open sales enquiry',knowledge).page,'Sales Enquiries');
 assert.equal(menuInstruction('Open enquiry',knowledge),null);
 assert.equal(menuInstruction('Click Edit',knowledge,'Masters'),null);
 assert.equal(menuInstruction('Open Items tab',knowledge,'Masters'),null);
});
test('browser alternatives never replace the transcript',()=>{
 assert.equal(correctedNavigationSpeech('open mass tours',['open mass tours','open masters'],knowledge),'open mass tours');
 assert.equal(correctedNavigationSpeech('open mass tours',['open masters','open features'],knowledge),'open mass tours');
 assert.equal(correctedNavigationSpeech('open purchase order',['open features'],knowledge),'open purchase order');
 assert.equal(correctedNavigationSpeech('set quantity to 5',['set quantity to 50'],knowledge),'set quantity to 5');
 assert.equal(correctedNavigationSpeech('open ABB company row',['open masters'],knowledge),'open ABB company row');
});
test('mailbox intent is context scoped and date-qualified',()=>{
 assert.deepEqual(mailboxInstruction('find any new query','Enquiry Mail'),{date:'today',existence:true});
 assert.deepEqual(mailboxInstruction('check any new inquiry yesterday','Home','Features'),{date:'yesterday',existence:true});
 assert.deepEqual(mailboxInstruction('How many enquiry emails this month','Home'),{date:'month',existence:false});
 assert.equal(mailboxInstruction('check any new enquiry today','Home'),null);
 assert.equal(mailboxInstruction('check any new sales enquiries today','Enquiry Mail'),null);
 assert.equal(mailboxInstruction('check enquiry emails for ABB today','Enquiry Mail'),null);
});
test('mail lookup deduplicates pages, filters IST dates and never claims complete coverage when capped',async()=>{
 const rows=[{key:'a',received:'2026-12-12T04:00:00Z'},{key:'b',received:'2026-12-11T14:00:00Z'},{key:'c',received:'2026-12-12T02:00:00Z'}];
 let called=0;const read=async page=>{called++;return page===1?{messages:rows.slice(0,2),hasMore:true}:{messages:[rows[0],rows[2]],hasMore:false};};
 assert.equal((await countEnquiryMail(read,{today:'2026-12-12'})).count,2);assert.equal(called,2);
 called=0;const exists=await countEnquiryMail(read,{today:'2026-12-12',existence:true});assert.match(exists.text,/Yes, at least 1/);assert.equal(called,1);
 assert.match((await countEnquiryMail(read,{today:'2026-12-12',maxPages:1})).text,/At least 1/);
 assert.match((await countEnquiryMail(async()=>({messages:[],hasMore:true}),{today:'2026-12-12',maxPages:1,existence:true})).text,/More pages remain/);
 await assert.rejects(countEnquiryMail(async()=>({messages:[]}),{today:'2026-12-12'}),/verify/);
});
test('browser recognizer supplies three alternatives but does not execute interim words',()=>{
 let instance;class Recognition{constructor(){instance=this;}start(){this.onstart?.();}abort(){}}
 const received=[];const rec=openEnglishRecognition({Recognition,onText:(...args)=>received.push(args)});try{assert.equal(instance.maxAlternatives,3);instance.onresult({results:[Object.assign([{transcript:'open mass tours'},{transcript:'open masters'}],{isFinal:false})]});assert.equal(received.length,0);instance.onresult({results:[Object.assign([{transcript:'open mass tours'},{transcript:'open masters'}],{isFinal:true})]});assert.deepEqual(received,[['open mass tours',['open mass tours','open masters']]]);}finally{rec.stop();}
});

test('compound instruction preserves menu selection, mailbox check and follow-up navigation',()=>{assert.deepEqual(splitScreenSteps('Open Features then select enquiry and find any new query then navigate'),['Open Features','select enquiry','find any new query','navigate']);});
