import {validateControl} from './erp-assistant-control.js';
import {validateScreenPlan} from './erp-assistant-screen.js';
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
 // A mentioned page is not necessarily the destination (e.g. 'Why did
 // you open Purchase Orders?' or 'Open a record from Purchase Orders').
 // Only resolve an unambiguous, explicit destination locally; otherwise
 // let the search-first resolver or a confirmed AI suggestion handle it.
 if(action==='navigate'){
  const direct=q.match(/^(?:please )?(?:(?:can|could|would) you )?(?:open(?: up)?|navigate(?: to)?|go to) (?:the )?(.+)$/);
  if(!direct)return null;
  const name=direct[1].replace(/ (?:please|boss)$/,'').replace(/ (?:today|yesterday|this month|last month)$/,'').replace(/ (?:page|screen|register)$/,'');
  const stripped=name.replace(/^(?:pending|approved|completed) /,'');
  const matches=[...new Set(candidates.filter(([a])=>a===direct[1]||a===name||a===stripped).map(([,p])=>p))];
  if(matches.length!==1||matches[0]!==page)return null;
 }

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
// Small talk stays local; product facts always come from the authorized master.
export function everydayReply(question){
 const q=norm(question).replace(/^(?:hey |hello )?dfab /,'').replace(/ (?:boss|bro|assistant|dfab|sir)$/,'').trim();
 if(/^(?:gm|g m|good morning|morning)$/.test(q))return 'Good morning! How can I help, boss?';
 if(/^(?:ga|g a|good afternoon|afternoon)$/.test(q))return 'Good afternoon, boss!';
 if(/^(?:ge|g e|good evening|evening|gevning|g evening)$/.test(q))return 'Good evening, boss!';
 if(/^(?:hi|hey|hello)$/.test(q))return 'Hello! How can I help, boss?';
 if(/^(?:how are you(?: doing)?|how is it going|are you there|are you ready)$/.test(q))return 'Ready to help, boss.';
 if(/^(?:thank you(?: very much)?|thanks(?: a lot)?|great|well done|nice work)$/.test(q))return 'You’re welcome, boss.';
 if(/^(?:who are you|what is your name|what can you do|help|help me)$/.test(q))return 'I’m the DFAB assistant, boss. Ask me about ERP records, product codes, workflows, screen controls or public web search.';
 return null;
}
export function productQuestion(question){
 const q=String(question??'').trim().replace(/[?!]+$/,'').replace(/\.$/,'').replace(/^(?:please |(?:can|could|would) you )/i,'').trim();
 if(/\b(?:change|update|delete|approve|create|save|set|edit|write)\b/i.test(q))return null;
 const patterns=[/^(?:what (?:is|are)(?: the)?|tell me(?: the)?|give me(?: the)?|show(?: me)?(?: the)?|find(?: the)?|get(?: me)?(?: the)?|check(?: the)?|do we have)\s+(?:dfab )?(product codes?|item codes?|products?|items?|product details|hsn code|stock uom|product status)\s+(?:of |for |matching |with )?(.+)$/i,/^(?:what is|tell me|give me|show me|find|check)\s+(?:the )?(.+?)\s+(product code|item code|hsn code|stock uom|product status|product details)$/i,/^(?:product codes?|item codes?)\s+(?:of |for )(.+)$/i];
 let m=q.match(patterns[0]);let field=m?.[1],term=m?.[2];if(!m&&(m=q.match(patterns[1]))){term=m[1];field=m[2];}if(!m&&(m=q.match(patterns[2]))){term=m[1];field='product code';}
 if(!m||!term||term.length>150||/^(?:all|the|a|an|master|list|today|yesterday|this page)$/i.test(term)||/\b(?:on google|online|on the web|internet)\b/i.test(term))return null;
 return {term:term.trim(),field:/hsn/i.test(field)?'hsn':/uom/i.test(field)?'uom':/status/i.test(field)?'status':/details/i.test(field)?'details':'code'};
}
// Match explicit grade notation without treating 316L as 316 or 1316 as 316.
export function productMatches(rows,term){
 const q=norm(term);if(!q)return [];
 const grade=q.match(/^(?:(?:ss|aisi|stainless steel) ?)?(304l?|316l?|310s?|321|duplex)$/i);
 const normalized=v=>norm(v).replace(/\b(ss|aisi|stainless steel) ?(\d{3}[a-z]?)\b/g,'$2');
 const needle=grade?grade[1]:q;
 return rows.filter(r=>{if(!r?.reference)return false;const fields=[r.reference,r.party,r.searchText];return fields.some(v=>grade?normalized(v).split(' ').includes(needle):norm(v)===q||(' '+norm(v)+' ').includes(' '+q+' '));});
}
export function productAnswer(rows,query){
 const matches=productMatches(rows,query.term);const fieldLabels={hsn:'HSN',uom:'Stock UOM',status:'Status'};
 const line=r=>{const value=fieldLabels[query.field]?` — ${fieldLabels[query.field]}: ${r.productFields?.[query.field]||'Not recorded'}`:query.field==='details'?Object.entries(fieldLabels).map(([k,label])=>` — ${label}: ${r.productFields?.[k]||'Not recorded'}`).join(''):'';return `${r.reference}${r.party?' — '+r.party:''}${value}`;};
 if(!matches.length)return {text:`No matching product in the accessible DFAB Product Master for ${query.term}, boss.`,spoken:`No matching product found for ${query.term}, boss.`,matches};
 const shown=matches.slice(0,10);return {text:`DFAB Product Master: ${matches.length} match${matches.length===1?'':'es'} for ${query.term}.\n${shown.map((r,i)=>`${i+1}. ${line(r)}`).join('\n')}${matches.length>shown.length?'\nShowing first 10; narrow by size or description.':''}`,spoken:matches.length===1?line(matches[0]):`Found ${matches.length} products, boss. ${matches.length>10?'Narrow by size or description.':'The codes are on screen.'}`,matches};
}
export function publicQuestion(question){
 const q=String(question??'').trim();const m=q.match(/^(?:(?:please |(?:can|could|would) you )?(?:search (?:the )?(?:web|internet)|google search|search (?:on )?google|google|look up online|look online)(?: for)?\s+(.+)|(?:please |(?:can|could|would) you )?(?:look up|find|check|search)\s+(.+?)\s+(?:online|on google|on the web|on the internet))[?!]*$/i);return (m?.[1]||m?.[2]||'').trim();
}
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

