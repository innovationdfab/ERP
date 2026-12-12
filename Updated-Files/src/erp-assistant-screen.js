// FR42: screen-scoped controls. Models never supply selectors, scripts or URLs.
// Existing React controls remain the only path for changes; role checks and
// explicit confirmation protect business writes. No direct database access.
const norm=s=>String(s??'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const sensitive=/password|passcode|secret|api\s*key|token|credential|permission|role|access|bank account|account number|ifsc|otp|\bpin\b/i;
const privatePage=/\b(admin|users|user roles|role permissions|settings|security|login|password|database backup|assistant history|seal uploads)\b/i;
const masterPages=new Set(['Products','Customers','Vendors','Prospects','Groups','UOM','Types','Categories','HSN Master','Production BOM','Route Card','Process Master','WorkCenter/Machine Master','Instrument Master','Department Master','Quality Master','Kind Attention','Remark Master']);
const safeButton=/^(?:open|view|show|expand|collapse|next|previous|prev|back|back to records|search|filter|apply filters|clear filters|reset filters|refresh|details|items|products|charges|external expenses|operations|workflow|reservations|assignment|quality|attachments|attachments documents|summary|history|store details|sales details|purchase details|taxation details|other details|contact details|bill of material|route card|page \d+|\d+)$/i;
const createButton=/^(?:create new|add new|add)\b/i;
const editButton=/^(?:edit|open sheet)(?:\s+(?:record|product|customer|vendor|prospect|details))?$/i;
const saveButton=/^save(?: as draft| draft| product| customer| vendor| prospect| group| uom| type| category| instrument| department| quality| process| machine| remark| hsn| route card| bom| changes)?$/i;
const filterField=/\b(search|filter|from|to|series|date range|entries|select type|select group)\b/i;
const boundary=/^(?:open|select|scroll|click|set|enter|change|fill|edit|save|approve|read|show|go to|back to|add|create)\b/i;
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
function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}return row[b.length];}
export function correctedPage(text,pages){const m=String(text).trim().match(/^(?:open|go to|navigate to)\s+(?:the\s+)?(.+?)(?:\s+page)?[.!?]*$/i);if(!m)return null;const query=norm(m[1]);if(query.length<5||/\b(?:then|and|row|record|button|section)\b/.test(query))return null;const results=[...new Set(pages)].map(page=>({page,score:Math.min(distance(query,norm(page)),distance(query,norm(page).replace(/ies$/,'y').replace(/(?<!y)s$/,'')))})).sort((a,b)=>a.score-b.score);const a=results[0],b=results[1];return a&&a.score<=Math.min(3,Math.floor(query.length*.24))&&(!b||b.score>a.score)?a.page:null;}
const unquote=s=>s.trim().replace(/^"([\s\S]*)"$/,'$1');
export function parseScreen(text){const q=String(text).trim();
 if(/^(?:(?:read|describe|show) (?:the |this |current )?(?:screen|page contents|visible table|visible controls|screen contents|current page)|what(?:'s| is) (?:on )?(?:this|the current) (?:page|screen))[.!?]*$/i.test(q))return {operation:'read'};
 const row=q.match(/^read (?:the )?(?:row (\d+)|(\d+)(?:st|nd|rd|th)? row|(first|second|third|fourth|fifth) row)[.!?]*$/i);if(row)return {operation:'read_row',row:Number(row[1]||row[2])||['first','second','third','fourth','fifth'].indexOf(row[3].toLowerCase())+1};
 if(/^(?:full screen|fullscreen|open full screen|exit full screen|exit fullscreen)[.!?]*$/i.test(q))return {operation:'fullscreen',exit:/^exit/i.test(q)};
 const click=q.match(/^click\s+(?:the\s+)?(.+?)(?:\s+button)?[.!?]*$/i);if(click)return {operation:'click',label:click[1]};
 const fill=q.match(/^(?:set|change|fill|enter)\s+(.+?)\s+(?:to|with|as)\s+(.+)$/i);if(fill)return {operation:'fill',label:fill[1],value:unquote(fill[2])};
 return null;
}
export function validateScreenPlan(p){const operation=p?.operation;if(!['read','read_row','row_open','click','create','edit','fill','save','fullscreen'].includes(operation))throw Error('Unsupported screen action.');const out={action:'screen',operation};if(['read_row','row_open'].includes(operation)){if(!Number.isInteger(p.row)||p.row<1||p.row>10000)throw Error('Specify a visible row number.');out.row=p.row;}if(['click','fill'].includes(operation)){if(typeof p.label!=='string'||!p.label.trim()||p.label.length>120)throw Error('Specify an exact control label.');out.label=p.label.trim();}if(operation==='fill'){if(!['string','number'].includes(typeof p.value)||!String(p.value).trim()||String(p.value).length>1000)throw Error('Specify the field value.');out.value=String(p.value);}if(operation==='fullscreen')out.exit=p.exit===true;return out;}
const visible=e=>!!e?.isConnected&&e.getClientRects().length>0&&!e.closest('[hidden],[inert],[aria-hidden="true"]')&&getComputedStyle(e).visibility!=='hidden';
const enabled=e=>visible(e)&&!e.disabled&&!e.readOnly&&e.getAttribute('aria-disabled')!=='true'&&!e.closest('fieldset[disabled]');
function label(e){const wrap=e.labels?.[0]||e.closest('label');const nearby=e.previousElementSibling?.tagName==='LABEL'?e.previousElementSibling.textContent:'';return (e.getAttribute('aria-label')||e.getAttribute('title')||wrap?.querySelector('.erp-field-label,span')?.textContent||(wrap?[...wrap.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim():'')||nearby||e.getAttribute('placeholder')||e.innerText||'').trim().replace(/[\s*:]+$/,'');}
const heading=root=>[...root.querySelectorAll('h1,h2')].find(visible)?.innerText?.trim()||'';
function pageRoot(){const root=document.querySelector('.page-transition-shell>.content');if(!visible(root))throw Error('Open an ERP page first.');return root;}
export function activeScreen(){if(document.querySelector('.erp-app-dialog,[aria-modal="true"]'))throw Error('Complete the current confirmation or dialog first.');const base=pageRoot(),modals=[...document.querySelectorAll('.modal-backdrop .erp-modal')].filter(visible);if(modals.length>1)throw Error('Close the extra dialog first.');return modals[0]||base;}
function unique(items,target){const matches=items.filter(e=>norm(label(e))===norm(target));if(matches.length!==1)throw Error(matches.length?'More than one control matches. Specify the exact field or use the manual form.':'No matching enabled control on this screen.');return matches[0];}
function formMode(page,root){if(!masterPages.has(page))return '';const h=heading(root);return /^edit\b/i.test(h)?'edit':/^(?:create new|create|add new|add|assign new)\b/i.test(h)?'create':'';}
function tableRows(table){return [...table.querySelectorAll('tbody tr')].filter(r=>visible(r)&&r.cells.length>1&&!r.querySelector('.empty-cell'));}
function locateRow(root,number){const tables=[...root.querySelectorAll('table')].filter(t=>visible(t)&&tableRows(t).length);if(tables.length!==1)throw Error('Open a screen with one visible data table, or specify a record reference.');const table=tables[0],rows=tableRows(table);const heads=[...table.querySelectorAll('thead th')].map(h=>h.innerText.trim());const index=heads.findIndex(h=>/^(?:#|sl\s*\.?\s*no\.?|si\s*\.?\s*no\.?|s\s*\.?\s*no\.?|serial\s*no\.?|row\s*no\.?)$/i.test(h));const matches=index>=0?rows.filter(r=>r.cells[index]?.innerText.trim()===String(number)):rows.slice(number-1,number);if(matches.length!==1)throw Error(`Row ${number} is not available uniquely in the current table.`);return {row:matches[0],heads};}
function rowText(row,heads){return [...row.cells].map((c,i)=>sensitive.test(heads[i]||'')?'[restricted]':c.innerText.trim().slice(0,130)).join(' | ');}
function safeFields(root){return [...root.querySelectorAll('input,select,textarea')].filter(e=>visible(e)&&!['password','file','hidden','checkbox','radio','button','submit'].includes(e.type)&&label(e)&&!sensitive.test(label(e)));}
export function readScreen(root=activeScreen()){
 const headings=[...root.querySelectorAll('h1,h2,h3')].filter(visible).map(e=>e.innerText.trim()).filter(Boolean).slice(0,12);
 const buttons=[...root.querySelectorAll('button')].filter(enabled).map(label).filter(s=>s&&!sensitive.test(s)).slice(0,30);
 const fields=safeFields(root).slice(0,30).map(e=>`${label(e)}${e.value?' = '+String(e.value).slice(0,120):''}`);
 const tables=[...root.querySelectorAll('table')].filter(visible).slice(0,3).map(t=>{const heads=[...t.querySelectorAll('thead th')].map(e=>e.innerText.trim());return [heads.join(' | '),...tableRows(t).slice(0,8).map(r=>rowText(r,heads))].join('\n');});
 return [headings.join(' · '),`Available controls: ${buttons.join(', ')||'none'}.`,`Fields: ${fields.join('; ')||'none'}.`,...tables].filter(Boolean).join('\n').slice(0,3500);
}
// Only labels, never record values, are sent with AI interpretation requests.
export function screenLabels(page){try{if(privatePage.test(page))return null;const root=activeScreen();return {buttons:[...new Set([...root.querySelectorAll('button')].filter(e=>enabled(e)&&!e.closest('tbody')).map(label).filter(s=>s&&!sensitive.test(s)&&(safeButton.test(norm(s))||createButton.test(norm(s))||editButton.test(norm(s)))))].slice(0,50),fields:[...new Set(safeFields(root).map(label))].slice(0,60),form:formMode(page,root)};}catch{return null;}}
const formSnapshot=root=>JSON.stringify([heading(root),safeFields(root).map(e=>[label(e),e.value])]);
export function screenFingerprint(root=activeScreen()){return JSON.stringify([formSnapshot(root),[...root.querySelectorAll('table tbody tr')].filter(visible).slice(0,500).map(r=>r.innerText.slice(0,350))]);}
export async function executeScreen(command,{page,isCurrent,canAction=()=>false,confirm=async()=>false,root=activeScreen()}={}){
 const guard=()=>isCurrent?.()&&root.isConnected&&activeScreen()===root;
 if(privatePage.test(page)||sensitive.test(page))throw Error('Use manual controls on administration, security and confidential pages.');
 if(!canAction('view')||!guard())throw Error('The screen changed or is unavailable for your role.');
 if(command.operation==='read')return readScreen(root);
 if(command.operation==='read_row'){const {row,heads}=locateRow(root,command.row);return rowText(row,heads)||'No visible values in this row.';}
 if(command.operation==='fullscreen'){if(command.exit){if(document.fullscreenElement){await document.exitFullscreen();return 'Exited full screen.';}return 'Already in normal screen mode.';}if(document.fullscreenElement)return 'Already in full screen.';if(!document.documentElement.requestFullscreen)throw Error('Full screen is unavailable. Press F11.');try{await document.documentElement.requestFullscreen();return 'Full screen enabled.';}catch{throw Error('The browser requires a physical click for full screen. Press F11.');}}
 if(command.operation==='row_open'){
  if(!masterPages.has(page))throw Error('This table does not have an assistant row-opening integration. Use the record reference or manual row control.');
  const {row}=locateRow(root,command.row);const controls=[...row.querySelectorAll('button')].filter(enabled);const links=controls.filter(e=>e.classList.contains('link-button')||/^(open|view)(?:\s+(?:record|profile|details))?$/i.test(label(e)));const edits=controls.filter(e=>editButton.test(label(e)));let el;if(links.length===1)el=links[0];else if(edits.length===1&&canAction('edit'))el=edits[0];else throw Error('This row has no unique permitted Open or Edit control.');if(!guard()||!enabled(el))throw Error('The row changed.');const reference=[...row.cells].map(c=>c.innerText.trim()).filter(Boolean).slice(0,3).join(' · ');el.click();return `Opened visible row ${command.row}${reference?' ('+reference+')':''}.`;
 }
 const mode=formMode(page,root);
 if(command.operation==='create'||command.operation==='edit'){
  if(!masterPages.has(page)||!canAction(command.operation))throw Error('This action is unavailable on this screen or for your role.');const pattern=command.operation==='create'?createButton:editButton;const matches=[...root.querySelectorAll('button')].filter(e=>enabled(e)&&pattern.test(norm(label(e)))&&!e.closest('tbody'));if(matches.length!==1)throw Error('Specify the exact available Create or Edit button or select a record first.');if(!guard()||!enabled(matches[0]))throw Error('The screen changed.');matches[0].click();return `Opened the ${command.operation} form. Review the current screen.`;
 }
 if(command.operation==='click'){
  const name=norm(command.label);const create=createButton.test(name),edit=editButton.test(name);
  if(create&&!canAction('create')||edit&&!canAction('edit'))throw Error('This action is unavailable for your role.');
  if(!safeButton.test(name)&&!create&&!edit)throw Error('This button is not supported for automatic clicking. Use a specific ERP action or the manual control.');
  // Create/edit buttons are accepted only on known master pages or the mounted
  // process register (its own handlers additionally enforce permission).
  if((create||edit)&&!masterPages.has(page)&&!root.classList.contains('process-workspace'))throw Error('Use the manual create/edit workflow on this page.');
  const el=unique([...root.querySelectorAll('button')].filter(enabled),command.label);if(el.type==='submit'&&el.closest('form'))throw Error('Use the normal form submission control.');if(!guard()||!enabled(el))throw Error('The button changed.');el.click();return `Clicked ${label(el)}. Check the current screen for the result.`;
 }
 if(command.operation==='fill'){
  if(sensitive.test(command.label)||!command.value||command.value.length>1000)throw Error('This field or value is not supported.');
  if(mode&&!canAction(mode))throw Error('Your role cannot edit this form.');
  if(!mode&&!filterField.test(command.label)&&!/^status$/i.test(command.label))throw Error('Open an authorized editable master form or use a supported transaction document edit command.');
  // Never turn a status or workflow field into an implicit approval.
  if(mode&&/\b(status|approved by|next task|signature)\b/i.test(command.label))throw Error('Change workflow status using the existing explicit ERP action.');
  const el=unique(safeFields(root).filter(enabled),command.label);
  if(!mode&&!el.closest('.process-filters,.toolbar-row,.filters-inline,.customer-table-controls,.master-search,.search-box,.table-filter,.filters,[role=search]')&&!/^search\b/i.test(el.getAttribute('placeholder')||''))throw Error('Only actual search and filter controls can be filled outside an editable form.');
  let value=command.value;if(el.tagName==='SELECT'){const options=[...el.options].filter(o=>!o.disabled&&(norm(o.text)===norm(value)||o.value===value));if(options.length!==1)throw Error('Select an exact available option.');value=options[0].value;}
  const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value')?.set;if(!setter)throw Error('Unsupported field.');if(!guard()||!enabled(el))throw Error('The field changed.');const before=el.value;setter.call(el,value);if(el.value!==value||!el.checkValidity()){setter.call(el,before);throw Error('Invalid field value.');}el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return `Entered ${command.label}${mode?' in the unsaved form':''}.`;
 }
 if(command.operation==='save'){
  if(!mode||!canAction(mode))throw Error('Open an authorized editable master form before saving.');const all=[...root.querySelectorAll('button')].filter(enabled);const drafts=all.filter(e=>/^save as draft$/i.test(label(e)));const candidates=drafts.length?drafts:all.filter(e=>saveButton.test(label(e))&&!/submit|approve|send|post/i.test(label(e)));if(candidates.length!==1)throw Error('Use the exact manual Save control for this form.');const el=candidates[0],snapshot=formSnapshot(root);if(!await confirm(`Save the current ${page} ${mode==='create'?'new record':'edited record'} using ${label(el)}? Review all values before confirming.`))throw Error('Save cancelled.');for(let i=0;i<25&&document.querySelector('.erp-app-dialog,[aria-modal="true"]');i++){if(!isCurrent?.())throw Error('The request was stopped.');await new Promise(resolve=>setTimeout(resolve,40));}if(!guard()||!enabled(el)||snapshot!==formSnapshot(root))throw Error('The form changed before confirmation. Review and retry.');el.click();return 'Save requested through the existing ERP form. Check its validation or completion message; persistence has not been independently verified.';
 }
 throw Error('Unsupported screen command.');
}
export async function waitForScreen(isCurrent,expectedPage,getPage){for(let i=0;i<20;i++){if(!isCurrent())throw Error('The request was stopped.');await new Promise(resolve=>setTimeout(resolve,100));if(expectedPage&&getPage()!==expectedPage)continue;try{activeScreen();return;}catch(e){if(document.querySelector('.erp-app-dialog,[aria-modal="true"]'))throw Error('Complete the pending ERP confirmation before continuing.');}}throw Error('The requested screen did not finish opening.');}
