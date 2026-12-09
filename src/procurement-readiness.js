/** Procurement validation and legacy GRN reconciliation. No inferred historical data. */
import {partyMasterOptions} from './party-master.js';

export function purchaseOrderVendorIssue(doc, vendors=partyMasterOptions('Vendor')){
 if(doc?.module!=='Purchase Orders')return '';
 return vendors.includes(String(doc.party||'').trim())?'':'Select an existing vendor from Masters before saving the Purchase Order. Free-text vendors are not accepted.';
}
export function purchaseOrderLineIssue(doc){
 if(doc?.module!=='Purchase Orders')return '';
 if(!Array.isArray(doc.lines)||!doc.lines.length)return 'Add at least one product line to the Purchase Order.';
 for(const [i,line] of doc.lines.entries()){
  if(!String(line.code||'').trim()&&!String(line.description||'').trim())return `Line ${i+1}: enter a product or description.`;
  if(!Number.isFinite(Number(line.quantity))||Number(line.quantity)<=0)return `Line ${i+1}: quantity must be greater than zero.`;
  if(!String(line.hsn||'').trim()||String(line.hsn).trim()==='-')return `Line ${i+1}: HSN code is required for the Purchase Order (${line.code||line.description}). Enter the verified HSN or update the product master.`;
 }
 return '';
}
/** Existing IQC is a navigation target, not permission to create or release a new one. */
export function matchingGrnQc(grn,documents){
 if(grn?.module!=='GRN'||!grn.number)return [];
 return (documents||[]).filter(q=>q.module==='Inward QC'&&q.number&&String(q.status).toUpperCase()!=='REJECTED'&&(
  q.source?q.source.module==='GRN'&&q.source.number===grn.number:
  [q.references?.GRN,q.header?.['GRN No']].filter(Boolean).length>0&&[q.references?.GRN,q.header?.['GRN No']].filter(Boolean).every(ref=>String(ref).trim()===grn.number)
 ));
}
export function legacyGrnGuidance(grn){
 const po=grn?.source?.module==='Purchase Orders'?grn.source.number:grn?.references?.['Purchase Orders']||grn?.header?.['PO Ref No']||grn?.header?.['PO No'];
 return `Older GRN ${grn.number} is a summary record. Review the original receipt and ${po?'Purchase Order '+po:'its Purchase Order'}. Reconcile the PO first if necessary, then Edit the GRN, enter the original date, supplier invoice and Work Order No, Fetch the correct released PO and verify the original product, UOM and received quantity. Confirm the original details, save and release only if the receipt was not already posted. If already posted or linked to QC, ask an administrator to reconcile the existing records without duplicating stock.`;
}
