import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nextStages} from '../src/process-schema.js';
import {fetchSourceTypes,fetchSourceIssue,applyFetch} from '../src/process-fetch.js';
import {validateReleaseChain,canForward} from '../src/process-rules.js';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const sales={module:'Sales Orders',number:'SO/26-27/00003',flow:'manufacturing',status:'APPROVED',lines:[{id:'a',code:'PART',description:'PART',quantity:'2',uom:'PCS'}]};
const wo={...sales,module:'Work Order',number:'WK/26-27/00003'};
test('manufacturing SO and WO offer procurement indent alongside untouched primary flows',()=>{
 assert.deepEqual(nextStages(sales),['Purchase Orders','Purchase Indents']);
 assert.deepEqual(nextStages(wo),['Route Cards','Material Request','Outsource Issue DC','Purchase Indents']);
 assert.deepEqual(nextStages({...sales,flow:'labour'}),['Work Order']);
 assert.deepEqual(fetchSourceTypes('Purchase Indents').filter(s=>['Sales Orders','Work Order'].includes(s)),['Sales Orders','Work Order']);
 assert.equal(fetchSourceIssue(sales,'Purchase Indents'),'');
 assert.equal(fetchSourceIssue(wo,'Purchase Indents'),'');
 assert.equal(canForward(wo,'Purchase Indents'),'');
});
test('work order release has no inbound QC gate but downstream QC stays',()=>{
 assert.equal(validateReleaseChain({...wo,status:'RELEASED'},[]),'');
 assert.match(validateReleaseChain({...wo,module:'Delivery Challan',status:'RELEASED'},[]),/outward QC/);
});
test('new SQL patches base commit function while keeping invoice wrapper and inserting edges',()=>{
 const sql=read('../supabase/migrations/20261208_v4_wo_indent_compatible.sql');
 assert.match(sql,/erp_commit_process_base_v2/);
 assert.match(sql,/EXECUTE new_body/);
 assert.match(sql,/Sales Orders','Purchase Indents/);
 assert.match(sql,/Work Order','Purchase Indents/);
 assert.match(sql,/BEGIN;/);assert.match(sql,/COMMIT;/);
});
test('session restore retries transient calls without forced refresh when token is current',()=>{
 const source=read('../src/main.jsx');
 assert.match(source,/Number\(saved\.expires_at\)\*1000-Date\.now\(\)<90000/);
 assert.match(source,/Promise\.all/);
 assert.match(source,/const definitivelyInvalid=error\?\.status===401\|\|error\?\.status===403;/);
});
test('admin can bulk flag reviewed records and still archive only explicitly flagged tests',()=>{
 const source=read('../src/test-record-governance.jsx');
 assert.match(source,/Mark selected as QA\/test/);
 assert.match(source,/flagBatch/);
 assert.match(source,/archiveBatch/);
 assert.match(source,/askTypedConfirmation/);
});
