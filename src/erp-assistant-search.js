import {parseRowReference} from './erp-assistant-control.js';
// FR58: permission-scoped, search-first resolution. This module never clicks,
// changes data, corrects transcripts, or sends record contents to the AI.
const fold=value=>String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase();
const words=value=>fold(value).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const protectedName=/\b(?:password|passcode|secret|credential|token|api key|bank account|account number|ifsc|otp|permissions?|admin control|role permissions|seal uploads|assistant history|change password|security)\b/i;
const protectedPage=/\b(?:admin|users|user roles|role permissions|settings|security|login|password|database backup|assistant history|seal uploads)\b/i;
const restrictedPage=value=>protectedPage.test(value)||protectedName.test(value);
const unsafeIntent=/\b(?:delete|remove|archive|approve|reject|save|submit|release|post|send|upload|import|export|backup|logout|edit|modify|change|create|fill|type|enter|print|fetch|scroll|clear|reset|close|cancel)\b/i;
const explicitControl=/\b(?:button|tab|field|dropdown|drop down|checkbox|input|filter|search box|page number|next page|previous page)\b/i;
const rank=(term,value)=>{const t=fold(term),v=fold(value);if(!v||!t)return 0;if(v===t)return 3;if(t.length>=2&&v.startsWith(t+' '))return 2;if(t.length>=2&&v.includes(t))return 1;return 0;};
const clean=value=>String(value??'').trim().replace(/^"([\s\S]*)"$/,'$1');
const validTerm=value=>value.length>=2&&value.length<=150&&!protectedName.test(value)&&!unsafeIntent.test(value)&&!explicitControl.test(value)&&! /^(?:this|that|it|there|here|the same|all|everything|next|previous|back|\d+(?:st|nd|rd|th)?|first|second|third|fourth|fifth)(?:\s+(?:page|row|record|link))?$/i.test(value);

// Only read/open intents can enter the search-first fallback. In particular,
// 'click Save', 'edit ABB', and 'type ABB' must stay with validated handlers.
export function searchFirstIntent(question,{pages=[],readablePages=pages,screenPlan=null,controlPlan=null}={}){
 const text=String(question??'').trim().replace(/[!?]+$/,'').replace(/\.(?=\s*$)/,'').replace(/^(?:(?:please\s+|(?:can|could|would) you\s+|i (?:want|need|would like) you to\s+))+/i,'').replace(/\s+please$/i,'');
 if(controlPlan&&!['section'].includes(controlPlan.operation))return null;
 if(screenPlan&&!['open_named_row','open_link','read_named_row','click','choose'].includes(screenPlan.operation))return null;
 const match=text.match(/^(open(?: up)?|click|select|follow|visit|view|read|find|look for|locate|show me|(?:go|navigate|move|return|switch)(?: back| over)? to|(?:take|bring|get) me (?:back )?to|i (?:want|need|would like) to (?:open|see|find|go to|visit))\s+(?:the\s+)?(.+)$/i);
 if(!match)return null;
 const verb=match[1].toLowerCase();let term=clean(screenPlan?.operation==='open_named_row'||screenPlan?.operation==='read_named_row'?screenPlan.term:screenPlan?.operation==='open_link'?screenPlan.label:match[2]);
 let scope='';const scoped=term.match(/^(.+?)\s+(?:in|on|under|from)\s+(?:the\s+)?(.+)$/i);
 if(scoped){const destination=pages.filter(p=>words(p)===words(scoped[2].replace(/\s+(?:page|register|list)$/i,'')));if(destination.length===1){scope=destination[0];term=clean(scoped[1]);}}
 let recordOnly=/\s+(?:company\s+)?(?:row|record)$/i.test(term)||['open_named_row','read_named_row'].includes(screenPlan?.operation);
 const pageOnly=/\s+(?:page|menu|module|section|screen)$/i.test(term)&&!recordOnly;
 // Explicit record-type prefixes use the real readable source. Do not
 // reinterpret a known page name, e.g. 'Open Customer Master', as a record.
 if(!scope&&!pageOnly&&!pages.some(p=>words(p)===words(term))){
  const sourceAliases=[['customer','Customers'],['vendor','Vendors'],['prospect','Prospects'],['product','Products'],['purchase order','Purchase Orders'],['sales order','Sales Orders'],['sales enquiry','Sales Enquiries'],['sales quotation','Sales Quotations'],['quotation','Sales Quotations'],['route card','Route Card'],['work order','Work Order']];
  const labels=[...readablePages.map(p=>[p,p]),...sourceAliases.filter(([,p])=>readablePages.includes(p))].filter(([,p])=>pages.includes(p)&&!restrictedPage(p)).sort((a,b)=>b[0].length-a[0].length);
  const generic=/^(?:list|master|register|report|menu|section|page|module|details|overview|summary|new|all)(?:\s+(?:page|section|menu))?$/i;
  for(const [label,page] of labels){const lower=fold(term),key=fold(label);if(!lower.startsWith(key+' '))continue;const rest=clean(term.slice(label.length).replace(/^\s+(?:named|number|no\.?|reference)\s+/i,'').trim());if(!validTerm(rest)||generic.test(rest)||/^(?:today|yesterday|this month|last month|pending|approved|completed)$/i.test(rest))continue;scope=page;term=rest;recordOnly=true;break;}
  const namedCompany=term.match(/^company (?:named |called )?(.+)$/i);if(!scope&&namedCompany&&validTerm(namedCompany[1])){term=clean(namedCompany[1]);recordOnly=true;}
 }

 term=clean(term.replace(/\s+(?:company\s+)?(?:row|record|link|page|menu|module|section|screen)$/i,'').replace(/^link\s+(?:named\s+)?/i,''));
 if(!validTerm(term)||explicitControl.test(text)||unsafeIntent.test(term))return null;
 const mode=verb==='read'||screenPlan?.operation==='read_named_row'?'read':/(?:^|\s)(?:find|look for|locate|show me)$/.test(verb)?'find':'open';
 // Do not turn an explicit dropdown selection or arbitrary button click into a record open.
 if(screenPlan?.operation==='choose'||verb==='select'&&!recordOnly)return null;
 return {term,scope,mode,recordOnly,pageOnly};
}