// Carry only a verified read plan, never a write action or invented record data.
export function followupReadPlan(question,last,readablePages){
 if(!last||!['count','list','total'].includes(last.action)||!readablePages.includes(last.page))return null;
 const q=norm(question);
 const m=q.match(/^(?:(?:and|what about|how about|same for) )?(today|yesterday|this month|last month|all dates)$/);
 if(m)return {...last,date:({'this month':'month','last month':'last_month','all dates':'all'})[m[1]]||m[1]};
 if(/^(?:show|list|read) (?:them|those|these|the matching records)$/.test(q))return {...last,action:'list'};
 if(/^(?:how many(?: are there)?|count (?:them|those|these|the matching records))$/.test(q))return {...last,action:'count'};
 if(/^(?:what is the total(?: amount| value)?|total (?:amount|value)(?: of (?:those|them))?)$/.test(q))return {...last,action:'total'};
 return null;
}
// Cross-module summary from the authorized transaction registry, not model guesses.
export function transactionOverviewPlan(question,knowledge,readablePages){
 const q=norm(question);const m=q.match(/^(?:(?:give me|show me|show|give|read) (?:an? |the )?)?(?:(today|yesterday|this month|last month) s? )?(?:erp |transaction |transactions )?(?:overview|summary|activity summary|transaction summary|transactions summary)(?: (?:for )?(today|yesterday|this month|last month))?$/);
 if(!m)return null;const date=({'this month':'month','last month':'last_month'})[m[1]||m[2]]||m[1]||m[2]||'all';
 const pages=(knowledge?.entries||[]).filter(e=>e.fields?.length&&e.sections?.includes('Workflow')&&readablePages.includes(e.page)).map(e=>e.page);
 return pages.length?{date,pages:[...new Set(pages)]}:null;
}
export function summarizeTransactions(plan,readRows,today){
 const counts=[],unavailable=[];for(const page of plan.pages){try{const rows=readRows(page);if(!Array.isArray(rows))throw Error('Invalid data');const matching=selectRows(rows,{date:plan.date,status:'',term:''},today);counts.push({page,count:matching.length,undated:plan.date==='all'?0:rows.filter(r=>!r.date).length});}catch{unavailable.push(page);}}
 const total=counts.reduce((n,r)=>n+r.count,0),undated=counts.reduce((n,r)=>n+r.undated,0);
 const title=`ERP transaction summary (${plan.date==='all'?'all saved dates':plan.date.replace('_',' ')}): ${total} matching records across ${counts.length} readable modules.`;
 return {text:[title,...counts.map(r=>`${r.page}: ${r.count}`),...(undated?[`${undated} undated records excluded.`]:[]),...(unavailable.length?[`Could not read: ${unavailable.join(', ')}. These modules are excluded, not counted as zero.`]:[])].join('\n'),spoken:title+(unavailable.length?' Some modules could not be read.':'')+' Details are on screen.',localScreenData:true,failed:!counts.length};
}

