import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {setCloudAccessToken,writeCloudValue,exportCloudSnapshot} from '../src/backend/cloud-store.js';
import {freshDocument,saveProcessDocument,forwardProcessDocument,processDocuments,takePendingOpen,snapshotForEdit} from '../src/process-store.js';
import {validateDocument} from '../src/process-rules.js';
import {matchingGrnQc,legacyGrnGuidance,purchaseOrderLineIssue} from '../src/procurement-readiness.js';
import {canonicalErpPage,defaultReportSettings,mergeReportSettings} from '../src/report-catalog.js';
import {readPriceRecords,priceStorageKey} from '../src/price-records.js';
import {restoredSeedData} from '../src/restored-seed-data.js';
const read=name=>readFileSync(new URL(`../${name}`,import.meta.url),'utf8');
const configs={'Purchase Orders':{columns:['PO No','Vendor','PO Date','Amount','Delivery Date','Status']},GRN:{columns:['GRN No','PO No','Vendor','Item','Received Qty','QC Status']},'Inward QC':{columns:['QC No','GRN No','Item','Qty','Inspector','Status']}};
const line={id:'line-1',code:'P1',description:'Steel',quantity:'2',uom:'KG',rate:'20',hsn:'721933',discount:'0',cgst:'9',sgst:'9',igst:'0'};
const po=()=>({...freshDocument('Purchase Orders'),date:'2026-12-09',party:'Master Vendor',lines:[line],assignment:{user:'USER-1',department:'Stores',due:'2026-12-10'}});
function setup(){setCloudAccessToken('');setCloudAccessToken('fr24-fixture');writeCloudValue('dfab-erp-vendors-v2',[['V1','Master Vendor']]);}
function cleanup(){setCloudAccessToken('');}

