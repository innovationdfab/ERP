import {existingMailEnquiry,validMailKey} from './enquiry-mail-model.js';
import {purchaseOrderVendorIssue,purchaseOrderLineIssue,matchingGrnQc,legacyGrnGuidance} from './procurement-readiness.js';
import {documentInvoiceDueDate,canonicalInvoiceTerms} from './invoice-due-date.js';
import {visibleDocuments} from './test-record-isolation.js';
import {recoverInvoiceHeader} from './document-reconciliation.js';
import {validateStockChange} from './imantra-stock.js';
import {readStored,isoDate,todayISO} from './erp-utils.js';
import {exportCloudSnapshot,commitProcessChanges,commitNumberedProcess,nextProcessNumber} from './backend/cloud-store.js';
import {schemas,sideKey,rowKey,newLine,OWNERS,nextStages} from './process-schema.js';
import {partyMasterOptions} from './party-master.js';
import {applyFetch,fetchAvailability,validateFetchedDocument,resolveLineHsn,fillProductLineDetails,withChallanCustomer} from './process-fetch.js';
import {documentAmounts,projectRow,canForward,paymentBalance,validateDocument,validateReleaseChain} from './process-rules.js';
import {detailsFromRow} from './reference-forms.js';
let pendingOpen=null;
export function takePendingOpen(module){if(pendingOpen?.module===module){const result=pendingOpen;pendingOpen=null;return result;}return null;}
export function processDocuments(module,configs,{includeHidden=false}={}){
 const saved=readStored(sideKey(module),{}),config=configs[module];
 const docs=Object.values(saved||{});
 const rows=readStored(rowKey(module),[]);
 for(const row of rows){
  const invoice=module==='Sales Invoice',num=row[invoice?1:0];
  if(docs.some(d=>d.number===num))continue;
  const fields=invoice?['#','Invoice No','Date','Customer','Buyer PO No.','Project Name','Status','Amount']:config?.columns||[];
  const source=Object.fromEntries(fields.map((c,i)=>[c,row[i]]));
  const detail=invoice?readStored('dfab-invoice-details-v1',{})[num]:detailsFromRow(fields,row);
  const invoiceHeader=detail?.form||{};
  const mappings={dc:'DC Number',po:'Buyer PO No.',vehicle:'Vehicle No.',project:'Project Name',terms:'Terms of payment',dispatch:'Mode of Dispatch',country:'Country of Shipment/Destination',attention:'Kind Attention',scope:'Scope Of Work',currency:'Currency Type',date:'Date',dueDate:'Due Date',creditDays:'Credit Days'};
  const header={...detail?.header,...source};for(const[k,v]of Object.entries(invoiceHeader))header[mappings[k]||k]=v;
  let lines=detail?.lines;
  if(!lines&&invoice&&row[10]){try{lines=JSON.parse(row[10]);}catch{/* Retain summary-only legacy invoices. */}}
  if(!lines){const product=source.Product||source.Item||source.Material;lines=product?[{...newLine(),id:`${module}:${num}:line:0`,code:product,description:product,quantity:source.Qty||source['Received Qty']||source['Good Qty']||''}]:[];}
  lines=lines.map((l,i)=>({...newLine(),...l,id:l.id||`${module}:${num}:line:${i}`,cgst:l.cgst??String(Number(invoiceHeader.taxRate??18)/2),sgst:l.sgst??String(Number(invoiceHeader.taxRate??18)/2)}));
  docs.push({module,number:num,flow:invoiceHeader.category==='Labour Job'?'labour':'manufacturing',party:source.Customer||source.Vendor||source.Supplier||source.Prospect||'',date:isoDate(header.Date||source['PO Date']||source['Invoice Date']),series:invoiceHeader.series||schemas[module]?.series[0]||'',header,lines,charges:[],operations:[],status:String(source.Status||source['QC Status']||source.Stage||'DRAFT').toUpperCase(),assignment:{department:detail?.assignment?.department||'',user:header['Next Task Assigned to']||'',due:isoDate(header['Target Date'])||''},references:detail?.references||{},history:detail?.history||[],attachments:detail?.files||{},legacy:true,total:Number(String(source.Amount||source['Taxable Amount']||0).replace(/[^0-9.-]/g,''))||0,legacyRow:row});
 }
 const products=readStored('dfab-erp-products-v3',[]),productDetails=readStored('dfab-erp-products-details-v1',{});
 return (includeHidden?docs:visibleDocuments(module,docs)).map(d=>({...d,lines:(d.lines||[]).map(line=>line.hsn?line:{...line,hsn:resolveLineHsn(line,products,productDetails)})})).map(d=>{if(d.module!=='Sales Invoice')return d;const header=recoverInvoiceHeader(d.header,readStored('dfab-invoice-details-v1',{})[d.number]?.form);return {...d,header,date:isoDate(d.date)||isoDate(header.Date)};}).map(d=>configs[module]?.workflowOverride?{...d,workflowNext:configs[module].workflowOverride.target_page,workflowGates:configs[module].workflowOverride.gate_statuses,workflowMap:configs[module].workflowOverride.field_map}:d);
}
// Existing invoice handoffs may be reopened without allocating another number.
export function linkedChallanInvoices(doc,configs,{includeHidden=false}={}){
 if(doc?.module!=='Delivery Challan'||!doc.number)return [];
 return processDocuments('Sales Invoice',configs,{includeHidden}).filter(d=>d.status!=='REJECTED'&&(d.source?.module==='Delivery Challan'&&d.source.number===doc.number||!d.source&&(d.references?.['Delivery Challan']||d.header?.['DC Number']||d.header?.['DC No'])===doc.number));
}
/** Read the currently saved Challan, including the active workflow projection. */
export function currentChallanDocument(doc,configs){
 if(doc?.module!=='Delivery Challan'||!doc.number)return doc;
 const stored=processDocuments('Delivery Challan',configs).find(d=>d.number===doc.number);
 return withChallanCustomer(stored||doc,allTransactionDocuments(configs));
}
export function freshDocument(module,flow='manufacturing'){
 return {module,flow,defaultCurrency:module==='Sales Invoice',number:'',date:todayISO(),series:schemas[module]?.series[0]||'',party:'',status:'DRAFT',header:module==='Sales Invoice'?{'Currency Type':'INR','Credit Days':'0','Due Date':todayISO()}:{},lines:[newLine()],charges:[],operations:[],assignment:{department:OWNERS[nextStages({module,flow})[0]]||'',user:'',due:''},inspection:{inspector:'',result:'Pending',accepted:'0',rejected:'0',remarks:''},attachments:{},references:{},history:[],adjustment:'0'};
}
export function financialYear(date){const year=Number(date.slice(0,4))-(Number(date.slice(5,7))<4?1:0);return `${String(year).slice(-2)}-${String(year+1).slice(-2)}`;}
export function snapshotForEdit(){return structuredClone(exportCloudSnapshot());}
function setChange(changes,expected,snapshot,key,value){changes[key]=value;expected[key]=snapshot[key]??null;}
function addDocument(changes,expected,snapshot,doc,configs){
 // Both numbered handoffs and direct saves share this payload boundary.
 // Mirror the final invoice due date after any source-date inheritance.
 if(doc.module==='Sales Invoice')doc=canonicalInvoiceTerms(doc);
 const key=sideKey(doc.module),rowsKey=rowKey(doc.module);
 setChange(changes,expected,snapshot,key,{...(snapshot[key]||{}),[doc.number]:doc});
 const rows=snapshot[rowsKey]||[],invoice=doc.module==='Sales Invoice',idx=rows.findIndex(r=>r[invoice?1:0]===doc.number),row=projectRow(doc,configs[doc.module]?.columns||[],idx>=0?idx:rows.length);
 if(!invoice)row.push({version:1,processVersion:1,header:{...doc.header,Date:doc.date},lines:doc.lines,files:doc.attachments,assignment:doc.assignment,references:doc.references,history:doc.history,processStatus:doc.status,...(doc.is_test?{is_test:true}:{})});
 setChange(changes,expected,snapshot,rowsKey,idx>=0?rows.map((r,i)=>i===idx?row:r):[row,...rows]);
 if(invoice){
  const key='dfab-invoice-details-v1';
  const form={dueDate:doc.header['Due Date']||'',creditDays:doc.header['Credit Days']||'',date:doc.date,series:doc.series,customer:doc.party,consignee:doc.header.Consignee||'',po:doc.header['Buyer PO No.']||'',project:doc.header['Project Name']||'',dc:doc.header['DC Number']||'',currency:doc.header['Currency Type']||'INR',...doc.header};
  setChange(changes,expected,snapshot,key,{...(snapshot[key]||{}),[doc.number]:{...(snapshot[key]?.[doc.number]||{}),form:{...form,sourceOrder:doc.references?.['Sales Orders']||'',taxRate:'0'},lines:doc.lines,processVersion:1,processCharges:doc.charges,adjustment:doc.adjustment,files:doc.attachments,...documentAmounts(doc),total:doc.total}});
 }
}
export async function saveProcessDocument(input,configs,snapshot,action='save',extraDocs=[]){
 // The email import shares the ordinary atomic save path. The expected collection
 // revision prevents concurrent users from importing the same source twice.
 if(input.module==='Sales Enquiries'&&input.mailImport){
  if(!validMailKey(input.mailImport.key))throw new Error('Invalid enquiry email source. Reopen the mail review.');
  const duplicate=existingMailEnquiry(input.mailImport.key,snapshot[sideKey('Sales Enquiries')]);
  if(duplicate&&duplicate.number!==input.number)throw new Error(`This email is already linked to ${duplicate.number}. Open the existing enquiry.`);
 }
 const challanDocuments=input.module==='Delivery Challan'?allTransactionDocuments(configs):null;
 const doc=withChallanCustomer(canonicalInvoiceTerms(structuredClone(input)),challanDocuments||[]);
 if((!doc.number||doc.module==='Delivery Challan')&&schemas[doc.module]?.party&& !partyMasterOptions(schemas[doc.module].party).includes(String(doc.party||'').trim()))throw new Error(`Select an existing ${schemas[doc.module].party.toLowerCase()} from Masters. Free-text parties are not accepted.`);
 if(doc.number&&['Sales Invoice','Purchase','Service Invoice'].includes(doc.module)&&paymentsFor(doc.number,doc.module).length)throw new Error('An invoice with payment allocations cannot be edited.');
 // Commit the product-master HSN and UOM, not just a transient register projection.
 doc.lines=(doc.lines||[]).map(line=>fillProductLineDetails(line));
 if(doc.module==='Delivery Challan'&&!['DRAFT','REJECTED'].includes(doc.status)){
   // Source form and invoice creation must use the same persisted header value.
   if(!/^\d{4}-\d{2}-\d{2}$/.test(documentInvoiceDueDate(doc))||documentInvoiceDueDate(doc)<doc.date)throw new Error('Invoice Due Date on or after the Challan date is required before approval.');
 }
 const validation=validateDocument(doc,{draft:['DRAFT','REJECTED'].includes(doc.status)});if(validation)throw new Error(validation);
 const chainIssue=validateReleaseChain(doc,challanDocuments||allTransactionDocuments(configs));if(chainIssue)throw new Error(chainIssue);
 const fetchIssue=doc.status==='REJECTED'?'':validateFetchedDocument(doc,challanDocuments||allTransactionDocuments(configs));if(fetchIssue)throw new Error(fetchIssue);
 doc.header={...doc.header,'Next Task Assigned to':doc.assignment?.user||'','Target Date':doc.assignment?.due||''};
 const needsNumber=!doc.number;
 if(needsNumber)doc.number='__ERP_PENDING_NUMBER__';
 doc.total=doc.legacy&&!doc.legacyReviewed?doc.total:documentAmounts(doc).gross;
 doc.updatedAt=new Date().toISOString();
 doc.history=[...(doc.history||[]),{action,status:doc.status,at:doc.updatedAt}];if(doc.legacyReviewed){delete doc.legacy;delete doc.legacyRow;}
 const changes={},expected={};
 if(doc.fetch&&doc.source){
  // Lock both source payloads alongside the target to reject source changes
  // and concurrent reservations using the existing atomic compare-and-swap.
  for(const key of [sideKey(doc.source.module),rowKey(doc.source.module)])setChange(changes,expected,snapshot,key,snapshot[key]??null);
  const key='dfab-workflow-links-v1',links=(snapshot[key]||[]).filter(l=>!(l.to===doc.module&&l.created===doc.number));
  setChange(changes,expected,snapshot,key,[...links,{from:doc.source.module,reference:doc.source.number,to:doc.module,created:doc.number,at:doc.updatedAt}]);
 }
 if(doc.status==='PASSED'&&doc.source&&['Inward QC','Inward Quality','Outward QC'].includes(doc.module)){
  const source=allProcessDocuments(configs).find(d=>d.module===doc.source.module&&d.number===doc.source.number);
  if(source&&(['GRN','Production Output','Outsource Receipt'].includes(source.module)||source.module==='Route Cards'&&source.productionIncluded)){
   const total=source.lines.reduce((sum,l)=>sum+Number(l.quantity),0);
   const accepted=allProcessDocuments(configs).filter(d=>d.module===doc.module&&d.source?.module===source.module&&d.source?.number===source.number&&d.number!==doc.number&&d.status==='PASSED').reduce((sum,d)=>sum+Number(d.inspection?.accepted||0),0)+Number(doc.inspection?.accepted||0);
   if(accepted>=total)extraDocs.push({...source,status:'ACCEPTED'});
  }
 }
 addDocument(changes,expected,snapshot,doc,configs);for(const extra of extraDocs)addDocument(changes,expected,snapshot,extra,configs);
 for(const [key,value]of Object.entries(changes))if(key.startsWith('dfab-erp-')&&Array.isArray(value)){
  const issue=validateStockChange(key.slice(9),snapshot[key]||[],value,section=>changes[section]??snapshot[section]??[]);if(issue)throw new Error(issue);
 }
 if(needsNumber){
  const number=await commitNumberedProcess(changes,expected,doc.module,schemas[doc.module].code,financialYear(doc.date),action);
  doc.number=number;return doc.module==='Sales Invoice'?(exportCloudSnapshot()[sideKey(doc.module)]?.[number]||doc):doc;
 }
 const confirmed=await commitProcessChanges(changes,expected,action);return ['Delivery Challan','Sales Invoice'].includes(doc.module)?(confirmed?.[sideKey(doc.module)]?.[doc.number]||doc):doc;
}
const openWorkOrder=doc=>doc?.module==='Work Order'&&!['REJECTED','COMPLETED','CLOSED','CANCELLED','TERMINATED','DELIVERED'].includes(String(doc.status||'').toUpperCase());
export function findExistingJobWorkOrder(source,documents){
 const all=documents||[],trail=new Set();let ancestor=source,tracedSalesOrder='',salesLineIds=new Set();
 for(let i=0;i<64&&ancestor;i++){
  if(openWorkOrder(ancestor)&&ancestor.number)return [ancestor];
  if(ancestor.module==='Sales Orders'&&ancestor.number){tracedSalesOrder=ancestor.number;break;}
  if(ancestor.source?.module==='Sales Orders'){
   tracedSalesOrder=ancestor.source.number;
   salesLineIds=new Set(Object.keys(ancestor.fetch?.indentSourceQuantities||{}));
   if(!salesLineIds.size)for(const line of ancestor.lines||[])if(line.sourceLineId)salesLineIds.add(line.sourceLineId);
  }
  const key=`${ancestor.module}:${ancestor.number}`;if(trail.has(key))break;trail.add(key);
  ancestor=all.find(d=>d.module===ancestor.source?.module&&d.number===ancestor.source?.number);
 }
 const referencedWorkOrder=source.references?.['Work Order']||source.header?.['Work Order No.']||source.header?.['WO No'];
 const direct=all.find(d=>openWorkOrder(d)&&d.number===referencedWorkOrder);
 if(direct)return [direct];
 const reference=tracedSalesOrder||source.references?.['Sales Orders']||
  (source.root?.module==='Sales Orders'?source.root.number:'')||
  (source.source?.module==='Sales Orders'?source.source.number:'');
 if(!reference)return [];
 const candidates=all.filter(wo=>openWorkOrder(wo)&&(wo.references?.['Sales Orders']===reference||
  (wo.source?.module==='Sales Orders'&&wo.source.number===reference)||(wo.root?.module==='Sales Orders'&&wo.root.number===reference)));
 if(!salesLineIds.size)return candidates;
 return candidates.filter(wo=>{
  const ids=(wo.lines||[]).map(line=>line.sourceLineId).filter(Boolean);
  return !ids.length||ids.some(id=>salesLineIds.has(id));
 });
}
/** Save only the QC link, preserving all original work-order commercial and production fields. */
export async function linkWorkOrderQc(workOrder,qc,configs){
 const snapshot=snapshotForEdit(),original=snapshot[sideKey('Work Order')]?.[workOrder.number];
 if(!original)throw new Error('Open and reconcile the original Work Order before linking QC.');
 const qcKey=`${qc.module} · ${qc.number}`;
 if(original.references?.[qc.module]===qc.number&&original.header?.['Linked QC Reference']===qcKey)return original;
 const at=new Date().toISOString();
 const linked={...original,header:{...original.header,'Linked QC Reference':qcKey},references:{...original.references,[qc.module]:qc.number},updatedAt:at,history:[...(original.history||[]),{action:'link-qc',status:original.status,at}]};
 const changes={},expected={};addDocument(changes,expected,snapshot,linked,configs);
 for(const key of [sideKey(qc.module),rowKey(qc.module)])setChange(changes,expected,snapshot,key,snapshot[key]??null);
 await commitProcessChanges(changes,expected,'save');return linked;
}
export async function forwardProcessDocument(doc,target,configs){
 if(doc.module==='GRN'&&target==='Inward QC'){
  const matches=matchingGrnQc(doc,processDocuments(target,configs,{includeHidden:true}));
  const visible=matchingGrnQc(doc,processDocuments(target,configs));
  if(matches.length>1)throw new Error('Multiple existing Inward QC records match this GRN. Review the Inward QC register; no duplicate will be created.');
  if(matches.length===1){if(!visible.length)throw new Error('An archived or hidden Inward QC already exists for this GRN. Ask an administrator to review it.');pendingOpen={module:target,number:visible[0].number};return visible[0];}
  if(doc.legacy)throw new Error(legacyGrnGuidance(doc));
 }
 if(doc.module==='Delivery Challan'&&target==='Sales Invoice'){
  const linked=linkedChallanInvoices(doc,configs);
  if(linkedChallanInvoices(doc,configs,{includeHidden:true}).length!==linked.length)throw new Error('A hidden or archived invoice already reserves this Challan. Ask an authorized administrator to review it before creating another.');
  if(linked.length>1)throw new Error('Multiple linked invoices exist. Open the Sales Invoice register and review the existing records.');
  if(linked.length===1){pendingOpen={module:target,number:linked[0].number};return linked[0];}
 }
 if(target==='Delivery Challan'&&doc.module!=='Outward QC')throw new Error('Create a Delivery Challan from passed Outward QC. Existing Sales Order Challans can be linked to their matching QC.');
 const issue=canForward(doc,target);if(issue)throw new Error(issue);
 if(target==='Work Order'&&['Inward QC','Outward QC','Inward Quality'].includes(doc.module)){
  const existingJob=findExistingJobWorkOrder(doc,allTransactionDocuments(configs));
  if(existingJob.length>1)throw new Error(`Several Work Orders already exist for this Sales Order: ${existingJob.map(d=>d.number).join(', ')}. Choose the correct existing order.`);
  if(existingJob.length===1){
    const workOrder=existingJob[0];
    const linked=await linkWorkOrderQc(workOrder,doc,configs);
    pendingOpen={module:'Work Order',number:workOrder.number};return linked;
  }
 }

 const all=processDocuments(target,configs,{includeHidden:true}),existing=all.find(d=>d.status!=='REJECTED'&&d.source?.module===doc.module&&d.source?.number===doc.number);
 if(existing){pendingOpen={module:target,number:existing.number,edit:true};return existing;}
 if(doc.module==='Purchase Orders'&&target==='GRN'){const issue=purchaseOrderVendorIssue(doc)||purchaseOrderLineIssue({...doc,lines:(doc.lines||[]).map(line=>fillProductLineDetails(line))});if(issue)throw new Error(issue+' Reconcile the Purchase Order before receiving materials.');}
 const documents=allTransactionDocuments(configs),available=fetchAvailability(doc,target,documents);
 const selected=Object.fromEntries(available.filter(a=>a.pending>0).map(a=>[a.line.id,String(a.pending)]));
 if(!Object.keys(selected).length)throw new Error('All source items have already been assigned to this stage.');
 const targetDoc=canonicalInvoiceTerms(applyFetch(freshDocument(target,doc.flow),doc,selected,documents));if(doc.is_test)targetDoc.is_test=true;
 if(target==='Sales Invoice'){
   const due=doc.module==='Delivery Challan'?documentInvoiceDueDate(doc):targetDoc.header?.['Due Date'];
   if(doc.module==='Delivery Challan'&&!/^\d{4}-\d{2}-\d{2}$/.test(String(due||'')))throw new Error('Set and save Invoice Due Date on the Delivery Challan before continuing to Sales Invoice.');
   targetDoc.header={...targetDoc.header,'Due Date':due||targetDoc.header?.['Due Date']};
   if(!/^\d{4}-\d{2}-\d{2}$/.test(String(targetDoc.header['Due Date']||'')))throw new Error('Invoice Due Date is missing. Open the source document and save the date first.');
   if(targetDoc.lines.some(line=>!String(line.hsn||'').trim())){pendingOpen={module:target,document:targetDoc,edit:true};return targetDoc;}
 }
 // Procurement must always review the vendor, products and tax codes before numbering a PO.
 if(target==='Purchase Orders'){pendingOpen={module:target,document:targetDoc,edit:true};return targetDoc;}
 if(target==='Purchase Indents'&&['Sales Orders','Work Order'].includes(doc.module)){
  pendingOpen={module:target,document:targetDoc,edit:true};return targetDoc;
 }
 if(schemas[target]?.party&&(!targetDoc.party||target==='Delivery Challan'&&!partyMasterOptions('Customer').includes(String(targetDoc.party).trim()))){pendingOpen={module:target,document:targetDoc,edit:true};return targetDoc;}
 targetDoc.number='__ERP_PENDING_NUMBER__';
 const snapshot=snapshotForEdit(),changes={},expected={};
 for(const key of [sideKey(doc.module),rowKey(doc.module)])setChange(changes,expected,snapshot,key,snapshot[key]??null);
 addDocument(changes,expected,snapshot,targetDoc,configs);
 const linksKey='dfab-workflow-links-v1',links=snapshot[linksKey]||[];
 if(links.some(l=>l.from===doc.module&&l.reference===doc.number&&l.to===target&&snapshot[sideKey(target)]?.[l.created]?.status!=='REJECTED'))throw new Error('A linked document already exists. Open Reservations to review or clean the saved link.');
 setChange(changes,expected,snapshot,linksKey,[...links,{from:doc.module,reference:doc.number,to:target,created:targetDoc.number,at:new Date().toISOString()}]);
 const number=await commitNumberedProcess(changes,expected,target,schemas[target]?.code||'DOC',financialYear(todayISO()),'handoff');targetDoc.number=number;pendingOpen={module:target,number,edit:true};return target==='Sales Invoice'?(exportCloudSnapshot()[sideKey(target)]?.[number]||targetDoc):targetDoc;
}
export function allProcessDocuments(configs){return Object.keys(schemas).flatMap(name=>processDocuments(name,configs));}
/** Integrity checks must include hidden QA and archived records, not just displayed rows. */
export function allTransactionDocuments(configs){return Object.keys(schemas).flatMap(name=>processDocuments(name,configs,{includeHidden:true}));}
export function paymentsFor(invoice,module){
 const current=[...(readStored(`dfab-process-payments-${module}`,[])||[]),...(readStored('dfab-process-payments',[])||[])].filter(p=>p.invoice===invoice&&p.module===module),known=new Set(current.map(p=>p.id));
 const key=module!=='Sales Invoice'?'dfab-erp-Vendor Payments':'dfab-erp-Customer Payments';
 const legacy=readStored(key,[]).filter(r=>r[2]===invoice&&(!r[6]?.header?.['Invoice Module']?module!=='Service Invoice':r[6].header['Invoice Module']===module)&&!known.has(r[0])&&(module!=='Sales Invoice'?/^(paid|part paid|settled)$/i.test(String(r[5])):!/^pending|rejected|draft/i.test(String(r[5])))).map(r=>({id:r[0],module,invoice,party:r[1],date:isoDate(r[3]),amount:Number(r[4])||0,tds:0,ld:0,type:'Legacy',reference:r[0],remarks:'Original payment record'}));
 return [...current,...legacy];
}
export function outstanding(doc){return paymentBalance(doc.total??documentAmounts(doc).gross,paymentsFor(doc.number,doc.module));}
export function requestProcessOpen(module,number){pendingOpen={module,number};}
export function requestAssistantDraft(document,owner,organization){
 if(!schemas[document?.module]||document.number||document.status!=='DRAFT'||!owner||!organization)throw Error('A verified unsaved assistant draft is required.');
 pendingOpen={module:document.module,document:structuredClone(document),edit:true,assistantDraft:true,owner:String(owner),organization:String(organization)};
}
export function requestEnquiryMailDraft(document,owner){
 if(document?.module!=='Sales Enquiries'||document.number||document.status!=='DRAFT'||!validMailKey(document.mailImport?.key)||!owner)throw new Error('A verified unsaved Sales Enquiry is required.');
 pendingOpen={module:'Sales Enquiries',document:structuredClone(document),edit:true,mailImport:true,owner:String(owner)};
}

