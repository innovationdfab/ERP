import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Run the actual source against an isolated fake Supabase RPC. This validates
// browser save ordering without credentials, live tables, or an altered UI.
const source = readFileSync(new URL('../src/backend/cloud-store.js', import.meta.url), 'utf8')
  .replace("import {confirmedOperation} from '../operation-feedback.js';",`import {confirmedOperation} from '${new URL('../src/operation-feedback.js',import.meta.url).href}';`)
  .replace("import { backendConfigured, rpc } from './supabase-rest.js';", 'const backendConfigured = true; const rpc = (...args) => globalThis.__erpProductionTestRpc(...args);');
const cloudModule = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const { initializeCloudStore, writeCloudValue, readCloudValue, flushCloudWrites,
  writeCloudBatchConfirmed, commitProcessChanges, nextProcessNumber, setCloudAccessToken, resetCloudWriteErrors } = cloudModule;

function createRpc(initial = {}) {
  const saved = new Map(Object.entries(initial));
  const calls = [];
  let denyWrites = false;let rejectConfirmed=false;let rejectStatus=400;
  let missingBatch = false;
  let missingCas = false;
  globalThis.__erpProductionTestRpc = async (name, params = {}) => {
    calls.push({ name, params });
    if (name === 'erp_get_ui_state') return [...saved].map(([storage_key, payload]) => ({ storage_key, payload }));
    if (name === 'erp_put_ui_state_if_unchanged') {
      if (missingCas) throw Error('function erp_put_ui_state_if_unchanged not found');
      if (denyWrites || JSON.stringify(saved.get(params.p_storage_key) ?? null) !== JSON.stringify(params.p_expected)) throw Error('ERP record changed in another session');
      saved.set(params.p_storage_key, params.p_payload);
      return null;
    }
    if (name === 'erp_next_process_no') return 'SO/LOCAL/26-27/00001';
    if (name === 'erp_commit_process') {
      if(rejectConfirmed){rejectConfirmed=false;throw Object.assign(Error('Party required'),{status:rejectStatus,code:'P0001'});}
      for (const key of Object.keys(params.p_changes)) {
        if (denyWrites || JSON.stringify(saved.get(key) ?? null) !== JSON.stringify(params.p_expected[key])) throw Error('ERP records changed');
      }
      for (const [key,value] of Object.entries(params.p_changes)) saved.set(key,value);
      return null;
    }
    if (name === 'erp_commit_ui_state_batch') {
      if (missingBatch) throw Error('function erp_commit_ui_state_batch not found');
      for (const change of params.p_changes) {
        if (JSON.stringify(saved.get(change.key) ?? null) !== JSON.stringify(change.expected)) throw Error('ERP records changed');
      }
      for (const change of params.p_changes) saved.set(change.key, change.payload);
      return null;
    }
    throw Error(`Unexpected mock RPC ${name}`);
  };
  return { saved, calls, rejectOnce:(status=400)=>{rejectConfirmed=true;rejectStatus=status;}, setDenyWrites: value => { denyWrites = value; }, setMissingBatch: value => { missingBatch = value; }, setMissingCas: value => { missingCas = value; } };
}

test('queued saves use the last committed database payload and do not lose rapid edits', async () => {
  const mock = createRpc({ 'dfab-erp-test': [0] });
  await initializeCloudStore('test-jwt');
  writeCloudValue('dfab-erp-test', [1]);
  writeCloudValue('dfab-erp-test', [2]);
  assert.deepEqual(readCloudValue('dfab-erp-test'), [2]);
  await flushCloudWrites();
  assert.deepEqual(mock.saved.get('dfab-erp-test'), [2]);
  const writes = mock.calls.filter(call => call.name === 'erp_put_ui_state_if_unchanged');
  assert.deepEqual(writes.map(call => call.params.p_expected), [[0], [1]]);
  setCloudAccessToken('');
});

test('database conflict blocks further optimistic saves and surfaces an error', async () => {
  const mock = createRpc({ 'dfab-erp-test': ['initial'] });
  await initializeCloudStore('test-jwt');
  mock.setDenyWrites(true);
  writeCloudValue('dfab-erp-test', ['conflicting']);
  await assert.rejects(flushCloudWrites(), /database write\(s\) failed/i);
  assert.throws(() => writeCloudValue('dfab-erp-test', ['another']), /unsaved changes/i);
  assert.throws(() => resetCloudWriteErrors(), /Reload/);
  assert.deepEqual(mock.saved.get('dfab-erp-test'), ['initial']);
  assert.deepEqual(readCloudValue('dfab-erp-test'), ['initial']); // failed optimistic state is rolled back
  setCloudAccessToken('');
});

