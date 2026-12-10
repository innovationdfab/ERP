import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const moduleFrom=source=>import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
test('FR25 coalesces concurrent workflow reads but never reuses an earlier read after publishing or identity change',async()=>{
 const source=read('src/admin-api.js').replace("import { rpc, invokeFunction } from './backend/supabase-rest.js';",'const rpc=(...args)=>globalThis.__fr25AdminRpc(...args);const invokeFunction=()=>{};');
 const {setAdminToken,loadWorkflowRuntime,publishTemplate}=await moduleFrom(source);
 let calls=[];const pending=[];globalThis.__fr25AdminRpc=(name,args,options)=>{calls.push({name,token:options.accessToken});if(name==='erp_admin_active_workflow')return new Promise(resolve=>pending.push(resolve));return Promise.resolve(null);};
 try{setAdminToken('one');const a=loadWorkflowRuntime(),b=loadWorkflowRuntime();assert.equal(calls.length,1);await publishTemplate({id:'1',version:1});const fresh=loadWorkflowRuntime();assert.equal(calls.length,3);pending[1](['new']);assert.deepEqual(await fresh,['new']);pending[0](['old']);assert.deepEqual(await Promise.all([a,b]),[['old'],['old']]);setAdminToken('two');const changed=loadWorkflowRuntime();assert.equal(calls.at(-1).token,'two');pending[2](['other']);assert.deepEqual(await changed,['other']);}finally{setAdminToken('');delete globalThis.__fr25AdminRpc;}
});
test('FR25 receipt read is scoped by server function; missing migration falls back only once and never replays writes',async()=>{
 const source=read('src/backend/supabase-rest.js').replace("from './session-refresh.js'",`from '${new URL('../src/backend/session-refresh.js',import.meta.url).href}'`).replace('import.meta.env || {}',`{VITE_SUPABASE_URL:'https://test.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'test-public'}`);
 const {rpc}=await moduleFrom(source);const old=globalThis.fetch;const calls=[];let mode='ok';
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});if(url.includes('sections_fr25')&&mode==='missing')return new Response(JSON.stringify({code:'PGRST202',message:'Missing signature'}),{status:404});if(mode==='fail')throw Error('Failed to fetch');return new Response('[]',{status:200});};
 try{const opts={accessToken:'token',storageKeys:['dfab-process-Sales Invoice','dfab-process-Sales Invoice','dfab-workflow-links-v1']};await rpc('erp_get_ui_state',{},opts);assert.match(calls[0].url,/sections_fr25$/);assert.deepEqual(calls[0].body,{p_storage_keys:['dfab-process-Sales Invoice','dfab-workflow-links-v1']});await rpc('erp_get_ui_state',{},{accessToken:'token'});assert.match(calls[1].url,/erp_get_ui_state$/);mode='fail';await assert.rejects(rpc('erp_get_ui_state',{},opts),/Failed to fetch/);assert.equal(calls.length,3);mode='missing';await rpc('erp_get_ui_state',{},opts);assert.match(calls[3].url,/sections_fr25$/);assert.match(calls[4].url,/erp_get_ui_state\?storage_key=/);await rpc('erp_get_ui_state',{},opts);assert.equal(calls.length,6);assert.match(calls[5].url,/erp_get_ui_state\?storage_key=/);}finally{globalThis.fetch=old;}
});
test('FR25 scoped state SQL retains reviewed organization and module guards, restricts execute and changes no original functions',()=>{
 const sql=read('supabase/migrations/20261210_fr25_scoped_state_reads.sql');assert.match(sql,/original\.prosrc/);assert.match(sql,/original\.proowner/);assert.match(sql,/s\.storage_key=ANY\(p_storage_keys\)/);assert.equal((sql.match(/erp_has_permission\('ERP\.VIEW'\)/g)||[]).length,2);assert.equal((sql.match(/erp_admin_can_key\(s\.storage_key,'view'\)/g)||[]).length,2);assert.match(sql,/REVOKE ALL ON FUNCTION public\.erp_get_ui_state_sections_fr25\(text\[\]\) FROM PUBLIC,anon,authenticated/);assert.doesNotMatch(sql,/ALTER ROLE|DROP TABLE|UPDATE public\.|DELETE FROM|CREATE OR REPLACE FUNCTION public\.erp_get_ui_state\(/i);
});
test('FR25 report printing expands all filtered rows only for allowed print and retains interactive pagination',()=>{
 const ui=read('src/main.jsx');assert.match(ui,/printing\?filtered:shown/);assert.match(ui,/const printable=canCalculate&&generated&&!loadingAudit&&!auditError&&canAdminAccess\(access,reportKey,'export'\)/);assert.match(ui,/window.addEventListener\('afterprint',after\)/);assert.match(ui,/\(printing\?0:\(activePage-1\)\*entries\)\+i\+1/);assert.match(ui,/import '\.\/print-layout\.css'/);assert.match(ui,/const cloudSection = key => readCloudValue\(key,undefined\)/);
});
test('FR25 print layout is scoped to preview and print media, uses named paper sizes, unclipped tables and repeated headings',()=>{
 const css=read('src/print-layout.css');assert.match(css,/@page erp-document\s*\{ size: A4 portrait/);assert.match(css,/@page erp-report\s*\{ size: A4 landscape/);assert.match(css,/table-header-group !important/);assert.match(css,/break-inside: avoid/);assert.match(css,/html:has\(\.erp-print-sheet\)/);assert.match(css,/\.exact-report-page \.table-wrap/);assert.match(read('src/process-print.jsx'),/printedReference\.current===key/);
});
test('FR25 all updated JS and JSX transpile without errors',()=>{
 for(const name of ['src/backend/cloud-store.js','src/backend/supabase-rest.js','src/admin-api.js','src/main.jsx','src/process-print.jsx']){const result=ts.transpileModule(read(name),{fileName:name,compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext},reportDiagnostics:true});assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).map(d=>d.messageText),[],name);}
});
