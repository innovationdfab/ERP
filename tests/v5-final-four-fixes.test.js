import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {explodePurchaseIndent} from '../src/purchase-indent-bom.js';
import {createSessionRefresh} from '../src/backend/session-refresh.js';
import {isConfirmedQaRecord} from '../src/test-record-isolation.js';
const source=file=>readFileSync(new URL(file,import.meta.url),'utf8');

test('approved BOM multiplies RM quantity for finished order and never copies finished part',()=>{
 const items=[{id:'1',code:'FG-01',description:'Turbine Casing',quantity:'2'}];
 const rows=[['BOM-1','FG-01','',1,'R01','APPROVED']];
 const details={'BOM-1':{form:{product:'FG-01',qty:'1'},lines:[{code:'RM-SS',description:'SS Plate',qty:'3',uom:'KGS',rate:'200'},{code:'RM-BOLT',description:'Fastener',qty:'4',uom:'NOS'}]}};
 const products=[['FG-01','Turbine Casing','FINISHED GOOD','FABRICATION','NOS'],['RM-SS','SS Plate','RAW MATERIAL','SHEETS','KGS']];
 const expanded=explodePurchaseIndent(items,rows,details,products);
 assert.equal(expanded.unmatched.length,0);assert.equal(expanded.lines.length,2);
 assert.deepEqual(expanded.lines.map(l=>[l.code,l.quantity]),[['RM-SS','6'],['RM-BOLT','8']]);
 assert.ok(expanded.lines.every(line=>line.code!=='FG-01'));
});
test('unavailable or inactive BOM must trigger manual RM entry, not finished-item copy',()=>{
 const line={id:'1',code:'FG-01',description:'Turbine Casing',quantity:'2'};
 assert.deepEqual(explodePurchaseIndent([line],[],{},[]).unmatched,[line]);
 assert.equal(explodePurchaseIndent([line],[['BOM-1','FG-01','',1,'R01','DRAFT']],{'BOM-1':{lines:[{code:'RM',qty:'4'}]}},[]).lines.length,0);
});
test('invalid BOM components cannot be pushed into procurement',()=>{
 const line={code:'FG-01',description:'Turbine Casing',quantity:'2'};
 assert.throws(()=>explodePurchaseIndent([line],[['BOM-1','FG-01','',1,'R01','ACTIVE']],{'BOM-1':{lines:[{code:'FG-01',description:'Turbine Casing',qty:'1'}]}},[]),/finished item itself/);
});
test('Inward QC inspector is a controlled select bound to inspection.inspector',()=>{
 const jsx=source('../src/process-workspace.jsx');
 assert.match(jsx,/k==='inspector'\?inspectorOptions/);
 assert.match(jsx,/\[k\]:v/);
 assert.match(jsx,/key==='Inspector'&&QUALITY_MODULES.includes\(title\)/);
 assert.match(jsx,/inspection:\{\.\.\.v.inspection,inspector:value\}/);
 assert.match(jsx,/activeResponsibleUsers\(\)\.map\(employee=>employee.id\)/);
});
test('QA candidates need explicit admin selection and typed confirmation',()=>{
 const jsx=source('../src/test-record-governance.jsx');
 assert.match(jsx,/Select known QA candidates/);
 assert.match(jsx,/askTypedConfirmation/);
 assert.match(jsx,/updateTestRecord\(item.id,\{is_test:true,archived:true\}/);
});
test('non-401 refresh errors retry once and preserve session',async()=>{
 let saved={access_token:'abc',refresh_token:'r1',expires_at:1},calls=0,notified=0;
 const flow=createSessionRefresh({read:()=>saved,write:v=>{saved=v},remove:()=>{saved=null},notify:()=>notified++,refresh:async()=>{calls++;if(calls===1)throw Object.assign(new Error('network'),{status:503});return {access_token:'def',refresh_token:'r2',expires_at:9999999999}},now:()=>500000});
 assert.equal(await flow.ensure('abc'),'def');assert.equal(calls,2);assert.equal(saved.access_token,'def');assert.equal(notified,0);
});
test('failed two-attempt network refresh retains current token and never notifies logout',async()=>{
 let saved={access_token:'abc',refresh_token:'r1',expires_at:1},calls=0;
 const flow=createSessionRefresh({read:()=>saved,write:v=>saved=v,remove:()=>{saved=null},notify:()=>{throw Error('must not logout')},refresh:async()=>{calls++;throw Object.assign(new Error('timeout'),{status:503})},now:()=>500000});
 await assert.rejects(flow.ensure('abc'),/timeout/);assert.equal(calls,2);assert.ok(saved?.refresh_token);
});

test('only specifically confirmed QA record identities are classified by default',()=>{
 for(const ref of ['SQ/26-27/00001','QT/26/0098','QT/26/0099','DC/26/0750'])assert.equal(isConfirmedQaRecord('dfab-erp-Sales Quotations',{number:ref}),true);
 assert.equal(isConfirmedQaRecord('dfab-erp-customers-v2',['QA-0001','QA TEST CUSTOMER - DO NOT PROCESS']),true);
 assert.equal(isConfirmedQaRecord('dfab-erp-vendors-v2',['QA-0002','QA TEST VENDOR - DO NOT ORDER']),true);
 assert.equal(isConfirmedQaRecord('dfab-erp-Sales Quotations',{number:'SQ/26-27/00002'}),false);
 assert.equal(isConfirmedQaRecord('dfab-erp-customers-v2',['REAL-01','Regular customer']),false);
});
