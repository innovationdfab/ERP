// Resolve only navigation vocabulary, never alter business data or free text.
import {enquiryReceivedDate} from './enquiry-mail-model.js';
import {dateBounds} from './erp-assistant-model.js';
const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={'master':'masters','master section':'masters','master sections':'masters','production master':'production masters','other master':'other masters','transaction':'transactions','feature':'features','report':'reports','inquiry mail':'enquiry mail','enquiry email':'enquiry mail','inquiry email':'enquiry mail','enquiry':'enquiry mail','inquiry':'enquiry mail','query':'enquiry mail','product list':'list','purchase order':'purchase orders','sales enquiry':'sales enquiries','sales inquiry':'sales enquiries'};
const canon=s=>aliases[norm(s)]||norm(s);
// FR66: normalize only the grammar of menu requests, never the displayed
// transcript, customer names, document references or form values. The actual
// report group is Master Reports, not a particular master report.
const groupKey=s=>canon(s).replace(/\bmasters(?= reports?$)/,'master').replace(/\breport$/,'reports');
function menuCommandText(text){
 let q=String(text??'').trim().replace(/[.!?]+$/,'');
 q=q.replace(/^(?:i (?:am )?asking you(?: to| for)?|i['’]m asking you(?: to| for)?)\s+/i,'');
 const trailing=q.match(/^(.+?)[, ]+\s*(?:please\s+)?(?:open|expand|go to)\s+(?:that(?: one)?|this(?: one)?|it)$/i);
 if(trailing&&!/\b(?:do not|don['’]?t|never|instead|not|except)\b/i.test(q)){const target=trailing[1].trim();q=/^(?:open|expand|go to)\s/i.test(target)?target:'open '+target;}
 return q;
}
export function menuInstruction(text,knowledge,context='',{}={}){
 const command=menuCommandText(text).replace(/^(features?|masters?) (?:main )?section (?:select|open|navigate to) /i,'open $1 ');
 const m=command.match(/^(?:please\s+)?(?:(?:can|could|would) you\s+)?(open|expand|show|select|navigate(?: to)?|go to|click|move to)\s+(?:the\s+)?(.+)$/i);
 const raw=norm(m?m[2]:command);if(!raw||/\b(row|record|button|today|yesterday|then|and|field|dropdown|item|filter|print|save|approve|delete|edit|create|type|enter|search|fill|change)\b/.test(raw))return null;
 const explicitPage=/\bpage$/.test(raw),explicitTab=/\btab$/.test(raw);
 if(explicitTab)return null; // The existing active-screen controller owns tabs.
 const stripped=raw.replace(/\s+(?:main section|sub section|section|menu|module|page)$/,'');
 const target=canon(stripped);const entries=knowledge?.entries||[],groups=knowledge?.groups||[];
 const groupMatches=groups.filter(g=>groupKey(g.path.replaceAll('/',' '))===groupKey(stripped)||groupKey(g.label)===groupKey(stripped));
 const groupRequested=!explicitPage||!entries.some(e=>[e.page,...(e.paths||[]).map(p=>p.split(' → ').at(-1))].some(n=>norm(n)===stripped||canon(n)===target));
 if(groupRequested&&groupMatches.length===1)return {kind:'group',...groupMatches[0]};
 if(groupRequested&&groupMatches.length>1){const inContext=groupMatches.filter(g=>context&&g.path.startsWith(context+'/'));return inContext.length===1?{kind:'group',...inContext[0]}:{kind:'ambiguous',options:(inContext.length?inContext:groupMatches).map(g=>({kind:'group',...g,score:3}))};}
 // Bare names may expand an actual group, but never select a data page.
 if(!m)return null;
 if(/^show$/i.test(m[1])&&!explicitPage&&!/\b(?:section|menu|module)$/.test(raw))return null;
 const candidates=entries.flatMap(e=>(e.paths||[]).map(p=>({page:e.page,path:p.split(' → ').join('/'),label:p.split(' → ').at(-1)})));
 const scoped=context?candidates.filter(e=>e.path.startsWith(context+'/')):[];
 const scopedTarget=target==='enquiry mail'&&!/mail|email/.test(stripped)&&context!=='Features'?stripped:target;
 const fullTarget=raw.replace(/\b(?:main section|sub section|section|menu|module|page|select|open)\b/g,' ').replace(/\s+/g,' ').trim();
 const explicit=candidates.filter(e=>norm(e.path.replaceAll('/',' '))===fullTarget||norm(e.path.replaceAll('/',' '))===raw||norm(e.path.replaceAll('/',' '))===target||/^(?:features?|feature) (?:enquiry|inquiry|query|enquiry mail|inquiry mail)$/.test(fullTarget)&&e.page==='Enquiry Mail');
 if(explicit.length===1)return {kind:'page',...explicit[0]};
 // Select/Click on a non-navigation screen belongs to the existing screen controller.
 if(/^(?:select|click|show)$/i.test(m[1])&&!context&&!/\b(?:page|section|menu|module)$/.test(raw))return null;
 for(const pool of [scoped,candidates]){
  const lookup=pool===scoped?target:scopedTarget;
  const exact=pool.filter(e=>norm(e.label)===stripped||norm(e.label)===lookup||norm(e.page)===stripped||norm(e.page)===lookup);
  const pages=[...new Set(exact.map(e=>e.page))];if(pages.length===1)return {kind:'page',...exact[0]};if(pages.length>1)return {kind:'ambiguous',options:pages.map(page=>({kind:'page',...exact.find(e=>e.page===page),score:3}))};
 }
 return null;
}
// Preserve the spoken transcript exactly; no alternative substitution.
export function correctedNavigationSpeech(text){return String(text);}
export function mailboxInstruction(text,currentPage,context=''){
 const q=norm(text);const explicit=/\b(?:enquiry|inquiry|query|rfq) (?:mail|email|inbox|emails|mails)\b|\bfeatures?\b/.test(q);
 if(!explicit&&currentPage!=='Enquiry Mail'&&context!=='Features')return null;
 if(/\bsales (?:enquiry|enquiries|inquiry|inquiries)\b/.test(q)&&!/\b(?:mail|email|inbox)\b/.test(q))return null;
 if(!/\b(?:check|find|any|new|how many|count|received|receive|list)\b/.test(q)||!/\b(?:enquir(?:y|ies)|inquir(?:y|ies)|quer(?:y|ies)|rfqs?|mails?|emails?)\b/.test(q))return null;
 if(/\b(?:for|from|between|before|after|last week|this week|unread|not imported|unimported)\b/.test(q))return null;
 return {date:/\byesterday\b/.test(q)?'yesterday':/\bthis month\b/.test(q)?'month':/\blast month\b/.test(q)?'last_month':'today',existence:/\b(?:any|is there|are there)\b/.test(q)&&!/\b(?:how many|count|list)\b/.test(q)};
}
export async function countEnquiryMail(read,{date='today',today,isCurrent=()=>true,maxPages=10,existence=false}={}){
 const {from,to}=dateBounds(date,today);const scope=date==='month'?'this month':date==='last_month'?'last month':date;const seen=new Set();let count=0,unknown=0,complete=false;
 for(let page=1;page<=maxPages;page++){
  if(!isCurrent())throw Error('Request cancelled.');const data=await read(page);if(!isCurrent())throw Error('Request cancelled.');
  if(!Array.isArray(data?.messages)||typeof data.hasMore!=='boolean')throw Error('Could not verify the enquiry mailbox response.');
  for(const mail of data.messages){if(!mail?.key||seen.has(mail.key))continue;seen.add(mail.key);const d=enquiryReceivedDate(mail.received);if(!d){unknown++;continue;}if(d>=from&&d<=to)count++;}
  if(existence&&count>0)return {count,text:`Yes, at least ${count} enquiry email${count===1?'':'s'} received ${scope}.`};
  if(!data.hasMore){complete=true;break;}
 }
 if(existence&&!count&&!complete)return {count,text:`No enquiry emails found ${scope} in the first ${maxPages} mailbox pages. More pages remain.`};
 return {count,text:`${complete?'':'At least '}${count} enquiry email${count===1?'':'s'} received ${scope}.${complete?'':' Checked the first '+maxPages+' mailbox pages.'}${unknown?' '+unknown+' undated email(s) excluded.':''}`};
}

// FR56: contextual intents are resolved against the same permission-filtered
// catalog used by the sidebar. Only command grammar is normalized; transcripts,
// company names, references and field values are never silently corrected.
const commandText=text=>String(text??'').trim().replace(/[.!?]+$/,'').replace(/^(?:(?:please\s+|(?:can|could|would) you\s+|i (?:want|would like) you to\s+|let['’]s\s+))+/i,'').replace(/\s+please$/i,'');
export function contextualNavigation(text,knowledge,context='',pages=[]){
 const q=commandText(menuCommandText(text));
 const m=q.match(/^(?:(?:take|bring|get) me (?:back )?to|(?:go|move|navigate|return|switch)(?: back| over)? to|open(?: up)?|expand|show(?: me)?|bring up|visit|head to|select|click|i (?:want|need|would like) to (?:go to|open|see|visit|navigate to))\s+(?:the\s+)?(.+)$/i)||q.match(/^go (home)$/i);
 if(!m)return null;
 const target=norm(m[1]);
 // The active screen owns rows, links, buttons, tabs, record references and filters.
 if(/\b(?:row|record|link|button|tab|field|dropdown|item|today|yesterday|then|and|search|filter|edit|save|approve|delete|create|type|enter|fill|change)\b/.test(target))return null;
 if(/^(?:home|home page|home screen|dashboard|dashboard page|dashboard screen)$/.test(target)&&pages.includes('Home'))return {kind:'page',page:'Home',path:'Home'};
 const match=menuInstruction(q,knowledge,context);if(match)return match;
 if(/^(?:click|select|show)\s/i.test(q)&&!context&&!/\b(?:page|menu|section|module)$/.test(target))return null;
 const normalized='open '+m[1].replace(/\s+screen$/i,' page');
 const fallback=menuInstruction(normalized,knowledge,context);if(fallback)return fallback;
 // Include catalog destinations which have no sidebar path (e.g. Home).
 const stripped=target.replace(/\s+(?:page|screen|menu|section|module)$/,'');
 const hits=(knowledge?.entries||[]).filter(e=>(norm(e.page)===stripped||canon(e.page)===canon(stripped))&&pages.includes(e.page));
 if(hits.length===1)return {kind:'page',page:hits[0].page,path:hits[0].paths[0]?.split(' → ').join('/')||hits[0].page};
 return null;
}
export function closeMenuInstruction(text,knowledge,context=''){
 const m=commandText(text).match(/^(?:close|collapse|hide|fold)\s+(?:the\s+)?(.+?)(?:\s+(?:menu|section|sub section))?$/i);if(!m)return null;
 const target=groupKey(m[1]);const groups=(knowledge?.groups||[]).filter(g=>groupKey(g.label)===target||groupKey(g.path.replaceAll('/',' '))===target);
 if(groups.length===1)return groups[0];if(groups.length>1){const scoped=groups.filter(g=>context===g.path||context.startsWith(g.path+'/'));return scoped.length===1?scoped[0]:{kind:'ambiguous'};}return null;
}
// A statement that a new enquiry arrived is a request for guided entry, not a
// live count. It never supplies fabricated customer, date, price or product data.
export function newEnquiryInstruction(text){
 const q=norm(commandText(text).replace(/\b(i|we)['’]ve\b/gi,'$1 have'));return /^(?:(?:i|we) (?:have |just |have just )?(?:got|received|have) (?:a |an |one )?(?:new )?(?:sales )?(?:enquiry|inquiry|rfq)(?: today| now)?|(?:i|we) have (?:a |an |one )?new (?:sales )?(?:enquiry|inquiry|rfq)|(?:a |an )?new (?:sales )?(?:enquiry|inquiry|rfq) (?:has )?(?:come|arrived|been received)|(?:i|we) (?:need|want|would like) to (?:enter|record|register|create|add|make|fill in) (?:a |an |one )?(?:new )?(?:sales )?(?:enquiry|inquiry|rfq))$/.test(q);
}
// Resolve creation requests from the live transaction catalog rather than a
// hard-coded list. Only an unqualified blank-form request is matched here;
// instructions containing business values remain with the validated draft planner.
export function guidedEntryPage(text,knowledge,pages=[]){
 if(newEnquiryInstruction(text))return pages.includes('Sales Enquiries')?'Sales Enquiries':null;
 const q=commandText(text);const m=q.match(/^(?:(?:i|we) (?:need|want|would like) to )?(?:create|prepare|start|enter|record|register|make|add) (?:a |an |the )?(?:new |blank )?(.+)$/i);if(!m)return null;
 const singular=s=>norm(s).replace(/ies$/,'y').replace(/(?<!s)s$/,'');
 const target=singular(m[1].replace(/\s+(?:form|document)$/i,''));
 const matches=(knowledge?.entries||[]).filter(e=>pages.includes(e.page)&&e.fields?.length&&[e.page,...(e.paths||[]).map(p=>p.split(' → ').at(-1))].some(n=>singular(n)===target));
 return matches.length===1?matches[0].page:null;
}
// A question about where to enter a new transaction is an offer to open a
// blank form, not a request to invent a record or count existing enquiries.
export function entryAdvicePage(text,knowledge,pages=[]){
 const q=norm(commandText(text));
 const suffix=q.match(/^(.*?)\s+(?:and )?(?:where (?:do i|can i|should i|shall i|must i|to) (?:add|enter|record|register|create|fill in|fill|put|upload)(?: (?:it|this|that|this enquiry|this inquiry|the enquiry))?|which (?:page|section|module|form) (?:should i|do i|to) (?:open|use|add it|enter it))$/);
 if(suffix&&newEnquiryInstruction(suffix[1]))return pages.includes('Sales Enquiries')?'Sales Enquiries':null;
 const direct=q.match(/^(?:where|in which (?:page|section|module|form)) (?:do i|can i|should i|shall i|must i|to) (?:add|enter|record|register|create|fill in|fill) (.+)$/);
 if(!direct)return null;
 const target=direct[1].replace(/^(?:a |an |the )?(?:new |blank )?/, '');
 if(/^(?:sales )?(?:enquiry|enquiries|inquiry|inquiries|rfq)$/.test(target))return pages.includes('Sales Enquiries')?'Sales Enquiries':null;
 return guidedEntryPage('Create new '+target,knowledge,pages);
}
// A provider may suggest only an exact authorized destination. The assistant
// makes a new local proposal rather than executing free-form generated text.
export function conversationalOffer(plan,pages=[]){
 if(plan?.action!=='chat')return null;
 if(plan.offer!=null){const {kind,destination}=plan.offer||{};return ['navigate','entry'].includes(kind)&&typeof destination==='string'&&pages.includes(destination)?{kind,destination}:null;}
 const text=typeof plan.text==='string'?plan.text.trim():'';
 const match=text.match(/^(?:Did you mean (.+?)\?\s*(?:Shall|Should) I open it\?|(?:Shall|Should) I open (?:the )?(.+?)\?|Would you like me to open (?:the )?(.+?)\?)(?:\s*boss[.!?]*)?$/i);
 if(!match)return null;
 const target=(match[1]||match[2]||match[3]).replace(/\s+page$/i,'');
 const matches=pages.filter(page=>canon(page)===canon(target));
 return matches.length===1?{kind:'navigate',destination:matches[0]}:null;
}
// FR66: when a conversational reply asks which destination to open, bind a
// numbered list only if every label resolves to an actual authorized menu or
// page. Free-form advice, record lists and invented destinations never become
// executable choices. Display the canonical names rather than provider text.
export function conversationalChoices(plan,knowledge,pages=[],context=''){
 if(plan?.action!=='chat'||typeof plan.text!=='string')return null;
 const text=plan.text;
 if(!/\b(?:which|what)\b[^\n.!?]{0,100}\b(?:open|navigate to|go to)\b|\b(?:choose|select|pick)\s+(?:an? |the )?(?:option|page|menu|section|report|destination)\b/i.test(text))return null;
 const numbered=text.split(/\r?\n/).map(line=>line.match(/^\s*(\d{1,2})[.)]\s+(.+?)\s*$/)).filter(Boolean);
 if(numbered.length<2||numbered.length>10)return null;
 const options=[];
 for(const [i,line] of numbered.entries()){
  if(Number(line[1])!==i+1)return null;
  const name=line[2].replace(/^\*\*(.+)\*\*$/,'$1').trim();
  const candidate=menuInstruction('Open '+name,knowledge,context)||((pages.includes(name))?{kind:'page',page:name,path:name,label:name}:null);
  if(!candidate||!['group','page'].includes(candidate.kind)||candidate.kind==='page'&&!pages.includes(candidate.page))return null;
  const key=candidate.kind==='group'?'group:'+candidate.path:'page:'+candidate.page;
  if(options.some(o=>(o.kind==='group'?'group:'+o.path:'page:'+o.page)===key))return null;
  options.push({...candidate,score:3});
 }
 return options;
}
export function manualWorkflowTransition(before,after){
 if(!before||!after||before.page!==after.page||!after.status)return false;
 if(!before.document&&!before.editing&&!after.document&&after.editing&&after.status==='DRAFT')return true;
 if(!after.document||after.editing)return false;
 // Opening an existing record from a register is not a completed process.
 return before.document===after.document?Boolean(before.status&&before.status!==after.status):!before.document&&before.editing===true;
}
export function guidanceReply(text){const q=norm(commandText(text));if(/^(?:(?:yes|yeah|yep|sure|okay|ok)(?: (?:please|boss|go ahead|do it|open it|open that|proceed|continue|please do|please open it))*|go ahead|do it|proceed|continue|open it|take me there|go there|confirm)$/.test(q))return 'accept';if(/^(?:no(?: thanks| thank you| boss| please| not now)?|not now|later|cancel|skip|leave it|do not proceed|don t proceed)$/.test(q))return 'decline';return '';}
export function asksNextStep(text){return /^(?:what (?:should i do|do i do|shall i do|comes|is) next|what (?:is|s) the next (?:step|process|stage)|next (?:step|process|stage)|guide me|help me (?:with|through) (?:this|the current) (?:page|document|process)|how (?:do i|to) proceed)$/.test(norm(commandText(text)));}
// All offers are advisory and scoped to the current page/document. Acceptance
// may open a page or section. A linked workflow offer requires a separate
// existing ERP confirmation before creating a record; it never auto-saves.
export function workflowGuidance({page,knowledge,workspace,canCreate=false,screen=null}={}){
 const entry=knowledge?.entries?.find(e=>e.page===page);if(!entry)return null;
 const fields=(workspace?.fields||entry.fields||[]).filter(x=>typeof x==='string');
 if(workspace?.editing){
  const preferred=page==='Sales Enquiries'?['Prospect','Date','Enquiry Reference No','Enquiry Reference Date','Enquiry Remarks']:fields.slice(0,4);
  const labels=preferred.filter(x=>fields.includes(x));const items=(workspace.sections||entry.sections||[]).find(s=>s==='Items');
  return {text:`Fill ${labels.length?labels.join(', '):'the required fields'} in this form.${items?' Shall I open Items?':' Review the form before saving.'}`,offer:items?{kind:'section',page,document:workspace.document||'',section:items}:null};
 }
 if(workspace?.document){
  const next=[...new Set((workspace.next||[]).filter(p=>p!==page&&knowledge.entries.some(e=>e.page===p)))];
  let ready=[];try{ready=typeof workspace.readyNext==='function'?workspace.readyNext().filter(p=>next.includes(p)):[];}catch{/* do not infer readiness */}
  if(ready.length===1)return {text:`Next: ${ready[0]}. Shall I continue through the linked workflow?`,offer:{kind:'forward',page,document:workspace.document,destination:ready[0]}};
  if(ready.length>1)return {text:`Available next stages: ${ready.join(', ')}. Say Continue to the stage you want.`,offer:null};
  const section=(workspace.sections||[]).find(s=>s==='Workflow');
  if(next.length)return {text:`Status: ${String(workspace.status||'current').toLowerCase()}. Configured next: ${next.join(', ')}. Review the workflow requirements before continuing.${section?' Shall I open Workflow?':''}`,offer:section?{kind:'section',page,document:workspace.document,section}:null};
  return {text:'No further accessible stage is listed for this document. Review its Workflow section.',offer:section?{kind:'section',page,document:workspace.document,section}:null};
 }
 if(canCreate&&entry.fields?.length)return {text:`Shall I open a new ${page} form?`,offer:{kind:'create',page,document:''}};
 const buttons=(screen?.buttons||[]).filter(b=>typeof b==='string'&&!/notifications|pending tasks|^close/i.test(b)).slice(0,6);
 const fieldsVisible=(screen?.fields||[]).slice(0,4);const hints=[buttons.length?'Available controls: '+buttons.join(', ')+'.':'',fieldsVisible.length?'Fields: '+fieldsVisible.join(', ')+'.':''].filter(Boolean).join(' ');
 return {text:`You are on ${page}.${hints?' '+hints:''} Tell me which control or record to open.`,offer:null};
}
export function validGuidanceOffer(offer,page,workspace,pages){
 if(!offer||offer.page!==page||!pages.includes(page)||(offer.document||'')!==(workspace?.document||'')||((offer.kind==='forward'||['navigate','entry'].includes(offer.kind)&&(offer.document||offer.editing||workspace?.editing))&&offer.identity!=null&&offer.identity!==workspace?.identity)||(['navigate','entry'].includes(offer.kind)&&offer.editing!==undefined&&Boolean(offer.editing)!==Boolean(workspace?.editing)))return false;
 if(['navigate','entry'].includes(offer.kind))return pages.includes(offer.destination);
 if(offer.kind==='forward'){try{return Boolean(offer.document)&&!workspace.editing&&pages.includes(offer.destination)&&workspace.next?.includes(offer.destination)&&typeof workspace.readyNext==='function'&&workspace.readyNext().includes(offer.destination);}catch{return false;}}
 if(offer.kind==='section')return !!workspace&&workspace.sections?.includes(offer.section);
 if(offer.kind==='create')return !!workspace&&!workspace.document&&!workspace.editing;
 return false;
}

function distance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));prev=row;}return prev[b.length];}
export function navigationClarification(text,knowledge,pages=[]){
 const m=commandText(text).match(/^(?:open|go to|navigate to|take me to|return to|move to)\s+(?:the\s+)?(.+)$/i);if(!m)return null;
 const q=norm(m[1]);if(/\b(?:row|record|link|button|field|search|filter|today|yesterday|edit|save|delete|approve|and)\b/.test(q)||q.length<4||q.length>80||/\d/.test(q))return null;
 const entries=(knowledge?.entries||[]).filter(e=>pages.includes(e.page));const candidates=entries.map(e=>({page:e.page,score:Math.min(...[e.page,...(e.paths||[]).map(p=>p.split(' → ').at(-1))].flatMap(label=>[norm(label),norm(label)+' page']).map(label=>distance(q,label)))})).sort((a,b)=>a.score-b.score);
 const best=candidates[0];if(!best||best.score>Math.min(3,Math.max(1,Math.floor(q.length/3)))||candidates[1]?.score===best.score||best.score===0)return null;return best.page;
}
