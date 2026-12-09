import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
test('Vendor and Customer Price List page both master rows and selected price rows',()=>{
 const main=read('src/main.jsx');const part=main.slice(main.indexOf('function PriceListPage('),main.indexOf('const liveReportConfigs='));
 const expression=part.match(/const visibleDetailRows=(.*?);/)[1];const detailRows=Array.from({length:67},(_,i)=>i);
 const evaluate=(process,activeDetailPage,pricePageSize)=>Array.from(runInNewContext(expression,{process,activeDetailPage,pricePageSize,detailRows}));
 assert.deepEqual(evaluate(false,1,25),detailRows.slice(0,25));assert.deepEqual(evaluate(false,3,25),detailRows.slice(50));assert.deepEqual(evaluate(true,1,25),detailRows);
 assert.match(part,/visibleDetailRows.map/);assert.match(part,/setDetailPage\(1\),\[selected,reverse,pricePageSize\]/);
});
test('reports generate on open and retain source-access and manual refresh gates',()=>{
 const main=read('src/main.jsx');const part=main.slice(main.indexOf('function LiveReportPage('),main.indexOf('function LegacyLiveReportPage('));
 assert.match(part,/\[generated,setGenerated\]=useState\(true\)/);assert.match(part,/\[generation,setGeneration\]=useState\(1\)/);
 const expression=part.match(/const rows=(.*?);/)[1];let calls=0;
 const evaluate=(generated,canCalculate)=>Array.from(runInNewContext(expression,{auditReport:false,auditRows:[],generated,canCalculate,reportRowsFromDatabase:()=>{calls++;return [['real']];},visibleReportRows:x=>x,reportKey:'report',config:{columns:[]},values:{},canAdminAccess:()=>true,access:{}}));
 assert.deepEqual(evaluate(true,true),[['real']]);assert.equal(calls,1);assert.deepEqual(evaluate(true,false),[]);assert.equal(calls,1);
 assert.match(part,/onClick=\{generate\}/);assert.match(part,/!canCalculate\|\|!generated\|\|loadingAudit/);
});
test('required-field links enter editable sections and expose explicit date suggestions',()=>{
 const workspace=read('src/process-workspace.jsx');assert.match(workspace,/openRequiredField\('Assignment'\)/);assert.match(workspace,/openRequiredField\('Details',title==='Sales Invoice'\?'Due Date':'Invoice Due Date'\)/);
 assert.match(workspace,/Use document date \+ 30 days/);assert.match(workspace,/Next responsible user \* is required/);assert.match(workspace,/No Master Route Card No selected/);assert.match(read('src/responsible-user-select.jsx'),/aria-required=\{required\|\|undefined\}/);
});
test('all scoped source changes parse as JavaScript or JSX',()=>{
 for(const name of ['src/main.jsx','src/process-workspace.jsx','src/process-fetch-ui.jsx','src/process-store.js','src/process-fetch.js','src/backend/cloud-store.js','src/process-rules.js','src/responsible-user-select.jsx']){
  const result=ts.transpileModule(read(name),{fileName:name,compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
  assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).map(d=>d.messageText),[],name);
 }
});