// Labels are real permission-filtered pages/groups, not invented AI aliases.
// Exact destinations can open; partial results are suggestions only.
export function searchCatalog(intent,knowledge,pages=[]){
 if(!intent||intent.recordOnly||intent.scope)return [];
 const allowed=new Set(pages),entries=new Map();
 for(const page of pages)if(!restrictedPage(page))entries.set(page,{page,paths:[]});
 for(const e of knowledge?.entries||[])if(allowed.has(e.page)&&!restrictedPage(e.page))entries.set(e.page,e);
 const candidates=[];
 for(const e of entries.values()){
  const labels=[e.page,...(e.paths||[]).flatMap(p=>[p,p.split(' → ').at(-1),p.split(' → ').slice(-2).join(' ')])];
  const score=Math.max(0,...labels.map(v=>rank(intent.term,v)));
  const bestPath=[...(e.paths||[])].sort((a,b)=>Math.max(rank(intent.term,b),rank(intent.term,b.split(' → ').at(-1)))-Math.max(rank(intent.term,a),rank(intent.term,a.split(' → ').at(-1))))[0];
  if(score)candidates.push({kind:'page',page:e.page,label:e.page,path:bestPath?.split(' → ').join('/')||e.page,score});
 }
 for(const g of knowledge?.groups||[]){if(restrictedPage(g.label)||!entries.size||![...entries.values()].some(e=>e.paths?.some(p=>p.split(' → ').join('/').startsWith(g.path+'/'))))continue;const score=Math.max(rank(intent.term,g.label),rank(intent.term,g.path.replaceAll('/',' ')));if(score)candidates.push({kind:'group',path:g.path,label:g.label,score});}
 return candidates.sort((a,b)=>b.score-a.score||a.label.localeCompare(b.label));
}

