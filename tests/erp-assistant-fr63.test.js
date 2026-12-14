import test from 'node:test';
import assert from 'node:assert/strict';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
import {questionLibrary,relevantQuestionExamples} from '../src/erp-assistant-examples.js';
test('FR63 recognition startup stall retries and stop cancels future starts',async()=>{
 let starts=0,aborts=0;class Recognition{start(){starts++;}abort(){aborts++;}}
 const capture=openEnglishRecognition({Recognition,onText:()=>assert.fail('Never execute interim speech'),startupMs:5,retryMs:1});
 try{await new Promise(r=>setTimeout(r,310));assert.equal(starts,2);assert.equal(aborts,2);}finally{capture.stop();}
 await new Promise(r=>setTimeout(r,300));assert.equal(starts,2);
});
test('FR63 richer question examples respect accessible catalog and are still bounded',()=>{
 const knowledge={entries:[{page:'Sales Enquiries',sections:['Items'],fetch:['Orders']},{page:'Products'}],groups:[{label:'Masters',path:'Masters'}]};
 const bank=questionLibrary(knowledge,['Sales Enquiries'],['Sales Enquiries']);assert.ok(bank.some(e=>e.question==='Did we receive any Sales Enquiries today?'));assert.ok(bank.some(e=>e.question==='Show me the Masters section'));assert.ok(bank.some(e=>e.question==='Which source documents are eligible for Sales Enquiries?'));assert.ok(!bank.some(e=>e.question==='Did we receive any Products today?'));assert.ok(relevantQuestionExamples('sales enquiries today',knowledge,['Sales Enquiries'],[]).length<=8);
});
