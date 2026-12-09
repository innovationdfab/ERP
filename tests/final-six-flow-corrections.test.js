import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {datePlusDays,resolveLineHsn,applyFetch,validateFetchedDocument} from '../src/process-fetch.js';
import {freshDocument,findExistingJobWorkOrder,orphanedSourceLinks,rawDownstreamDrafts} from '../src/process-store.js';
import {explodePurchaseIndent} from '../src/purchase-indent-bom.js';
const text=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const product=(id,code='CASING',description='Turbine Casing')=>({id,code,description,quantity:'2',rate:'200',uom:'NOS',cgst:'0',sgst:'0',igst:'0',hsn:''});
test('direct sales-order invoice defaults to 30 days; a challan missing its saved due date must not invent one',()=>{
 const line=product('p1');
 const dc={module:'Delivery Challan',number:'DC/26/1',date:'2026-12-08',party:'Vendor',status:'RELEASED',flow:'manufacturing',lines:[line],header:{},references:{}};
 const invoice=freshDocument('Sales Invoice');invoice.date='2026-12-08';
 const direct={...dc,module:'Sales Orders',number:'SO/26/1'};
 const result=applyFetch(invoice,direct,{p1:'2'},[direct]);
 assert.equal(applyFetch(invoice,dc,{p1:'2'},[dc]).header['Due Date'],'');
 assert.equal(result.header['Due Date'],'2027-01-07');
 assert.equal(result.header['Credit Days'],'30');
});
test('explicit Delivery Challan invoice date is inherited without changing commercial quantities',()=>{
 const line=product('p1');const dc={module:'Delivery Challan',number:'DC/2',date:'2026-12-08',party:'Vendor',status:'RELEASED',flow:'manufacturing',lines:[line],header:{'Invoice Due Date':'2027-02-05'},references:{}};
 const invoice=freshDocument('Sales Invoice');invoice.date='2026-12-08';
 const result=applyFetch(invoice,dc,{p1:'2'},[dc]);
 assert.equal(result.header['Due Date'],'2027-02-05');assert.equal(result.header['Credit Days'],'59');assert.equal(Number(result.lines[0].quantity),2);
});
test('HSN inherits from product master only when line is blank',()=>{
 const products=[['CASING','Turbine Casing']];const details={CASING:{hsn:'73089090'}};
 assert.equal(resolveLineHsn({code:'CASING',hsn:''},products,details),'73089090');
 assert.equal(resolveLineHsn({code:'CASING',hsn:'99999999'},products,details),'99999999');
 assert.equal(resolveLineHsn({code:'UNKNOWN',hsn:''},products,details),'');
});
test('production BOM becomes raw material indent rather than ordered finished part',()=>{
 const source=[product('s')];const bom=[['BOM/1','CASING','-',1,'R01','APPROVED']];
 const details={'BOM/1':{form:{product:'CASING',qty:'1'},lines:[{code:'RM01',description:'Stainless sheet',qty:'4',uom:'KG'}]}};
 const {lines,unmatched}=explodePurchaseIndent(source,bom,details,[['CASING','Turbine Casing','','','NOS'],['RM01','Stainless sheet','Raw Material','','KG']]);
 assert.equal(unmatched.length,0);assert.equal(lines.length,1);
 assert.equal(lines[0].code,'RM01');assert.equal(Number(lines[0].quantity),8);
 assert.notEqual(lines[0].code,'CASING');
});
test('no approved BOM never copies finished item to procurement',()=>{
 const {lines,unmatched}=explodePurchaseIndent([product('s')],[],{},[]);
 assert.equal(lines.length,0);assert.equal(unmatched.length,1);
});
test('already saved finished-good indent cannot be submitted as raw material',()=>{
 const src={module:'Sales Orders',number:'SO/1',lines:[product('p1')],status:'RELEASED'};
 const indent={module:'Purchase Indents',source:{module:'Sales Orders',number:'SO/1'},fetch:{indentMaterialMode:'bom-or-manual'},lines:[{...product('r1'),sourceLineId:'p1'}]};
 assert.match(validateFetchedDocument(indent,[src]),/finished item/i);
});
test('QC handoff finds upstream original work order, never a new duplicate',()=>{
 const wo={module:'Work Order',number:'WK/26-27/00003',status:'RELEASED',source:{module:'Sales Orders',number:'SO/3'}};
 const op={module:'Production Output',number:'OP/3',source:{module:'Work Order',number:wo.number}};
 const qc={module:'Outward QC',number:'OQ/3',source:{module:'Production Output',number:op.number}};
 assert.deepEqual(findExistingJobWorkOrder(qc,[wo,op,qc]).map(r=>r.number),[wo.number]);
});
test('QC fed by purchase/GRN lineage reuses existing SO work order',()=>{
 const so={module:'Sales Orders',number:'SO/26-27/00003'};
 const wo={module:'Work Order',number:'WK/26-27/00003',status:'RELEASED',source:{module:'Sales Orders',number:so.number}};
 const indent={module:'Purchase Indents',number:'PI/3',source:{module:'Sales Orders',number:so.number}};
 const po={module:'Purchase Orders',number:'PO/3',source:{module:'Purchase Indents',number:indent.number}};
 const grn={module:'GRN',number:'GRN/3',source:{module:'Purchase Orders',number:po.number}};
 const iqc={module:'Inward QC',number:'IQC/3',source:{module:'GRN',number:grn.number}};
 assert.deepEqual(findExistingJobWorkOrder(iqc,[so,wo,indent,po,grn,iqc]).map(r=>r.number),[wo.number]);
});
test('orphan cleanup never classifies an existing hidden QA draft as missing',()=>{
 const source={module:'Work Order',number:'WK/2'};
 const link={from:'Work Order',reference:'WK/2',to:'Material Request',created:'MR/2'};
 const draft={module:'Material Request',number:'MR/2',status:'DRAFT',source:{module:'Work Order',number:'WK/2'}};
 const snapshot={'dfab-workflow-links-v1':[link], 'dfab-process-Material Request':{'MR/2':draft}};
 assert.equal(orphanedSourceLinks(source,snapshot).length,0);
 assert.deepEqual(rawDownstreamDrafts(source,snapshot),[draft]);
 delete snapshot['dfab-process-Material Request']['MR/2'];
 assert.equal(orphanedSourceLinks(source,snapshot).length,1);
});
test('slow session restore preserves saved auth and offers explicit retry',()=>{
 const src=text('src/main.jsx');
 assert.match(src,/setRestoreDelayed\(true\)/);
 assert.match(src,/Retry connection/);
 assert.match(src,/const definitivelyInvalid=error\?\.status===401\|\|error\?\.status===403;/);
 assert.doesNotMatch(src,/setSessionChecking\(false\);setAuthLoading\(false\);\s*setLampOn/);
});
test('invoice HSN and recovery controls are represented in document UI',()=>{
 assert.match(text('src/process-workspace.jsx'),/Invoice Due Date/);
 assert.match(text('src/process-workspace.jsx'),/Clean orphaned links/);
 assert.match(text('src/process-workspace.jsx'),/Release hidden draft reservation/);
 assert.match(text('src/process-print.jsx'),/sourceLineHsn\(line\)/);
});