export async function deleteProcessDocument(doc){
 const snapshot=snapshotForEdit(),links=snapshot['dfab-workflow-links-v1']||[];
 const outgoing=links.some(l=>l.from===doc.module&&l.reference===doc.number);
 const incoming=links.some(l=>l.to===doc.module&&l.created===doc.number);
 if(outgoing||incoming&&doc.status!=='DRAFT')throw new Error('Only unprocessed draft documents with no downstream children can be deleted. Reject a document to release its reservations without deleting its history.');
 if(paymentsFor(doc.number,doc.module).length)throw new Error('An invoice with payment allocations cannot be deleted.');
 const key=sideKey(doc.module),rowsKey=rowKey(doc.module),saved={...(snapshot[key]||{})};delete saved[doc.number];
 const changes={[key]:saved,[rowsKey]:(snapshot[rowsKey]||[]).filter(r=>r[doc.module==='Sales Invoice'?1:0]!==doc.number)},expected={[key]:snapshot[key]??null,[rowsKey]:snapshot[rowsKey]??null};
 if(incoming){const linkKey='dfab-workflow-links-v1';changes[linkKey]=links.filter(l=>!(l.to===doc.module&&l.created===doc.number));expected[linkKey]=snapshot[linkKey]??null;}
 if(doc.module==='Sales Invoice'){const details='dfab-invoice-details-v1',next={...(snapshot[details]||{})};delete next[doc.number];changes[details]=next;expected[details]=snapshot[details]??null;}
 await commitProcessChanges(changes,expected,'delete');
}