// Explicit, read-only contextual intents. No fuzzy writes or permission escalation.
const scopeNormalize=s=>String(s??'').trim().toLowerCase().replace(/[?.!]+$/,'').replace(/\s+/g,' ');
export function contextualRead(question,page,readablePages=[]){
 if(!readablePages.includes(page))return null;
 const q=scopeNormalize(question).replace(/^(?:(?:please|can you|could you|would you) )+/,'');
 const m=q.match(/^(how many|count|show|list|read|what is the total|total)(?: me)?(?: (?:the|all))?(?: (pending|approved|completed))? (?:records|entries|documents|transactions)(?: (?:on|in|from) (?:this|the current) (?:page|register|section))?(?: (today|yesterday|this month|last month))?$/);
 if(!m)return null;
 return {action:/^(how many|count)$/.test(m[1])?'count':/total/.test(m[1])?'total':'list',page,status:m[2]||'',date:({'this month':'month','last month':'last_month'})[m[3]]||m[3]||'all',term:''};
}
export function accessInventory(question,{pages=[],readablePages=[],draftPages=[],canView=()=>false}={}){
 const q=scopeNormalize(question).replace(/^(?:(?:please|can you|could you) )+/,'');
 if(!/^(?:what (?:pages|modules|data) can (?:you|i) access|what can you access|show(?: me)? (?:all )?(?:accessible|available|permitted) (?:pages|modules|data sources)|list (?:all )?(?:accessible|available|permitted) (?:pages|modules|data sources))$/.test(q))return null;
 const allowed=[...new Set(pages)].filter(canView),read=allowed.filter(p=>readablePages.includes(p)),screen=allowed.filter(p=>!readablePages.includes(p)),draft=allowed.filter(p=>draftPages.includes(p));
 return {text:[`${allowed.length} accessible ERP pages.`, `Direct register queries (${read.length}): ${read.join(', ')||'None'}.`, `Screen-based access (${screen.length}): ${screen.join(', ')||'None'}.`, `Draft creation (${draft.length}): ${draft.join(', ')||'None'}.`, ...(allowed.includes('WorkCenter/Machine Master')?['Additional direct queries: workcenters and machines.']:[]),...(allowed.includes('Quality Master')?['Additional direct queries: quality materials, WPS and electrodes.']:[]),'Administration, security and confidential controls require manual operation. All actions remain subject to ERP permissions and existing validation.'].join('\n'),spoken:`You can access ${allowed.length} ERP pages. The full list is on screen.`,localScreenData:true};
}

