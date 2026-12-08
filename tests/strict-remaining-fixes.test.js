import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyFetch,fillProductLineDetails} from '../src/process-fetch.js';
import {validateDocument} from '../src/process-rules.js';
import {explodePurchaseIndent} from '../src/purchase-indent-bom.js';
import {findExistingJobWorkOrder} from '../src/process-store.js';
import {isConfirmedQaRecord,visibleReportRows} from '../src/test-record-isolation.js';
const src=name=>readFileSync(new URL(`../src/${name}`,import.meta.url),'utf8');
const line={id:'l1',code:'PRD-00081',description:'Turbine Casing',quantity:'2',rate:'100',discount:'0',cgst:'9',sgst:'9',igst:'0',uom:'NOS',hsn:'73089090'};
const assignment={user:'EMP-1',department:'Accounts',due:'2027-01-07'};
const challan={module:'Delivery Challan',number:'DC/26-27/00002',flow:'manufacturing',status:'APPROVED',date:'2026-12-08',party:'Acme',header:{'Invoice Due Date':'2027-01-07'},lines:[line],assignment,references:{'Sales Orders':'SO/26-27/00003'},history:[]};

test('approved DC must save a real due date and invoice inherits its date and commercial values',()=>{
 const without={...challan,header:{}};
 assert.match(validateDocument(without),/Invoice Due Date.*required/);
 const invoice={module:'Sales Invoice',status:'DRAFT',flow:'manufacturing',date:'2026-12-08',party:'',number:'',header:{'Credit Days':'0','Due Date':'2026-12-08','Currency Type':'INR'},lines:[],charges:[],assignment};
 const fetched=applyFetch(invoice,challan,{l1:'2'},[challan]);
 assert.equal(fetched.header['Due Date'],'2027-01-07');
 assert.equal(fetched.header['Credit Days'],'30');
 assert.equal(fetched.lines[0].hsn,'73089090');
 assert.equal(fetched.lines[0].quantity,'2');
 assert.equal(fetched.total,236);
 assert.match(src('process-store.js'),/targetDoc\.header=\{\.\.\.targetDoc\.header,'Due Date':due/);
});

test('product master fills absent HSN, UOM and tax but does not overwrite specified rates',()=>{
 const master=[['PRD-00081','Turbine Casing','Finished Good','Fabrication','KGS']];
 const details={'PRD-00081':{hsn:'73089090',gst:12}};
 const input={code:'PRD-00081',description:'Turbine Casing',quantity:'2',rate:'100'};
 assert.deepEqual((({hsn,uom,cgst,sgst,igst})=>({hsn,uom,cgst,sgst,igst}))(fillProductLineDetails(input,master,details)),{hsn:'73089090',uom:'KGS',cgst:'6',sgst:'6',igst:'0'});
 assert.equal(fillProductLineDetails({...input,hsn:'manual',cgst:'9',sgst:'9',igst:'0'},master,details).hsn,'manual');
 assert.equal(fillProductLineDetails({...input,cgst:'9',sgst:'9',igst:'0'},master,details).cgst,'9');
 const salesInvoice={module:'Sales Invoice',date:'2026-12-08',party:'Acme',assignment,header:{'Credit Days':'30','Due Date':'2027-01-07'},lines:[{...line,hsn:''}],charges:[],adjustment:'0'};
 assert.match(validateDocument(salesInvoice),/HSN code is required/);
});

test('purchase indent explodes approved BOM with component-specific scrap, no finished lines',()=>{
 const bom=[['BOM-1','PRD-00081','',1,'R1','APPROVED']];
 const details={'BOM-1':{form:{product:'PRD-00081',qty:1},lines:[{code:'RM-SS',description:'Steel Plate',qty:3,uom:'KGS',scrapPercent:10}]}};
 const result=explodePurchaseIndent([line],bom,details,[]);
 assert.equal(result.lines.length,1);
 assert.equal(result.lines[0].code,'RM-SS');
 assert.ok(Math.abs(Number(result.lines[0].quantity)-6.6)<1e-8);
 assert.equal(explodePurchaseIndent([line],[],{},[]).unmatched.length,1);
 assert.throws(()=>explodePurchaseIndent([line],bom,{'BOM-1':{...details['BOM-1'],lines:[{code:'RM-SS',qty:3,scrapPercent:-1}]}},[]),/scrap percentage/);
});

test('QC trace finds original upstream work order and cannot manufacture a second job',()=>{
 const wo={module:'Work Order',number:'WK/26-27/00003',status:'RELEASED',source:{module:'Sales Orders',number:'SO/26-27/00003'}};
 const indent={module:'Purchase Indents',number:'PI/26-27/00001',source:{module:'Work Order',number:wo.number}};
 const po={module:'Purchase Orders',number:'PO/26-27/00004',source:{module:indent.module,number:indent.number}};
 const grn={module:'GRN',number:'GRN/26-27/00003',source:{module:po.module,number:po.number}};
 const qc={module:'Inward QC',number:'IQC/26-27/00003',source:{module:grn.module,number:grn.number}};
 assert.deepEqual(findExistingJobWorkOrder(qc,[wo,indent,po,grn,qc]).map(doc=>doc.number),[wo.number]);
 assert.match(src('process-store.js'),/Linked QC Reference/);
});

test('confirmed test work order and report cells are hidden by default without deleting rows',()=>{
 assert.equal(isConfirmedQaRecord('dfab-process-Work Order',{number:'WK/26-27/00001'}),true);
 assert.equal(isConfirmedQaRecord('dfab-process-Work Order',{number:'WK/26-27/00003'}),false);
 const rows=[['WK/26-27/00001','QA TEST CUSTOMER - DO NOT PROCESS'],['WK/26-27/00003','Real customer']];
 assert.deepEqual(visibleReportRows(rows),[rows[1]]);
});

test('transient session restore shows retry instead of dropping authenticated state',()=>{
 const main=src('main.jsx');
 assert.match(main,/failedTransient=!definitivelyInvalid/);
 assert.match(main,/if\(!failedTransient\)setSessionChecking\(false\)/);
 assert.match(main,/Retry connection/);
 assert.match(main,/Use sign-in screen/);
 assert.match(main,/const definitivelyInvalid=error\?\.status===401\|\|error\?\.status===403/);
});