test('a missing atomic RPC never performs partial connected-document writes', async () => {
  const mock = createRpc({ 'dfab-erp-Test A': [], 'dfab-workflow-links-v1': [] });
  mock.setMissingBatch(true);
  await initializeCloudStore('test-jwt');
  await assert.rejects(writeCloudBatchConfirmed([
    { key:'dfab-erp-Test A', value:[['A1']], expected:[] },
    { key:'dfab-workflow-links-v1', value:[{created:'A1'}], expected:[] }
  ]), /Atomic workflow saving is unavailable/);
  assert.deepEqual(mock.saved.get('dfab-erp-Test A'), []);
  assert.deepEqual(mock.saved.get('dfab-workflow-links-v1'), []);
  assert.equal(mock.calls.filter(c => c.name === 'erp_put_ui_state').length, 0);
  setCloudAccessToken('');
});

test('missing concurrency RPC fails closed without a legacy overwrite', async () => {
  const mock = createRpc({ 'dfab-erp-test': [7] });
  mock.setMissingCas(true);
  await initializeCloudStore('test-jwt');
  writeCloudValue('dfab-erp-test', [8]);
  await assert.rejects(flushCloudWrites(), /secure Supabase saving is not installed/i);
  assert.deepEqual(mock.saved.get('dfab-erp-test'), [7]);
  assert.equal(mock.calls.filter(call => call.name === 'erp_put_ui_state').length, 0);
  setCloudAccessToken('');
});


test('process commit confirms all sections and supplies the next save with committed state', async () => {
  const mock=createRpc({'dfab-process-a':[0]});
  await initializeCloudStore('process-token');
  await commitProcessChanges({'dfab-process-a':[1],'dfab-process-b':{source:'SO1'}},{'dfab-process-a':[0],'dfab-process-b':null},'handoff');
  assert.deepEqual(mock.saved.get('dfab-process-b'),{source:'SO1'});
  assert.deepEqual(readCloudValue('dfab-process-a'),[1]);
  writeCloudValue('dfab-process-a',[2]);
  await flushCloudWrites();
  assert.deepEqual(mock.saved.get('dfab-process-a'),[2]);
  assert.deepEqual(mock.calls.find(call=>call.name==='erp_commit_process').params.p_action,'handoff');
  setCloudAccessToken('');
});

test('stale process snapshots reject before writing and do not block a fresh edit', async () => {
  const mock=createRpc({'dfab-process-a':[1]});
  await initializeCloudStore('process-token');
  await assert.rejects(commitProcessChanges({'dfab-process-a':[3]},{'dfab-process-a':[0]}),/changed/);
  assert.equal(mock.calls.filter(call=>call.name==='erp_commit_process').length,0);
  await commitProcessChanges({'dfab-process-a':[2]},{'dfab-process-a':[1]});
  assert.deepEqual(mock.saved.get('dfab-process-a'),[2]);
  setCloudAccessToken('');
});

test('process commits wait for queued edits and reject invalid section snapshots', async () => {
  const mock=createRpc({'dfab-process-a':[0]});
  await initializeCloudStore('process-token');
  writeCloudValue('dfab-process-a',[1]);
  await commitProcessChanges({'dfab-process-a':[2]},{'dfab-process-a':[1]});
  assert.deepEqual(mock.saved.get('dfab-process-a'),[2]);
  await assert.rejects(commitProcessChanges({'dfab-process-a':[3]},{}),/snapshot/);
  await assert.rejects(commitProcessChanges({'dfab-process-a':[3]},{'dfab-process-a':[2]},'unknown'),/action/);
  setCloudAccessToken('');
});

test('failed atomic process write preserves every confirmed section and blocks further saves', async () => {
  const mock=createRpc({'dfab-process-a':[0],'dfab-process-b':[0]});
  await initializeCloudStore('process-token');
  mock.setDenyWrites(true);
  await assert.rejects(commitProcessChanges({'dfab-process-a':[1],'dfab-process-b':[1]},{'dfab-process-a':[0],'dfab-process-b':[0]}),/changed/);
  assert.deepEqual(readCloudValue('dfab-process-a'),[0]);
  assert.deepEqual(mock.saved.get('dfab-process-b'),[0]);
  await assert.rejects(flushCloudWrites(),/database write/);
  setCloudAccessToken('');
});