// Search the same permission-scoped registry used by assistant live reads,
// plus the existing ERP global index. No arbitrary storage or network reads.
export function searchAuthorizedRecords(intent,{pages=[],readablePages=[],readRows,search,canView=()=>true,maxResults=30}={}){
 const allowed=new Set(pages),results=new Map(),unavailable=[];let truncated=false;
 if(!intent||intent.pageOnly)return {matches:[],unavailable,truncated};
 const permitted=page=>allowed.has(page)&&!restrictedPage(page)&&(!intent.scope||intent.scope===page)&&canView(page);
 const put=(page,reference,name,score)=>{
  reference=String(reference??'').trim();name=String(name??'').trim();if(protectedName.test(name))name='';if(!permitted(page)||!reference||reference.length>150||protectedName.test(reference)||!score)return;
  const key=JSON.stringify([page,reference]);const old=results.get(key);if(!old||score>old.score)results.set(key,{kind:'record',page,reference,title:name&&name!==reference?`${reference} · ${name.slice(0,180)}`:reference,label:reference,score});
 };
 const readable=new Set(readablePages.filter(permitted));
 for(const page of readable){try{const rows=readRows(page);if(!Array.isArray(rows))throw Error('Invalid record source');for(const row of rows){const sourcePage=row.page||page;if(!permitted(sourcePage)||sourcePage!==page&&readable.has(sourcePage))continue;const reference=row.reference,name=row.party||'';const score=Math.max(rank(intent.term,reference),rank(intent.term,name),rank(intent.term,row.searchText)?1:0);put(sourcePage,reference,name,score);}}catch{unavailable.push(page);}}
 // Only use indexed results from modules without a verified read adapter,
 // to avoid resurrecting archived/test rows excluded by the canonical reader.
 if(typeof search==='function'){try{const hits=search(intent.term);if(!Array.isArray(hits))throw Error('Invalid search index');if(hits.length>=100)truncated=true;for(const hit of hits){if(readable.has(hit.page))continue;const reference=String(hit.reference??''),title=String(hit.title??'');const name=title.startsWith(reference+' · ')?title.slice(reference.length+3):title;const score=Math.max(rank(intent.term,reference),rank(intent.term,name),1);put(hit.page,reference,name,score);}}catch{unavailable.push('global index');}}
 const all=[...results.values()].sort((a,b)=>b.score-a.score||a.page.localeCompare(b.page)||a.reference.localeCompare(b.reference));
 return {matches:all.slice(0,maxResults),unavailable:[...new Set(unavailable)],truncated:truncated||all.length>maxResults};
}
export function searchDecision(catalog,records,{mode='open',truncated=false,unavailable=[]}={}){
 const options=[...catalog,...records].sort((a,b)=>b.score-a.score);
 if(!options.length)return {kind:'none'};
 const exact=options.filter(x=>x.score===3);
 // A unique exact match is only automatic if the registry has no unreadable
 // sources or truncation. Partial matches and duplicates always need a choice.
 if(mode!=='find'&&exact.length===1&&!truncated&&!unavailable.length)return {kind:'match',candidate:exact[0]};
 return {kind:'choices',options:options.slice(0,10),more:options.length>10||truncated};
}
export function searchChoiceNumber(question,hasChoices=false){
 const text=String(question).trim();
 // A spoken “no. 2” is an option number only when a numbered list is active.
 // Do not reinterpret a refusal, page number, row number or business value.
 const numericWords=['one','two','three','four','five','six','seven','eight','nine','ten'];
 const ordinalWords=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
 const number=word=>/^\d+$/.test(word)?Number(word):numericWords.includes(word.toLowerCase())?numericWords.indexOf(word.toLowerCase())+1:ordinalWords.includes(word.toLowerCase())?ordinalWords.indexOf(word.toLowerCase())+1:null;
 if(hasChoices){
  const q=text.replace(/[.!?]+$/,'').replace(/^(?:please\s+)?(?:(?:open|select|choose|click|tap|read|show|go to|take me to|go with|i want|i choose)\s+)?(?:the\s+)?/i,'').trim();
  const m=q.match(/^(?:(?:option|choice|result)\s+)?(?:number|no\.?)(?:\s|,|:)*(\d+|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+(?:please|boss|one))?$/i)||q.match(/^(?:option|choice)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+(?:please|boss))?$/i)||q.match(/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+(?:please|boss))?$/i);
  if(m){const n=number(m[1]);return Number.isSafeInteger(n)?n:null;}
 }
 const ordinal=text.match(/^(?:(?:open|select|choose|read|show)\s+(?:the\s+)?)?(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+result[.!?]*$/i);
 if(ordinal)return number(ordinal[1]);
 const m=text.match(/^(?:(?:open|select|choose|read|show)\s+(?:the\s+)?)?result\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)[.!?]*$/i);
 if(!m){const r=hasChoices?parseRowReference(question):null;return r&&!r.explicitRow&&r.operation!=='edit'?r.row:null;}
 const n=number(m[1]);return Number.isSafeInteger(n)?n:null;
}
export function searchChoiceText(decision,term,unavailable=[]){return [`Found ${decision.options.length}${decision.more?'+':''} matching choices for ${term}.`,...decision.options.map((x,i)=>`${i+1}. ${x.kind==='record'?`${x.page} — ${x.title}`:x.kind==='group'?x.path.replaceAll('/',' → '):x.path.replaceAll('/',' → ')}`),...(unavailable.length?['Some sources could not be checked.']:[]),'Say the option number, for example “Number 2”.'].join('\n');}

// A named reply can select an immutable pending option, but only when unique.
// Preserve punctuation in business references; never fuzzy match or infer IDs.
export function namedChoiceNumber(question,options=[]){
 const text=String(question??'').trim().replace(/[.!?]+$/,'');
 const target=fold(text.replace(/^(?:(?:please|can you|could you|would you)\s+)*(?:(?:open|select|choose|click|tap|read|view|show|go to|take me to|go with|i want|i choose)\s+)?(?:the\s+)?/i,'').replace(/\s+please$/i,''));
 if(!target||/^(?:yes|no|ok|okay|sure|continue|cancel|stop|back|next|that|this|it|there|here)$/.test(target))return null;
 const hits=options.flatMap((option,i)=>(option.kind==='record'?[option.reference,option.title,option.label]:[option.label,option.kind==='page'?option.page:null,option.path,option.path?.replaceAll('/',' → ')]).some(value=>value&&fold(value)===target)?[i+1]:[]);
 return hits.length===1?hits[0]:null;
}
