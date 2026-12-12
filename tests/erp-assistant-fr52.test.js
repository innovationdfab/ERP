import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localPlan, answerRows, naturalRecordPlan} from '../src/erp-assistant-model.js';
import {parseScreen, validateScreenPlan, executeScreen, resolveLabel} from '../src/erp-assistant-screen.js';
const pages=['Reports','Enquiry Register','Pending Enquiry For QUotation','Sales Enquiries','Purchase Orders','Work Order','Sales Orders','Sales Invoice'];
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('ordinary enquiry question is routed to Sales Enquiries independently of current report',()=>{
 for(const q of ['check any new enquiry is there today','Are there any new enquiries today?','Did we receive any new enquiries today?','Check if any inquiry came today','Can you check whether there are any new sales enquiries today']) assert.deepEqual(localPlan(q,pages,'Reports'),{action:'list',page:'Sales Enquiries',date:'today',status:''},q);
 assert.equal(localPlan('check any new enquiry is there today',['Enquiry Register'],'Reports'),null);
 assert.equal(naturalRecordPlan('Check any new purchase orders yesterday',pages).page,'Purchase Orders');
 assert.equal(naturalRecordPlan('Do we have work orders this month?',pages).page,'Work Order');
 assert.equal(naturalRecordPlan('Check Enquiry Register today',pages),null);
});
test('dated enquiry counts include every status, exclude missing/other dates, never invent dates',()=>{
 const plan=localPlan('check any new enquiry is there today',pages,'Reports');
 const r=answerRows([{reference:'1',date:'2026-12-12',status:'NEW'},{reference:'2',date:'2026-12-12',status:'QUOTED'},{reference:'3',date:'2026-12-11',status:'NEW'},{reference:'4',date:'',status:'NEW'}],plan,'2026-12-12');
 assert.equal(r.count,2);assert.deepEqual(r.rows.map(x=>x.reference),['1','2']);assert.match(r.text,/1 undated records excluded/);
});
test('row edit, master line entry and tab commands keep explicit target',()=>{
 assert.deepEqual(validateScreenPlan(parseScreen('Click edit third row')),{action:'screen',operation:'edit',row:3});
 assert.deepEqual(validateScreenPlan(parseScreen('Edit RC/26/01 record')),{action:'screen',operation:'edit',term:'RC/26/01'});
 assert.deepEqual(validateScreenPlan(parseScreen('Set row 2 Process Name to Cutting')),{action:'screen',operation:'fill',row:2,label:'Process Name',value:'Cutting'});
 assert.deepEqual(validateScreenPlan(parseScreen('Set Cycle Time on row 1 to 20')),{action:'screen',operation:'fill',row:1,label:'Cycle Time',value:'20'});
 assert.equal(parseScreen('Open Store details tab').label,'Store details');
 assert.equal(resolveLabel('Edit',['Open sheet']),'Open sheet');
 assert.throws(()=>validateScreenPlan({operation:'edit',row:0}));
 assert.throws(()=>validateScreenPlan({operation:'fill',row:0,label:'Process Name',value:'X'}));
});
test('permission-aware data capability index is passed to planner and checked before queries',()=>{
 const ui=read('src/erp-assistant.jsx'),main=read('src/main.jsx'),edge=read('supabase/functions/erp-assistant-intent/index.ts');
 assert.match(main,/readablePages=\{\[\.\.\.new Set\(commands.map/);assert.match(main,/function assistantCanReadRows/);assert.match(main,/assistantObjectMasters/);assert.match(ui,/readable_pages:api.readablePages/);assert.match(ui,/!api.readablePages.includes\(plan.page\)/);assert.match(edge,/readable_pages:Array.isArray/);assert.match(edge,/new enquiries today means list Sales Enquiries/);
});
