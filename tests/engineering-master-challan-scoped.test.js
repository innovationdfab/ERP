import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import {schemas} from '../src/process-schema.js';
import {routeOperationsIssue,bomMasterIssue} from '../src/engineering-master-readiness.js';
import {explodePurchaseIndent} from '../src/purchase-indent-bom.js';
import {partyMasterOptions} from '../src/party-master.js';
import {recordVisibleUnderFlags} from '../src/test-record-isolation.js';
import {setCloudAccessToken,writeCloudValue} from '../src/backend/cloud-store.js';
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const main=read('src/main.jsx'),workspace=read('src/process-workspace.jsx');
const products=[['FG-1','Assembly','FINISHED GOOD','','NOS'],['RM-1','Plate','RAW MATERIAL','','KG']];
test('empty route masters cannot be approved or loaded; valid saved operations retain their order',()=>{
 assert.match(routeOperationsIssue(undefined),/operation/i);
 assert.match(routeOperationsIssue([]),/operation/i);
 assert.match(routeOperationsIssue([{process:'',setup:'0',cycle:'0'}]),/process/);
 assert.match(routeOperationsIssue([{process:'Machining',setup:'-1',cycle:'3'}]),/times/);
 const ops=[{process:'Cutting',setup:'5',cycle:'2'},{process:'Machining',setup:'10',cycle:'4'}];
 assert.equal(routeOperationsIssue(ops),'');assert.deepEqual(ops.map(o=>o.process),['Cutting','Machining']);
 assert.match(main,/approvalIssue=\{r=>routeApprovalIssue\(details\[r\[0\]\]\?\.lines\)\}/);
 assert.match(workspace,/loadRouteMasterOperations\(doc,routeMasterRows,routeMasterDetails\)/);
 assert.match(read('src/route-operation-editor.js'),/routeOperationsIssue\(lines.map/);
});
test('BOM approval requires real RM components and allows verified scrap quantities',()=>{
 const form={product:'FG-1',qty:'1'},lines=[{code:'RM-1',qty:'3',uom:'KG',scrapPercent:'5'}];
 assert.equal(bomMasterIssue(form,lines,products),'');
 assert.match(bomMasterIssue(form,[],products),/components/);
 assert.match(bomMasterIssue(form,[{...lines[0],code:'FG-1'}],products),/own raw material/);
 assert.match(bomMasterIssue(form,[{...lines[0],code:'MISSING'}],products),/existing/);
 assert.match(bomMasterIssue(form,[{...lines[0],scrapPercent:'101'}],products),/scrap/);
 const expanded=explodePurchaseIndent([{code:'FG-1',description:'Assembly',quantity:'2'}],[['BOM-1','FG-1','',1,'R01','ACTIVE']],{'BOM-1':{form,lines}},products);
 assert.equal(expanded.lines[0].code,'RM-1');assert.ok(Math.abs(Number(expanded.lines[0].quantity)-6.3)<1e-10);
 assert.match(main,/'Scrap %','Remarks'/);
});
test('Delivery Challan uses existing customer master without changing supplier documents',()=>{
 assert.equal(schemas['Delivery Challan'].party,'Customer');assert.equal(schemas['Purchase Orders'].party,'Vendor');
 assert.match(read('src/reference-forms.js'),/'Delivery Challan':\['Customer'/);
 setCloudAccessToken('unit-challan-master');
 try{
  writeCloudValue('dfab-erp-customers-v2',[['C-1','Approved Customer']]);
  writeCloudValue('dfab-erp-vendors-v2',[['V-1','Supplier']]);
  assert.deepEqual(partyMasterOptions(schemas['Delivery Challan'].party),['Approved Customer']);
  assert.deepEqual(partyMasterOptions(schemas['Purchase Orders'].party),['Supplier']);
 }finally{setCloudAccessToken('');}
});
test('archiving released tests uses the protected flag path, not a deletion bypass',()=>{
 assert.match(workspace,/access\?\.is_admin&&doc.number&&<button[^>]*[\s\S]*?ARCHIVE TEST \$\{doc.number\}/);
 assert.match(workspace,/updateTestRecord\(`dfab-process-\$\{doc.module\}::\$\{doc.number\}`,\{is_test:true,archived:true\}\)/);
 const doc={number:'WO-TEST',status:'RELEASED'};
 assert.equal(recordVisibleUnderFlags('dfab-process-Work Order',doc,{'dfab-process-Work Order::WO-TEST':{is_test:true,archived:true}},true),false);
 assert.equal(doc.status,'RELEASED');
});
test('customer and vendor registers open All, and reports explain the Generate requirement',()=>{
 const page=main.slice(main.indexOf('function CustomerPage('),main.indexOf('function VendorPage('));
 assert.match(page,/\[statusFilter,setStatusFilter\]=useState\('ALL'\)/);
 assert.match(main,/press Generate Report to display records/);
});
test('price list slices only the vendor/customer browser and keeps full search source',()=>{
 const expression=main.match(/const visiblePriceItems=(.*?);/)[1],filtered=Array.from({length:67},(_,i)=>i);
 const get=(process,activePricePage,pricePageSize)=>Array.from(runInNewContext(expression,{process,activePricePage,pricePageSize,filtered}));
 assert.deepEqual(get(false,1,25),filtered.slice(0,25));assert.deepEqual(get(false,3,25),filtered.slice(50));
 assert.deepEqual(get(true,1,25),filtered);
 assert.match(main,/const selectedItem=source.find/);
});
test('Task target date is marked and edits synchronize the existing assignment header',()=>{
 assert.match(workspace,/<Field label="Task target date" required type="date" value=\{doc.assignment.due\} onChange=\{v=>patchHeader\('Target Date',v\)\}/);
 assert.match(workspace,/key==='Target Date'\?\{assignment:\{\.\.\.v.assignment,due:value\}\}/);
 for(const [file,source] of [['main.jsx',main],['process-workspace.jsx',workspace]]){
  const parsed=ts.createSourceFile(file,source,ts.ScriptTarget.ES2022,true,ts.ScriptKind.JSX);assert.equal(parsed.parseDiagnostics.length,0);
 }
});
