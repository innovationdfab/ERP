// Read-only metadata from the ERP's own route, schema and workflow definitions.
// No database rows, form values, credentials or access tokens are included.
const norm=value=>String(value??'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const unique=values=>[...new Set(values)];
export function buildAssistantKnowledge({pages=[],menu=[],resolvePage=x=>x,commands=[],schemas={},reports={},reportLayouts={},fetchSources=()=>[],flows={},flowLabels={},nextStages=()=>[],qualityModules=[]}={}){
 const allowed=new Set(pages),paths=new Map(),groups=[];
 function walk(nodes,parents=[]){for(const raw of nodes){const n=Array.isArray(raw)?{label:raw[0]}:raw;if(!n?.label)continue;const path=[...parents,n.label];if(Array.isArray(n.children)){walk(n.children,path);if([...paths.values()].some(ps=>ps.some(p=>p.startsWith(path.join(" → ")+" → "))))groups.push({label:n.label,path:path.join("/")});}else{const page=resolvePage(n.page||n.label);if(allowed.has(page))paths.set(page,unique([...(paths.get(page)||[]),path.join(' → ')]));}}}
 walk(menu);
 const entries=unique(pages).map(page=>{const schema=schemas[page],description=commands.find(c=>c[0]===page)?.[1]||'';const report=reports[page],layout=reportLayouts[page];return {page,paths:paths.get(page)||[],description,report:report?{columns:(report.columns||[]).filter(x=>typeof x==='string'),filters:(layout?.params||[]).map(x=>x.label).filter(Boolean)}:null,fields:schema?unique(['Date',schema.party,...(schema.fields||[])].filter(Boolean)):[],series:schema?.series||[],sections:schema?['Details','Items','Reservations (existing record)',...(qualityModules.includes(page)?['Quality']:[]),'Assignment',...(schema.files?.length?['Attachments']:[]),'Workflow']:[],fetch:schema?fetchSources(page).filter(x=>allowed.has(x)):[],next:schema?unique(Object.keys(flows).flatMap(flow=>[false,true].flatMap(productionIncluded=>nextStages({module:page,flow,productionIncluded}))).filter(x=>allowed.has(x))):[],approval:schema?.approval===true};});
 // Preserve restricted gaps, rather than implying an unauthorized shortcut.
 const visibleFlows=Object.entries(flows).map(([key,steps])=>({label:flowLabels[key]||key,steps:steps.map(s=>allowed.has(s)?s:null)})).filter(l=>l.steps.some(Boolean));
 return {entries,flows:visibleFlows,groups};
}
const aliases={ 'product list':'Products','product master':'Products','product groups':'Groups','customer master':'Customers','vendor master':'Vendors','sales enquiry':'Sales Enquiries','purchase order':'Purchase Orders','sales order':'Sales Orders','sales quotation':'Sales Quotations','sales invoices':'Sales Invoice','goods receipt note':'GRN','work orders':'Work Order' };
function labels(entry){return unique([entry.page,...entry.paths.flatMap(p=>{const parts=p.split(' → ');return [p,parts.at(-1),parts.slice(-2).join(' ')];}),...Object.keys(aliases).filter(k=>aliases[k]===entry.page)].map(norm));}
function findEntry(query,knowledge){const target=norm(query);if(!target)return null;const exact=knowledge.entries.filter(e=>labels(e).includes(target));if(exact.length===1)return exact[0];if(exact.length>1)return null;return null;}
// Only pure navigation commands may use this matcher. Names, business values,
// row/record requests and filtered navigation continue through existing guards.
export function knowledgeNavigation(question,knowledge){
 if(!knowledge?.entries?.length)return null;const m=String(question).trim().match(/^(?:open|go to|navigate to)\s+(?:the\s+)?(.+?)(?:\s+page)?[.!?]*$/i);if(!m)return null;
 const target=norm(m[1]);if(/\b(?:row|record|button|section|today|yesterday|then|and)\b/.test(target))return null;
 const matches=knowledge.entries.filter(e=>labels(e).includes(target));
 if(matches.length>1)return {action:'chat',locale:'en-IN',text:'More than one accessible page matches that name. Please specify which one: '+matches.map(e=>`${e.page} (${e.paths[0]||e.page})`).join('; ')+'.'};
 const entry=matches[0];return entry?{action:'navigate',page:entry.page,date:'all',status:'',term:''}:null;
}
export function knowledgeReply(question,knowledge,currentPage,live={}){
 if(!knowledge?.entries?.length)return null;const q=String(question).trim().replace(/[?.!]+$/,'');
 if(/^(?:which|what) (?:table |list )?page (?:am i|are we) on$/i.test(q)||/^(?:what is|show) (?:the )?current page(?: number)?$/i.test(q))return live.pagination?.current!=null?`You are on ${currentPage}, table page ${live.pagination.current}${live.pagination.total!=null?' of '+live.pagination.total:''}.`:`You are on ${currentPage}.`;
 if(/^(?:how many (?:table |list )?pages (?:are there|do we have)|how many pages)$/i.test(q)&&live.pagination?.total!=null)return `This table has ${live.pagination.total} pages. You are on page ${live.pagination.current??'unknown'}.`;
 if(/^(?:what (?:erp )?(?:pages|modules|sections) (?:can i access|are available)|(?:list|show) (?:available|accessible) (?:erp )?(?:pages|modules|sections))$/i.test(q))return `You can access ${knowledge.entries.length} ERP pages.\n${knowledge.entries.map(e=>e.paths[0]||e.page).join('\n')}`;
 if(/^(?:explain|show|describe|what is) (?:the )?(?:(?:full|complete|overall) )?(?:erp |manufacturing )?workflow$/i.test(q))return knowledge.flows.length?knowledge.flows.map(l=>`${l.label}: ${l.steps.map(s=>s||'[restricted stage]').join(' → ')}`).join('\n')+'\nThese are configured guide stages, not the status of any live record. Actual transitions depend on the document, approvals and validation.':null;
 if(/^(?:(?:what (?:are the )?|list |show )(?:tabs|sections|fields|buttons|controls)(?: (?:are )?(?:on|in) (?:this|the current) (?:page|screen))?|what (?:can i do|is available) (?:on|in) this (?:page|screen))$/i.test(q)&&knowledge.entries.some(e=>e.page===currentPage)){
  const pieces=[`${currentPage} — current screen`];
  if(live.sections?.length)pieces.push(`Sections: ${live.sections.join(', ')}`);
  if(live.fields?.length)pieces.push(`Editable fields: ${live.fields.join(', ')}`);
  if(live.buttons?.length)pieces.push(`Supported controls: ${live.buttons.join(', ')}`);
  return pieces.length>1?pieces.join('\n')+'\nControls depend on the current form and your permissions.':null;
 }
 const patterns=[['where',/^(?:where (?:is|can i find|do i find)|which (?:menu|section) (?:contains|has)) (?:the )?(.+)$/i],['fields',/^what (?:are the )?fields (?:are )?(?:in|on) (?:the )?(.+)$/i],['fields',/^what fields does (?:the )?(.+) have$/i],['sections',/^what (?:are the )?(?:tabs|sections) (?:are )?(?:in|on) (?:the )?(.+)$/i],['fetch',/^what (?:can i fetch|are the fetch sources) (?:for|into) (?:the )?(.+)$/i],['next',/^what (?:comes next|is next) after (?:the )?(.+)$/i],['create',/^how (?:do i|to) (?:create|make|enter) (?:a |an |the )?(.+)$/i],['about',/^what (?:is|are) (?:the )?(.+)$/i]];
 for(const [kind,re] of patterns){const m=q.match(re);if(!m)continue;const entry=findEntry(/^(?:this|current) (?:page|screen)$/i.test(m[1])?currentPage:m[1],knowledge);if(!entry)return null;
  const where=entry.paths.length?entry.paths.join(' or '):entry.page;
  if(kind==='where')return `${entry.page}: ${where}.`;
  if(kind==='fetch'||kind==='next'){const sources=entry[kind];return sources.length?`${entry.page}: ${sources.join(', ')}. Availability depends on the source record, status and permissions.`:`No accessible ${kind==='fetch'?'fetch sources':'next stages'} are listed for ${entry.page} in the current transaction configuration.`;}
  if(kind==='fields'&&entry.report)return `${entry.page} report columns: ${entry.report.columns.join(', ')}.${entry.report.filters.length?' Configured filters: '+entry.report.filters.join(', ')+'.':''}`;
  if(kind==='fields')return entry.fields.length?`${entry.page} configured fields: ${entry.fields.join(', ')}. The live form can have additional controls and conditional fields.`:null;
  if(kind==='sections')return entry.sections.length?`${entry.page} configured transaction sections: ${entry.sections.join(', ')}. Actual visibility depends on the record and form.`:null;
  if(kind==='create'&&entry.fields.length)return `Open ${where}. Use the new record control if your role permits creation. Complete the required fields using the actual form: ${entry.fields.join(', ')}.${entry.fetch.length?' Configured Fetch sources: '+entry.fetch.join(', ')+'.':''} Review the form and use its existing Save action.${entry.approval?' This transaction has an approval workflow; follow the displayed status and approval controls.':''}`;
  if(kind==='about'&&entry.report)return `${entry.page} is a report. Location: ${where}. Columns: ${entry.report.columns.join(', ')}.${entry.report.filters.length?' Filters: '+entry.report.filters.join(', ')+'.':''} Open the report and generate it using the live ERP controls to see current values.`;
  if(kind==='about')return `${entry.page}${entry.description?': '+entry.description:''}. Location: ${where}.${entry.fetch.length?' Configured Fetch sources: '+entry.fetch.join(', ')+'.':''}${entry.next.length?' Possible next stages: '+entry.next.join(', ')+'.':''}`;
  return null;
 }
 return null;
}
export function knowledgeContext(knowledge,currentPage,question='',menuContext=''){
 if(!knowledge?.entries)return null;
 const q=norm(question);const relevant=knowledge.entries.filter(e=>e.page===currentPage||labels(e).some(label=>label.length>=3&&` ${q} `.includes(` ${label} `))).sort((a,b)=>Number(b.page===currentPage)-Number(a.page===currentPage)).slice(0,5);
 const context={navigation:knowledge.entries.map(e=>({page:e.page,paths:e.paths})),details:relevant,flows:knowledge.flows,menu_context:menuContext,groups:knowledge.groups||[]};
 // Keep request bounded even when new modules are added. Prioritize current page.
 while(JSON.stringify(context).length>19500&&context.navigation.length)context.navigation.pop();
 while(JSON.stringify(context).length>19500&&context.details.length>1)context.details.pop();
 while(JSON.stringify(context).length>19500&&context.groups.length)context.groups=context.groups.slice(0,-1);
 while(JSON.stringify(context).length>19500&&context.details.length)context.details.pop();
 return context;
}
