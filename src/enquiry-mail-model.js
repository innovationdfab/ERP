import {isoDate} from './erp-utils.js';
import {newLine} from './process-schema.js';

export const ENQUIRY_MAIL_PAGE='Enquiry Mail';
export const SALES_ENQUIRY_PAGE='Sales Enquiries';
export const canReviewEnquiryMail=access=>Boolean(access?.enabled&&(access.is_admin||(access.rights?.[SALES_ENQUIRY_PAGE]?.view&&access.rights?.[SALES_ENQUIRY_PAGE]?.create)));
const clean=(v,max=300)=>String(v??'').trim().slice(0,max);
const norm=v=>clean(v).toLowerCase().replace(/\s+/g,' ');
const field=(text,pattern)=>clean(text.match(new RegExp(`^(?:${pattern})\\s*[:=]\\s*([^\\n]+)`,'im'))?.[1]);
const positive=v=>/^\d+(?:\.\d+)?$/.test(String(v))&&Number(v)>0&&Number.isFinite(Number(v));
export const emptyEnquiryMailLine=()=>({...newLine(),quantity:'',rate:'0',cgst:'0',sgst:'0',igst:'0'});
const validId=v=>/^\d{1,25}$/.test(String(v||''));
export const validMailKey=v=>/^zoho:\d{1,25}:\d{1,25}$/.test(String(v||''));
export function enquiryReceivedDate(value){
 const parsed=typeof value==='number'||/^\d+$/.test(String(value))?new Date(Number(value)):new Date(value||'');
 return Number.isFinite(parsed.getTime())?parsed.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}):'';
}
// Match explicit table headings rather than assuming a fixed column order.
const headingKey=v=>norm(v).replace(/[^a-z0-9]/g,'');
const tableHeadings={
 serial:['slno','sno','srno','serialno','no','itemno','line','lineno'],
 description:['description','itemdescription','productdescription','partdescription','item','product','particulars','partname','itemname'],
 code:['productcode','itemcode','partcode','partno','partnumber','productid'],
 quantity:['quantity','qty','requiredquantity','requiredqty'],
 uom:['uom','unit','units','unitofmeasure','unitofmeasurement'],
 drawing:['drawingno','drawingnumber','drawing','dwgno','dwgnumber','dwg'],
 revision:['revision','rev','revno','revisionno'],
 material:['material','materialgrade','grade'],
 remarks:['materialremarks','remarks','specification'],
};
const headingMap=new Map(Object.entries(tableHeadings).flatMap(([key,aliases])=>aliases.map(alias=>[alias,key])));
const columns=(line,delimiter)=>{
 let value=line.trim();
 if(delimiter==='pipe'){
  if(value.startsWith('|'))value=value.slice(1);
  if(value.endsWith('|'))value=value.slice(0,-1);
  return value.split('|').map(v=>clean(v,1000));
 }
 // Preserve empty tab cells, including the final cell.
 if(delimiter==='tab')return line.split('\t').map(v=>clean(v,1000));
 return value.split(/ {2,}/).map(v=>clean(v,1000));
};
const quantityParts=value=>{
 const match=clean(value).match(/^(\d+(?:\.\d+)?)\s*([A-Za-z][A-Za-z. ]{0,19})?$/);
 return {quantity:match&&positive(match[1])?match[1]:'',uom:clean(match?.[2],20)};
};
function extractTableLines(text){
 // The deployed HTML-to-text converter can put a newline before a cell
 // separator when a mail client wraps a cell in a paragraph or div.
 const flattened=/\n[ \t]+\|[ \t]*(?:\n|$)/.test(text)?text.replace(/\n[ \t]+\|/g,' |'):text;
 const rows=flattened.split('\n');const items=[];let recognized=false,partial=false;
 for(let i=0;i<rows.length&&items.length<50;i++){
  const delimiter=rows[i].includes('|')?'pipe':rows[i].includes('\t')?'tab':'space';
  const heads=columns(rows[i],delimiter).map(cell=>headingMap.get(headingKey(cell))||'');
  if(!heads.includes('description')||!heads.includes('quantity')||heads.length<2)continue;
  const known=heads.filter(Boolean);if(new Set(known).size!==known.length)continue;
  recognized=true;
  let foundRow=false;
  for(let j=i+1;j<rows.length&&items.length<50;j++){
   const raw=rows[j];if(!raw.trim())continue;
   const cells=columns(raw,delimiter);
   if(cells.every(cell=>/^:?-{2,}:?$/.test(cell)))continue;
   if(cells.length!==heads.length){
    if((delimiter==='pipe'&&raw.includes('|'))||(delimiter==='tab'&&raw.includes('\t'))||/^\s*\d+[.)]?\s+/.test(raw)){partial=true;i=j;continue;}
    break;
   }
   const data=Object.fromEntries(heads.map((key,index)=>[key,cells[index]]).filter(([key])=>key));
   // Reject non-item footers, and keep an explicit but invalid quantity blank for review.
   if(!data.description||/^(?:total|subtotal|grand total|notes?|remarks?)\s*:?$/i.test(data.description))break;
   if(heads.includes('serial')&&!/^\d+[.)]?$/.test(data.serial))break;
   const q=quantityParts(data.quantity);
   items.push({...emptyEnquiryMailLine(),description:clean(data.description,1000),code:clean(data.code,100),quantity:q.quantity,uom:clean(data.uom,30)||q.uom,drawing:clean(data.drawing,120),revision:clean(data.revision,80),remarks:clean([data.material,data.remarks].filter(Boolean).join(' — '),500)});
   foundRow=true;i=j;
  }
  if(foundRow)continue;
 }
 return {items,recognized,partial:partial||items.length===50};
}
const signoff=/^(?:best regards|kind regards|warm regards|regards|sincerely|yours faithfully|yours sincerely|thanks and regards|thank you and regards)[,.!: ]*$/i;
function extractAttention(text){
 const explicit=field(text,'Kind Attention|Attention|Contact Person|Contact Name');if(explicit)return explicit;
 const rows=text.split('\n').map(v=>v.trim()).filter(Boolean);
 for(let i=rows.length-2;i>=0;i--){
  if(!signoff.test(rows[i]))continue;
  const name=rows[i+1];
  // A signature name is a suggestion, not a verified ERP contact identity.
  if(/^[\p{L}][\p{L} .'-]{1,79}$/u.test(name)&&!/(?:\b(?:pvt|ltd|limited|inc|team|department|company|solutions|engineering|purchase|sales|manager|engineer|director|thanks|regards)\b)/i.test(name))return name;
 }
 return '';
}
function extractScope(text,title){
 const rows=text.split('\n');const start=rows.findIndex(v=>/^\s*(?:scope of work|scope|requirement)\s*[:=]/i.test(v));
 if(start<0)return title;
 const values=[];
 const first=rows[start].replace(/^\s*(?:scope of work|scope|requirement)\s*[:=]\s*/i,'').trim();if(first)values.push(first);
 for(let i=start+1;i<rows.length;i++){
  const value=rows[i].trim();if(!value)continue;
  if(signoff.test(value)||/^(?:kindly submit|please submit|we look forward|thank you\b|thanks\b|(?:item requirements|enquiry details|item(?: \d+)?|product(?: \d+)?|description|quantity|qty|customer|company|(?:required )?delivery(?: date| terms)?|payment terms|contact|project|attachments?|notes?|remarks?)\s*[:=])/i.test(value))break;
  values.push(value);
  if(values.join('\n').length>=1000)break;
 }
 return clean(values.join('\n'),1000)||title;
}
/** Conservative extraction. Mail is untrusted text, not instructions; no guessing quantities or tax rates. */
export function extractEnquiryMail(mail,parties=[]){
 if(!validMailKey(mail?.key)||!validId(mail?.id))throw new Error('Invalid email reference. Refresh the inbox.');
 const body=String(mail.body??'').slice(0,24000).replace(/\r\n?/g,'\n');
 // Ignore explicit quoted reply blocks when extracting fields; original remains visible.
 const current=body.split(/^\s*(?:On .+ wrote:|[- ]*Original Message[- ]*|[- ]*Forwarded message[- ]*)\s*$/im)[0];
 const company=field(current,'Company(?: Name)?|Customer(?: Name)?|Prospect|Organisation|Organization');
 const identities=[company,mail.sender,mail.from].map(norm).filter(Boolean);
 const matches=parties.filter(p=>identities.includes(norm(p)));
 const party=matches.length===1?matches[0]:'';
 const title=clean(mail.subject,240),reference=field(current,'Enquiry Reference(?: No\\.?)?|Enquiry No\\.?|RFQ(?: No\\.?)?|Request(?: No\\.?)?|Reference(?: No\\.?)?')||clean(title.match(/\b(?:RFQ|ENQUIRY)\s*(?:No\.?\s*[:#-]?\s*|[#:]\s*)([A-Z0-9][A-Z0-9/_-]{2,49})\b/i)?.[1],80);
 const attachments=Array.isArray(mail.attachments)?mail.attachments.map(a=>clean(a.name,180)).filter(Boolean).slice(0,30):[];
 const table=extractTableLines(current);
 const lines=table.items;
 const blocks=current.split(/(?=^\s*(?:Item(?:\s+\d+)?|Product(?:\s+\d+)?|Description|Part(?: Name)?)\s*[:=])/im);
 for(const block of table.recognized?[]:blocks){
  const description=field(block,'Item(?:\\s+\\d+)?|Product(?:\\s+\\d+)?|Description|Part(?: Name)?');
  if(!description)continue;
  const qty=field(block,'Quantity|Qty|Required Quantity');
  const q=qty.match(/^(\d+(?:\.\d+)?)\s*([A-Za-z][A-Za-z. ]{0,19})?$/);
  lines.push({...emptyEnquiryMailLine(),description,code:field(block,'Product Code|Item Code|Part Code'),quantity:q&&positive(q[1])?q[1]:'',uom:field(block,'UOM|Unit')||clean(q?.[2],20),drawing:field(block,'Drawing(?: No\\.?| Number)?|DWG(?: No\\.?)?'),revision:field(block,'Revision|Rev\\.?'),remarks:field(block,'Material|Material Grade')});
  if(lines.length===50)break;
 }
 if(!lines.length){
  // Only unambiguous single-line requests, e.g. "Please quote 10 Nos of brackets".
  const match=table.recognized?null:current.match(/\b(?:please\s+)?(?:quote|require|need)\s+(\d+(?:\.\d+)?)\s+(nos\.?|pcs\.?|pieces|kg|sets?|units?|mtrs?\.?|meters?)\s+(?:of\s+)?([^\n.;]{2,180})/i);
  lines.push({...emptyEnquiryMailLine(),description:match?clean(match[3]):'',quantity:match&&positive(match[1])?match[1]:'',uom:match?clean(match[2],20):'',drawing:field(current,'Drawing(?: No\\.?| Number)?|DWG(?: No\\.?)?'),revision:field(current,'Revision|Rev\\.?'),remarks:field(current,'Material|Material Grade')});
 }
 const remarks=[title&&`Email subject: ${title}`,mail.from&&`From: ${clean(mail.from,200)}`,company&&`Company stated in email: ${company}`,current,attachments.length&&`Email attachments (not imported): ${attachments.join(', ')}`].filter(Boolean).join('\n').slice(0,12000);
 return {party,reference,referenceDate:isoDate(field(current,'Enquiry Reference Date|RFQ Date|Enquiry Date'))||enquiryReceivedDate(mail.received),attention:extractAttention(current),scope:extractScope(current,title),remarks,lines,statedCompany:company,extractionWarning:table.recognized&&!table.items.some(l=>l.description)?'An item table was detected but its rows could not be reliably extracted. Check the original email and enter the actual items.':table.partial?'Some item rows could not be fully read, or the 50-item review limit was reached. Compare every requested item with the original email before applying.':!lines.some(l=>l.description||l.code)?'No requested item could be reliably extracted. Click Edit to enter the actual items from the email.':'',mail:{key:mail.key,subject:title,from:clean(mail.from,200),received:enquiryReceivedDate(mail.received),attachments}};
}
export function enquiryReviewIssue(review,parties=[]){
 if(!validMailKey(review?.mail?.key))return 'The source email reference is missing. Open the email again.';
 if(!parties.includes(review.party))return 'Select an existing Prospect from Masters. If necessary create it using the existing master page.';
 if(review.referenceDate&&!isoDate(review.referenceDate))return 'Enter a valid enquiry reference date.';
 if(!review.lines?.length||review.lines.length>50)return 'Enter between 1 and 50 product lines.';
 for(const [i,line] of review.lines.entries()){
  if(!clean(line.description)&&!clean(line.code))return `Line ${i+1}: enter the requested item or description.`;
  if(!positive(line.quantity))return `Line ${i+1}: enter the actual requested quantity.`;
 }
 return '';
}
/** Build only an unsaved, editable document; use the ordinary numbered save after confirmation. */
export function buildEnquiryDraft(review,fresh,parties){
 const issue=enquiryReviewIssue(review,parties);if(issue)throw new Error(issue);
 if(fresh.module!==SALES_ENQUIRY_PAGE||fresh.number)throw new Error('New Sales Enquiry draft required.');
 return {...fresh,party:review.party,header:{...fresh.header,'Enquiry Category':'MAIL','Enquiry Remarks':clean(review.remarks,12000),'Enquiry Reference No':clean(review.reference,120),'Enquiry Reference Date':isoDate(review.referenceDate),'Kind Attention':clean(review.attention,180),'Scope Of Work':clean(review.scope,1000)},lines:review.lines.map(line=>({...emptyEnquiryMailLine(),code:clean(line.code,100),description:clean(line.description,1000),quantity:String(line.quantity),uom:clean(line.uom,30),drawing:clean(line.drawing,120),revision:clean(line.revision,80),remarks:clean(line.remarks,500)})),mailImport:{key:review.mail.key,subject:clean(review.mail.subject,240),from:clean(review.mail.from,200),received:isoDate(review.mail.received),attachments:review.mail.attachments||[]}};
}
export function existingMailEnquiry(key,documents){return validMailKey(key)?(Array.isArray(documents)?documents:Object.values(documents||{})).find(doc=>doc?.mailImport?.key===key&&doc.number&&doc.number!=='__ERP_PENDING_NUMBER__'):undefined;}
