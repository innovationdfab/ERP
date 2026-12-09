import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import {routeApprovalIssue,routeOperationsIssue} from '../src/engineering-master-readiness.js';
import {schemas} from '../src/process-schema.js';
import {validateDocument} from '../src/process-rules.js';
import {resolveLineHsn} from '../src/process-fetch.js';
const read=file=>readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const main=read('src/main.jsx');
const page=(name,next)=>main.slice(main.indexOf(`function ${name}(`),main.indexOf(`function ${next}(`));

test('route approval requires verified work centre and explicit times while historical loading stays compatible',()=>{
 const line={process:'Verified process',workCenter:'Verified work centre',setup:'0',cycle:'15'};
 assert.equal(routeApprovalIssue([line]),'');
 assert.match(routeApprovalIssue([{...line,workCenter:' '}]),/work centre/);
 assert.match(routeApprovalIssue([{...line,setup:''}]),/times/);
 assert.match(routeApprovalIssue([{...line,cycle:''}]),/times/);
 assert.match(routeApprovalIssue([]),/operation/);
 assert.equal(routeOperationsIssue([{process:'Legacy',setup:'0',cycle:'0'}]),'');
 const route=page('RouteCardMasterPage','EditableLines');
 assert.match(route,/status==='DRAFT'\?'':routeApprovalIssue\(lines\)/);
 assert.match(route,/requiredKeys=\{\['process','workCenter','setup','cycle'\]\}/);
 assert.match(route,/setup:'',cycle:''/);
 assert.match(route,/masterSave\.save\(row,\{form,lines\},editing\)/);
});
test('Challan asks for a customer, never a vendor; purchasing requirements remain unchanged',()=>{
 assert.equal(schemas['Delivery Challan'].party,'Customer');
 assert.equal(schemas['Purchase Orders'].party,'Vendor');
 const draft={module:'Delivery Challan',party:'',date:'2026-12-09'};
 assert.match(validateDocument(draft,{draft:true}),/Select the customer from Masters/);
 assert.match(read('src/process-workspace.jsx'),/label=\{title==='Delivery Challan'\?'Customer':schema.party\} required=\{\['Delivery Challan','Purchase Orders'\]\.includes\(title\)\}/);
 assert.match(read('src/reference-forms.js'),/'Delivery Challan':\['Customer'/);
});
test('responsible user and target date have visible required markers in shared and reference forms',()=>{
 assert.match(read('src/responsible-user-select.jsx'),/className=\{required\?'transaction-required':undefined\}/);
 assert.match(read('src/reference-form-controls.jsx'),/field.required\|\|label==='Target Date'\|\|label==='Task target date'/);
 assert.match(read('src/process-workspace.jsx'),/<Field label="Task target date" required/);
 assert.match(read('src/premium-forms.css'),/\.transaction-required::after/);
});
test('unselected party price browsers skip expensive price record computation, with existing paging preserved',()=>{
 const p=main.slice(main.indexOf('function PriceListPage('),main.indexOf('\nfunction ',main.indexOf('function PriceListPage(')+10));
 const expr=p.match(/const detailRows=useMemo\(\(\)=>(.*?),\[mode,/)[1];let calls=0;
 const evaluate=(process,selectedItem)=>Array.from(runInNewContext(expr,{process,selectedItem,mode:'vendor',selectedField:process?'process':'product',selected:'PRD-1',exportCloudSnapshot:()=>{calls++;return{};},readPriceRecords:()=>['price'],products:[],parties:[]}));
 assert.deepEqual(evaluate(false,undefined),[]);assert.equal(calls,0);
 assert.deepEqual(evaluate(false,['PRD-1']),['price']);assert.equal(calls,1);
 assert.deepEqual(evaluate(true,undefined),[]);assert.equal(calls,1);
 assert.deepEqual(evaluate(true,['PRD-1']),['price']);assert.equal(calls,2);
 assert.match(p,/visiblePriceItems=process\?filtered:filtered.slice/);
 assert.match(p,/const priceFields=form\?\[/);
});
test('reports explain generation and do not calculate unrequested report rows',()=>{
 const p=page('LiveReportPage','LegacyLiveReportPage');
 assert.match(p,/press Generate Report to display records/);
 const expr=p.match(/const rows=(.*?);/)[1];let calls=0;
 const evaluate=(generated,canCalculate)=>Array.from(runInNewContext(expr,{auditReport:false,auditRows:[],generated,canCalculate,reportRowsFromDatabase:()=>{calls++;return[['real']];},visibleReportRows:x=>x,reportKey:'report',config:{columns:[]},values:{},canAdminAccess:()=>true,access:{}}));
 assert.deepEqual(evaluate(false,true),[]);assert.equal(calls,0);
 assert.deepEqual(evaluate(true,false),[]);assert.equal(calls,0);
 assert.equal(evaluate(true,true).length,1);assert.equal(calls,1);
});
test('missing HSN filter uses the same lookup as invoicing, without inventing values',()=>{
 const products=[['A','Casing'],['B','Plate'],['C','Fastener'],['D','Seal']];
 const details={A:{hsn:'73089090'},B:{hsn:'-'},C:{form:{hsnCode:'7318'}},D:{}};
 const expr=page('ProductListPage','ProductionBomPage').match(/const missingHsnCodes=useMemo\(\(\)=>(.*?),\[rows,details\]\);/)[1];
 const missing=Array.from(runInNewContext(expr,{rows:products,details,resolveLineHsn}));
 assert.deepEqual(missing,['B','D']);assert.equal(details.B.hsn,'-');
 assert.match(main,/Missing HSN only/);assert.match(main,/setTab\(r&&missingHsnOnly\?'Taxation details':'Store details'\)/);
});
test('changed JavaScript and JSX parse without errors',()=>{
 for(const name of ['main.jsx','process-workspace.jsx','responsible-user-select.jsx','reference-form-controls.jsx','engineering-master-readiness.js','process-rules.js']){
  const file=ts.createSourceFile(name,read(`src/${name}`),ts.ScriptTarget.ES2022,true,name.endsWith('jsx')?ts.ScriptKind.JSX:ts.ScriptKind.JS);
  assert.equal(file.parseDiagnostics.length,0,name);
 }
});
