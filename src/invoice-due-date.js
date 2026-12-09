import {isoDate} from './erp-utils.js';
/** Due Date is the form value; the invoice commit also mirrors it for older server validators. */
export function documentInvoiceDueDate(doc){
 const h=doc?.header||{};
 return isoDate(Object.hasOwn(h,'Due Date')?h['Due Date']:(['Delivery Challan','Sales Invoice'].includes(doc?.module)?h['Invoice Due Date']:''));
}
export function canonicalInvoiceTerms(doc){
 if(!['Delivery Challan','Sales Invoice'].includes(doc.module))return doc;
 const date=documentInvoiceDueDate(doc);
 const header={...doc.header};
 header['Due Date']=date;
 if(doc.module==='Delivery Challan')delete header['Invoice Due Date'];
 else header['Invoice Due Date']=date;
 return {...doc,header};
}