/** Safely identify broken link metadata without filtering out hidden QA records. */
export function orphanedSourceLinks(source,snapshot=snapshotForEdit()){
 const links=snapshot['dfab-workflow-links-v1']||[];
 return links.filter(link=>link.from===source.module&&link.reference===source.number&&link.created&&
  !Object.hasOwn(snapshot[sideKey(link.to)]||{},link.created)&&
  !(snapshot[rowKey(link.to)]||[]).some(row=>row[link.to==='Sales Invoice'?1:0]===link.created));
}
export async function cleanOrphanedSourceLinks(source){
 const snapshot=snapshotForEdit(),orphans=orphanedSourceLinks(source,snapshot);
 if(!orphans.length)return 0;
 const key='dfab-workflow-links-v1';
 const remove=new Set(orphans.map(link=>JSON.stringify(link)));
 await commitProcessChanges({[key]:(snapshot[key]||[]).filter(link=>!remove.has(JSON.stringify(link)))},{[key]:snapshot[key]??null},'save');
 return orphans.length;
}

/** Raw, administrative-only view of saved downstream drafts, including QA-hidden
 * records. No records are mutated by this lookup. */
export function rawDownstreamDrafts(source,snapshot=snapshotForEdit()){
 const result=[];
 for(const [key,entries]of Object.entries(snapshot)){
  if(!key.startsWith('dfab-process-')||!entries||Array.isArray(entries)||typeof entries!=='object')continue;
  for(const doc of Object.values(entries)){
   if(!doc?.number||!['DRAFT','APPROVAL PENDING'].includes(doc.status))continue;
   if(doc.source?.module===source.module&&doc.source?.number===source.number)result.push(doc);
  }
 }
 return result;
}