test('manual PO save rejects empty items, fake vendor, missing HSN and dash placeholder before any database write, including existing PO edits',async()=>{
 setup();try{
  const before=structuredClone(exportCloudSnapshot());
  for(const number of ['', 'PO/26-27/00001']){
   const d={...po(),number};
   for(const [bad,reason] of [[{...d,lines:[]},/at least one product line/],[{...d,party:'Unregistered Supplier'},/existing vendor from Masters/],[{...d,lines:[{...line,hsn:''}]},/Line 1: HSN/],[{...d,lines:[{...line,hsn:'-'}]},/Line 1: HSN/],[{...d,lines:[{...line,quantity:'0'}]},/quantity/]]){
    await assert.rejects(saveProcessDocument(bad,configs,snapshotForEdit()),reason);
   }
  }
  assert.deepEqual(exportCloudSnapshot(),before);
  assert.equal(validateDocument(po(),{draft:true}),'');assert.equal(validateDocument(po()),'');
 }finally{cleanup();}
});
test('automatic PO handoff opens an unnumbered editor even if a vendor and item lines are already available',async()=>{
 setup();try{
  const indent={...freshDocument('Purchase Indents'),number:'PI/26-27/00001',date:'2026-12-09',status:'APPROVED',party:'Master Vendor',lines:[line]};
  const before=structuredClone(exportCloudSnapshot());const target=await forwardProcessDocument(indent,'Purchase Orders',configs);
  assert.equal(target.number,'');assert.equal(target.party,'Master Vendor');assert.equal(target.lines[0].hsn,line.hsn);assert.equal(takePendingOpen('Purchase Orders').document.source.number,indent.number);assert.deepEqual(exportCloudSnapshot(),before);
 }finally{cleanup();}
});
test('existing valid PO with missing HSN or invalid vendor cannot create a new GRN from the handoff',async()=>{
 setup();try{
  const source={...po(),number:'PO/26-27/00001',status:'APPROVED'};
  await assert.rejects(forwardProcessDocument({...source,party:'unknown'},'GRN',configs),/existing vendor/);
  await assert.rejects(forwardProcessDocument({...source,lines:[{...line,hsn:''}]},'GRN',configs),/HSN/);
 }finally{cleanup();}
});
test('the actual bundled GRN/26/0811 reopens IQC/26/0512 without allocating a number or changing source data',async()=>{
 setup();try{
  for(const key of ['dfab-erp-GRN','dfab-erp-Inward QC'])writeCloudValue(key,restoredSeedData[key]);
  const grn=processDocuments('GRN',configs).find(d=>d.number==='GRN/26/0811');assert.ok(grn.legacy);assert.equal(grn.status,'AWAITING QC');
  const before=structuredClone(exportCloudSnapshot()),qc=await forwardProcessDocument(grn,'Inward QC',configs);
  assert.equal(qc.number,'IQC/26/0512');assert.deepEqual(takePendingOpen('Inward QC'),{module:'Inward QC',number:qc.number});assert.deepEqual(exportCloudSnapshot(),before);
 }finally{cleanup();}
});
test('legacy QC links match exact document identity, reject ambiguous matches and respect hidden reservations',async()=>{
 setup();try{
  const grn={...freshDocument('GRN'),number:'GRN/OLD',legacy:true,header:{'PO No':'PO/ORIGINAL'}};
  const q={...freshDocument('Inward QC'),number:'IQC/1',header:{'GRN No':grn.number}};
  assert.equal(matchingGrnQc(grn,[q,{...q,number:'wrong',source:{module:'GRN',number:'GRN/OTHER'}},{...q,number:'other',header:{'GRN No':'GRN/OLD2'}},{...q,number:'rejected',status:'REJECTED'}]).length,1);
  await assert.rejects(forwardProcessDocument(grn,'Inward QC',configs),/PO\/ORIGINAL.*Fetch the correct released PO/);assert.match(legacyGrnGuidance(grn),/without duplicating stock/);
  writeCloudValue('dfab-process-Inward QC',{[q.number]:{...q,archived:true}});await assert.rejects(forwardProcessDocument(grn,'Inward QC',configs),/archived or hidden/);
  writeCloudValue('dfab-process-Inward QC',{[q.number]:q,'IQC/2':{...q,number:'IQC/2'}});await assert.rejects(forwardProcessDocument(grn,'Inward QC',configs),/Multiple existing Inward QC/);
 }finally{cleanup();}
});
test('report defaults derive only from real definitions and preserve custom settings and explicit status overrides',()=>{
 const defaults=defaultReportSettings({'GRN Register':{},'Sales Register':{}},[{label:'Purchase Reports',children:[['GRN Register',null]]},{label:'Sales Reports',children:[{label:'Sales Register',page:'Sales Register'}]}]);
 assert.equal(defaults.length,2);assert.equal(defaults[0].module,'Purchase Reports');assert.equal(defaults[1].reportKey,'Sales Register');
 assert.deepEqual(mergeReportSettings(defaults,[]),defaults);
 const saved=[{name:'GRN Register',code:'GRN-CUSTOM',status:'INACTIVE'},{name:'Custom Report',code:'C1'}];
 const merged=mergeReportSettings(defaults,saved);assert.equal(merged.length,3);assert.equal(merged[0].code,'GRN-CUSTOM');assert.equal(merged[0].status,'INACTIVE');assert.equal(merged[0].reportKey,'GRN Register');assert.equal(merged[2],saved[1]);
 assert.equal(mergeReportSettings(defaults,merged).length,3);assert.equal(saved[0].reportKey,undefined);
});
test('obsolete module routes resolve to canonical pages and search uses the same resolution',()=>{
 for(const [old,canonical] of [['Goods Receipt Note','GRN'],['Work Orders','Work Order'],['Report','Reports'],['Purchase Order','Purchase Orders'],['Sales Invoice','Sales Invoice']])assert.equal(canonicalErpPage(old),canonical);
 const ui=read('src/main.jsx');assert.match(ui,/return resolvePage\(admin\[path\]/);assert.match(ui,/setActivePage\(resolvePage\(admin\[path\]/);assert.match(ui,/page:resolvePage\(record.page\)/);
 assert.match(ui,/defaultReportSettings\(liveReportConfigs/);assert.match(ui,/mergeReportSettings\(initialRows,readStored\(storageKey,\[\]\)\)/);assert.match(ui,/goToPage\(row.reportKey\)/);
});
test('price lookup returns only the selected product or party from new and legacy history, with no change to full reports',()=>{
 for(const mode of ['vendor','customer']){
  const products=[['P1'],['P2']],parties=[['V1'],['V2']],saved=[{code:'A',party:'V1',product:'P1'},{code:'B',party:'V2',product:'P2'}];
  const snapshot={[priceStorageKey(mode)]:saved,[`dfab-live-${mode}-prices-P1`]:[['V2','KG','5','2026-12-09','','ACTIVE']],[`dfab-live-${mode}-prices-V1`]:[['P2','Steel','KG','8','2026-12-09','ACTIVE']]};
  assert.equal(readPriceRecords(mode,snapshot,products,parties).length,4);
  assert.equal(readPriceRecords(mode,snapshot,products,parties,{field:'product',value:'P1'}).length,2);
  assert.equal(readPriceRecords(mode,snapshot,products,parties,{field:'party',value:'V1'}).length,2);
  assert.equal(readPriceRecords(mode,snapshot,products,parties,{field:'product',value:'unknown'}).length,0);
 }
});
test('required stars and line-level HSN feedback appear in the actual transaction editor',()=>{
 const ui=read('src/process-workspace.jsx');assert.match(ui,/label="Task target date" required/);assert.match(ui,/Invoice Due Date.*required type="date"/);assert.match(ui,/\['C Number','A Number'\].includes\(label\)/);assert.match(ui,/\['Supplier Invoice No.','Supplier Invoice Dt.','PO Ref. Dt.','Work Order No'\].includes\(label\)/);assert.match(ui,/HSN required \*/);assert.match(ui,/title==='Purchase Orders'\?partyMasterOptions\('Vendor'\)/);assert.match(purchaseOrderLineIssue({...po(),lines:[]}),/at least one/);
});
test('all modified JavaScript and JSX parse without syntax errors',()=>{
 for(const name of ['src/main.jsx','src/process-workspace.jsx','src/process-store.js','src/process-rules.js','src/procurement-readiness.js','src/report-catalog.js','src/price-records.js']){
  const result=ts.transpileModule(read(name),{fileName:name,compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext},reportDiagnostics:true});assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).map(d=>d.messageText),[],name);
 }
});
