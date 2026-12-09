import {isoDate} from './erp-utils.js';
/** The server invoice terms trigger validates header["Due Date"]. Older DCs used a different label. */
export function documentInvoiceDueDate(doc){
 const h=doc?.header||{};
 return isoDate(Object.hasOwn(h,'Due Date')?h['Due Date']:(doc?.module==='Delivery Challan'?h['Invoice Due Date']:''));
}
export function canonicalInvoiceTerms(doc){
 if(!['Delivery Challan','Sales Invoice'].includes(doc.module))return doc;
 const date=documentInvoiceDueDate(doc);
 const header={...doc.header};
 header['Due Date']=date;
 if(doc.module==='Delivery Challan')delete header['Invoice Due Date'];
 return {...doc,header};
}
