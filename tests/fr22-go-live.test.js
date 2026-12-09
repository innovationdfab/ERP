import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GO_LIVE_TEST_RECORDS,goLiveArchiveSelection} from '../src/test-record-isolation.js';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
test('go-live archive selection includes precisely eight named test documents and their existing copies, never other records',()=>{
 const copies=GO_LIVE_TEST_RECORDS.flatMap(({module,number})=>['dfab-process-','dfab-erp-'].map(prefix=>({id:`${prefix}${module}::${number}`,archived:false})));const unrelated={id:'dfab-process-Delivery Challan::DC/26-27/00002',archived:false};
 assert.equal(GO_LIVE_TEST_RECORDS.length,8);const result=goLiveArchiveSelection([...copies,unrelated]);assert.equal(result.pending.length,16);assert.equal(result.missing.length,0);assert.ok(!result.pending.includes(unrelated));
 const missing=goLiveArchiveSelection(copies.slice(2));assert.equal(missing.missing.length,1);assert.equal(missing.missing[0].number,'DC/26-27/00003');
 assert.equal(goLiveArchiveSelection(copies.map(c=>({...c,archived:true}))).pending.length,0);
 const admin=read('src/test-record-governance.jsx');assert.match(admin,/ARCHIVE 8 TEST DOCUMENTS/);assert.match(admin,/updateTestRecord\(record.id,\{is_test:true,archived:true\}\)/);
});
test('Challan picker and handoff prevent new SO-only dispatches; existing cards have a permanent QC repair path',()=>{
 assert.match(read('src/process-fetch-ui.jsx'),/types=doc.module==='Delivery Challan'\?\['Outward QC'\]/);assert.match(read('src/process-store.js'),/target==='Delivery Challan'&&doc.module!=='Outward QC'/);assert.match(read('src/process-workspace.jsx'),/await saveFetchedChallan\(match.document\)/);
});
test('approval and invoice actions have independent pending state, visible animated indicator, and required Sales Order C/A numbers',()=>{
 const ui=read('src/process-workspace.jsx');assert.match(ui,/setActiveDispatchAction\('approval'\)/);assert.match(ui,/setActiveDispatchAction\('invoice'\)/);assert.match(ui,/dispatch-action-spinner/);assert.match(ui,/title==='Sales Orders'&&\['C Number','A Number'\].includes\(label\)/);assert.match(ui,/label=\{title==='Delivery Challan'\?'Customer':schema.party\}/);assert.match(ui,/readOnly=\{title==='Delivery Challan'\}/);
});

test('FR22 REST wrapper is used only for dispatch writes and falls back exclusively for missing RPC signature',async()=>{
 const source=read('src/backend/supabase-rest.js').replace("from './session-refresh.js'",`from '${new URL('../src/backend/session-refresh.js',import.meta.url).href}'`).replace('import.meta.env || {}',`{VITE_SUPABASE_URL:'https://test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'test-public'}`);
 const {rpc}=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
 const original=globalThis.fetch;const calls=[];let behavior='ok';
 globalThis.fetch=async(url,options)=>{calls.push({url,body:options.body});if(behavior==='missing'&&url.includes('_fr22'))return new Response(JSON.stringify({code:'PGRST202',message:'Missing signature'}),{status:404});if(behavior==='timeout')throw new Error('Failed to fetch');return new Response('null',{status:200});};
 try{
  const args={p_changes:{a:1}};await rpc('erp_commit_process',args,{accessToken:'jwt',dispatchTimeout:true,timeoutMs:120000});assert.match(calls[0].url,/erp_commit_dispatch_fr22$/);assert.equal(calls[0].body,JSON.stringify(args));
  calls.length=0;await rpc('erp_commit_process_numbered',args,{accessToken:'jwt'});assert.match(calls[0].url,/erp_commit_process_numbered$/);
  calls.length=0;behavior='missing';await rpc('erp_commit_process_numbered',args,{accessToken:'jwt',dispatchTimeout:true});assert.equal(calls.length,2);assert.match(calls[0].url,/erp_commit_dispatch_numbered_fr22$/);assert.match(calls[1].url,/erp_commit_process_numbered$/);assert.equal(calls[0].body,calls[1].body);
  calls.length=0;behavior='timeout';await assert.rejects(rpc('erp_commit_process',args,{accessToken:'jwt',dispatchTimeout:true}),/Failed to fetch/);assert.equal(calls.length,1);
 }finally{globalThis.fetch=original;}
 const sql=read('supabase/migrations/20261209_fr22_dispatch_timeout.sql');assert.equal((sql.match(/SECURITY INVOKER SET search_path=public,pg_catalog SET statement_timeout='55s'/g)||[]).length,2);assert.match(sql,/PERFORM public.erp_commit_process\(p_changes,p_expected,p_action\)/);assert.match(sql,/RETURN public.erp_commit_process_numbered\(/);assert.doesNotMatch(sql,/ALTER ROLE|DROP |SECURITY DEFINER/i);
});