/** Reject only an unprocessed saved draft; never change posted quantities or original lines. */
export async function releaseDraftReservation(child,configs){
 const snapshot=snapshotForEdit(),original=snapshot[sideKey(child.module)]?.[child.number];
 if(!original||!['DRAFT','APPROVAL PENDING'].includes(original.status))throw new Error('Only a saved, unprocessed draft reservation can be released.');
 const downstream=Object.entries(snapshot).some(([key,value])=>key.startsWith('dfab-process-')&&value&&!Array.isArray(value)&&typeof value==='object'&&Object.values(value).some(d=>d?.source?.module===child.module&&d.source?.number===child.number&&d.status!=='REJECTED'));
 if(downstream)throw new Error('This draft has downstream documents. Resolve those records before releasing its reservation.');
 const at=new Date().toISOString(),rejected={...original,status:'REJECTED',updatedAt:at,history:[...(original.history||[]),{action:'reject',status:'REJECTED',at}]};
 const changes={},expected={};addDocument(changes,expected,snapshot,rejected,configs);
 const key='dfab-workflow-links-v1';setChange(changes,expected,snapshot,key,(snapshot[key]||[]).filter(l=>!(l.to===child.module&&l.created===child.number)));
 await commitProcessChanges(changes,expected,'reject');return rejected;
}