test('an in-flight process commit cannot hydrate a logged-out session', async () => {
  createRpc();
  await initializeCloudStore('process-token');
  let entered,release;
  const started=new Promise(resolve=>{entered=resolve;});
  globalThis.__erpProductionTestRpc=async()=>{entered();await new Promise(resolve=>{release=resolve;});};
  const operation=commitProcessChanges({'dfab-process-a':[1]},{'dfab-process-a':null});
  await started;
  setCloudAccessToken('');release();
  await assert.rejects(operation,/session changed/);
  assert.equal(readCloudValue('dfab-process-a'),undefined);
});

test('process numbers require an active session and use the authenticated numbering RPC', async () => {
  await assert.rejects(nextProcessNumber('Sales Orders','SO/LOCAL','26-27'),/session/);
  const mock=createRpc();
  await initializeCloudStore('number-token');
  assert.equal(await nextProcessNumber('Sales Orders','SO/LOCAL','26-27'),'SO/LOCAL/26-27/00001');
  assert.deepEqual(mock.calls.at(-1).params,{p_document_type:'Sales Orders',p_prefix:'SO/LOCAL',p_financial_year:'26-27'});
  globalThis.__erpProductionTestRpc=async()=>'';
  await assert.rejects(nextProcessNumber('Sales Orders','SO/LOCAL','26-27'),/valid document number/);
  setCloudAccessToken('');
});

 test('confirmed validation rejection leaves later atomic saves available without reload',async()=>{const mock=createRpc({'dfab-erp-Test':[]});await initializeCloudStore('test-jwt');mock.rejectOnce();await assert.rejects(commitProcessChanges({'dfab-erp-Test':[['bad']]},{'dfab-erp-Test':[]}),/Party required/);assert.deepEqual(readCloudValue('dfab-erp-Test'),[]);await commitProcessChanges({'dfab-erp-Test':[['valid']]},{'dfab-erp-Test':[]});assert.deepEqual(mock.saved.get('dfab-erp-Test'),[['valid']]);setCloudAccessToken('');});

 test('request timeout keeps uncertain atomic writes locked until reload',async()=>{const mock=createRpc({'dfab-erp-Test':[]});await initializeCloudStore('test-jwt');mock.rejectOnce(408);await assert.rejects(commitProcessChanges({'dfab-erp-Test':[['uncertain']]},{'dfab-erp-Test':[]}),/Party required/);await assert.rejects(commitProcessChanges({'dfab-erp-Test':[['retry']]},{'dfab-erp-Test':[]}),/failed|unsaved/i);assert.deepEqual(mock.saved.get('dfab-erp-Test'),[]);setCloudAccessToken('');});

test('Challan approval timeout reconciles a confirmed commit without sending a duplicate write',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}},next={DC1:{status:'APPROVED',header:{a:1,b:2}}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;assert.equal(options.timeoutMs,120000);mock.saved.set(key,{DC1:{header:{b:2,a:1},status:'APPROVED'}});throw Object.assign(Error('Timed out after commit'),{uncertainWrite:true});}return original(name,args,options);};
 try{await commitProcessChanges({[key]:next},initial,'approve');assert.equal(writes,1);assert.deepEqual(readCloudValue(key),next);}finally{setCloudAccessToken('');}
});
test('unconfirmed Challan approval retries once against unchanged snapshot then remains locked',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}};createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;throw Object.assign(Error('Network timeout'),{uncertainWrite:true});}return original(name,args,options);};
 try{await assert.rejects(commitProcessChanges({[key]:{DC1:{status:'APPROVED'}}},initial,'approve'),/outcome is uncertain/);assert.equal(writes,2);await assert.rejects(commitProcessChanges({[key]:{DC1:{status:'APPROVED'}}},initial,'approve'),/unsaved/);assert.equal(writes,2);}finally{setCloudAccessToken('');}
});
test('Challan approval retries a server-confirmed statement cancellation once with identical snapshot',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}},next={DC1:{status:'APPROVED'}};createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0,first;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;if(writes===1){first=structuredClone(args);throw Object.assign(Error('canceling statement due to statement timeout'),{code:'57014',status:500});}assert.deepEqual(args,first);}return original(name,args,options);};
 try{await commitProcessChanges({[key]:next},initial,'approve');assert.equal(writes,2);assert.deepEqual(readCloudValue(key),next);}finally{setCloudAccessToken('');}
});

