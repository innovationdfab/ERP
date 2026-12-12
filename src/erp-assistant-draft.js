// Assistant entry is a preview of the ordinary unsaved transaction form.
// It cannot allocate numbers, change workflow state, post inventory or save.
const text=(v,max=500)=>{if(typeof v!=='string'&&typeof v!=='number')throw Error('Invalid draft field value.');const s=String(v).trim();if(s.length>max)throw Error('Draft field is too long.');return s;};
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
export const assistantDraftFieldAllowed=k=>!(/approved by|next task assigned|target date|inspector|managed by|purchased by|requested by|master route card|credit days|due date|signature required/i.test(k));
const match=(value,items)=>{const q=value.toLowerCase(),matches=items.filter(x=>String(x).trim().toLowerCase()===q);return matches.length===1?matches[0]:null;};
export function prepareAssistantDraft({page,input,schema,fresh,parties,products,newLine,selectLine,optionsFor,inputType}){
 if(!schema||!fresh||fresh.module!==page||fresh.number||fresh.status!=='DRAFT')throw Error('This page does not support assistant draft entry.');
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid draft instructions.');
 if(Object.keys(input).some(k=>!['party','date','header','lines'].includes(k)))throw Error('Unsupported draft field.');
 const doc=structuredClone(fresh);
 if(input.party){if(!schema.party)throw Error('This document does not have a party field.');const p=match(text(input.party),parties);if(!p)throw Error('Party not found uniquely in the existing master. Please provide the exact name.');doc.party=p;}
 if(input.date){const d=text(input.date,10);if(!validDate(d))throw Error('Provide a valid document date in YYYY-MM-DD format.');doc.date=d;}
 const header=input.header??{};if(!header||typeof header!=='object'||Array.isArray(header)||Object.keys(header).length>30)throw Error('Invalid draft header.');
 for(const [k,v] of Object.entries(header)){
  if(!schema.fields.includes(k)||!assistantDraftFieldAllowed(k))throw Error(`Field ${k} must be completed using the existing form.`);
  const val=text(v,1000);const opts=optionsFor(page,k),type=inputType(k);if(opts&&!opts.includes(val))throw Error(`Select a valid ${k} from the form.`);if(type==='date'&&!validDate(val))throw Error(`Invalid date for ${k}.`);if(type==='number'&&(!val||!Number.isFinite(Number(val))||Number(val)<0))throw Error(`Invalid number for ${k}.`);doc.header[k]=val;
 }
 if(input.lines!==undefined){if(!Array.isArray(input.lines)||!input.lines.length||input.lines.length>20)throw Error('Provide between 1 and 20 product lines.');doc.lines=input.lines.map(line=>{
  if(!line||typeof line!=='object'||Array.isArray(line)||Object.keys(line).some(k=>!['product','quantity','rate','remarks'].includes(k)))throw Error('Unsupported line details.');
  const product=text(line.product),q=text(line.quantity,40);if(!q||!Number.isFinite(Number(q))||Number(q)<=0)throw Error('Each product needs a positive quantity.');
  const matches=products.filter(r=>[r[0],r[1]].some(v=>String(v||'').trim().toLowerCase()===product.toLowerCase()));if(matches.length!==1)throw Error(`Product ${product} not found uniquely. Use its exact ERP product code.`);
  const selected=selectLine(newLine(),matches[0][0]);const result={...selected,quantity:q};if(line.rate!==undefined&&line.rate!==''){const rate=text(line.rate,40);if(!Number.isFinite(Number(rate))||Number(rate)<0)throw Error('Invalid unit rate.');result.rate=rate;}
  if(line.remarks!==undefined)result.remarks=text(line.remarks,1000);return result;
 });}
 return doc;
}