// Additional live master readers use only these existing ERP storage mappings.
// They are read-only and stay separate from register navigation because some
// master records have composite identities or are displayed in nested panels.
const masterSources=Object.freeze({
 workcenters:{page:'WorkCenter/Machine Master',key:'dfab-live-workcenters',label:'workcenters'},
 machines:{page:'WorkCenter/Machine Master',key:'dfab-live-machines',label:'machines'},
 materials:{page:'Quality Master',key:'dfab-live-quality-materials',label:'quality materials'},
 wps:{page:'Quality Master',key:'dfab-live-quality-wps',label:'WPS records'},
 electrodes:{page:'Quality Master',key:'dfab-live-quality-electrodes',label:'electrodes'}
});
export function masterSource(kind){return Object.hasOwn(masterSources,kind)?masterSources[kind]:null;}
export function masterDataPlan(question){
 const m=String(question??'').trim().replace(/[?!]+$/,'').match(/^(?:(?:please|can you|could you|would you)\s+)*(how many|count|list|show|read|find|check)(?: me)?(?: (?:the|all))?\s+(work ?centers?|machines?|quality materials?|wps(?: records?)?|electrodes?)(?:(?: (?:in|for|under|matching|named|with code))?\s+(.+?))?\s*$/i);
 if(!m)return null;
 const key=norm(m[2]).replace(/ /g,'');const kind=/^workcenters?$/.test(key)?'workcenters':/^machines?$/.test(key)?'machines':/^qualitymaterials?$/.test(key)?'materials':/^wps/.test(key)?'wps':'electrodes';
 const term=(m[3]||'').trim().replace(/[.]$/,'');
 if(term.length>150||/\b(?:then|and|or|except|before|after|today|yesterday|month|year|delete|approve|edit|save|create|remove|password|token|secret|api key|account number|ifsc|permission)\b/i.test(term)||/^(?:page|screen|menu|module|section|tab|button)$/i.test(term))return null;
 return {kind,page:masterSources[kind].page,action:/^(?:how many|count)$/i.test(m[1])?'count':'list',term};
}
export function masterDataAnswer(plan,rows){
 const source=masterSource(plan.kind);if(!source||!Array.isArray(rows))throw Error('Master data is unavailable.');
 const safe=v=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,180):'';
 const entries=rows.flatMap(r=>{
  if(plan.kind==='materials')return typeof r==='string'&&safe(r)?[{name:safe(r),fields:[]}]:[];
  if(!r||typeof r!=='object'||Array.isArray(r))return [];
  const name=safe(r.name);if(!name)return [];
  const keys=plan.kind==='workcenters'?[['Location','location']]:plan.kind==='machines'?[['Code','code'],['Workcenter','workcenter'],['Make','make'],['Model','model'],['Cost per hour','cost'],['Maintenance due','maintenanceDue']]:plan.kind==='wps'?[['Material','material']]:[['Material','material'],['WPS','wps']];
  return [{name,fields:keys.map(([label,key])=>[label,safe(r[key])]).filter(([,v])=>v)}];
 });
 const term=norm(plan.term||'');const matches=entries.filter(r=>!term||norm([r.name,...r.fields.map(([,v])=>v)].join(' ')).includes(term));
 const title=`${source.label}: ${matches.length} matching records${plan.term?' for '+plan.term:''}.`;
 const lines=plan.action==='count'?[]:matches.slice(0,20).map((r,i)=>`${i+1}. ${r.name}${r.fields.length?' — '+r.fields.map(([k,v])=>`${k}: ${v}`).join(' · '):''}`);
 return {text:[title,...lines,...(plan.action!=='count'&&matches.length>20?['Showing first 20. Narrow your search to view more matching records.']:[])].join('\n'),spoken:title+(lines.length?' Details are on screen.':''),localScreenData:true,count:matches.length,page:source.page};
}