test('Challan approval automatically retries a lost response with the unchanged atomic snapshot',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}},next={DC1:{status:'APPROVED'}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0,first;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;if(writes===1){first=structuredClone(args);throw Object.assign(Error('Network timeout before commit'),{uncertainWrite:true});}assert.deepEqual(args,first);}return original(name,args,options);};
 try{await commitProcessChanges({[key]:next},initial,'approve');assert.equal(writes,2);assert.deepEqual(mock.saved.get(key),next);assert.deepEqual(readCloudValue(key),next);}finally{setCloudAccessToken('');}
});
test('Challan approval never retries when another user changed the snapshot',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}},next={DC1:{status:'APPROVED'}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;mock.saved.set(key,{DC1:{status:'REJECTED'}});throw Object.assign(Error('Network timeout'),{uncertainWrite:true});}return original(name,args,options);};
 try{await assert.rejects(commitProcessChanges({[key]:next},initial,'approve'),/outcome is uncertain/);assert.equal(writes,1);assert.equal(mock.saved.get(key).DC1.status,'REJECTED');}finally{setCloudAccessToken('');}
});
test('Challan approval reconciles a first request that commits while the retry waits for its lock',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}},next={DC1:{status:'APPROVED'}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;if(writes===1)throw Object.assign(Error('Network timeout'),{uncertainWrite:true});mock.saved.set(key,next);throw Object.assign(Error('This record changed in another session'),{status:409,code:'40001'});}return original(name,args,options);};
 try{await commitProcessChanges({[key]:next},initial,'approve');assert.equal(writes,2);assert.deepEqual(readCloudValue(key),next);}finally{setCloudAccessToken('');}
});
test('Challan approval cannot retry when authoritative read-back fails',async()=>{
 const key='dfab-process-Delivery Challan',initial={[key]:{DC1:{status:'APPROVAL PENDING'}}};createRpc(initial);await initializeCloudStore('test-jwt');let writes=0;
 globalThis.__erpProductionTestRpc=async(name)=>{if(name==='erp_commit_process')writes++;throw Object.assign(Error('Network unavailable'),{uncertainWrite:true});};
 try{await assert.rejects(commitProcessChanges({[key]:{DC1:{status:'APPROVED'}}},initial,'approve'),/outcome is uncertain/);assert.equal(writes,1);}finally{setCloudAccessToken('');}
});

test('Challan approval receipt confirms a normalized server record after a delayed read and preserves approval-only field rules',async()=>{
 const key='dfab-process-Delivery Challan',number='DC/26-27/00003',old={module:'Delivery Challan',number,status:'APPROVAL PENDING',header:{'Due Date':'2027-01-07'},history:[]};
 const initial={[key]:{[number]:old}},next={...old,status:'APPROVED',history:[{action:'approve',status:'APPROVED'}]};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0,reads=0,submitted;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{
  if(name==='erp_commit_process'){writes++;submitted=args.p_changes[key][number];assert.equal(submitted.commitReceipt,undefined);assert.ok(submitted.history.at(-1).commitReceipt);throw Object.assign(Error('Lost response'),{uncertainWrite:true});}
  if(name==='erp_get_ui_state'){assert.deepEqual(options.storageKeys,[key]);if(++reads===1)throw Error('Transient read failure');mock.saved.set(key,{[number]:{...submitted,header:{...submitted.header,'Invoice Due Date':'2027-01-07'}}});}
  return original(name,args,options);
 };
 try{const result=await commitProcessChanges({[key]:{[number]:next}},initial,'approve');assert.equal(writes,1);assert.equal(reads,2);assert.equal(result[key][number].status,'APPROVED');assert.equal(readCloudValue(key)[number].header['Invoice Due Date'],'2027-01-07');}finally{setCloudAccessToken('');}
});
test('existing invoice release with lost network response reconciles without duplicate write',async()=>{
 const key='dfab-process-Sales Invoice',number='SI/26-27/00009',old={module:'Sales Invoice',number,status:'DRAFT',history:[]};const initial={[key]:{[number]:old}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;mock.saved.set(key,args.p_changes[key]);throw Object.assign(Error('Failed to fetch'),{uncertainWrite:true});}return original(name,args,options);};
 try{await commitProcessChanges({[key]:{[number]:{...old,status:'RELEASED'}}},initial,'save');assert.equal(writes,1);assert.equal(readCloudValue(key)[number].status,'RELEASED');}finally{setCloudAccessToken('');}
});
test('numbered invoice handoff discovers its actual allocated number after a lost response',async()=>{
 const key='dfab-process-Sales Invoice',pending='__ERP_PENDING_NUMBER__',number='SI/26-27/00012',initial={[key]:{}};const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process_numbered'){writes++;const materialized=JSON.parse(JSON.stringify(args.p_changes).replaceAll(pending,number));mock.saved.set(key,materialized[key]);throw Object.assign(Error('Failed to fetch'),{uncertainWrite:true});}return original(name,args,options);};
 try{const actual=await cloudModule.commitNumberedProcess({[key]:{[pending]:{module:'Sales Invoice',number:pending,status:'DRAFT',history:[]}}},initial,'Sales Invoice','SI','26-27','handoff');assert.equal(actual,number);assert.equal(writes,1);assert.deepEqual(Object.keys(readCloudValue(key)),[number]);}finally{setCloudAccessToken('');}
});
test('invoice handoff retries once with identical receipt and payload after confirmed unchanged readback',async()=>{
 const key='dfab-process-Sales Invoice',pending='__ERP_PENDING_NUMBER__',number='SI/26-27/00013',initial={[key]:{}};const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0,first;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process_numbered'){if(++writes===1){first=structuredClone(args);throw Object.assign(Error('Timeout'),{uncertainWrite:true});}assert.deepEqual(args,first);mock.saved.set(key,JSON.parse(JSON.stringify(args.p_changes[key]).replaceAll(pending,number)));return number;}return original(name,args,options);};
 try{assert.equal(await cloudModule.commitNumberedProcess({[key]:{[pending]:{module:'Sales Invoice',number:pending,status:'DRAFT',history:[]}}},initial,'Sales Invoice','SI','26-27','handoff'),number);assert.equal(writes,2);}finally{setCloudAccessToken('');}
});

