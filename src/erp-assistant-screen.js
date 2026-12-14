import {parseRowReference} from './erp-assistant-control.js';
// FR44: screen-scoped controls. Models never supply selectors, scripts or URLs.
// Existing React controls remain the only path for changes; role checks and
// explicit confirmation protect business writes. No direct database access.
const norm=s=>String(s??'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const sensitive=/password|passcode|secret|api\s*key|token|credential|permission|role|access|bank account|account number|ifsc|otp|\bpin\b/i;
const privatePage=/\b(admin|users|user roles|role permissions|settings|security|login|password|database backup|assistant history|seal uploads)\b/i;
const masterPages=new Set(['Products','Customers','Vendors','Prospects','Groups','UOM','Types','Categories','HSN Master','Production BOM','Route Card','Process Master','WorkCenter/Machine Master','Instrument Master','Department Master','Quality Master','Kind Attention','Remark Master','Product Groups','Product Types','Product Categories','Route Cards','Reports']);
const safeButton=/^(?:open|open report|view|show|expand|collapse|next|previous|prev|back|back to records|back to register|back to list|close|search|filter|apply filters|clear filters|reset filters|refresh|refresh pending tasks|close pending tasks|close notifications|open control tower|generate report|export csv|fetch|details|items|products|charges|external expenses|operations|workflow|reservations|assignment|quality|attachments|attachments documents|summary|history|store details|sales details|purchase details|taxation details|other details|contact details|bill of material|route card|page \d+|\d+)$/i;
const createButton=/^(?:create new|add new|add)\b/i;
const lineAddButton=/^add (?:process|operation|line|item|product line)$/i;
const editButton=/^(?:edit|open sheet)(?:\s+(?:record|product|customer|vendor|prospect|details|process|workcenter))?$/i;
const saveButton=/^save(?: as draft| draft| product| customer| vendor| prospect| group| uom| type| category| instrument| department| quality| process| machine| remark| hsn| route card| bom| changes)?$/i;
const filterField=/\b(search|filter|from|to|series|date range|entries|select type|select group|rows|select customer|select vendor|select status|show entries)\b/i;
const boundary=/^(?:open|select|choose|scroll|click|press|tap|type|focus|print|set|enter|change|fill|edit|save|approve|read|show|go to|back to|add|create|find|check|navigate|expand|move to|close|cancel|next|previous|back|search|clear|reset|switch|go back|continue|proceed|move forward|stop listening)\b/i;
export function splitScreenSteps(text){
 // Preserve quoted business values, including commas and the word "then".
 const s=String(text).trim();const parts=[];let start=0,quoted=false;
 for(let i=0;i<s.length;i++){
  if(s[i]==='"'&&(i===0||s[i-1]!=='\\')){quoted=!quoted;continue;}
  if(quoted)continue;
  const m=s.slice(i).match(/^(?:\s+(?:and\s+then|then|and)\s+|,\s*)/i);
  if(m&&boundary.test(s.slice(i+m[0].length))){parts.push(s.slice(start,i).trim());i+=m[0].length-1;start=i+1;}
 }
 if(quoted)throw Error('Close the quoted value before sending your instruction.');
 parts.push(s.slice(start).trim());const clean=parts.filter(Boolean);if(clean.length>6)throw Error('Use at most six steps in one instruction.');return clean;
}
export function correctedPage(text,pages){const m=String(text).trim().match(/^(?:open|go to|navigate to)\s+(?:the\s+)?(.+?)(?:\s+page)?[.!?]*$/i);if(!m)return null;const matches=pages.filter(p=>norm(p)===norm(m[1]));return matches.length===1?matches[0]:null;}
// Match only control/page labels, never record values, IDs, or quantities.
const canonicalLabel=s=>norm(s).replace(/^select\s+/, '').replace(/\s+(?:button|field|dropdown|drop down|input)$/, '').replace(/^open sheet$/, 'edit');
export function resolveLabel(target,labels){
 const q=norm(target),names=[...new Set(labels.filter(x=>typeof x==='string'&&x.trim()))];if(!q)return null;
 const exact=names.filter(x=>norm(x)===q);if(exact.length)return exact.length===1?exact[0]:null;
 const key=canonicalLabel(q),aliases=names.filter(x=>canonicalLabel(x)===key);if(aliases.length)return aliases.length===1?aliases[0]:null;
 return null;
}
const unquote=s=>s.trim().replace(/^"([\s\S]*)"$/,'$1');
// FR55: explicit list navigation and search commands, never fuzzy-match user values.
const spokenPageNumbers=Object.fromEntries(['one first','two second','three third','four fourth','five fifth','six sixth','seven seventh','eight eighth','nine ninth','ten tenth','eleven eleventh','twelve twelfth','thirteen thirteenth','fourteen fourteenth','fifteen fifteenth','sixteen sixteenth','seventeen seventeenth','eighteen eighteenth','nineteen nineteenth','twenty twentieth'].flatMap((pair,i)=>pair.split(' ').map(word=>[word,i+1])));
export function parseListCommand(text){
 const raw=String(text).trim().replace(/^(?:(?:please\s+|(?:can|could|would) you\s+|i (?:want|would like) you to\s+))+/i,'');const q=raw.replace(/[.!?]+$/,'').replace(/\s+please$/i,'').replace(/\s+(?:in|on|of) (?:the |this |current )?(?:list|table|register)(?: area| view| section)?$/i,'');
 const relative=q.match(/^(?:(?:move|go|navigate|switch)(?: to)? (?:the )?|(?:open|click|select|press) (?:the )?)?(next|previous|prev) (?:page|table page)$/i)||q.match(/^(next|previous|prev)$/i)||q.match(/^(?:take|bring) me to (?:the )?(next|previous|prev) page$/i);
 if(relative)return {operation:'paginate',direction:relative[1].toLowerCase()==='next'?'next':'previous'};
 const numbered=q.match(/^(?:(?:move|go|navigate|switch)(?: to)?|open|click|select|show) (?:the )?page (?:number )?(\d+|[a-z]+)$/i)||q.match(/^page (?:number )?(\d+|[a-z]+)$/i)||q.match(/^(?:(?:move|go|navigate|switch)(?: to)?|open|click|select|show|take me to) (?:the )?(\d+(?:st|nd|rd|th)?|[a-z]+) page$/i)||q.match(/^(?:the )?(\d+(?:st|nd|rd|th)?|[a-z]+) page$/i)||q.match(/^(?:take|bring) me to (?:the )?page (?:number )?(\d+|[a-z]+)$/i);
 if(numbered){const word=numbered[1].toLowerCase(),n=/^\d/.test(word)?Number.parseInt(word,10):spokenPageNumbers[word];if(Number.isInteger(n))return {operation:'paginate',pageNumber:n};}
 if(/^(?:clear|reset|remove|close) (?:the )?search(?: (?:field|box|filter))?$/i.test(q))return {operation:'search_screen',value:''};
 if(/^(?:search|search for|(?:open|focus|click) (?:the )?(?:search|search box|search field|search button))$/i.test(q))return {operation:'search_screen',focus:true};
 const typed=raw.match(/^type\s+(.+?)\s+(?:in|into)\s+(?:the\s+)?search(?:\s+(?:box|field|input))?[.!?]*$/i);if(typed)return {operation:'search_screen',value:unquote(typed[1])};
 const inTable=raw.match(/^(?:find|look for|search for)\s+(.+?)\s+(?:in|on) (?:this|the current|the) (?:page|table|list|register)(?: area| view)?[.!?]*$/i);if(inTable)return {operation:'search_screen',value:unquote(inTable[1])};
 const search=raw.match(/^search(?: (?:this|the|current) (?:page|table|list))?(?: for)?\s+(.+)$/i);
 if(search&&!/^(?:google|(?:the )?(?:web|internet)|(?:the )?entire erp|everywhere|all (?:erp|pages))\b/i.test(search[1]))return {operation:'search_screen',value:unquote(search[1])};
 if(/^(?:(?:click|press|tap) (?:the )?)?(?:close|cancel|back|go back)(?: (?:this|the|current|it|that))?(?: (?:page|form|document|record|dialog|window|panel|popup|pop up|drawer|sheet|report|fetch|button))?$/i.test(q)||/^back to (?:the )?(?:list|records|register|inbox|reports)$/i.test(q))return {operation:'close_screen',label:q};
 return null;
}
export function parseScreen(text){const q=String(text).trim().replace(/^(?:(?:please\s+|(?:can|could|would) you\s+|i (?:want|would like) you to\s+))+/i,'');
 if(/^(?:(?:read|describe|show) (?:the |this |current )?(?:screen|page|page contents|visible table|visible controls|screen contents|current page)|what(?:'s| is) (?:on )?(?:this|the current) (?:page|screen))[.!?]*$/i.test(q))return {operation:'read'};
 const spokenRow=parseRowReference(q);if(spokenRow){const {explicitRow,...command}=spokenRow;return command;}
 const inspect=q.match(/^(?:what (?:buttons|controls|actions) (?:are available|can i use)(?: (?:here|on this (?:page|screen)))?|(?:list|show|read) (?:the |available )?(?:buttons|controls|actions)(?: (?:here|on this (?:page|screen)))?)[.!?]*$/i);
 if(inspect)return {operation:'inspect',target:'controls'};
 if(/^(?:how many (?:visible )?rows(?: are (?:here|visible|on this page))?|count (?:the )?(?:visible|displayed) rows)[.!?]*$/i.test(q))return {operation:'inspect',target:'rows'};
 const fieldValue=q.match(/^(?:read (?:the )?value (?:of|in)|what is (?:the )?value (?:of|in)) (?:the )?(.+?)(?: field)?[.!?]*$/i);if(fieldValue)return {operation:'inspect',target:'field',label:fieldValue[1]};
 const clearField=q.match(/^(?:clear|empty) (?:the )?(.+?) field[.!?]*$/i);if(clearField&&!/^search$/i.test(clearField[1]))return {operation:'clear_field',label:clearField[1]};
 const shell=q.match(/^(?:(open|show|click|press|tap|close) (?:the |my )?)?(notifications?|notification (?:button|bell)|pending(?: tasks?| things| work)?(?: (?:button|drawer|panel|inbox))?)[.!?]*$/i);
 if(shell&&shell[1]){const pending=/^pending/i.test(shell[2]),close=/^close$/i.test(shell[1]);return {operation:'shell',target:close?(pending?'close_pending':'close_notifications'):(pending?'pending':'notifications')};}
 if(/^(?:(?:click|press|tap|open) (?:the )?)?(?:pencil|edit pencil)(?: icon| button)?[.!?]*$/i.test(q))return {operation:'edit'};
 const editRow=q.match(/^(?:click |press |tap )?edit (?:the )?(?:row (\d+)|(\d+)(?:st|nd|rd|th)? row|(first|second|third|fourth|fifth) row)[.!?]*$/i);if(editRow)return {operation:'edit',row:Number(editRow[1]||editRow[2])||['first','second','third','fourth','fifth'].indexOf(editRow[3].toLowerCase())+1};
 const editNamed=q.match(/^(?:click |press |tap )?edit (?:the )?(.+?) (?:row|record)[.!?]*$/i);if(editNamed)return {operation:'edit',term:unquote(editNamed[1])};
 const rowField=q.match(/^(?:set|change|fill|enter) (?:row|line) (\d+) (.+?) (?:to|with|as) (.+)$/i)||q.match(/^(?:set|change|fill|enter) (.+?) (?:on|of|in) (?:row|line) (\d+) (?:to|with|as) (.+)$/i);if(rowField){const firstNumber=/^\d+$/.test(rowField[1]);return {operation:'fill',row:Number(firstNumber?rowField[1]:rowField[2]),label:firstNumber?rowField[2]:rowField[1],value:unquote(rowField[3])};}
 const row=q.match(/^read (?:the )?(?:row (\d+)|(\d+)(?:st|nd|rd|th)? row|(first|second|third|fourth|fifth) row)[.!?]*$/i);if(row)return {operation:'read_row',row:Number(row[1]||row[2])||['first','second','third','fourth','fifth'].indexOf(row[3].toLowerCase())+1};
 if(/^(?:open (?:the )?|click (?:the )?)?fetch(?: button)?[.!?]*$/i.test(q))return {operation:'click',label:'Fetch'};
 if(/^(?:export|download)(?: (?:(?:this|the) )?report)?(?: as)? csv[.!?]*$/i.test(q))return {operation:'click',label:'Export CSV'};
 if(/^(?:click |open )?fetch selected items[.!?]*$/i.test(q))return {operation:'click',label:'Fetch selected items'};
 const selection=q.match(/^(select|unselect|deselect) (?:source item (\d+)|all pending items)[.!?]*$/i);if(selection)return {operation:'click',label:(selection[1].toLowerCase()==='select'?'Select ':'Unselect ')+(selection[2]?'source item '+selection[2]:'all pending items')};
 const named=q.match(/^(open|select|read|view)\s+(?:the\s+)?(.+?)\s+(?:compa(?:n)?y\s+)?(?:row|record)[.!?]*$/i);
 if(named&&!/^(?:\d+(?:st|nd|rd|th)?|first|second|third|fourth|fifth)$/i.test(named[2].trim()))return {operation:/^(read|view)$/i.test(named[1])?'read_named_row':'open_named_row',term:unquote(named[2])};
 const drawerItem=q.match(/^(open|read)\s+(?:the\s+)?(?:notification|pending task|task)\s+(.+?)[.!?]*$/i);if(drawerItem)return {operation:drawerItem[1].toLowerCase()==='read'?'read_named_row':'open_named_row',term:unquote(drawerItem[2])};
 if(/^(?:full screen|fullscreen|open full screen|exit full screen|exit fullscreen)[.!?]*$/i.test(q))return {operation:'fullscreen',exit:/^exit/i.test(q)};
 const print=q.match(/^(?:(?:click|press|tap) (?:the )?)?print(?: (?:this|the|current))?(?: (document|report|page|record))?(?: button)?[.!?]*$/i);if(print)return {operation:'print',...(print[1]?.toLowerCase()==='report'?{label:'Print Report'}:{})};
 if(/^(?:add process|add operation|filter|apply filters|clear filters|refresh|generate report|next|previous|back to list|back to register)[.!?]*$/i.test(q))return {operation:'click',label:q.replace(/[.!?]+$/,'')};
 const focus=q.match(/^(?:focus|open)\s+(?:the\s+)?(.+?)\s+(?:field|dropdown|drop down|input)[.!?]*$/i);if(focus)return {operation:'focus',label:focus[1]};
 const typed=q.match(/^type\s+(.+?)\s+(?:in|into)\s+(?:the\s+)?(.+?)(?:\s+field)?$/i);if(typed)return {operation:'fill',label:typed[2],value:unquote(typed[1])};
 const focused=q.match(/^type\s+(.+)$/i);if(focused)return {operation:'type',value:unquote(focused[1])};
 const chooseIn=q.match(/^(?:select|choose)\s+(.+?)\s+(?:in|from)\s+(?:the\s+)?(.+?)(?:\s+dropdown)?$/i);if(chooseIn)return {operation:'fill',label:chooseIn[2],value:unquote(chooseIn[1])};
 const chooseNamed=q.match(/^(?:select|choose)\s+(?:the\s+)?(.+?)\s+(?:to|as|with)\s+(.+)$/i);if(chooseNamed)return {operation:'fill',label:chooseNamed[1],value:unquote(chooseNamed[2])};
 const common=q.match(/^(?:select|choose)\s+(?:the\s+)?(type|group|customer|vendor|status|uom|category)\s+(.+)$/i);if(common)return {operation:'fill',label:common[1],value:unquote(common[2])};
 const openTab=q.match(/^(?:open|show|click|select) (?:the )?(.+?) (?:tab|section)[.!?]*$/i);if(openTab)return {operation:'click',label:openTab[1]};
 const link=q.match(/^(?:open|click|select|follow)\s+(?:the\s+)?(?:link\s+(?:named\s+)?(.+?)|(.+?)\s+link)[.!?]*$/i);if(link)return {operation:'open_link',label:unquote(link[1]||link[2])};
 const openButton=q.match(/^open\s+(?:the\s+)?(.+?)\s+button[.!?]*$/i);if(openButton)return {operation:'click',label:openButton[1]};
 const click=q.match(/^(?:click|press|tap)\s+(?:the\s+)?(.+?)(?:\s+button)?[.!?]*$/i);if(click)return {operation:'click',label:click[1]};
 const choose=q.match(/^(?:select|choose)\s+(?:the\s+)?(.+?)[.!?]*$/i);if(choose)return {operation:'choose',value:unquote(choose[1])};
 const fill=q.match(/^(?:set|change|fill|enter)\s+(.+?)\s+(?:to|with|as)\s+(.+)$/i);if(fill)return {operation:'fill',label:fill[1],value:unquote(fill[2])};
 return null;
}
export function validateScreenPlan(p){const operation=p?.operation;if(!['read','read_row','row_open','click','create','edit','fill','save','fullscreen','focus','choose','print','type','open_named_row','read_named_row','shell','open_link','paginate','search_screen','close_screen','inspect','clear_field'].includes(operation))throw Error('Unsupported screen action.');const out={action:'screen',operation};if(operation==='inspect'){if(!['controls','rows','field'].includes(p.target))throw Error('Specify what to inspect.');out.target=p.target;if(p.target==='field'){if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw Error('Specify the exact field name.');out.label=p.label.trim();}}if(operation==='paginate'){if(p.pageNumber!=null){if(!Number.isInteger(p.pageNumber)||p.pageNumber<1||p.pageNumber>10000)throw Error('Specify a valid page number.');out.pageNumber=p.pageNumber;}else{if(!['next','previous'].includes(p.direction))throw Error('Specify next or previous page.');out.direction=p.direction;}}if(operation==='search_screen'){if(p.focus===true)out.focus=true;else{if(typeof p.value!=='string'||p.value.length>1000)throw Error('Specify a search value.');out.value=p.value;}}if(operation==='close_screen'){if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw Error('Specify the screen to close.');out.label=p.label;}if(['open_named_row','read_named_row'].includes(operation)||operation==='edit'&&p.term!=null){if(typeof p.term!=='string'||!p.term.trim()||p.term.length>150)throw Error('Specify the exact visible company name or record reference.');out.term=p.term.trim();}if(operation==='shell'){if(!['notifications','pending','close_notifications','close_pending'].includes(p.target))throw Error('Unknown ERP header control.');out.target=p.target;}if(['read_row','row_open'].includes(operation)||['edit','fill'].includes(operation)&&p.row!=null){if(!Number.isInteger(p.row)||p.row<1||p.row>10000)throw Error('Specify a visible row number.');out.row=p.row;if(p.position===true)out.position=true;}if(['click','fill','focus','open_link','clear_field'].includes(operation)||operation==='print'&&p.label!=null){if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw Error('Specify an exact control label.');out.label=p.label.trim();}if(['fill','choose','type'].includes(operation)){if(!['string','number'].includes(typeof p.value)||!String(p.value).trim()||String(p.value).length>1000)throw Error('Specify the field value.');out.value=String(p.value);}if(operation==='fullscreen')out.exit=p.exit===true;return out;}
const visible=e=>!!e?.isConnected&&e.getClientRects().length>0&&!e.closest('[hidden],[inert],[aria-hidden="true"]')&&getComputedStyle(e).visibility!=='hidden';
const enabled=e=>visible(e)&&!e.disabled&&!e.readOnly&&e.getAttribute('aria-disabled')!=='true'&&!e.closest('fieldset[disabled]');
function label(e){
 const wrap=e.labels?.[0]||e.closest('label'),near=e.previousElementSibling;
 const field=['INPUT','SELECT','TEXTAREA'].includes(e.tagName);
 const named=e.getAttribute('aria-label');if(named)return named.trim();
 const reference=e.getAttribute('aria-labelledby');if(reference){const text=reference.split(/\s+/).map(id=>document.getElementById?.(id)?.textContent||'').join(' ').trim();if(text)return text;}
 if(!field){const card=e.querySelector?.('.stat-label,.home-metric-copy small,.command-tile-copy small')||e.closest('.sap-exec-tile')&&e.querySelector?.('small')||e.closest('.workflow-lane-steps')&&e.querySelector?.('strong')||e.closest('.process-metrics')&&e.querySelector?.('span');return String(card?.textContent||e.innerText||e.getAttribute('title')||'').trim().replace(/[\s*:]+$/,'');}
 const wrapper=wrap?.querySelector('.erp-field-label,span');const direct=wrap?[...wrap.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim():'';
 return String(wrapper?.textContent||direct||(near?.tagName==='LABEL'||near?.tagName==='SPAN'?near.textContent:'')||e.getAttribute('placeholder')||e.getAttribute('title')||(e.closest('.data-search,.master-search,.price-search,.fr28-mail-search')?'Search':'')).trim().replace(/[\s*:]+$/,'');
}
const heading=root=>[...root.querySelectorAll('h1,h2')].find(visible)?.innerText?.trim()||'';
function pageRoot(){const root=document.querySelector('.page-transition-shell>.content');if(!visible(root))throw Error('Open an ERP page first.');return root;}
const modalSelector='.modal-backdrop .erp-modal,.modal-backdrop .group-create-modal,.process-fetch-backdrop .process-fetch-dialog';
function supportedModals(){return [...document.querySelectorAll(modalSelector)].filter(visible);}
function blockingDialog(){const dialogs=[...document.querySelectorAll('.erp-app-dialog,[aria-modal="true"]')].filter(visible);const modals=supportedModals();return dialogs.some(d=>!modals.includes(d))||!!document.querySelector('.erp-app-dialog');}
export function activeScreen(){if(blockingDialog())throw Error('Complete the current confirmation or dialog first.');const base=pageRoot(),modals=supportedModals();if(modals.length>1)throw Error('Close the extra dialog first.');const drawers=[...document.querySelectorAll('.fr27-pending-drawer,.fr28-notice-drawer')].filter(visible);if(drawers.length>1)throw Error('Close the extra drawer first.');return modals[0]||drawers[0]||base;}
function unique(items,target){const name=resolveLabel(target,items.map(label));const matches=name?items.filter(e=>norm(label(e))===norm(name)):[];if(matches.length!==1)throw Error(matches.length?'More than one control matches. Specify the exact field or use the manual form.':'No unique matching enabled control on this screen.');return matches[0];}
function formMode(page,root){if(root.classList.contains('process-fetch-dialog'))return '';if(!masterPages.has(page))return '';const h=heading(root);return /^edit\b/i.test(h)?'edit':/^(?:create new|create|add new|add|assign new)\b/i.test(h)?'create':'';}
function tableRows(table){return [...table.querySelectorAll('tbody tr')].filter(r=>visible(r)&&r.cells.length>1&&!r.querySelector('.empty-cell'));}
export function locateRow(root,number,position=false){const tables=[...root.querySelectorAll('table')].filter(t=>visible(t)&&tableRows(t).length);if(tables.length!==1)throw Error('Open a screen with one visible data table, or specify a record reference.');const table=tables[0],rows=tableRows(table);const heads=[...table.querySelectorAll('thead th')].map(h=>h.innerText.trim());const index=heads.findIndex(h=>/^(?:#|sl\s*\.?\s*no\.?|si\s*\.?\s*no\.?|s\s*\.?\s*no\.?|serial\s*no\.?|row\s*no\.?)$/i.test(h));const matches=!position&&index>=0?rows.filter(r=>r.cells[index]?.innerText.trim()===String(number)):rows.slice(number-1,number);if(matches.length!==1)throw Error(`Row ${number} is not available uniquely in the current table.`);return {row:matches[0],heads};}
// Named records match an exact visible cell first, or a unique whole-word
// company-name prefix. Never fuzzy-correct a company, ID, amount or quantity.
export function recordTermMentioned(text,term){
 const hay=String(text).normalize('NFKC').toLocaleLowerCase(),needle=String(term).normalize('NFKC').toLocaleLowerCase().trim();if(!needle)return false;
 let at=hay.indexOf(needle);while(at>=0){const before=hay.slice(0,at).at(-1)||'',after=hay[at+needle.length]||'';if(!/[\p{L}\p{N}]/u.test(before)&&!/[\p{L}\p{N}]/u.test(after))return true;at=hay.indexOf(needle,at+1);}return false;
}
export function matchNamedRows(records,term){
 const needle=norm(term);if(!needle||sensitive.test(term))throw Error('Specify a non-confidential record name or reference.');
 const exact=records.filter(r=>r.values.some(v=>String(v.text).trim().toLocaleLowerCase()===String(term).trim().toLocaleLowerCase()||v.name&&norm(v.text)===needle));
 const matches=exact.length?exact:needle.length>=3?records.filter(r=>r.values.some(v=>v.name&&norm(v.text).startsWith(needle+' '))):[];
 if(matches.length!==1)throw Error(matches.length?'More than one visible record matches. Specify its exact account or document number.':'No matching visible record. Search or change the table filter first.');return matches[0];
}
function drawerItems(root){return [...root.querySelectorAll('button.fr27-pending-item,button.notify-item')].filter(enabled);}
function locateNamedRow(root,term){
 if(root.classList.contains('notification-drawer')){
  const entries=drawerItems(root).map(item=>({item,values:[...item.querySelectorAll('.fr27-task-ref,small')].filter(visible).flatMap(e=>String(e.innerText).split(' · ').map(text=>({text,name:false}))).concat([...item.querySelectorAll('.fr27-pending-title strong,b')].filter(visible).map(e=>({text:e.innerText,name:false}))).concat([...item.querySelectorAll('.fr27-task-ref + span:not(.fr27-task-open)')].filter(e=>visible(e)&&!/^Target:/i.test(e.innerText)).map(e=>({text:e.innerText,name:true})))}));
  return matchNamedRows(entries,term);
 }
 const records=[];for(const table of [...root.querySelectorAll('table')].filter(visible)){
  const heads=[...table.querySelectorAll('thead th')].map(h=>h.innerText.trim());
  for(const row of tableRows(table)){
   const values=[...row.cells].flatMap((c,i)=>{const h=heads[i]||'';if(sensitive.test(h)||!/(name|company|customer|vendor|party|account|code|reference|document|invoice|description|product|(?:route|bom|enquiry|quotation|order|wo|po|grn|dc)\s*(?:card\s*)?(?:no\.?|number))/i.test(h)||/amount|rate|quantity|status|date|tax|balance|phone|email/i.test(h))return [];return [{text:c.innerText.trim(),name:/name|company|customer|vendor|party|description/i.test(h)&&!/code|number|\bno\b|reference/i.test(h)}];});
   if(values.length)records.push({row,heads,values});
  }
 }
 return matchNamedRows(records,term);
}
function openLocatedRow({row,item,heads},page,root,guard,canAction){
 if(item){if(!guard()||!enabled(item))throw Error('The task or notification changed.');item.click();return 'Opened the requested task or notification.';}
 // Existing record links only; never pick a status, delete or workflow button.
 const controls=[...row.querySelectorAll('button')].filter(enabled),links=controls.filter(e=>e.classList.contains('link-button')&&!forbiddenClick.test(norm(label(e)))||/^(open|view)(?:\s+(?:record|profile|details))?$/i.test(label(e))),edits=controls.filter(e=>editButton.test(label(e)));
 if(masterPages.has(page)&&page!=='Reports'&&edits.length&&!canAction('edit'))throw Error('Your role cannot edit this master record.');
 const reportLinks=controls.filter(e=>norm(label(e))==='open report');const preferredRowLabel=page==='Enquiry Mail'?'open email':page==='Pending Approvals'?'review document':'';const preferred=preferredRowLabel?controls.filter(e=>norm(label(e))===preferredRowLabel):[];const explicitOpen=links.filter(e=>/^(open|view)(?: record| profile| details)?$/i.test(label(e)));let el;if(preferred.length===1)el=preferred[0];else if(preferredRowLabel)throw Error('The requested row is not ready to open.');else if(page==='Reports'&&reportLinks.length===1)el=reportLinks[0];else if(explicitOpen.length===1)el=explicitOpen[0];else if(links.length===1)el=links[0];else if(masterPages.has(page)&&edits.length===1&&canAction('edit'))el=edits[0];else throw Error('This row has no unique permitted Open or Edit control.');
 if(!guard()||!enabled(el))throw Error('The row changed.');const reference=rowText(row,heads).split(' | ').slice(0,3).join(' · ');el.click();return `Opened the requested visible record${reference?' ('+reference+')':''}.`;
}
function rowText(row,heads){return [...row.cells].map((c,i)=>{
 if(sensitive.test(heads[i]||''))return '[restricted]';
 const fields=safeFields(c).map(e=>e.tagName==='SELECT'?e.selectedOptions?.[0]?.text:e.value).filter(v=>v!=null&&String(v).trim());
 return (fields.length?fields.join(' · '):String(c.innerText||'').trim()).slice(0,130);
 }).join(' | ');}
// The mounted document is not its register. Focus a visible product line,
// never open a similarly numbered document or simulate a business mutation.
export function focusDocumentLine(root,number,guard=()=>false){
 if(!guard())throw Error('The document changed. Repeat your command.');
 const lists=[...root.querySelectorAll('.process-lines')].filter(visible);
 if(lists.length!==1)throw Error('Open the Items / Products section first, boss.');
 const {row,heads}=locateRow(lists[0],number,true);
 const field=safeFields(row).find(e=>/^(?:line \d+ code|product code)$/i.test(label(e))&&!e.disabled&&!e.closest('fieldset[disabled]'));
 if(!field||!guard())throw Error('The requested product line is not available.');
 row.scrollIntoView?.({block:'nearest',inline:'nearest'});field.focus?.({preventScroll:true});
 return `Focused product line ${number}. ${rowText(row,heads)}`;
}
function safeFields(root){return [...root.querySelectorAll('input,select,textarea')].filter(e=>visible(e)&&!['password','file','hidden','checkbox','radio','button','submit'].includes(e.type)&&label(e)&&!sensitive.test(label(e)));}
const printButton=/^print(?: report| save as pdf)?$/i;
const forbiddenClick=/\b(delete|remove|archive|reject|approve|submit|release|send|post|import|upload|backup|logout|password|permissions?|access|status change|change status|select all)\b/i;
const exactLinkText=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase();
function visibleLinks(root){if(!root?.querySelectorAll)return [];return [...root.querySelectorAll('button.link-button,a[href]')].filter(e=>{if(!enabled(e)||sensitive.test(label(e))||forbiddenClick.test(norm(label(e)))||forbiddenClick.test(norm(e.innerText))||sensitive.test(e.innerText||'')||!label(e))return false;if(e.tagName==='BUTTON')return !(e.type==='submit'&&e.closest('form'))&&(!!e.closest('tbody')||!!e.closest('.process-register-page,.live-report-page')||/^(?:open|view|review|history)(?:\s|$)/i.test(label(e)));try{const u=new URL(e.href,location.href);return u.origin===location.origin&&u.pathname.startsWith('/module/')&&!e.hasAttribute('download')&&!e.target;}catch{return false;}});}
export function exactLink(root,name){const matches=visibleLinks(root).filter(e=>exactLinkText(label(e))===exactLinkText(name)||exactLinkText(e.innerText)===exactLinkText(name));if(matches.length>1)throw Error('More than one visible link matches. Specify the exact row.');return matches[0]||null;}
function controlElements(root){return [...root.querySelectorAll('button'),...root.querySelectorAll('.stat-card.stat-clickable[role="button"]')].filter(enabled);}
function statusControl(e){return e.classList.contains('stat-clickable')&&e.getAttribute('role')==='button'||!!e.closest('.process-metrics')||e.matches?.('button.sap-exec-tile,button.home-metric,button.home-command-tile,.workflow-lane-steps button,.home-shortcuts button');}
function safeClick(e){const name=norm(label(e));return !!name&&!sensitive.test(name)&&!forbiddenClick.test(name)&&(safeButton.test(name)||printButton.test(name)||createButton.test(name)||editButton.test(name)||statusControl(e)||!!e.closest('.process-tabs,.process-field-pages'));}
const filterContainers='.process-filters,.filters-inline,.customer-table-controls,.product-table-controls,.data-table-head,.data-search,.master-search,.search-box,.table-filter,.filters,[role=search],.product-filter-line,.process-pagination,.exact-report-fields,.report-filter-grid,.price-search,.fr28-mail-search';
function filterControl(e){return !!e.closest(filterContainers)||filterField.test(label(e))&&!!e.closest('.toolbar-row')||/^search\b/i.test(e.getAttribute('placeholder')||'');}
function editableFields(root,page,canAction){const mode=formMode(page,root);if(root.classList.contains('process-fetch-dialog'))return safeFields(root).filter(e=>enabled(e)&&!sensitive.test(label(e))&&(canAction('edit')||canAction('create')));return safeFields(root).filter(e=>enabled(e)&&!sensitive.test(label(e))&&(mode?canAction(mode)&&!/\b(status|approved by|next task|signature)\b/i.test(label(e)):filterControl(e)));}
// Natural requests can refer to the exact accessible name of a control
// without appending "button" or "tab". Only controls already accepted by
// executeScreen are eligible; no arbitrary selectors or unknown actions.
export function exactScreenInstruction(text,page,root,canAction=()=>false){
 if(!root?.querySelectorAll||privatePage.test(page)||sensitive.test(page)||!canAction('view'))return null;
 const q=String(text).trim().replace(/^(?:(?:please\s+|(?:can|could|would) you\s+|i (?:want|would like) you to\s+))+/i,'').replace(/[.!?]+$/,'');
 const m=q.match(/^(?:open|show|switch to|go to|take me to|select|click|press|tap|focus) (?:the )?(.+)$/i);if(!m)return null;
 const target=m[1].replace(/\s+(?:button|tab|section|field|dropdown)$/i,'');if(!target||forbiddenClick.test(norm(target))||sensitive.test(target)||/\b(?:row|record|page|menu|module)\b/i.test(target))return null;
 const exact=controlElements(root).filter(e=>safeClick(e)&&!e.closest('tbody')&&norm(label(e))===norm(target));
 if(exact.length===1)return {operation:'click',label:label(exact[0])};
 if(exact.length>1)return null;
 const fields=editableFields(root,page,canAction).filter(e=>norm(label(e))===norm(target));
 return fields.length===1?{operation:'focus',label:label(fields[0])}:null;
}
// FR58: probe visible controls without clicking, for the search-first router.
// Missing targets fall through; ambiguous/forbidden matches never do.
export function searchVisibleTarget(root,page,intent,canAction=()=>false){
 if(!root?.querySelectorAll||privatePage.test(page)||sensitive.test(page)||!canAction('view')||!intent||intent.mode==='find'||intent.scope&&intent.scope!==page)return null;
 if(!intent.recordOnly&&intent.mode!=='read'){
  try{if(exactLink(root,intent.term))return {operation:'open_link',label:intent.term};}catch(e){if(e.message.startsWith('More than one visible link matches.'))return null;throw e;}
  const control=exactScreenInstruction('Open '+intent.term,page,root,canAction);if(control)return control;
 }
 if(intent.pageOnly)return null;
 try{locateNamedRow(root,intent.term);return {operation:intent.mode==='read'?'read_named_row':'open_named_row',term:intent.term};}
 catch(e){if(e.message==='No matching visible record. Search or change the table filter first.'||e.message.startsWith('More than one visible record matches.'))return null;throw e;}
}
function matchingOption(el,value){if(el.tagName!=='SELECT')return null;const v=String(value).trim().toLocaleLowerCase();const matches=[...el.options].filter(o=>!o.disabled&&!o.hidden&&!o.closest?.('optgroup[disabled]')&&(o.value===String(value)||String(o.text).trim().toLocaleLowerCase()===v));return matches.length===1?matches[0]:null;}
function focusControl(el){el.focus?.();el.scrollIntoView?.({block:'nearest',inline:'nearest'});if(el.tagName==='SELECT'){try{if(navigator.userActivation?.isActive)el.showPicker?.();}catch{/* browser requires a physical gesture */}const choices=[...el.options].filter(o=>!o.disabled&&!o.hidden&&o.value).map(o=>o.text.trim()).slice(0,12);return `Selected the ${label(el)} dropdown.${choices.length?' Available choices: '+choices.join(', ')+'. Say the exact option to choose it.':' No options are available.'}`;}return `Focused ${label(el)}. Say or type the field name and value to enter it.`;}
export function readScreen(root=activeScreen()){
 const headings=[...root.querySelectorAll('h1,h2,h3')].filter(visible).map(e=>e.innerText.trim()).filter(Boolean).slice(0,12);
 const buttons=[...controlElements(root),...visibleLinks(root)].map(label).filter(s=>s&&!sensitive.test(s)).slice(0,30);
 const fields=safeFields(root).slice(0,30).map(e=>`${label(e)}${e.value?' = '+String(e.value).slice(0,120):''}`);
 const stats=[...root.querySelectorAll('.stat-card,.sap-exec-tile,.home-metric,.home-command-tile')].filter(visible).slice(0,25).flatMap(el=>{const name=el.querySelector('.stat-label,small')?.textContent?.trim(),value=el.querySelector('.stat-value,b')?.textContent?.trim();return name&&value&&!sensitive.test(name)?[`${name}: ${value}`]:[];});
 const tables=[...root.querySelectorAll('table')].filter(visible).slice(0,3).map(t=>{const heads=[...t.querySelectorAll('thead th')].map(e=>e.innerText.trim());const rows=tableRows(t);return [heads.join(' | '),...rows.slice(0,20).map(r=>rowText(r,heads)),...(rows.length>20?[`Showing 20 of ${rows.length} visible rows. Ask for a specific record.`]:[])].join('\n');});
 if(root.classList.contains('notification-drawer'))tables.push(...drawerItems(root).slice(0,15).map((item,i)=>`${i+1}. ${item.innerText.trim().slice(0,240)}`));
 return [headings.join(' · '),stats.length?'Visible summary: '+stats.join('; '):'',`Available controls: ${buttons.join(', ')||'none'}. Header controls: Notifications, My Pending Tasks.`,`Fields: ${fields.join('; ')||'none'}.`,...tables].filter(Boolean).join('\n').slice(0,3500);
}
// Only labels, never record values, are sent with AI interpretation requests.
export function screenLabels(page){try{if(privatePage.test(page))return null;const root=activeScreen();return {buttons:[...new Set(controlElements(root).filter(e=>safeClick(e)&&!e.closest('tbody')).map(label)), 'Notifications','My Pending Tasks','Close notifications','Close pending tasks',...(masterPages.has(page)&&controlElements(root).some(e=>e.closest('tbody')&&editButton.test(norm(label(e))))?['Edit row (specify visible row number)']:[])].slice(0,50),fields:[...new Set(safeFields(root).filter(enabled).map(label))].slice(0,60),form:formMode(page,root),pagination:(()=>{const groups=pagers(root);return groups.length===1?{current:pagerState(groups[0]),total:pagerLimit(groups[0])}:null;})()};}catch{return null;}}
const formSnapshot=root=>JSON.stringify([heading(root),safeFields(root).map(e=>[label(e),e.value])]);
export function screenFingerprint(root=activeScreen()){return JSON.stringify([formSnapshot(root),[...root.querySelectorAll('table tbody tr')].filter(visible).slice(0,500).map(r=>r.innerText.slice(0,350)),...drawerItems(root).map(e=>e.innerText.slice(0,350))]);}
const pagingSelector='.pagination,.process-pagination,.operations-pagination';
function pagers(root){return [...root.querySelectorAll(pagingSelector)].filter(e=>visible(e)&&!e.parentElement?.closest(pagingSelector));}
function pagerState(pager){
 const data=pager.getAttribute('data-erp-page');if(data&&/^\d+$/.test(data))return Number(data);
 const all=[...pager.querySelectorAll('button')].filter(visible);
 const active=all.filter(b=>b.classList.contains('active')||b.getAttribute('aria-current')==='page');
 if(active.length===1){const n=label(active[0]).match(/^(?:page )?(\d+)$/i);if(n)return Number(n[1]);}
 for(const span of pager.querySelectorAll('span')){const m=String(span.innerText).trim().match(/^(?:page\s+)?(\d+)\s*(?:\/|of|·)\s*/i);if(m)return Number(m[1]);}
 return null;
}
function pagerLimit(pager){const data=pager.getAttribute('data-erp-page-count');if(data&&/^\d+$/.test(data))return Number(data);for(const span of pager.querySelectorAll('span')){const m=String(span.innerText).trim().match(/^(?:page\s+)?\d+\s*(?:\/|of)\s*(\d+)\s*$/i);if(m)return Number(m[1]);}return null;}
async function paginateScreen(command,root,guard){
 const get=()=>{const groups=pagers(root);if(groups.length!==1)throw Error(groups.length?'More than one table has pagination. Open the intended table first.':'No pagination on this screen.');return groups[0];};
 const initial=get(),start=pagerState(initial),target=command.pageNumber;const last=pagerLimit(initial);if(target!=null&&last>0&&target>last)throw Error('Requested page is not available.');
 if(target!=null&&start===target)return `Already on page ${target}.`;if(command.direction==='previous'&&start===1)return 'Already on the first page.';if(command.direction==='next'&&last!=null&&start===last)return 'Already on the last page.';
 if(target!=null&&start!=null&&Math.abs(target-start)>20&&![...initial.querySelectorAll('button')].some(b=>enabled(b)&&new RegExp('^(?:page )?'+target+'$','i').test(label(b))))throw Error('Choose a visible page number or move at most 20 pages at a time.');
 for(let step=0;step<20;step++){
  if(!guard())throw Error('The screen changed.');const pager=get(),before=pagerState(pager),buttons=[...pager.querySelectorAll('button')].filter(enabled);
  if(target!=null&&before===target)return `Page ${target}.`;
  let direct=target==null?[]:buttons.filter(b=>new RegExp('^(?:page )?'+target+'$','i').test(label(b)));
  const direction=command.direction||(before==null?null:target>before?'next':'previous');
  const directional=direction?buttons.filter(b=>new RegExp('^'+(direction==='next'?'next':'prev(?:ious)?')+'(?: page| prices| review page)?$','i').test(label(b))):[];
  const candidates=direct.length?direct:directional;
  if(candidates.length!==1)throw Error(candidates.length?'More than one pagination control matches.':'Requested page is not available.');
  if(!guard()||!enabled(candidates[0]))throw Error('The pagination control changed.');candidates[0].click();
  if(before==null)return direct.length?`Requested page ${target}.`:`Requested ${direction} page.`;
  let after=before;
  for(let i=0;i<35;i++){await new Promise(r=>setTimeout(r,40));if(!guard())throw Error('The screen changed.');try{after=pagerState(get());}catch{continue;}if(after!=null&&after!==before)break;}
  if(after==null||after===before)throw Error('Page change not confirmed. Check the table.');
  if(target==null||after===target)return `Page ${after}.`;
  if(direct.length||direction==='next'&&after<=before||direction==='previous'&&after>=before)throw Error('The requested page change was not confirmed.');
 }
 throw Error('Page navigation stopped after 20 steps.');
}
function searchFields(root){return [...root.querySelectorAll('input')].filter(e=>enabled(e)&&['text','search'].includes(e.type)&&!sensitive.test(label(e))&&(e.type==='search'||/^search\b/i.test(label(e))||/^search\b/i.test(e.getAttribute('placeholder')||'')||!!e.closest('.data-search,.master-search,.price-search,.fr28-mail-search,.search-box,.table-filter')));}
function searchScreen(command,root,guard){const fields=searchFields(root),active=fields.find(e=>e===document.activeElement);if(!active&&fields.length!==1){if(fields.length)throw Error('More than one search box. Focus the intended search box first.');throw Object.assign(Error('No search box on this screen.'),{code:'NO_PAGE_SEARCH'});}const el=active||fields[0];if(!guard()||!enabled(el))throw Error('The search box changed.');el.focus();if(command.focus)return 'Search box open.';const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value')?.set;if(!setter)throw Error('Search box unavailable.');setter.call(el,command.value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return command.value?'Search applied.':'Search cleared.';}
async function closeScreen(command,root,guard,confirm,isCurrent){
 const requested=norm(command.label),isFetch=root.classList.contains('process-fetch-dialog'),isModal=root.matches?.(modalSelector),drawer=root.classList.contains('notification-drawer');
 if(drawer){const pending=root.classList.contains('fr27-pending-drawer');const el=document.querySelector(pending?'button.fr27-pending-button':'button.premium-notify');if(!enabled(el)||!guard())throw Error('Close control unavailable.');el.click();return 'Closed.';}
 if(/fetch/.test(requested)&&!isFetch)throw Error('No Fetch dialog is open.');
 const buttons=controlElements(root);let matches;
 if(isFetch)matches=buttons.filter(e=>norm(label(e))==='close fetch');
 else if(isModal)matches=buttons.filter(e=>e.closest('.modal-head')&&(e.classList.contains('icon-btn')||/^close(?: .+)?$/.test(norm(label(e)))));
 else matches=buttons.filter(e=>!e.closest('tbody')&&/^(?:back to (?:register|records|list|inbox|reports)|close (?:document|form|report|record)|back)$/.test(norm(label(e))));
 if(!matches.length&&isModal)matches=buttons.filter(e=>norm(label(e))==='cancel');
 if(!matches.length&&!isModal&&!isFetch)matches=buttons.filter(e=>!e.closest('tbody')&&norm(label(e))==='close');
 const exact=matches.filter(e=>norm(label(e))===requested.replace(/^(?:click|press|tap) (?:the )?/,''));if(exact.length===1)matches=exact;
 if(matches.length!==1){if(matches.length)throw Error('More than one close control. Specify the exact panel.');throw Object.assign(Error('No open document or panel to close.'),{code:!isModal&&!drawer&&!isFetch?'NO_CLOSE_CONTROL':'NO_PANEL_CLOSE'});}
 const el=matches[0];if((isModal&&!isFetch||root.classList.contains('premium-form-page'))&&!(await confirm('Close the current form? Unsaved changes may be lost.')))throw Error('Close cancelled.');
 for(let i=0;i<25&&blockingDialog();i++){if(!isCurrent?.())throw Error('Request stopped.');await new Promise(r=>setTimeout(r,40));}
 if(!guard()||!enabled(el))throw Error('The close control changed.');el.click();return 'Close requested.';
}
export async function executeScreen(command,{page,isCurrent,canAction=()=>false,confirm=async()=>false,root=activeScreen()}={}){
 const guard=()=>isCurrent?.()&&root.isConnected&&activeScreen()===root;
 if(privatePage.test(page)||sensitive.test(page))throw Error('Use manual controls on administration, security and confidential pages.');
 if(!canAction('view')||!guard())throw Error('The screen changed or is unavailable for your role.');
 if(command.operation==='paginate')return paginateScreen(command,root,guard);
 if(command.operation==='search_screen')return searchScreen(command,root,guard);
 if(command.operation==='close_screen')return closeScreen(command,root,guard,confirm,isCurrent);
 if(command.operation==='read')return readScreen(root);
 if(command.operation==='inspect'){
  if(command.target==='controls'){const controls=[...new Set(controlElements(root).filter(e=>safeClick(e)&&!e.closest('tbody')).map(label))];return controls.length?'Available controls: '+controls.join(', ')+'.':'No supported controls are visible on this screen.';}
  if(command.target==='rows'){const tables=[...root.querySelectorAll('table')].filter(visible);if(tables.length!==1)throw Error('Open a screen with one visible table to count its rows.');return `${tableRows(tables[0]).length} visible data rows on this page. This is not the total across all pages.`;}
  if(command.target==='field'){if(sensitive.test(command.label))throw Error('This field is restricted.');const el=unique(safeFields(root),command.label);const value=el.tagName==='SELECT'?el.selectedOptions?.[0]?.text:el.value;return `${label(el)}: ${String(value||'Empty').slice(0,500)}.`;}
 }

 if(command.operation==='open_link'){const el=exactLink(root,command.label);if(!el)throw Error('No exact visible link matches. Say the name shown on screen.');if(el.closest('tr')&&masterPages.has(page)&&page!=='Reports'&&[...el.closest('tr').querySelectorAll('button')].some(e=>editButton.test(label(e)))&&!canAction('edit'))throw Error('Your role cannot edit this master record.');if(!guard()||!enabled(el))throw Error('The link changed.');el.click();return `Opened ${label(el)}.`;}

 if(command.operation==='shell'){
  const pending=command.target==='pending'||command.target==='close_pending',open=!command.target.startsWith('close_');
  const el=document.querySelector(pending?'button.fr27-pending-button':'button.premium-notify');if(!enabled(el)||!guard())throw Error('The requested ERP header control is unavailable.');
  if((el.getAttribute('aria-expanded')==='true')!==open)el.click();return `${open?'Opened':'Closed'} ${pending?'your pending tasks':'notifications'}.`;
 }
 if(command.operation==='read_row'){if(root.classList.contains('notification-drawer')){const item=drawerItems(root)[command.row-1];if(!item)throw Error('That notification or task is not visible.');return item.innerText.trim().slice(0,1000);}const {row,heads}=locateRow(root,command.row,command.position===true);return rowText(row,heads)||'No visible values in this row.';}
 if(command.operation==='read_named_row'){const target=locateNamedRow(root,command.term);return target.item?target.item.innerText.trim().slice(0,1000):rowText(target.row,target.heads);}
 if(command.operation==='open_named_row'){if(!guard())throw Error('The screen changed.');return openLocatedRow(locateNamedRow(root,command.term),page,root,guard,canAction);}
 if(command.operation==='fullscreen'){if(command.exit){if(document.fullscreenElement){await document.exitFullscreen();return 'Exited full screen.';}return 'Already in normal screen mode.';}if(document.fullscreenElement)return 'Already in full screen.';if(!document.documentElement.requestFullscreen)throw Error('Full screen is unavailable. Press F11.');try{await document.documentElement.requestFullscreen();return 'Full screen enabled.';}catch{throw Error('The browser requires a physical click for full screen. Press F11.');}}
 if(command.operation==='row_open'){
  if(root.classList.contains('notification-drawer')){const item=drawerItems(root)[command.row-1];if(!item)throw Error('That notification or task is not visible.');return openLocatedRow({item},page,root,guard,canAction);}
  if(!masterPages.has(page)&&!['Enquiry Mail','Pending Approvals'].includes(page)&&!root.classList.contains('live-report-page')&&!root.classList.contains('process-register-page')&&!root.classList.contains('sales-page-shell'))throw Error('Use an exact record name or reference on this screen.');
  return openLocatedRow(locateRow(root,command.row,command.position===true),page,root,guard,canAction);
 }
 const mode=formMode(page,root);
 if(command.operation==='create'||command.operation==='edit'){
  if(!masterPages.has(page)||!canAction(command.operation))throw Error('This action is unavailable on this screen or for your role.');
  if(command.operation==='edit'&&mode==='edit'){if(command.row!=null||command.term)throw Error('Return to the register before editing another record.');return 'This record is already open for editing.';}
  if(command.operation==='edit'&&(command.row!=null||command.term)){const {row}=command.term?locateNamedRow(root,command.term):locateRow(root,command.row,command.position===true);const matches=[...row.querySelectorAll('button')].filter(e=>enabled(e)&&editButton.test(norm(label(e))));if(matches.length!==1||!guard())throw Error('This row has no unique enabled Edit control.');matches[0].click();return `Opened ${command.term?'the requested record':'row '+command.row} for editing.`;}
  const pattern=command.operation==='create'?createButton:editButton;const matches=[...root.querySelectorAll('button')].filter(e=>enabled(e)&&pattern.test(norm(label(e)))&&!e.closest('tbody'));
  if(command.operation==='edit'&&!matches.length){const rows=[...root.querySelectorAll('button')].filter(e=>enabled(e)&&editButton.test(norm(label(e)))&&e.closest('tbody'));if(rows.length===1){if(!guard())throw Error('The screen changed.');rows[0].click();return 'Opened the only visible editable record.';}if(rows.length>1)throw Error('Multiple records have Edit buttons. Say Edit row 1, or specify the exact record number.');}
  if(matches.length!==1)throw Error('Specify the exact available Create or Edit button or select a record first.');if(!guard()||!enabled(matches[0]))throw Error('The screen changed.');matches[0].click();return `Opened the ${command.operation} form. Review the current screen.`;
 }
 if(command.operation==='print'||command.operation==='click'&&printButton.test(norm(command.label))){
  const buttons=controlElements(root).filter(e=>printButton.test(norm(label(e))));const el=command.label?unique(buttons,command.label):buttons.length===1?buttons[0]:null;
  if(!el)throw Error('Open a printable document or generated report with an enabled Print button.');
  if(root.classList.contains('live-report-page')&&!canAction('export'))throw Error('Your role does not have report export permission.');
  // The transaction Print handler opens a tab. Chrome requires user activation
  // when popups are blocked; the existing in-app confirmation supplies it.
  if(root.classList.contains('process-workspace')&&globalThis.navigator?.userActivation?.isActive===false){const snapshot=screenFingerprint(root);if(!await confirm('Open the print preview for the current document?'))throw Error('Print cancelled.');for(let i=0;i<25&&blockingDialog();i++){if(!isCurrent?.())throw Error('The request was stopped.');await new Promise(r=>setTimeout(r,40));}if(!guard()||snapshot!==screenFingerprint(root))throw Error('The document changed before printing.');}
  if(!guard()||!enabled(el))throw Error('The print control changed.');el.click();return 'Print requested through the ERP. Complete the browser print dialog. If a new tab was blocked, allow ERP popups or use the manual Print button.';
 }
 if(command.operation==='click'){
  const nameRequested=norm(command.label);
  if(masterPages.has(page)&&['edit','open sheet'].includes(nameRequested))return executeScreen({operation:'edit'},{page,isCurrent,canAction,confirm,root});
  if(nameRequested==='fetch'&&(!root.classList.contains('process-workspace')||!canAction('edit')&&!canAction('create')))throw Error('Fetch is not available for this page or role.');
  if(nameRequested==='export csv'&&(!root.classList.contains('live-report-page')||!canAction('export')))throw Error('CSV export is unavailable on this page or for your role.');
  if(root.classList.contains('process-fetch-dialog')){
   if(!canAction('edit')&&!canAction('create'))throw Error('Fetch is not permitted for your role.');
   const selection=nameRequested.match(/^(select|unselect) (source item \d+|all pending items)$/);
   if(selection){const target=[...root.querySelectorAll('input[type="checkbox"]')].filter(e=>enabled(e)&&norm(label(e))==='select '+selection[2]);if(target.length!==1||!guard())throw Error('Select a unique available source item.');const checked=selection[1]==='select';if(target[0].checked!==checked)target[0].click();return checked?'Source selection updated.':'Source selection cleared.';}
   if(nameRequested==='fetch selected items'){const matches=controlElements(root).filter(e=>/^fetch selected items \d+$/.test(norm(label(e))));if(matches.length!==1||!guard())throw Error('Select eligible source items first.');matches[0].click();return 'Fetch requested. Review the resulting form or any validation message before saving.';}
   if(nameRequested==='cancel'){const matches=controlElements(root).filter(e=>norm(label(e))==='cancel');if(matches.length!==1||!guard())throw Error('The Fetch dialog changed.');matches[0].click();return 'Fetch dialog closed.';}
  }
  const headerCommand=parseScreen(command.label)||parseScreen('open '+command.label);if(headerCommand?.operation==='shell')return executeScreen(headerCommand,{page,isCurrent,canAction,confirm,root});
  if(forbiddenClick.test(norm(command.label))||sensitive.test(command.label))throw Error('Use the explicit ERP workflow for this action.');
  const direct=exactLink(root,command.label);if(direct)return executeScreen({operation:'open_link',label:command.label},{page,isCurrent,canAction,confirm,root});
  const buttons=controlElements(root).filter(safeClick),name=resolveLabel(command.label,buttons.map(label));
  if(!name){const fields=editableFields(root,page,canAction);const fieldName=resolveLabel(command.label,fields.map(label));if(fieldName){const el=unique(fields,fieldName);if(!guard())throw Error('The screen changed.');return focusControl(el);}throw Error('No supported enabled button matches this command.');}
  const el=unique(buttons,name);const resolved=norm(label(el)),create=createButton.test(resolved),edit=editButton.test(resolved);
  if(resolved==='fetch'&&(!root.classList.contains('process-workspace')||!canAction('edit')&&!canAction('create')))throw Error('Fetch is not available for this page or role.');
  if(resolved==='export csv'&&(!root.classList.contains('live-report-page')||!canAction('export')))throw Error('CSV export is unavailable on this page or for your role.');
  if(printButton.test(norm(label(el))))return executeScreen({operation:'print',label:label(el)},{page,isCurrent,canAction,confirm,root});
  if(create&&!(lineAddButton.test(resolved)&&mode?canAction(mode):canAction('create'))||edit&&!canAction('edit'))throw Error('This action is unavailable for your role.');
  if((create||edit)&&!masterPages.has(page)&&!root.classList.contains('process-workspace'))throw Error('Use the manual create/edit workflow on this page.');
  if(el.type==='submit'&&el.closest('form'))throw Error('Use the normal form submission control.');if(!guard()||!enabled(el))throw Error('The button changed.');el.click();return `Clicked ${label(el)}. Check the current screen for the result.`;
 }
 if(['fill','focus','choose','type','clear_field'].includes(command.operation)){
  if(sensitive.test(command.label||''))throw Error('This field is restricted.');
  let fields=editableFields(root,page,canAction);
  if(command.operation==='fill'&&command.row!=null){if(!mode||!canAction(mode))throw Error('Open an authorized editable master form before changing a line.');const {row}=locateRow(root,command.row,command.position===true);fields=fields.filter(e=>e.closest('tr')===row);}
  let el,value=command.value;
  if(command.operation==='choose'){
   const dropdowns=fields.filter(e=>e.tagName==='SELECT'),named=resolveLabel(value,dropdowns.map(label));
   if(named){el=unique(dropdowns,named);if(!guard())throw Error('The screen changed.');return focusControl(el);}
   const matches=dropdowns.filter(e=>matchingOption(e,value));const active=matches.find(e=>e===document.activeElement);if(!active&&matches.length!==1)throw Error('Specify the dropdown name and exact option, such as “Select Type as Fabricated”.');el=active||matches[0];
  }else if(command.operation==='type'){el=document.activeElement;if(!fields.includes(el)||el.tagName==='SELECT')throw Error('Focus an editable text field first, or specify its name.');}else el=unique(fields,command.label);
  if(command.operation==='focus'){if(!guard())throw Error('The screen changed.');return focusControl(el);}
  if(command.operation==='clear_field'){if(el.tagName==='SELECT'||el.required)throw Error('Use the existing form controls for required fields or dropdowns.');value='';}else if(!value||value.length>1000)throw Error('Specify the exact field value.');
  if(el.tagName==='SELECT'){const option=matchingOption(el,value);if(!option)throw Error('Select an exact available option.');value=option.value;}
  const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value')?.set;if(!setter)throw Error('Unsupported field.');if(!guard()||!enabled(el))throw Error('The field changed.');const before=el.value;setter.call(el,value);if(el.value!==value||!el.checkValidity()){setter.call(el,before);throw Error('Invalid field value.');}el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return `${command.operation==='clear_field'?'Cleared':'Entered'} ${label(el)}${mode?' in the unsaved form':''}.`;
 }
 if(command.operation==='save'){
  if(!mode||!canAction(mode))throw Error('Open an authorized editable master form before saving.');const all=[...root.querySelectorAll('button')].filter(enabled);const drafts=all.filter(e=>/^save as draft$/i.test(label(e)));const candidates=drafts.length?drafts:all.filter(e=>saveButton.test(label(e))&&!/submit|approve|send|post/i.test(label(e)));if(candidates.length!==1)throw Error('Use the exact manual Save control for this form.');const el=candidates[0],snapshot=formSnapshot(root);if(!await confirm(`Save the current ${page} ${mode==='create'?'new record':'edited record'} using ${label(el)}? Review all values before confirming.`))throw Error('Save cancelled.');for(let i=0;i<25&&blockingDialog();i++){if(!isCurrent?.())throw Error('The request was stopped.');await new Promise(resolve=>setTimeout(resolve,40));}if(!guard()||!enabled(el)||snapshot!==formSnapshot(root))throw Error('The form changed before confirmation. Review and retry.');el.click();return 'Save requested through the existing ERP form. Check its validation or completion message; persistence has not been independently verified.';
 }
 throw Error('Unsupported screen command.');
}
export async function waitForScreen(isCurrent,expectedPage,getPage){for(let i=0;i<20;i++){if(!isCurrent())throw Error('The request was stopped.');await new Promise(resolve=>setTimeout(resolve,100));if(expectedPage&&getPage()!==expectedPage)continue;try{activeScreen();return;}catch(e){if(blockingDialog())throw Error('Complete the pending ERP confirmation before continuing.');}}throw Error('The requested screen did not finish opening.');}
