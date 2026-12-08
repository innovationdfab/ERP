import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateReleaseChain} from '../src/process-rules.js';
import {fetchAvailability} from '../src/process-fetch.js';
import {orphanedDrafts} from '../src/reservation-cleanup.js';
import {sourceReservationRows} from '../src/reservation-summary.js';
const src=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const source={module:'Work Order',number:'WK/26-27/10',status:'APPROVED',lines:[{id:'line-1',code:'PART',quantity:'10',uom:'PCS'}]};
test('Work Order release has no circular inbound QC prerequisite',()=>{
 assert.equal(validateReleaseChain({...source,module:'Work Order',status:'RELEASED'},[]),'');
 assert.match(src('../supabase/migrations/20261208_v3_work_order_release.sql'),/original|old_guard/);
});
test('Outward dispatch still requires passed QC',()=>{
 const dispatched={...source,module:'Delivery Challan',status:'RELEASED'};
 assert.match(validateReleaseChain(dispatched,[]),/outward QC/i);
});
test('rejected downstream records immediately release quantities; drafts reserve them',()=>{
 const draft={module:'Material Request',number:'MR/1',source:{module:source.module,number:source.number},status:'DRAFT',lines:[{sourceLineId:'line-1',quantity:'7'}]};
 assert.equal(fetchAvailability(source,'Material Request',[source,draft])[0].pending,3);
 assert.equal(fetchAvailability(source,'Material Request',[source,{...draft,status:'REJECTED'}])[0].pending,10);
});
test('session restoration retains saved tokens on transient network errors',()=>{
 const code=src('../src/main.jsx');
 assert.match(code,/Supabase is responding slowly.*saved session is retained/);
 assert.match(code,/const definitivelyInvalid=error\?\.status===401\|\|error\?\.status===403;/);
 assert.match(code,/Retry saved session/);
 assert.match(code,/currentTarget\.select\(\)/);
});
test('admin-only QA creation is explicitly opt-in',()=>{
 const code=src('../src/process-workspace.jsx');
 assert.match(code,/access\?\.is_admin&&testCreationMode\(\)/);
 assert.match(code,/updateTestRecord/);
});

test('admin orphan scan only identifies drafts whose source is genuinely missing',()=>{
 const doc={module:'Material Request',number:'MR/1',source:{module:'Work Order',number:'WK/1'},status:'DRAFT'};
 const snapshot={'dfab-process-Material Request':{'MR/1':doc},'dfab-process-Work Order':{'WK/1':{number:'WK/1'}}};
 assert.equal(orphanedDrafts(snapshot).length,0);
 delete snapshot['dfab-process-Work Order']['WK/1'];
 assert.deepEqual(orphanedDrafts(snapshot),[doc]);
 snapshot['dfab-process-Material Request']['MR/1']={...doc,status:'REJECTED'};
 assert.equal(orphanedDrafts(snapshot).length,0);
});

test('reservation quantities are grouped by destination stage and rejected drafts free quantity',()=>{
 const parent={module:'Work Order',number:'WK/1',lines:[{id:'a',code:'PART',quantity:10}]};
 const docs=[{module:'Material Request',status:'DRAFT',source:{module:'Work Order',number:'WK/1'},lines:[{sourceLineId:'a',quantity:7}]},{module:'Route Cards',status:'RELEASED',source:{module:'Work Order',number:'WK/1'},lines:[{sourceLineId:'a',quantity:10}]}];
 const rows=sourceReservationRows(parent,docs);
 assert.equal(rows.length,2);
 assert.equal(rows.find(r=>r.stage==='Material Request').available,3);
 assert.equal(rows.find(r=>r.stage==='Route Cards').available,0);
 assert.equal(rows.find(r=>r.stage==='Material Request').consumed,0);
 assert.equal(sourceReservationRows(parent,[{...docs[0],status:'REJECTED'}])[0].reserved,0);
});