test('successful Challan commit refreshes authoritative normalized fields for the next transaction',async()=>{
 const key='dfab-process-Delivery Challan',number='DC/26-27/00003',old={module:'Delivery Challan',number,status:'APPROVAL PENDING',header:{'Due Date':'2027-01-07'},history:[]},initial={[key]:{[number]:old}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;const result=await original(name,args,options);const saved=mock.saved.get(key)[number];mock.saved.set(key,{[number]:{...saved,header:{...saved.header,'Invoice Due Date':'2027-01-07'}}});return result;}return original(name,args,options);};
 try{await commitProcessChanges({[key]:{[number]:{...old,status:'APPROVED'}}},initial,'approve');assert.equal(writes,1);assert.equal(readCloudValue(key)[number].header['Invoice Due Date'],'2027-01-07');}finally{setCloudAccessToken('');}
});

test('FR22 recognizes a committed invoice even when the first read sees another change and its receipt is no longer the final history entry',async()=>{
 const key='dfab-process-Sales Invoice',number='SI/26-27/00099',old={module:'Sales Invoice',number,status:'DRAFT',history:[]};const initial={[key]:{[number]:old}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0,reads=0,submitted;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{
  if(name==='erp_commit_process'){writes++;assert.equal(options.timeoutMs,120000);submitted=args.p_changes[key][number];throw Object.assign(Error('Failed to fetch'),{uncertainWrite:true});}
  if(name==='erp_get_ui_state'&&++reads===1)mock.saved.set(key,{[number]:{...old,header:{normalized:'yes'}}});
  else if(name==='erp_get_ui_state')mock.saved.set(key,{[number]:{...submitted,history:[...submitted.history,{action:'audit'}]}});
  return original(name,args,options);
 };
 try{await commitProcessChanges({[key]:{[number]:{...old,status:'RELEASED'}}},initial,'save');assert.equal(writes,1);assert.equal(readCloudValue(key)[number].status,'RELEASED');}finally{setCloudAccessToken('');}
});
test('FR22 QC link save reconciles a lost response instead of reporting a failed save',async()=>{
 const key='dfab-process-Delivery Challan',number='DC/26-27/00099',old={module:'Delivery Challan',number,status:'DRAFT',history:[]};const initial={[key]:{[number]:old}};const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc;let writes=0;
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process'){writes++;assert.equal(options.timeoutMs,120000);mock.saved.set(key,args.p_changes[key]);throw Object.assign(Error('Failed to fetch'),{uncertainWrite:true});}return original(name,args,options);};
 try{await commitProcessChanges({[key]:{[number]:{...old,source:{module:'Outward QC',number:'OQ/TEST'}}}},initial,'save');assert.equal(writes,1);assert.equal(readCloudValue(key)[number].source.number,'OQ/TEST');}finally{setCloudAccessToken('');}
});

test('FR23 confirmed invoice release stays successful if the optional read-back fails',async()=>{
 const key='dfab-process-Sales Invoice',number='SI/26-27/00005',old={module:'Sales Invoice',number,status:'DRAFT',history:[]},initial={[key]:{[number]:old}};
 const mock=createRpc(initial);await initializeCloudStore('test-jwt');const original=globalThis.__erpProductionTestRpc,oldWindow=globalThis.window,events=[];let writes=0;
 globalThis.window={dispatchEvent:event=>events.push({type:event.type,detail:event.detail})};
 globalThis.__erpProductionTestRpc=async(name,args,options)=>{if(name==='erp_commit_process')writes++;if(name==='erp_get_ui_state')throw Object.assign(Error('Cannot reach Supabase (Failed to fetch)'),{uncertainWrite:true});return original(name,args,options);};
 try{const result=await commitProcessChanges({[key]:{[number]:{...old,status:'RELEASED',history:[{status:'RELEASED',action:'save'}]}}},initial,'save');assert.equal(result[key][number].status,'RELEASED');assert.equal(mock.saved.get(key)[number].status,'RELEASED');assert.equal(writes,1);assert.ok(events.some(e=>e.type==='erp-operation-feedback'&&e.detail.title==='Released'));assert.ok(!events.some(e=>e.type==='erp-storage-error'));await flushCloudWrites();}finally{setCloudAccessToken('');globalThis.window=oldWindow;}
});

test('FR25 concurrent hydration shares one database read and a later explicit hydration is fresh',async()=>{
 setCloudAccessToken('');const mock=createRpc({'dfab-erp-test':[1]});const original=globalThis.__erpProductionTestRpc;let release;
 const gate=new Promise(resolve=>{release=resolve;});let reads=0;
 globalThis.__erpProductionTestRpc=async(name,params,options)=>{if(name==='erp_get_ui_state'){reads++;await gate;}return original(name,params,options);};
 try{const first=initializeCloudStore('fr25-user'),second=initializeCloudStore('fr25-user');assert.equal(reads,1);release();assert.deepEqual(await Promise.all([first,second]),[1,1]);mock.saved.set('dfab-erp-test',[2]);await initializeCloudStore('fr25-user');assert.equal(reads,2);assert.deepEqual(readCloudValue('dfab-erp-test'),[2]);}finally{setCloudAccessToken('');}
});
test('FR25 stale full-state response cannot overwrite a save that started during hydration',async()=>{
 setCloudAccessToken('');const mock=createRpc({'dfab-erp-test':[1]});await initializeCloudStore('fr25-user');const original=globalThis.__erpProductionTestRpc;let release,started,reads=0;
 const gate=new Promise(resolve=>{release=resolve;});const readStarted=new Promise(resolve=>{started=resolve;});
 globalThis.__erpProductionTestRpc=async(name,params,options)=>{if(name==='erp_get_ui_state'&&++reads===1){const old=await original(name,params,options);started();await gate;return old;}return original(name,params,options);};
 try{const refresh=initializeCloudStore('fr25-user');await readStarted;writeCloudValue('dfab-erp-test',[2]);await flushCloudWrites();release();await refresh;assert.equal(reads,2);assert.deepEqual(readCloudValue('dfab-erp-test'),[2]);assert.deepEqual(mock.saved.get('dfab-erp-test'),[2]);}finally{setCloudAccessToken('');}
});
test('FR25 switching identities during full hydration never publishes the prior identity snapshot',async()=>{
 setCloudAccessToken('');let release;const gate=new Promise(resolve=>{release=resolve;});let count=0;
 globalThis.__erpProductionTestRpc=async()=>{if(++count===1){await gate;return [{storage_key:'dfab-private',payload:['old-user']}];}return [{storage_key:'dfab-private',payload:['new-user']}];};
 try{const old=initializeCloudStore('fr25-old');const oldRejection=assert.rejects(old,/session changed/i);await initializeCloudStore('fr25-new');release();await oldRejection;assert.deepEqual(readCloudValue('dfab-private'),['new-user']);}finally{setCloudAccessToken('');}
});
