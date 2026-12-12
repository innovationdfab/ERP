import {validateControl} from './erp-assistant-control.js';
import {validateScreenPlan} from './erp-assistant-screen.js';
export const HISTORY_PAGE='AI Assistant History';
const norm=s=>String(s??'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Resolve common dated existence questions against actual transaction/master
// routes, never report titles or the page currently displayed.
const recordAliases={
 'enquiry':'Sales Enquiries','enquiries':'Sales Enquiries','inquiry':'Sales Enquiries','inquiries':'Sales Enquiries','sales enquiry':'Sales Enquiries','sales enquiries':'Sales Enquiries','sales inquiry':'Sales Enquiries','sales inquiries':'Sales Enquiries',
 'purchase order':'Purchase Orders','purchase orders':'Purchase Orders','po':'Purchase Orders','pos':'Purchase Orders','sales order':'Sales Orders','sales orders':'Sales Orders','quotation':'Sales Quotations','quotations':'Sales Quotations','sales quotation':'Sales Quotations','sales quotations':'Sales Quotations',
 'work order':'Work Order','work orders':'Work Order','grn':'GRN','grns':'GRN','goods receipt':'GRN','goods receipt note':'GRN','goods receipt notes':'GRN','invoice':'Sales Invoice','invoices':'Sales Invoice','sales invoice':'Sales Invoice','sales invoices':'Sales Invoice','delivery challan':'Delivery Challan','delivery challans':'Delivery Challan','material request':'Material Request','material requests':'Material Request','material issue':'Material Issue','material issues':'Material Issue','customer payment':'Customer Payments','customer payments':'Customer Payments','vendor payment':'Vendor Payments','vendor payments':'Vendor Payments','job work inward':'Job Work Inward','production output':'Production Output','inward qc':'Inward QC','outward qc':'Outward QC'
};
export function naturalRecordPlan(q,pages){
 const m=norm(q).match(/^(?:please )?(?:check(?: if| whether)?|(?:is|are|was|were) there|do (?:we|i) have|did we (?:receive|create|raise|get)|(?:can|could) you check(?: if| whether)?|any)\s+(?:there (?:is|are) )?(?:any )?(?:new )?(.+?)(?: (?:is|are|was|were) there| (?:received|created|raised|came|come in))? (today|yesterday|this month|last month)$/i);
 if(!m)return null;
 const page=recordAliases[m[1]];
 if(!page||!pages.includes(page))return null;
 return {action:'list',page,date:({'this month':'month','last month':'last_month'})[m[2]]||m[2],status:''};
}
export function localPlan(question,pages,previous=''){
 const q=norm(question);const enquiry=naturalRecordPlan(q,pages);if(enquiry)return enquiry;if(/\b(delete|remove|approve|reject|create|edit|update|cancel|send|save|modify|change)\b/.test(q)&&!/^how many|^show|^list|^count/.test(q))return null;const aliases={'sales enquiry':'Sales Enquiries','enquiry':'Sales Enquiries','enquiries':'Sales Enquiries','inquiry':'Sales Enquiries','inquiries':'Sales Enquiries','po':'Purchase Orders','pos':'Purchase Orders','purchase order':'Purchase Orders','sales order':'Sales Orders','sales orders':'Sales Orders','pending approvals':'Pending Approvals','vendor master':'Vendors','customer master':'Customers','product master':'Products','invoice':'Sales Invoice','invoices':'Sales Invoice','sales invoices':'Sales Invoice','purchase orders':'Purchase Orders','work orders':'Work Order','vendor delivery':'Vendor Delivery'};
 const candidates=[...pages.map(p=>[norm(p),p]),...Object.entries(aliases).filter(([,p])=>pages.includes(p))].sort((a,b)=>b[0].length-a[0].length);
 const page=candidates.find(([a])=>` ${q} `.includes(` ${a} `))?.[1]||'';
 const date=/\btoday\b/.test(q)?'today':/\byesterday\b/.test(q)?'yesterday':/\bthis month\b/.test(q)?'month':/\blast month\b/.test(q)?'last_month':'all';
 const status=page==='Pending Approvals'?'':/\bpending\b/.test(q)?'pending':/\bapproved\b/.test(q)?'approved':/\bcompleted\b/.test(q)?'completed':'';
 if(/\b(my|for me)\b/.test(q)&&/\b(tasks?|pending)\b/.test(q))return {action:'tasks',page:'',date,status:''};
 const ref=question.match(/\b[A-Z][A-Z0-9-]*\/\d{2,4}\/[A-Z0-9-]+\b/i)?.[0];
 if(ref)return {action:'search',page:'',term:ref,date:'all',status:''};
 if(/\b(search|find)\b/.test(q)&&!page)return {action:'search',page:'',term:question.replace(/^\s*(search|find)\s+(for\s+)?/i,''),date:'all',status:''};
 const target=page||(/^(?:show|how many|count|what about)\s+(?:today|yesterday|this month|last month|pending|approved|completed)$/.test(q)&&pages.includes(previous)?previous:'');
 if(!target)return null;
 if(!/\b(open|navigate|go to|show|list|count|how many|number of|total|value|amount)\b/.test(q))return null;
 const action=/\b(open|navigate|go to)\b/.test(q)?'navigate':/\b(how many|count|number of)\b/.test(q)?'count':/\b(total|value|amount)\b/.test(q)?'total':'list';
 // Don't silently drop explicit company/product/record scope. The model can
 // resolve complex qualifications, but simple 'for ABB' filters are local.
 const original=String(question).trim().replace(/[?.!]+$/,'');
 if(/\b(?:between|before|after|overdue|greater than|less than|more than|last week|this week|last year|this year)\b/i.test(q))return null;
 const qualifier=Array.from(original.matchAll(/\b(?:for|from)\s+/gi)).find(m=>candidates.some(([a,p])=>p===target&&` ${norm(original.slice(0,m.index))} `.includes(` ${a} `)));
 const qualified=qualifier?original.slice(qualifier.index).match(/^(?:for|from)\s+(.+?)(?:\s+(?:today|yesterday|this month|last month))?$/i):null;
 if(qualified&&qualified[1]&&action!=='navigate'){
  const term=qualified[1].trim();const targetAlias=candidates.some(([a])=>norm(term)===a);
  if(!targetAlias&&!/^(?:me|today|yesterday|this month|last month)$/i.test(term)&&term.length<=150&&!/\b(?:and|or|between|before|after|greater|less|overdue|not)\b/i.test(term))return {action,page:target,date,status,term};
  return null;
 }
 return {action,page:target,date,status};
}
export function validatePlan(p,pages){if(!p||!['navigate','count','list','total','search','tasks'].includes(p.action))throw Error('Unsupported assistant action.');if(!['search','tasks'].includes(p.action)&&!pages.includes(p.page))throw Error('This module is unavailable for your role.');if(p.page&&!pages.includes(p.page))throw Error('This module is unavailable for your role.');if(typeof p.status!=='undefined'&&typeof p.status!=='string'||typeof p.term!=='undefined'&&typeof p.term!=='string')throw Error('Invalid assistant filter.');if(!['all','today','yesterday','month','last_month'].includes(p.date||'all'))throw Error('Unsupported date range.');return {action:p.action,page:p.page||'',date:p.date||'all',status:String(p.status||'').slice(0,60),term:String(p.term||'').slice(0,150)};}
export function dateBounds(range,today){const d=new Date(today+'T12:00:00Z');const prior=new Date(d);prior.setUTCDate(d.getUTCDate()-1);const last=new Date(d);last.setUTCDate(1);last.setUTCMonth(last.getUTCMonth()-1);const end=new Date(d);end.setUTCDate(0);if(range==='today')return {from:today,to:today};if(range==='yesterday')return {from:prior.toISOString().slice(0,10),to:prior.toISOString().slice(0,10)};if(range==='month')return {from:today.slice(0,7)+'-01',to:today};if(range==='last_month')return {from:last.toISOString().slice(0,10),to:end.toISOString().slice(0,10)};return {from:'',to:''};}
export function statusMatches(value,status){const st=norm(value);return !status||(status==='pending'?/pending|awaiting|under review|requested|draft|new|open/.test(st):st===norm(status));}
export function selectRows(rows,plan,today){const {from,to}=dateBounds(plan.date,today);return rows.filter(r=>{const date=r.date||'';return (!from||date&&date>=from&&date<=to)&&statusMatches(r.status,plan.status)&&(!plan.term||norm([r.reference,r.party,r.status,r.searchText].join(' ')).includes(norm(plan.term)));});}

export function answerRows(rows,plan,today){const filtered=selectRows(rows,plan,today);const missing=plan.date!=='all'?rows.filter(r=>!r.date).length:0;const scope=[plan.status,plan.date==='all'?'':plan.date.replace('_',' '),plan.term?'matching '+plan.term:''].filter(Boolean).join(', ');const base=`${plan.page}${scope?' ('+scope+')':''}: ${filtered.length} matching records.`;let text=base;if(plan.action==='total'){const known=filtered.filter(r=>typeof r.amount==='number'&&Number.isFinite(r.amount));const currencies=new Set(known.map(r=>r.currency).filter(Boolean));text+=known.length===filtered.length&&currencies.size<=1?` Saved amount total: ${known.reduce((s,r)=>s+r.amount,0).toLocaleString('en-IN',{maximumFractionDigits:2})}${currencies.size===1?' '+[...currencies][0]:''}. Currency not converted.`:' Amount total unavailable: some records have no verified amount or contain different currencies.';}if(missing)text+=` ${missing} undated records excluded.`;if(plan.date!=='all')text+=' Based on saved document dates (IST), not email arrival timestamps.';if(filtered.length>20)text+=' Showing the first 20 matching references.';if(plan.status==='pending')text+=' Pending includes draft, new, open, requested, awaiting and under-review statuses.';return {text,rows:filtered.slice(0,20).map(({searchText,...r})=>r),count:filtered.length,page:plan.page};}
export async function packHistory(value){const input=new TextEncoder().encode(JSON.stringify(value));if(input.length>100000)throw Error('Conversation entry is too large.');if(!globalThis.CompressionStream)throw Error('This browser does not support compressed history.');const buf=new Uint8Array(await new Response(new Blob([input]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let binary='';for(let i=0;i<buf.length;i+=8192)binary+=String.fromCharCode(...buf.subarray(i,i+8192));return btoa(binary);}
export async function unpackHistory(value){const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();const parts=[];let size=0;try{for(;;){const {done,value:chunk}=await reader.read();if(done)break;size+=chunk.length;if(size>100000)throw Error('History entry exceeds limit.');parts.push(chunk);}}finally{await reader.cancel();}return JSON.parse(await new Blob(parts).text());}

export function selectTasks(rows,plan,today){return selectRows(rows,{...plan,status:"",term:""},today);}

// FR35: deterministic greetings and inbox do not consume external AI quota.
export function localConversation(question,pages){
 const q=norm(question);
 if(/^(hi|hey|hello|good morning|good afternoon|good evening)( assistant| bro)?$/.test(q))return {action:'chat',text:q.startsWith('good')?`${q.split(' ').slice(0,2).join(' ').replace(/^./,c=>c.toUpperCase())}! How can I help you with the ERP?`:'Hello! How can I help you with the ERP?',locale:'en-IN'};
 if(/^(thank you|thanks|thank you bro|thanks bro)$/.test(q))return {action:'chat',text:"You're welcome!",locale:'en-IN'};
 if(/^(what can you do|help|help me)$/.test(q))return {action:'chat',text:'I can open permitted ERP pages, read supported records and reports, find documents, check your assigned tasks, and prepare supported transaction drafts for your review.',locale:'en-IN'};
 if(/^(how many|how much|count|show|list) (my )?pending tasks?( today| yesterday)?$/.test(q))return {action:'tasks',page:'',date:q.endsWith(' today')?'today':q.endsWith(' yesterday')?'yesterday':'all',status:'',locale:'en-IN'};
 if(/^(open|show|go to|navigate to) (my |the )?(task |employee |pending task )?inbox( page)?$/.test(q))return {action:'inbox',locale:'en-IN'};
 if(/^(open|show|go to|navigate to) (the )?(dashboard|home)( page)?$/.test(q)&&pages.includes('Home'))return {action:'navigate',page:'Home',date:'all',status:'',locale:'en-IN'};
 return null;
}
export function validLocale(v){return typeof v==='string'&&/^[a-z]{2,3}-[A-Z]{2}$/.test(v)?v:'en-IN';}
export function scriptLocale(s){const text=String(s);for(const [re,locale] of [[/\p{Script=Tamil}/u,'ta-IN'],[/\p{Script=Kannada}/u,'kn-IN'],[/\p{Script=Telugu}/u,'te-IN'],[/\p{Script=Malayalam}/u,'ml-IN'],[/\p{Script=Devanagari}/u,'hi-IN'],[/\p{Script=Bengali}/u,'bn-IN'],[/\p{Script=Gujarati}/u,'gu-IN'],[/\p{Script=Gurmukhi}/u,'pa-IN'],[/\p{Script=Oriya}/u,'or-IN']])if(re.test(text))return locale;return 'en-IN';}
export function validateExtendedPlan(p,pages){
 if(!p||typeof p!=='object')throw Error('The assistant could not interpret the request.');
 const locale=validLocale(p.locale);
 if(p.action==='control')return {...validateControl(p),locale};
 if(p.action==='screen')return {...validateScreenPlan(p),locale};
 if(p.action==='chat'){if(typeof p.text!=='string'||!p.text.trim()||p.text.length>2000)throw Error('Invalid conversational reply.');return {action:'chat',text:p.text,locale};}
 if(p.action==='inbox')return {action:'inbox',locale};
 if(p.action==='detail'){if(typeof p.term!=='string'||!p.term.trim()||p.term.length>150)throw Error('Specify an exact ERP record reference.');if(p.page&&!pages.includes(p.page))throw Error('This module is unavailable for your role.');return {action:'detail',term:p.term.trim(),page:p.page||'',locale};}
 if(p.action==='draft'){if(!pages.includes(p.page)||!p.draft||typeof p.draft!=='object'||Array.isArray(p.draft)||JSON.stringify(p.draft).length>18000)throw Error('This draft request is invalid or unavailable for your role.');return {action:'draft',page:p.page,draft:p.draft,locale};}
 if(p.action==='unsupported')throw Error('I cannot safely perform this request. Try a specific ERP page, record reference, count, or draft instruction.');
 return {...validatePlan(p,pages),locale};
}
