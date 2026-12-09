import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canonicalInvoiceTerms,documentInvoiceDueDate} from '../src/invoice-due-date.js';
import {applyFetch,fetchAvailability,selectProductLine} from '../src/process-fetch.js';
import {sourceReservationRows} from '../src/reservation-summary.js';
import {freshDocument,findExistingJobWorkOrder} from '../src/process-store.js';
const text=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const line={id:'a',code:'FG1',description:'Finished Part',quantity:'2',uom:'NOS',hsn:'73089090',rate:'100',cgst:'9',sgst:'9',igst:'0',discount:'0'};
const wo={module:'Work Order',number:'WK/1',status:'RELEASED',date:'2026-12-08',party:'Customer',flow:'manufacturing',header:{},lines:[line],references:{}};
test('canonical challan terms are persisted under the exact server header key, and clearing does not revive the old alias',()=>{
 const old={module:'Delivery Challan',header:{'Invoice Due Date':'07/01/2027',Other:'untouched'}};
 const normalized=canonicalInvoiceTerms(old);
 assert.deepEqual(normalized.header,{'Due Date':'2027-01-07',Other:'untouched'});
 assert.equal(documentInvoiceDueDate({...old,header:{...old.header,'Due Date':''}}),'');
 assert.equal(documentInvoiceDueDate({...old,header:{'Due Date':'2027-02-31'}}),'');
 assert.equal(old.header['Invoice Due Date'],'07/01/2027');
});
test('product selection loads nested master fields and does not retain a previous product HSN',()=>{
 const rows=[['PRD-00081','Casing','Finished Good','Metal','NOS']];
 const selected=selectProductLine({...line,hsn:'old'},'prd-00081',rows,{'PRD-00081':{form:{hsn:'73089090',gst:'12'}}});
 assert.equal(selected.hsn,'73089090');assert.equal(selected.uom,'NOS');assert.equal(selected.cgst,'6');assert.equal(selected.sgst,'6');
 assert.equal(selectProductLine(selected,'unknown',rows,{}).hsn,'');
});
test('missing BOM opens only an unsaved raw-material entry, without the finished item HSN or code',()=>{
 const draft=applyFetch(freshDocument('Purchase Indents'),wo,{a:'2'},[wo]);
 assert.equal(draft.number,'');assert.equal(draft.lines[0].code,'');assert.equal(draft.lines[0].hsn,'');assert.equal(draft.lines[0].uom,'');
 assert.match(draft.header['Indent Remarks'],/No approved BOM/);
 assert.deepEqual(draft.fetch.indentSourceQuantities,{a:2});
});
test('reservations count source allocations rather than raw material quantity and free a rejected draft',()=>{
 const child={module:'Purchase Indents',number:'PI/1',status:'DRAFT',source:{module:wo.module,number:wo.number},lines:[{...line,code:'RM1',quantity:'30'}],fetch:{indentMaterialMode:'bom-or-manual',indentSourceQuantities:{a:2}}};
 assert.equal(fetchAvailability(wo,child.module,[wo,child])[0].pending,0);
 assert.deepEqual(sourceReservationRows(wo,[child])[0],{lineId:'a',label:'FG1',stage:'Purchase Indents',ordered:2,reserved:2,consumed:0,available:0});
 assert.equal(fetchAvailability(wo,child.module,[wo,{...child,status:'REJECTED'}])[0].pending,2);
 assert.equal(fetchAvailability(wo,child.module,[wo])[0].pending,2);
});
test('QC with known sales line does not select an unrelated open order for a different line',()=>{
 const a={...wo,source:{module:'Sales Orders',number:'SO/1'},lines:[{...line,sourceLineId:'SO-a'}]};
 const b={...a,number:'WK/2',lines:[{...line,sourceLineId:'SO-b'}]};
 const so={module:'Sales Orders',number:'SO/1',lines:[{...line,id:'SO-a'},{...line,id:'SO-b'}]};
 const pi={module:'Purchase Indents',number:'PI/1',source:{module:'Sales Orders',number:'SO/1'},fetch:{indentSourceQuantities:{'SO-a':2}},lines:[]};
 const qc={module:'Inward QC',number:'IQC/1',source:{module:'Purchase Indents',number:'PI/1'}};
 assert.deepEqual(findExistingJobWorkOrder(qc,[a,b,so,pi,qc]).map(d=>d.number),['WK/1']);
});
test('guarded SQL anchors exist exactly once in both shipped base revisions; migration is atomic',()=>{
 const sql=text('supabase/migrations/20261209_scoped_invoice_bom_reservations.sql');
 const anchors=[...sql.matchAll(/old_part:=\$old\$([\s\S]*?)\$old\$;/g)].map(m=>m[1]);
 assert.equal(anchors.length,4);
 for(const path of ['supabase/ERP_PRODUCTION_FLOWS_UPDATE.sql','supabase/ERP_PRODUCTION_PROCESS_CONTROLS.sql']){
  const original=text(path);for(const anchor of anchors)assert.equal(original.split(anchor).length-1,1,path);
 }
 assert.match(sql,/BEGIN;/);assert.match(sql,/COMMIT;\s*$/);
 assert.match(sql,/erp_scoped_safe_draft_rejection/);assert.match(sql,/erp_scoped_validate_indent/);
});
