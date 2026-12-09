import {documentInvoiceDueDate} from './invoice-due-date.js';
import {readStored,todayISO} from './erp-utils.js';
import {explodePurchaseIndent} from './purchase-indent-bom.js';
import {schemas,nextStages,OWNERS} from './process-schema.js';
import {imantraReferenceSource} from './imantra-integration.js';
import {canForward,documentAmounts,roundMoney} from './process-rules.js';

// Visible Pickup choices in the signed-in reference, inspected 2 Nov 2026.
// SOP sources remain available as well; the SOP graph itself is unchanged.
export const REFERENCE_FETCH_SOURCES={
 'Sales Quotations':['Sales Orders','Sales Enquiries'],
 'Sales Orders':['Sales Quotations','Job Work Inward'],
 'Purchase Orders':['Purchase Indents','Outsource Issue DC'],
 'Purchase Indents':['Sales Orders','Work Order'],
 'GRN':['Purchase Orders'], 'Purchase':['GRN'],
 'Work Order':['Sales Orders','Rejection Note'],
 'Production Output':['Work Order'], 'Outward QC':['Production Output'],
 'Delivery Challan':['Outward QC','Sales Orders'], 'Sales Invoice':['Sales Orders'],
 'Proforma Invoice':['Sales Orders'], 'Sales Return':['Sales Invoice'],
 'Credit Note':['Sales Invoice'], 'Outsource Receipt':['Outsource Issue DC'],
 'Procurement Planning':['Sales Orders','Work Order','Material Request'],'Project Planning':['Sales Orders','Sales Enquiries'],'Scrap Entry':['Production Output','Rejection Note'],
 'Indent To Order':['Purchase Indents'],
 'Inward Quality':['Job Work Inward'], 'Material Issue':['Material Request'],
 'In-process QC':['Stage Receipt','Production Output','Route Cards'],'Job Work QC':['Jobwork Material Receipt','Outsource Receipt','Job Work Inward'],
 'Put Away':['Inward QC','GRN'],'Purchase Return':['GRN','Purchase'],'Job Work Return DC':['Outward QC','Job Work Inward']
};
export function fetchSourceTypes(target){
 const references=(schemas[target]?.fields||[]).map(field=>imantraReferenceSource[field]).filter(name=>schemas[name]&&name!==target);
 const sop=Object.keys(schemas).filter(module=>['manufacturing','labour'].some(flow=>[false,true].some(productionIncluded=>nextStages({module,flow,productionIncluded}).includes(target))));
 return [...new Set([...(REFERENCE_FETCH_SOURCES[target]||[]),...sop,...references])];
}
export function fetchSourceIssue(source,target){
 if(!source||!fetchSourceTypes(target).includes(source.module)&&source.workflowNext!==target)return 'This source type is not available for this transaction.';
 if(!(REFERENCE_FETCH_SOURCES[target]||[]).includes(source.module)&&!(schemas[target]?.fields||[]).some(field=>imantraReferenceSource[field]===source.module)&&!nextStages(source).includes(target))return 'This source is not part of the current next-stage flow.';
 if(!['APPROVED','RELEASED','PASSED','ACCEPTED','COMPLETED','DISPATCHED','DELIVERED'].includes(String(source.status).toUpperCase()))return 'Approve or release the source first.';
 if(target==='Delivery Challan'&&source.module==='Outward QC'){
  if(source.workflowNext&&source.workflowNext!==target)return 'This source is not part of the current next-stage flow.';
  if(source.status!=='PASSED'||source.inspection?.result!=='Passed')return 'The outward inspection must pass before dispatch.';
 }
 if(nextStages(source).includes(target)){const issue=canForward(source,target);if(issue)return issue;}
 if(source.legacy)return 'Review and save the original source line details before fetching this older summary record.';
 if(!source.lines?.length||source.lines.some(l=>!l.id||!(l.code?.trim()||l.description?.trim())||!Number.isFinite(Number(l.quantity))||Number(l.quantity)<=0))return 'Original source line details are missing. Complete the source first.';
 return '';
}
const sameSource=(doc,source)=>doc.source?.module===source.module&&doc.source?.number===source.number;
const active=doc=>doc.status!=='REJECTED';
// Follow saved line ancestry rather than product codes or editable header refs.
// The sales-order line is the commercial quantity budget across every invoice path.
export function invoiceLineScope(doc,line,documents){
 const seen=new Set();
 for(let depth=0;depth<64;depth++){
  const key=JSON.stringify([doc.module,doc.number,line.id]);
  if(seen.has(key))return null;seen.add(key);
  if(doc.module==='Sales Orders'||!doc.source)return {key,quantity:Number(line.quantity)};
  const parent=documents.find(d=>d.module===doc.source.module&&d.number===doc.source.number);
  const original=parent?.lines?.find(l=>l.id===line.sourceLineId)||parent?.lines?.find(l=>l.id===line.id);
  if(!parent||!original)return null;
  doc=parent;line=original;
 }
 return null;
}
export function reservedSourceQuantity(child,line){
 if(child.module==='Purchase Indents'&&child.fetch?.indentMaterialMode&&child.fetch?.indentSourceQuantities)return Number(child.fetch.indentSourceQuantities[line.id]||0);
 return (child.lines||[]).filter(l=>l.sourceLineId===line.id||(!l.sourceLineId&&l.id===line.id)).reduce((n,l)=>n+Number(l.quantity||0),0);
}
export function fetchAvailability(source,target,documents,currentNumber=''){
 const candidates=documents.filter(d=>d.module===target&&d.number!==currentNumber&&active(d));
 const children=candidates.filter(d=>sameSource(d,source));
 return source.lines.map(line=>{
  const direct=children.reduce((sum,d)=>sum+reservedSourceQuantity(d,line),0);
  let pending=Math.max(0,Number(line.quantity)-direct);
  if(target==='Sales Invoice'){
   const scope=invoiceLineScope(source,line,documents);
   if(!scope||!Number.isFinite(scope.quantity))pending=0;
   else {
    const used=candidates.reduce((sum,d)=>sum+(d.lines||[]).filter(l=>invoiceLineScope(d,l,documents)?.key===scope.key).reduce((n,l)=>n+Number(l.quantity||0),0),0);
    pending=Math.max(0,Math.min(pending,scope.quantity-used));
   }
  }
  return {line,quantity:Number(line.quantity),picked:Math.max(direct,Number(line.quantity)-pending),reserved:Math.max(direct,Number(line.quantity)-pending),consumed:children.filter(d=>!['DRAFT','APPROVAL PENDING'].includes(d.status)).reduce((sum,d)=>sum+reservedSourceQuantity(d,line),0),pending};
 });
}
const aliasGroups=[
 ['Project Name','Project Name/Code'],['PO Number','Buyer PO No.'],
 ['Customer PO Dt.','PO Date','Buyer Ref Date'],['Work Order Number','Work Order No','Work Order No.','WO No','Ref Work Order Number'],
 ['Invoice No.','Supplier Invoice No.','Vendor Invoice Number'],['Invoice Date','Supplier Invoice Dt.'],
 ['Terms of payment','Payment Terms'],['DC NO.','MGP/Customer DC No','MGP/Customer DC Number'],
 ['DC Date.','MGP/Customer DC Date','MGP/Customer Dc Date'],['Vehicle No.','Vehicle No'],
 ['E-Way Bill No','Eway Bill No','e-Way Bill No'],['E-Way Bill Date','Eway Bill Date']
];
const references={
 'Sales Enquiries':[['Enq Ref. No.'],['Enq Ref date.']],
 'Sales Quotations':[['Quotation No'],['Quotation Date']],
 'Sales Orders':[['SO Ref No','Sale Order No','Sale Order Number'],[]],
 'Purchase Indents':[['Indent No'],[]],
 'Purchase Orders':[['PO Ref No','Our Po No'],['PO Ref. Dt.']],
 'GRN':[['GRN No'],[]], 'Job Work Inward':[['Job Inward No'],[]],
 'Work Order':[['WO No','Work Order Number','Work Order No','Work Order No.','Ref Work Order Number','Ref WorkOrder No.'],[]],
 'Delivery Challan':[['DC Number'],['DC date']], 'Outsource Issue DC':[['Issue DC'],[]]
};
// Preserve a manually entered HSN, otherwise inherit the classification from
// the existing product master. Never guess a tax classification.
const masterText=value=>String(value??'').trim().toLowerCase();
export function findLineProduct(line,products){
 const rows=(products||[]).filter(Array.isArray);
 const code=masterText(line.code),description=masterText(line.description);
 const exact=code&&rows.find(row=>masterText(row[0])===code);
 if(exact)return exact;
 const matches=rows.filter(row=>description&&masterText(row[1])===description);
 return matches.length===1?matches[0]:undefined;
}
function productDetails(master,detailsByCode){
 const raw=master?detailsByCode?.[master[0]]||Object.entries(detailsByCode||{}).find(([code])=>masterText(code)===masterText(master[0]))?.[1]||{}:{};
 return {...raw,...raw.form};
}
export function resolveLineHsn(line,products,detailsByCode){
 if(String(line.hsn||'').trim()&&String(line.hsn).trim()!=='-')return String(line.hsn).trim();
 const master=findLineProduct(line,products),details=productDetails(master,detailsByCode);
 const hsn=String(details.hsn||details.hsnCode||details['HSN Code']||'').trim();
 return hsn==='-'?'':hsn;
}
export function sourceLineHsn(line){
 return resolveLineHsn(line,readStored('dfab-erp-products-v3',[]),readStored('dfab-erp-products-details-v1',{}));
}
/** Preserve recorded commercial values; only new selection or missing fields get defaults. */
export function fillProductLineDetails(line,products=readStored('dfab-erp-products-v3',[]),detailsByCode=readStored('dfab-erp-products-details-v1',{})){
 const master=findLineProduct(line,products),details=productDetails(master,detailsByCode);
 const tax=Number(details.gst);
 const noTaxFields=['cgst','sgst','igst'].every(k=>line[k]===undefined||line[k]===null||line[k]==='');
 return {...line,hsn:resolveLineHsn(line,products,detailsByCode),uom:line.uom||master?.[4]||details.uom||'',
   ...(noTaxFields&&details.gst!==undefined&&Number.isFinite(tax)&&tax>=0&&tax<=100?{cgst:String(tax/2),sgst:String(tax/2),igst:'0'}:{})};
}
export function selectProductLine(line,value,products=readStored('dfab-erp-products-v3',[]),detailsByCode=readStored('dfab-erp-products-details-v1',{})){
 const row=findLineProduct({code:value,description:value},products);
 if(!row)return {...line,code:value,hsn:''};
 const detail=productDetails(row,detailsByCode);
 return fillProductLineDetails({...line,code:row[0],description:row[1]||'',uom:row[4]||'',group:row[3]||'',type:row[2]||'',hsn:'',rate:detail.sellingPrice||line.rate,drawing:detail.drawingNo||'',revision:detail.drawingRevision||'',cgst:detail.gst!==undefined?'':String(Number(line.cgst||0)),sgst:detail.gst!==undefined?'':String(Number(line.sgst||0)),igst:detail.gst!==undefined?'':String(Number(line.igst||0))},products,detailsByCode);
}
export function datePlusDays(date,days=30){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||'')))return '';
 const start=new Date(`${date}T12:00:00Z`);
 if(!Number.isFinite(start.getTime()))return '';
 start.setUTCDate(start.getUTCDate()+days);
 return start.toISOString().slice(0,10);
}
const supplierModules=new Set(['Purchase Orders','Purchase Indents','GRN','Purchase','Outsource Issue DC','Outsource Receipt','Inward QC','Inward Quality','Inward Quality Rejection']);
export function sourceUsesSameParty(source,target){
 // Reference labels call some customer job-work/dispatch accounts Vendor.
 const sourceSupplier=supplierModules.has(source.module)&&!(source.flow==='labour'&&['Inward QC','Inward Quality'].includes(source.module));
 const targetSupplier=supplierModules.has(target)&&!(source.flow==='labour'&&['Inward QC','Inward Quality'].includes(target));
 return sourceSupplier===targetSupplier;
}
// The map is shared by initial Fetch and re-fetching. Only values actually
// filled by Fetch are tracked; manually edited destination values remain owned
// by the user. Reference identities always follow the chosen source.
function mappedHeaders(module,source,documents){
 const values={},forced=new Set(),fields=schemas[module].fields;
 const put=(field,value,force=false)=>{if(!fields.includes(field)||value===undefined||value===null||value==='')return;values[field]=value;if(force)forced.add(field);};
 for(const field of ['Tran Ref No','Ref Tran No','Reference Tran No'])put(field,source.number,true);
 for(const field of fields){
  if(/remarks|next task|target date|approved by|purchased by|requested by/i.test(field))continue;
  const aliases=aliasGroups.find(group=>group.includes(field))||[field];
  const upstream=Object.entries(source.references||{}).map(([module,number])=>documents.find(d=>d.module===module&&d.number===number)).filter(Boolean);
  const candidates=[source,...upstream.sort((a,b)=>['Sales Orders','Sales Quotations'].indexOf(a.module)-['Sales Orders','Sales Quotations'].indexOf(b.module))];
  const value=candidates.flatMap(d=>aliases.map(key=>d.header?.[key]??d.context?.[key])).find(value=>value!==undefined&&value!==null&&value!=='');
  put(field,value,field==='Currency Type');
 }
 for(const [kind,number]of Object.entries({...source.references,[source.module]:source.number})){
  const upstream=documents.find(d=>d.module===kind&&d.number===number)||(kind===source.module?source:null);
  for(const field of fields)if(imantraReferenceSource[field]===kind)put(field,number,true);
  const [numbers=[],dates=[]]=references[kind]||[];
  for(const field of numbers)put(field,number,true);
  for(const field of dates)if(upstream)put(field,upstream.date,true);
 }
 put('Invoice Category',source.flow==='labour'?'Labour Job':'Manufacturing and Supply',true);
 return {values,forced};
}
/** Resolve the customer from saved order ancestry, not the QC party label. */
export function challanSalesOrder(source,documents){
 const seen=new Set(),refs=new Set(),fallback=[];let current=source;
 const lookup=ref=>ref&&documents.find(d=>d.module===ref.module&&d.number===ref.number);
 const collect=doc=>{
  if(doc.references?.['Sales Orders'])refs.add(doc.references['Sales Orders']);
  // Older Challans and production records can retain the SO only in a saved header.
  // Never guess from a party name or product code.
  if(!doc.references?.['Sales Orders']&&doc.root?.module!=='Sales Orders')for(const label of ['SO No','SO No.','SO Ref No','SO Ref No.','SO Number','Sales Order No','Sales Order No.','Sale Order No','Sale Order No.','Sale Order Number','Sales Order Number']){const number=doc.header?.[label];if(typeof number==='string'&&number.trim()&&number!=='-')refs.add(number.trim());}
  if(doc.root?.module==='Sales Orders'&&doc.root.number)refs.add(doc.root.number);
  // Older saved cards sometimes keep the upstream document reference rather
  // than the direct source pointer. Only follow exact, existing job links.
  for(const module of ['Outward QC','Production Output','Route Cards','Work Order']){
   const number=doc.references?.[module];if(number)fallback.push({module,number});
  }
 };
 while(current){
  const key=JSON.stringify([current.module,current.number]);if(seen.has(key))return null;seen.add(key);
  if(current.module==='Sales Orders')return refs.size&&(!refs.has(current.number)||refs.size!==1)?null:current;
  collect(current);current=lookup(current.source);
 }
 // Use an unambiguous saved reference only if the primary chain was incomplete.
 while(fallback.length){
  const ref=fallback.shift(),key=JSON.stringify([ref.module,ref.number]);if(seen.has(key))continue;seen.add(key);
  const doc=lookup(ref);if(!doc)continue;
  if(doc.module==='Sales Orders'){refs.add(doc.number);continue;}
  collect(doc);if(doc.source)fallback.push(doc.source);
 }
 if(refs.size!==1)return null;
 return documents.find(d=>d.module==='Sales Orders'&&refs.has(d.number))||null;
}
export function withChallanCustomer(doc,documents){
 if(doc.module!=='Delivery Challan')return doc;
 const order=challanSalesOrder(doc,documents);
 // The SQL release guard reads references, while the UI can use source.
 const qcReference=doc.source?.module==='Outward QC'?{'Outward QC':doc.source.number}:{};
 const customerHeader={...doc.header,Customer:order?.party?.trim()?order.party:''};delete customerHeader.Vendor;
 return {...doc,party:order?.party?.trim()?order.party:'',header:customerHeader,references:{...doc.references,...qcReference,...(order?.party?.trim()?{'Sales Orders':order.number}:{})}};
}
export function applyFetch(target,source,selection,documents){
 if(target.module==='Sales Invoice'&&source?.module==='Delivery Challan')source=withChallanCustomer(source,documents);
 const issue=fetchSourceIssue(source,target.module);if(issue)throw new Error(issue);
 if(target.number&&(source.references?.[target.module]===target.number||source.root?.module===target.module&&source.root?.number===target.number))throw new Error('This source would create a circular document link.');
 // Outward QC historically labels its party Vendor. A Delivery Challan must
 // carry the customer from the linked sales order, not that legacy label/value.
 const qcChallan=target.module==='Delivery Challan'&&source.module==='Outward QC';
 const challanOrder=qcChallan?challanSalesOrder(source,documents):null;
 const existingOrder=qcChallan?challanSalesOrder(target,documents):null;
 if(existingOrder&&!challanOrder)throw new Error('The selected Outward QC has no verified Sales Order link. Select the passed QC for this Challan.');
 if(existingOrder&&challanOrder&&existingOrder.number!==challanOrder.number)throw new Error('This Outward QC belongs to a different Sales Order. Select QC for the current job.');
 const sourceParty=qcChallan?(challanOrder?.party||''):source.party;
 const previous=target.fetch&&documents.find(d=>sameSource(target,d));
 const ownedHeaders=target.fetch?.headerValues||(previous?mappedHeaders(target.module,previous,documents).values:{});
 const ownedParty=target.fetch&&Object.hasOwn(target.fetch,'partyValue')?target.fetch.partyValue:previous&&sourceUsesSameParty(previous,target.module)?previous.party:undefined;
 const canRefreshParty=Boolean(target.fetch)&&ownedParty!==undefined&&target.party===ownedParty;
 if(!qcChallan&&target.party&&sourceParty&&sourceUsesSameParty(source,target.module)&&target.party!==sourceParty&&!canRefreshParty)throw new Error('The source belongs to a different party. Choose a matching document or clear the party first.');
 const currency=source.header?.['Currency Type']||source.context?.['Currency Type'];if(currency&&!(target.defaultCurrency&&target.header?.['Currency Type']==='INR'&&!target.party&&!target.number)&&target.header?.['Currency Type']&&currency!==target.header['Currency Type'])throw new Error('Source and destination currencies must match.');
 for(const [to,from]of Object.entries(source.workflowMap||{})){
  if(!schemas[target.module].fields.includes(to))continue;
  const value=source.header?.[from]??(/^(Customer|Vendor|Supplier|Prospect)$/.test(from)?source.party:/qty/i.test(from)?source.lines.reduce((n,l)=>n+Number(l.quantity||0),0):/amount/i.test(from)?source.total:undefined);
  if(value!==undefined&&(target.header?.[to]===undefined||target.header[to]===''))target={...target,header:{...target.header,[to]:value}};
 }
 const available=fetchAvailability(source,target.module,documents,target.number),lines=[];
 for(const {line,pending}of available){if(!Object.hasOwn(selection,line.id))continue;const quantity=Number(selection[line.id]);if(!Number.isFinite(quantity)||quantity<=0||quantity>pending+0.000001)throw new Error(`${line.code||line.description}: fetch quantity must be greater than zero and within pending quantity (${pending}).`);lines.push({...structuredClone(line),id:crypto.randomUUID(),sourceLineId:line.id,rootLineId:line.rootLineId||line.id,quantity:String(quantity)});}
 if(!lines.length)throw new Error('Select at least one pending source item.');
 const header={...target.header},headerValues={};
 for(const [field,value]of Object.entries(ownedHeaders))if(header[field]===value)delete header[field];
 const mapped=mappedHeaders(target.module,source,documents);
 for(const [field,value]of Object.entries(mapped.values))if(mapped.forced.has(field)||header[field]===undefined||header[field]===''){header[field]=value;headerValues[field]=value;}
 const matchingParty=sourceUsesSameParty(source,target.module),order=documents.find(d=>d.module==='Sales Orders'&&d.number===source.references?.['Sales Orders']),party=qcChallan?sourceParty:matchingParty?source.party:target.party||(!supplierModules.has(target.module)?order?.party||'':'');
 const assignment={...target.assignment};
 if(!target.number&&target.flow!==source.flow&&!assignment.user&&!assignment.due&&!assignment.instructions&&assignment.department===(OWNERS[nextStages(target)[0]]||''))assignment.department=OWNERS[nextStages({...target,flow:source.flow})[0]]||'';
 const context={...source.context,...Object.fromEntries(['Project Name','Project Name/Code','PO Number','Buyer PO No.','Currency Type','Terms of payment','Payment Terms'].map(k=>[k,source.header?.[k]||source.context?.[k]]).filter(([,v])=>v))};
 const result={...target,defaultCurrency:false,context,assignment,status:'DRAFT',flow:source.flow,party,header,lines,source:{module:source.module,number:source.number},root:source.root||{module:source.module,number:source.number},references:{...source.references,[source.module]:source.number,...(challanOrder?{'Sales Orders':challanOrder.number}:{})},assignedTo:structuredClone(source.assignment),fetch:{version:2,at:new Date().toISOString(),headerValues,...(matchingParty?{partyValue:party}:{})}};
 if(qcChallan){result.header={...result.header,Customer:party};delete result.header.Vendor;}
 delete result.legacy;delete result.legacyRow;
 const commercial=new Set(['Sales Enquiries','Sales Quotations','Sales Orders','Delivery Challan','Sales Invoice','Proforma Invoice','Sales Return','Credit Note']);
 if(commercial.has(target.module)){
  const financial=commercial.has(source.module)?source:challanOrder||documents.find(d=>d.module==='Sales Orders'&&d.number===source.references?.['Sales Orders']);
  if(financial){
   const weight=l=>Number(l.quantity)*(Number(l.rate)||1)*(1-Number(l.discount||0)/100);
   const full=financial.lines.reduce((n,l)=>n+weight(l),0);
   const selected=financial.lines.reduce((sum,f)=>{const qty=lines.filter(l=>(l.rootLineId||l.id)===(f.rootLineId||f.id)||l.sourceLineId===f.id).reduce((n,l)=>n+Number(l.quantity),0);return sum+(Number(f.quantity)?qty/Number(f.quantity)*weight(f):0);},0);
   const fraction=full?Math.min(1,selected/full):1;
   const prior=documents.filter(d=>d.module===target.module&&d.number!==target.number&&d.status!=='REJECTED'&&d.fetch?.financial?.module===financial.module&&d.fetch.financial.number===financial.number);
   const used=prior.reduce((n,d)=>n+Number(d.fetch.financial.fraction||0),0);
   const amounts=(financial.charges||[]).map((c,i)=>roundMoney(Number(c.amount||0)*Math.min(1,used+fraction))-prior.reduce((n,d)=>n+Number(d.fetch.financial.amounts?.[i]||0),0));
   const adjustment=roundMoney(Number(financial.adjustment||0)*Math.min(1,used+fraction))-prior.reduce((n,d)=>n+Number(d.fetch.financial.adjustment||0),0);
   const owned=target.fetch?.financial;
   if(!target.charges?.length||owned&&JSON.stringify(target.charges)===JSON.stringify(owned.charges))result.charges=(financial.charges||[]).map((c,i)=>({...structuredClone(c),amount:String(roundMoney(amounts[i]))}));
   if(!Number(target.adjustment)||owned&&String(target.adjustment)===String(owned.adjustment))result.adjustment=String(roundMoney(adjustment));
   result.fetch.financial={module:financial.module,number:financial.number,fraction,amounts:amounts.map(roundMoney),adjustment:roundMoney(adjustment),charges:structuredClone(result.charges)};
  }
 }
 if(target.module==='Purchase Indents'&&['Sales Orders','Work Order'].includes(source.module)){
  const exploded=explodePurchaseIndent(lines,readStored('dfab-erp-production-bom-v2',[]),readStored('dfab-erp-bom-details-v1',{}),readStored('dfab-erp-products-v3',[]));
  // An unlinked finished part must never be sent to purchasing as raw material.
  result.lines=[...exploded.lines,...exploded.unmatched.map(finished=>({...lines[0],id:crypto.randomUUID(),code:'',description:'',quantity:'1',uom:'',hsn:'',group:'',type:'',drawing:'',revision:'',sourceLineId:undefined,rootLineId:undefined,rate:'0',cgst:'0',sgst:'0',igst:'0',remarks:`Add raw material for ${finished.code||finished.description}`}))];
  result.fetch={...result.fetch,indentMaterialMode:'bom-or-manual',indentSourceQuantities:Object.fromEntries(lines.map(line=>[line.sourceLineId,Number(line.quantity)])),bomMissing:exploded.unmatched.map(row=>row.code||row.description)};
  result.header={...result.header,'Indent Remarks':exploded.unmatched.length?`No approved BOM for: ${exploded.unmatched.map(row=>row.code||row.description).join(', ')}. Add the missing raw-material lines manually before submitting. Contract finished items must not be ordered as materials.`:'Raw materials expanded from approved production BOM.'};
 }
 // Inherit product HSN only where the source did not already supply it.
 result.lines=result.lines.map(line=>fillProductLineDetails(line));
 if(target.module==='Sales Invoice'){
  const hasDefaultDue=!target.number&&[target.date,todayISO()].includes(target.header?.['Due Date'])&&String(target.header?.['Credit Days'])==='0';
  const rawCredit=result.header['Credit Days'];
  const credit=Number(rawCredit);
  const days=hasDefaultDue?30:Number.isInteger(credit)&&credit>=0&&credit<=3650&&String(rawCredit??'').trim()!==''?credit:30;
  const provided=source.module==='Delivery Challan'?documentInvoiceDueDate(source):'';
  if(source.module==='Delivery Challan'&&!target.number&&!provided){result.header={...result.header,'Due Date':''};}
  else if(hasDefaultDue||!result.header['Due Date']||(!target.number&&provided)){
   const useProvided=/^\d{4}-\d{2}-\d{2}$/.test(String(provided||''));
   const due=useProvided?provided:datePlusDays(result.date,days);
   const resultingDays=useProvided?Math.max(0,Math.round((Date.parse(`${due}T12:00:00Z`)-Date.parse(`${result.date}T12:00:00Z`))/86400000)):days;
   result.header={...result.header,'Credit Days':String(resultingDays),'Due Date':due};
  }
 }
 result.total=documentAmounts(result).gross;
 return result;
}
/** Persist a QC relink without rewriting the existing Challan's commercial lines. */
export function prepareChallanQcLink(original,fetched,documents){
 const before=challanSalesOrder(original,documents),after=challanSalesOrder(fetched,documents);
 if(original.module!=='Delivery Challan'||fetched.module!==original.module||!original.number||fetched.number!==original.number||fetched.source?.module!=='Outward QC'||!after||before&&before.number!==after.number)throw new Error('Select passed Outward QC for the existing Challan’s Sales Order.');
 const existing=(original.lines||[]).filter(l=>String(l.code||l.description||'').trim());
 if(!existing.length)return fetched;
 // The direct Save QC link action is deliberately conservative: if the user
 // wants different items/quantities they must review the editable draft instead.
 const used=new Set();
 const lines=fetched.lines.map(line=>{
  const candidates=existing.filter(old=>!used.has(old.id)&&old.code===line.code&&old.uom===line.uom&&Math.abs(Number(old.quantity)-Number(line.quantity))<0.000001&&(!old.rootLineId||old.rootLineId===line.rootLineId));
  if(candidates.length!==1)throw new Error('QC quantities or item identity differ from the existing Challan. Use Review changed items (unsaved), review the lines, and save the draft instead.');
  const old=candidates[0];used.add(old.id);
  return {...old,sourceLineId:line.sourceLineId,rootLineId:line.rootLineId};
 });
 if(used.size!==existing.length)throw new Error('Select all existing Challan items with their original quantities before saving the QC link.');
 const result={...fetched,lines,charges:original.charges||[],adjustment:original.adjustment,fetch:{...fetched.fetch,...(original.fetch?.financial?{financial:original.fetch.financial}:{})}};
 result.total=documentAmounts(result).gross;
 return result;
}
/** Match an existing SO-based Challan to a single passed QC without guessing by party or product alone. */
export function matchingChallanQcLink(original,documents,visibleQc=documents){
 const order=challanSalesOrder(original,documents);
 if(original.module!=='Delivery Challan'||!original.number||!order)return {issue:'No verified Sales Order is linked. Use Fetch to select its passed Outward QC.'};
 const lines=(original.lines||[]).filter(l=>String(l.code||l.description||'').trim());
 if(!lines.length)return {issue:'No saved Challan items to match. Use Fetch to select passed QC items.'};
 const matched=[];
 for(const qc of visibleQc){
  if(qc.module!=='Outward QC'||fetchSourceIssue(qc,'Delivery Challan')||challanSalesOrder(qc,documents)?.number!==order.number)continue;
  const available=fetchAvailability(qc,'Delivery Challan',documents,original.number),selection={};
  let valid=true;
  for(const line of lines){
   // SO-origin lines must trace to the exact original sales-order line.
   const scope=invoiceLineScope(original,line,documents);
   if(!scope){valid=false;break;}
   const candidates=available.filter(a=>!Object.hasOwn(selection,a.line.id)&&a.line.code===line.code&&a.line.uom===line.uom&&invoiceLineScope(qc,a.line,documents)?.key===scope.key&&Number(line.quantity)>0&&Number(line.quantity)<=a.pending+0.000001);
   if(candidates.length!==1){valid=false;break;}
   selection[candidates[0].line.id]=String(line.quantity);
  }
  if(!valid)continue;
  try{matched.push(prepareChallanQcLink(original,applyFetch(original,qc,selection,documents),documents));}catch{/* Explicit Fetch is required for ambiguous or changed lines. */}
 }
 return matched.length===1?{document:matched[0]}:{issue:matched.length?'Multiple passed QC records match this Challan. Select the correct one in Fetch.':'No single passed QC has the matching available Sales Order lines and quantities. Select the correct inspection in Fetch.'};
}
export function validateFetchedDocument(doc,documents){
 if(doc.module==='Purchase Indents'&&['Sales Orders','Work Order'].includes(doc.source?.module)){
  const source=documents.find(d=>sameSource(doc,d));
  if(source){
   const finished=source.lines||[];
   const invalid=(doc.lines||[]).find(line=>finished.some(original=>
    (line.code&&original.code&&String(line.code).trim().toLowerCase()===String(original.code).trim().toLowerCase())||
    (line.description&&original.description&&String(line.description).trim().toLowerCase()===String(original.description).trim().toLowerCase())
   ));
   if(invalid)return `Purchase Indent contains finished item ${invalid.code||invalid.description}. Re-fetch from the source to explode its approved BOM, or enter raw-material lines manually.`;
  }
 }
 if(doc.module==='Purchase Indents'&&doc.fetch?.indentMaterialMode){
  const source=documents.find(d=>sameSource(doc,d));
  const issue=fetchSourceIssue(source,doc.module);if(issue)return issue;
  if(!doc.lines.length||doc.lines.some(line=>!String(line.code||line.description||'').trim()))return 'Enter raw-material lines; do not indent the finished Sales Order item.';
  const products=readStored('dfab-erp-products-v3',[]);
  for(const line of doc.lines){const product=products.find(p=>Array.isArray(p)&&(String(p[0]).toLowerCase()===String(line.code||'').toLowerCase()||String(p[1]).toLowerCase()===String(line.description||'').toLowerCase()));if(product&&/FINISHED GOOD/i.test(String(product[2]||'')))return `Indent line ${line.code||line.description} is a finished product. Select raw material.`;}
  const available=fetchAvailability(source,doc.module,documents,doc.number);
  const quantities=doc.fetch.indentSourceQuantities;
  if(!quantities||!Object.keys(quantities).length)return 'Re-fetch this indent to establish its source quantity before saving.';
  for(const [id,qty] of Object.entries(quantities)){const item=available.find(a=>a.line.id===id);if(!item||!Number.isFinite(Number(qty))||Number(qty)<=0||Number(qty)>item.pending+0.000001)return 'Indent source quantity is no longer available. Re-fetch the source.';}
  return '';
 }
 if(!doc.fetch)return '';
 const source=documents.find(d=>sameSource(doc,d));
 const issue=fetchSourceIssue(source,doc.module);if(issue)return issue;
 const availability=fetchAvailability(source,doc.module,documents,doc.number);
 const selected=doc.lines.filter(l=>l.sourceLineId);
 if(!selected.length)return 'Keep at least one fetched source line, or create a separate unlinked document.';
 for(const {line,pending}of availability){const matches=selected.filter(l=>l.sourceLineId===line.id);if(matches.some(l=>l.code!==line.code||l.uom!==line.uom))return 'Fetched product code and UOM must match the original source.';const qty=matches.reduce((sum,l)=>sum+Number(l.quantity),0);if(!Number.isFinite(qty)||qty>pending+0.000001)return `${line.code||line.description}: quantity exceeds the pending source quantity (${pending}).`;}
 if(selected.some(l=>!availability.some(a=>a.line.id===l.sourceLineId)))return 'A fetched source line is no longer available. Fetch the source again.';
 return '';
}
