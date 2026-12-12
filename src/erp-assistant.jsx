import React,{useEffect,useRef,useState} from 'react';
import {rpc,invokeFunction} from './backend/supabase-rest.js';
import {localPlan,localConversation,validateExtendedPlan,answerRows,packHistory,unpackHistory,selectTasks} from './erp-assistant-model.js';
import {openEnglishRecognition} from './erp-assistant-english.js';
import {todayISO} from './erp-utils.js';
import './erp-assistant.css';
import {parseControl,runWorkspaceCommand,assistantWorkspaceContext,scrollErp} from './erp-assistant-control.js';
import {activeScreen,screenLabels,screenFingerprint,exactLink,resolveLabel,recordTermMentioned,parseScreen,parseListCommand,splitScreenSteps,executeScreen,waitForScreen} from './erp-assistant-screen.js';
import {askConfirmation} from './in-app-dialog.jsx';
import {knowledgeReply,knowledgeContext,knowledgeNavigation} from './erp-assistant-knowledge.js';
import {menuInstruction,mailboxInstruction,countEnquiryMail} from './erp-assistant-navigation.js';
import {isPlaybackEcho,bossGreeting,isStopInstruction} from './erp-assistant-interaction.js';
const save=async(token,id,entry)=>rpc('erp_assistant_save',{p_id:id,p_payload:await packHistory(entry)},{accessToken:token});
const stamp=v=>new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
export function AssistantHistory({token}){
 const [items,setItems]=useState([]),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(true),[before,setBefore]=useState(null),[more,setMore]=useState(false),[confirm,setConfirm]=useState('');
 const alive=useRef(true),generation=useRef(0);
 async function load(cursor=null){const g=++generation.current;setBusy(true);setError('');try{const rows=await rpc('erp_assistant_history',{p_before:cursor},{accessToken:token});if(!Array.isArray(rows))throw Error('Invalid history response.');const decoded=await Promise.all(rows.map(async r=>{try{return {...r,entry:await unpackHistory(r.payload)};}catch{return {...r,entry:{question:'Unreadable history entry',answer:'This compressed entry could not be decoded.'}};}}));if(!alive.current||g!==generation.current)return;setItems(old=>cursor?[...old,...decoded.filter(r=>!old.some(x=>x.id===r.id))]:decoded);setBefore(rows.at(-1)?.created_at||null);setMore(rows.length===30);}catch(e){if(alive.current&&g===generation.current)setError(e.message);}finally{if(alive.current&&g===generation.current)setBusy(false);}}
 useEffect(()=>{alive.current=true;setItems([]);setBefore(null);setConfirm('');load();return()=>{alive.current=false;generation.current++;};},[token]);
 async function remove(id){const g=++generation.current;setBusy(true);setError('');setNotice('');try{if(id==='all'){const n=await rpc('erp_assistant_delete_all',{},{accessToken:token});if(!Number.isInteger(n)||n<0)throw Error('Invalid deletion result. Refresh to verify.');if(!alive.current||g!==generation.current)return;setItems([]);setBefore(null);setMore(false);setNotice(`${n} conversation entries deleted from your account.`);}else{const deleted=await rpc('erp_assistant_delete',{p_id:id},{accessToken:token});if(deleted!==true)throw Error('History entry was not deleted. Refresh and try again.');if(!alive.current||g!==generation.current)return;setItems(old=>old.filter(x=>x.id!==id));setNotice('Conversation deleted.');}setConfirm('');}catch(e){if(alive.current&&g===generation.current)setError(e.message);}finally{if(alive.current&&g===generation.current)setBusy(false);}}
 return <main className="content page-shell ai-history"><div className="ai-title"><div><h1>AI Assistant History</h1><p>Your account only · compressed conversations · IST</p></div><div className="ai-history-actions"><button disabled={busy} onClick={()=>load()}>Refresh</button><button className="ai-danger" disabled={busy||!items.length&&!more} onClick={()=>setConfirm('all')}>Delete All</button></div></div>{confirm==='all'&&<div className="ai-history-confirm" role="alert"><strong>Delete all your assistant conversations?</strong><p>This permanently deletes your own history, including entries not loaded on this page. Other logins and ERP records are not affected.</p><button className="ai-danger" disabled={busy} onClick={()=>remove('all')}>Confirm Delete All</button> <button disabled={busy} onClick={()=>setConfirm('')}>Cancel</button></div>}{error&&<p role="alert" className="ai-error">{error}</p>}{notice&&<p role="status">{notice}</p>}{busy&&<p role="status">Loading…</p>}{!busy&&!items.length&&<p>No conversations saved.</p>}{items.map(r=><article key={r.id}><div className="ai-history-meta"><small>{stamp(r.created_at)} IST</small><small>{r.entry.language||'en-IN'} · {r.entry.source||'text'} · {r.entry.status||'completed'}</small></div><h3>{r.entry.question}</h3>{r.entry.original_transcript&&<small>Original speech: {r.entry.original_transcript}</small>}<p>{r.entry.spoken||r.entry.answer}</p>{r.entry.spoken&&r.entry.spoken!==r.entry.answer&&<details><summary>Original response</summary><p>{r.entry.answer}</p></details>}{r.entry.action&&<small>Action: {r.entry.action}{r.entry.page?' · '+r.entry.page:''}</small>}{r.entry.session&&<small> · Session: {r.entry.session.slice(0,8)}</small>}{Array.isArray(r.entry.rows)&&r.entry.rows.length>0&&<details><summary>Record references ({r.entry.rows.length})</summary>{r.entry.rows.map((x,i)=><p key={i}>{x.reference||x.number} · {x.party||x.title||x.status||''}</p>)}</details>}{Array.isArray(r.entry.steps)&&r.entry.steps.length>0&&<details><summary>Executed steps ({r.entry.steps.length})</summary>{r.entry.steps.map((step,i)=><p key={i}>{i+1}. {step.question} — {step.answer}</p>)}</details>}{r.entry.draft&&<details><summary>Prepared draft instructions</summary><pre>{JSON.stringify(r.entry.draft,null,2)}</pre></details>}{confirm===r.id?<div><button className="ai-danger" disabled={busy} onClick={()=>remove(r.id)}>Confirm delete</button> <button onClick={()=>setConfirm('')}>Cancel</button></div>:<button disabled={busy} onClick={()=>setConfirm(r.id)}>Delete</button>}</article>)}{more&&<button disabled={busy} onClick={()=>load(before)}>Load older conversations</button>}</main>;
}
export function ErpAssistant(props){
 const [visible,setVisible]=useState(false),[mic,setMic]=useState(false),[phase,setPhase]=useState('Ready'),[question,setQuestion]=useState(''),[heard,setHeard]=useState(''),[result,setResult]=useState(null),[error,setError]=useState(''),[typing,setTyping]=useState(false),[busy,setBusy]=useState(false),[turns,setTurns]=useState([]);
 const latest=useRef(props),alive=useRef(true),seq=useRef(0),capture=useRef(null),opening=useRef(false),micEpoch=useRef(0),speaking=useRef(false),session=useRef(crypto.randomUUID()),previous=useRef(''),prevQuestion=useRef(''),voiceRef=useRef(true),pendingDraft=useRef(null),micEnabled=useRef(false),processing=useRef(false),playEpoch=useRef(0),cloudAudio=useRef(null),playTimer=useRef(null),speechUtterance=useRef(null),playContext=useRef(null);
 const messages=useRef(null),lastPage=useRef(props.currentPage),priorPage=useRef(''),menuContext=useRef(""),lastDestination=useRef(""),greetOnReady=useRef(false),lastSpoken=useRef({text:"",until:0});
 latest.current=props;
 function interrupt(){if(lastSpoken.current.text)lastSpoken.current.until=Date.now()+1800;clearTimeout(playTimer.current);speechUtterance.current=null;playEpoch.current++;speaking.current=false;globalThis.speechSynthesis?.cancel();if(cloudAudio.current){cloudAudio.current.player.pause();if(cloudAudio.current.url)URL.revokeObjectURL(cloudAudio.current.url);cloudAudio.current=null;}}
 function stopMic(cancel=true){greetOnReady.current=false;micEpoch.current++;micEnabled.current=false;opening.current=false;capture.current?.stop();capture.current=null;setMic(false);if(cancel){processing.current=false;setBusy(false);seq.current++;interrupt();pendingDraft.current=null;setHeard('');setResult(null);}setPhase('Ready');}
 function closeChat(){stopMic();setVisible(false);setTyping(false);setHeard('');setResult(null);setQuestion('');setError('');}
 useEffect(()=>{alive.current=true;const hide=()=>{if(document.visibilityState!=='visible'){stopMic();setVisible(false);}};document.addEventListener('visibilitychange',hide);return()=>{alive.current=false;seq.current++;micEpoch.current++;capture.current?.stop();capture.current=null;interrupt();playContext.current?.close().catch(()=>{});playContext.current=null;document.removeEventListener('visibilitychange',hide);};},[]);
 useEffect(()=>{const node=messages.current;if(node)node.scrollTop=node.scrollHeight;},[visible,turns,heard,busy,result,error]);
 useEffect(()=>{if(lastPage.current!==props.currentPage){priorPage.current=lastPage.current;lastPage.current=props.currentPage;}const paths=latest.current.knowledge?.entries?.find(e=>e.page===props.currentPage)?.paths||[];if(paths.length===1)menuContext.current=paths[0].split(' → ').slice(0,-1).join('/');else menuContext.current='';},[props.currentPage]);
 const current=id=>alive.current&&seq.current===id;
 function speak(text,locale,id=seq.current){
  if(!voiceRef.current||!current(id))return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;
  const done=()=>{if(live()){speaking.current=false;lastSpoken.current.until=Date.now()+1200;setPhase(micEnabled.current?'Listening':'Ready');}};
  lastSpoken.current={text,until:Date.now()+Math.max(3000,text.length*100)};const language='en-IN',synth=globalThis.speechSynthesis,voices=synth?.getVoices()||[];const v=voices.find(v=>v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split('-')[0]===language.split('-')[0]);
  if(synth&&globalThis.SpeechSynthesisUtterance&&(v||language.startsWith('en-'))){
   const u=new SpeechSynthesisUtterance(text.slice(0,3500));u.lang=language;u.rate=0.97;u.pitch=1.0;if(v)u.voice=v;speechUtterance.current=u;speaking.current=true;setPhase('Preparing voice');let started=false;
   const fallback=()=>{if(!live())return;clearTimeout(playTimer.current);playEpoch.current++;synth.cancel();speechUtterance.current=null;speaking.current=false;playCloud(text,language,id);};
   u.onstart=()=>{if(live()){started=true;clearTimeout(playTimer.current);setPhase('Speaking');}};
   u.onend=()=>{if(live()){clearTimeout(playTimer.current);speechUtterance.current=null;done();}};
   u.onerror=()=>{if(live())fallback();};
   try{synth.resume();synth.speak(u);if(!started)playTimer.current=setTimeout(()=>{if(!started)fallback();},2500);}catch{fallback();}return true;
  }
  return playCloud(text,language,id);
 }
 function playCloud(text,language,id){
  if(!current(id))return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;const done=()=>{if(live()){speaking.current=false;lastSpoken.current.until=Date.now()+1200;setPhase(micEnabled.current?'Listening':'Ready');}};
  // Cloud fallback uses the same existing Gemini key only when the optional
  // server-side TTS model is configured; no additional key or telephone service.
  lastSpoken.current={text,until:Date.now()+Math.max(3000,text.length*100)};speaking.current=true;setPhase('Preparing voice');const snippet=text.length>1200?text.slice(0,1199).replace(/\s+\S*$/,'')+'…':text;
  (async()=>{try{const reply=await invokeFunction('erp-assistant-intent',{speak:snippet,language},{accessToken:latest.current.token,timeoutMs:45000});if(!live())return;if(typeof reply.audio!=='string'||!reply.audio.startsWith('UklGR')||reply.audio.length>8000000)throw Error('Invalid voice response.');const bytes=Uint8Array.from(atob(reply.audio),c=>c.charCodeAt(0));const ctx=playContext.current;if(ctx&&ctx.state==='running'){const buffer=await ctx.decodeAudioData(bytes.buffer);if(!live())return;const node=ctx.createBufferSource();node.buffer=buffer;node.connect(ctx.destination);const player={pause:()=>{try{node.stop();}catch{/* already stopped */}}};cloudAudio.current={player,url:null};node.onended=()=>{if(cloudAudio.current?.player===player)cloudAudio.current=null;done();};speaking.current=true;setPhase('Speaking');node.start();return;}const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})),player=new Audio(url);cloudAudio.current={player,url};const cleanup=()=>{if(cloudAudio.current?.player===player){cloudAudio.current=null;URL.revokeObjectURL(url);}};player.onended=()=>{cleanup();done();};player.onerror=()=>{cleanup();if(live()){done();setError('Cloud voice playback failed. The text reply remains available.');}};speaking.current=true;setPhase('Speaking');await player.play();}catch(e){if(live()){interrupt();setPhase(micEnabled.current?'Listening':'Ready');setError('Voice playback failed: '+e.message+'. Check speaker output and the configured TTS model.');}}})();return true;
 }
 async function persist(entry,token){try{await save(token,crypto.randomUUID(),entry);}catch(e){if(alive.current)setError('History not saved: '+e.message);}}
 async function run({text='',source='text',id=++seq.current,quiet=false,single=false,originalText=''}){
  if(!alive.current)return;const api=latest.current,token=api.token,conversation=session.current;const initialWorkspace=assistantWorkspaceContext(api.currentPage);const workspace=initialWorkspace?{document:initialWorkspace.document,editing:initialWorkspace.editing,fields:initialWorkspace.fields,visibleRows:initialWorkspace.visibleRows.map(r=>({row:r.row})),sections:initialWorkspace.sections}:null;
  let initialScreen=null,initialScreenStamp='';try{initialScreen=activeScreen();initialScreenStamp=screenFingerprint(initialScreen);}catch{/* an existing dialog may block screen commands */}
  let q=String(text).trim().slice(0,2000),locale='en-IN',plan,res,stoppedByCommand=false,started=new Date().toISOString();if(!q)return;
  if(current(id)&&!quiet){processing.current=true;setBusy(true);setVisible(true);setError('');setResult(null);setHeard(q||'');setPhase('Working…');pendingDraft.current=null;}
  try{
   if(isStopInstruction(q)){plan={action:'chat'};res={text:'Assistant stopped.'};stoppedByCommand=true;closeChat();return res;}
   if(/^(?:how (?:do i|can i|to) (?:start|activate|stop|turn (?:on|off)) (?:the )?(?:assistant|microphone|voice assistant)|what is (?:the )?wake(?: up)? (?:word|command|phrase))[.!?]*$/i.test(q)){plan={action:'chat'};res={text:'Click the robot to start. Say OK bye or click it again to stop.'};return res;}
   const publicSearch=q.match(/^(?:search (?:the )?(?:web|internet)|google search|search google|google)\s+(?:for\s+)?(.+)$/i);
   if(publicSearch){const query=publicSearch[1].trim();if(query.length>1000)throw Error('Public search is limited to 1000 characters.');if(!query)throw Error('State a public web search question.');if(!await askConfirmation('Search Google for this public query? Do not include confidential ERP or customer information.\n'+query))throw Error('Web search cancelled.');if(!current(id))return;const answer=await invokeFunction('erp-assistant-intent',{question:query,pages:[],language:'en-IN',english_only:true,public_search:true},{accessToken:token,timeoutMs:35000});if(typeof answer.text!=='string'||!answer.text.trim())throw Error('No grounded search answer returned.');plan={action:'chat'};res={text:answer.text,spoken:answer.text.split('\nSources:\n')[0],localScreenData:true,alreadyLocalized:true};return res;}
   if(!single){const steps=splitScreenSteps(q);if(steps.length>1){
    const details=[];plan={action:'sequence'};
    // Stop if the user moved away while transcription was pending.
    if(!current(id)||latest.current.currentPage!==api.currentPage||initialScreen&&(!initialScreen.isConnected||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp))throw Error('The screen changed while the instruction was being interpreted. Repeat it on the intended screen.');
    for(let i=0;i<steps.length;i++){
     if(!current(id))return;
     setPhase(`Executing step ${i+1} of ${steps.length}`);
     const stepStartPage=latest.current.currentPage;const step=await run({text:steps[i],source,id,quiet:true,single:true});
     if(!current(id))return;
     details.push({question:steps[i],answer:step?.text||'Step did not complete.',...(step?.localScreenData?{localScreenData:true}:{})});
     if(!step||step.failed||/cancelled|not confirmed|not been independently verified|unavailable|interrupted|not complete/i.test(step.text||'')){res={text:details.map((x,j)=>`${j+1}. ${x.answer}`).join('\n')+(i<steps.length-1?'\nRemaining steps stopped.':''),failed:!!step?.failed,steps:details};break;}
     if(i<steps.length-1){try{await waitForScreen(()=>current(id),step.expectedPage||stepStartPage,()=>latest.current.currentPage);}catch(e){res={text:details.map((x,j)=>`${j+1}. ${x.answer}`).join('\n')+'\nRemaining steps stopped: '+e.message,failed:true,steps:details};break;}}
    }
    if(!res)res={text:details.map((x,i)=>`${i+1}. ${x.answer}`).join('\n'),steps:details};prevQuestion.current=q;return res;
   }}
   const globalSearch=q.match(/^(?:search everywhere|search (?:the )?(?:entire erp|all erp|all pages)|global search)(?: for)?(?:\s+(.+))?$/i);
   if(globalSearch){if(!current(id)||!api.pages.includes(api.currentPage))throw Error('Access restricted.');api.openGlobalSearch(globalSearch[1]||'');plan={action:'chat'};res={text:'Global search opened.'};return res;}
   if(api.globalSearchOpen&&/^(?:(?:click|press|tap) (?:the )?)?(?:close|cancel|back|go back)(?: (?:the )?(?:search|global search|search box|panel|window|page|button))?[.!?]*$/i.test(q)){if(!current(id))return;api.closeGlobalSearch();plan={action:'chat'};res={text:'Search closed.'};return res;}
   const closeNamed=q.match(/^(?:close|collapse) (?:the )?(.+?)(?: (?:menu|section))?[.!?]*$/i);
   if(closeNamed){const target=closeNamed[1].trim().toLowerCase();const groups=(api.knowledge?.groups||[]).filter(g=>g.label.toLowerCase()===target||g.path.replaceAll('/',' ').toLowerCase()===target);const scoped=groups.length>1?groups.filter(g=>menuContext.current===g.path||menuContext.current.startsWith(g.path+'/')):groups;if(scoped.length===1&&!api.globalSearchOpen){if(!current(id))return;api.closeMenu(scoped[0].path);if(menuContext.current===scoped[0].path||menuContext.current.startsWith(scoped[0].path+'/'))menuContext.current=scoped[0].path.split('/').slice(0,-1).join('/');plan={action:'chat'};res={text:`Closed ${scoped[0].label}.`};return res;}if(groups.length>1)throw Error('Which menu should I close?');}
   const listCommand=parseListCommand(q)||(closeNamed&&closeNamed[1].trim().replace(/ page$/i,'').toLowerCase()===api.currentPage.toLowerCase()?{operation:'close_screen',label:'Close page'}:null);
   if(listCommand||api.globalSearchOpen){const page=api.currentPage;if(!api.pages.includes(page))throw Error('Access restricted.');if(!current(id))return;
    if(api.globalSearchOpen){if(listCommand?.operation==='search_screen'){api.openGlobalSearch(listCommand.focus?'':listCommand.value);plan={action:'chat'};res={text:'Search applied.'};return res;}const result=['chat_open','chat_close'].includes(parseControl(q)?.operation)?null:q.match(/^(?:open|click|select) (?:the )?(.+?)(?: link)?[.!?]*$/i);if(result){api.openGlobalResult(result[1]);plan={action:'chat'};res={text:'Opening result.'};return res;}if(!['chat_open','chat_close'].includes(parseControl(q)?.operation))throw Error('Close global search first.');}
    else if(listCommand){if(!initialScreen)throw Error('Open a permitted ERP screen first.');plan=validateExtendedPlan({action:'screen',...listCommand,locale},api.pages);try{res={text:await executeScreen(plan,{page,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:a=>api.canScreenAction?.(page,a)===true,confirm:askConfirmation}),page};}
     catch(e){if(!current(id)||latest.current.currentPage!==page)throw e;
      if(e.code==='NO_PAGE_SEARCH'&&listCommand.operation==='search_screen'&&(listCommand.focus||listCommand.value)&&initialScreen.classList?.contains('page-shell')){api.openGlobalSearch(listCommand.value||'');res={text:'Global search opened.'};}
      else if(e.code==='NO_CLOSE_CONTROL'&&listCommand.operation==='close_screen'&&/^(?:(?:click|press|tap) (?:the )?)?(?:close(?: (?:this|the|current|it|that))?(?: page)?|back|go back)[.!?]*$/i.test(listCommand.label)&&page!=='Home'){const destination=priorPage.current!==page&&api.pages.includes(priorPage.current)?priorPage.current:api.pages.includes('Home')?'Home':null;if(!destination)throw e;if(!await askConfirmation(`Close ${page} and return to ${destination}? Unsaved changes may be lost.`))throw Error('Close cancelled.');if(!current(id)||latest.current.currentPage!==page||!initialScreen.isConnected||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp)throw Error('The page changed.');api.go(destination);res={text:`Opening ${destination}.`,page:destination,expectedPage:destination};}
      else throw e;}return res;}
   }
   const mailbox=mailboxInstruction(q,api.currentPage,menuContext.current);
   if(mailbox){if(!api.pages.includes('Enquiry Mail'))throw Error('Enquiry Mail is unavailable for your role.');plan={action:'chat',page:'Enquiry Mail'};const result=await countEnquiryMail(page=>invokeFunction('erp-enquiry-mail',{action:'list',page},{accessToken:token,timeoutMs:50000}),{...mailbox,today:todayISO(),isCurrent:()=>current(id)});lastDestination.current='Enquiry Mail';res={...result,page:'Enquiry Mail',spoken:result.text};return res;}
   if(/^(?:please )?(?:navigate|navigate it|open it|go there|go to that page|navigate there|navigate to (?:it|that page))[.!?]*$/i.test(q)){const page=lastDestination.current||previous.current;if(!page||!api.pages.includes(page))throw Error('Which page should I open?');plan={action:'navigate',page};api.go(page);res={text:`Opening ${page}.`,page,expectedPage:page};return res;}
   const linkRequest=q.match(/^(?:open|click|select|follow)\s+(?:the\s+)?(.+?)[.!?]*$/i);
   if(linkRequest&&initialScreen&&!parseControl(q)&&!['shell','edit','print','fill','focus','open_named_row','open_link'].includes(parseScreen(q)?.operation)){const linkName=linkRequest[1];if(exactLink(initialScreen,linkName)){plan={action:'screen',operation:'open_link',label:linkName};await api.refresh();if(!current(id)||latest.current.currentPage!==api.currentPage||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp)throw Error('Screen changed. Try again.');res={text:await executeScreen(plan,{page:api.currentPage,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===api.currentPage,canAction:action=>api.canScreenAction?.(api.currentPage,action)===true})};return res;}}
   const menu=parseScreen(q)?.operation==='open_link'?null:menuInstruction(q,api.knowledge,menuContext.current);
   if(menu?.kind==='ambiguous')throw Error('Which section or page do you mean?');
   if(menu?.kind==='group'){plan={action:'chat'};api.openMenu(menu.path);menuContext.current=menu.path;res={text:`Opened ${menu.label}.`};return res;}
   if(menu?.kind==='page'&&api.pages.includes(menu.page)){plan={action:'navigate',page:menu.page};api.goMenuPage(menu.page,menu.path);menuContext.current=menu.path.split('/').slice(0,-1).join('/');lastDestination.current=menu.page;previous.current=menu.page;res={text:`Opening ${menu.page}.`,page:menu.page,expectedPage:menu.page};return res;}
   const sc=parseScreen(q),ctl=parseControl(q),isEnglish=true;
   let local=ctl&&['chat_open','chat_close'].includes(ctl.operation)?ctl:null;
   if(isEnglish&&!local){
    const guide=knowledgeReply(q,api.knowledge,api.currentPage,{...screenLabels(api.currentPage),sections:initialWorkspace?.sections});if(guide){const match=api.knowledge?.entries?.filter(e=>guide.startsWith(e.page+': '));if(match?.length===1)lastDestination.current=match[0].page;local={action:'chat',text:guide,locale:'en-IN'};}
    if(!local&&/^(?:check|find|read|list|how many|any|do i have any) (?:my |the )?pending (?:tasks?|things|work)(?: (?:today|yesterday))?[.!?]*$/i.test(q))local={action:'tasks',page:'',date:/today/i.test(q)?'today':/yesterday/i.test(q)?'yesterday':'all',status:''};
    if(!local)local=sc&&['shell','open_named_row','read_named_row','read','open_link'].includes(sc.operation)?{action:'screen',...sc}:localConversation(q,api.pages);
    if(!local&&sc?.operation==='edit'&&(sc.row!=null||sc.term))local={action:'screen',...sc};
    if(!local&&ctl){
     if(initialScreen?.classList.contains('process-fetch-dialog')){if(sc)local={action:'screen',...sc};else if(ctl.operation==='scroll')local=ctl;else throw Error('Complete or cancel the Fetch dialog before changing the document.');}
     else if(ctl.operation==='row_open'&&initialScreen?.classList.contains('notification-drawer'))local={...ctl,action:'screen'};
     else if(initialWorkspace||['chat_open','chat_close','scroll'].includes(ctl.operation))local=ctl;
     else if(['row_open','create','edit','save'].includes(ctl.operation))local={...ctl,action:'screen'};
     else if(ctl.operation==='section')local={action:'screen',operation:'click',label:ctl.section};
     else if(ctl.operation==='back')local={action:'screen',operation:'click',label:'Back to records'};
    }
    if(!local&&sc){
     const header=sc.operation==='fill'&&sc.row==null&&!initialScreen?.classList.contains('process-fetch-dialog')&&initialWorkspace?.editing&&resolveLabel(sc.label,initialWorkspace.fields);
     if(header)local={action:'control',operation:'fill',field:header,value:sc.value};
     else if(sc.operation!=='fill'||initialScreen?.classList.contains('process-fetch-dialog')||!initialWorkspace?.editing||/\b(search|filter|series|from|to)\b/i.test(sc.label))local={action:'screen',...sc};
    }
    if(!local)local=knowledgeNavigation(q,api.knowledge);
    if(!local){const ref=/\b(details|status)\s+(of|for)\b/i.test(q)&&q.match(/\b[A-Z][A-Z0-9-]*\/\d{2,4}\/[A-Z0-9-]+\b/i);local=ref?{action:'detail',term:ref[0]}:localPlan(q,api.pages,previous.current);}
   }
   if(local?.action==='chat'&&local.text.length>2000){plan={action:'chat',locale};res={text:local.text,alreadyLocalized:true};return res;}
   plan=local||null;
   if(!plan&&/^(?:open|click|select|navigate to|go to|follow)\s+/i.test(q))throw Error('I could not find that exact name. Say the name shown on screen.');
   if(!plan){const request={question:q,pages:api.pages,readable_pages:api.readablePages||api.pages,previous:previous.current,previous_question:prevQuestion.current,language:locale,english_only:true,draft_pages:api.draftPages||[],draft_schemas:api.draftSchemas||{},current_page:api.currentPage,workspace,screen:screenLabels(api.currentPage),erp_knowledge:knowledgeContext(api.knowledge,api.currentPage,q)};const p=await invokeFunction('erp-assistant-intent',request,{accessToken:token,timeoutMs:35000});plan=p.plan;}
   plan=validateExtendedPlan({...plan,locale},api.pages);
   if(plan.action==='navigate'&&!local&&!recordTermMentioned(q,plan.page))throw Error('Say the exact page name.');
   if(!local&&plan.action==='screen'&&['paginate','search_screen','close_screen'].includes(plan.operation))throw Error('Use an explicit next page, search, or close command.');
   if(!local&&plan.action==='screen'&&['click','open_link','fill','focus'].includes(plan.operation)&&!recordTermMentioned(q,plan.label))throw Error('Say the exact control name shown on screen.');
   if(!local&&plan.action==='control'&&['fill','section'].includes(plan.operation)&&!recordTermMentioned(q,plan.field||plan.section))throw Error('Say the exact field or section name.');
   if(['count','list','total'].includes(plan.action)&&api.readablePages&&!api.readablePages.includes(plan.page))throw Error(`${plan.page} is not a direct record source. Say Open ${plan.page}, then Read this page to read the actual displayed results.`);
   if(plan.action==='screen'&&(['open_named_row','read_named_row'].includes(plan.operation)||plan.operation==='edit'&&plan.term)&&!recordTermMentioned(q,plan.term))throw Error('Please state the exact company name or record reference. I will not guess a business record.');
   if(plan.action==='control'&&(!initialWorkspace||initialScreen?.classList.contains('notification-drawer')&&plan.operation==='row_open')){if(['row_open','create','edit','save'].includes(plan.operation))plan={...plan,action:'screen'};else if(plan.operation==='section')plan={action:'screen',operation:'click',label:plan.section,locale};else if(plan.operation==='fill')plan={action:'screen',operation:'fill',label:plan.field,value:plan.value,locale};}
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
   if(!quiet)setHeard(q);prevQuestion.current=q;
   if(plan.action==='screen'){
    const page=api.currentPage;if(!api.pages.includes(page)||!initialScreen)throw Error('Open a permitted ERP screen first.');const readOnly=['read','read_row','read_named_row','shell'].includes(plan.operation);const localView=readOnly||['row_open','open_named_row'].includes(plan.operation);if(!localView)await api.refresh();if(!current(id)||latest.current.currentPage!==page||(!readOnly&&initialWorkspace&&assistantWorkspaceContext(page)?.identity!==initialWorkspace.identity)||!initialScreen.isConnected||activeScreen()!==initialScreen||(!readOnly&&screenFingerprint(initialScreen)!==initialScreenStamp))throw Error('The screen or record changed. Repeat the command on the intended screen.');
    const message=await executeScreen(plan,{page,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:action=>api.canScreenAction?.(page,action)===true,confirm:askConfirmation});res={text:message,page,...((['read','read_row','read_named_row','focus'].includes(plan.operation)||plan.operation==='choose'&&message.startsWith('Selected the '))?{localScreenData:true,replyLocale:locale,spoken:locale==='ta-IN'?'விவரங்களைத் திரையில் காட்டியுள்ளேன்.':locale==='kn-IN'?'ವಿವರಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ತೋರಿಸಿದ್ದೇನೆ.':locale.startsWith('en-')?'The details are displayed in the assistant notification.':message}: {})};
   }else if(plan.action==='control'){
    const op=plan.operation;
    if(op==='chat_open'){setTyping(true);res={text:'Chat is open.'};}
    else if(op==='chat_close'){setTyping(false);res={text:'Chat closed. Say Open chat to type again.'};}
    else if(op==='scroll'){res={text:scrollErp(plan.direction)};}
    else{const page=api.currentPage;if(!api.pages.includes(page))throw Error('Access restricted.');if(!['row_open','section','back'].includes(op))await api.refresh();if(!current(id)||latest.current.currentPage!==page||!initialWorkspace||assistantWorkspaceContext(page)?.identity!==initialWorkspace.identity)throw Error('The page or record changed. Repeat your command on the current page.');const message=await runWorkspaceCommand(page,plan,()=>current(id)&&latest.current.currentPage===page);res={text:message,page};}
   }else if(plan.action==='chat')res={text:plan.text,alreadyLocalized:true};
   else{
    const plainNavigation=plan.action==='navigate'&&plan.date==='all'&&!plan.status&&!plan.term;
    if(!plainNavigation&&plan.action!=='inbox')await api.refresh();if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
    if(plan.action==='inbox'){api.openInbox();res={text:'Opening your pending task inbox.'};}
    else if(plan.action==='draft'){if(!api.draftPages?.includes(plan.page))throw Error('Draft entry is not available for this page or your role.');const draft=api.validateDraft(plan.page,plan.draft);const opened=await api.openDraft(plan.page,plan.draft,()=>current(id));res={text:opened?`Opened an unsaved ${plan.page} form with ${draft.lines?.filter(x=>x.code).length||0} product lines. Review before saving.`:'Draft opening cancelled.',page:plan.page,draft:plan.draft,...(opened?{expectedPage:plan.page}:{})};}
    else if(plan.action==='navigate'){
     if(plan.date!=='all'||plan.status||plan.term){if(api.supportsFilters(plan.page)){res=answerRows(api.readRows(plan.page),plan,todayISO());res.text+=' Opening the page with requested filters.';}else{try{res=answerRows(api.readRows(plan.page),plan,todayISO());res.text+=' Opening the page; its filters are not changed.';}catch{res={text:`Opening ${plan.page}. Requested filters are not supported for this page.`,page:plan.page};}}}else res={text:`Opening ${plan.page}.`,page:plan.page};if(current(id)){api.go(plan.page,undefined,plan);res.expectedPage=plan.page;}
    }else if(plan.action==='tasks'){const all=await api.readTasks();const rows=selectTasks(all,plan,todayISO());res={text:`${rows.length} assigned pending tasks${plan.date==='all'?'':' with target dates in '+plan.date.replace('_',' ')}.${plan.date!=='all'?' Based on saved target dates.':''}${rows.length>20?' Showing the first 20.':''}`,rows:rows.slice(0,20)};if(rows.length&&/^(?:read|list|find|check|show)/i.test(q))res.text+=' '+rows.slice(0,5).map(t=>[t.page,t.reference,t.status].filter(Boolean).join(' — ')).join('; ')+'.';}
    else if(plan.action==='search'||plan.action==='detail'){const rows=api.search(plan.term).filter(r=>api.pages.includes(r.page)&&(!plan.page||r.page===plan.page)).map(({page,reference,title})=>({page,reference,title}));const exact=rows.filter(r=>String(r.reference).toLowerCase()===plan.term.toLowerCase());if(plan.action==='detail'){if(exact.length!==1)throw Error('The record reference did not match one accessible document. Please provide its exact number and page.');res=api.readDetail(exact[0].page,exact[0].reference);res.rows=exact;}else{res={text:`${rows.length} matching records (search capped at 100).${rows.length?` ${rows.slice(0,3).map(x=>x.reference).join(', ')}.`:''}`,rows:rows.slice(0,20)};if(/^\s*(open|navigate)/i.test(q)&&exact.length===1&&current(id)){api.go(exact[0].page,exact[0].reference);res.expectedPage=exact[0].page;}else if(/^\s*(open|navigate)/i.test(q)&&rows.length===1&&current(id)){api.go(rows[0].page,rows[0].reference);res.expectedPage=rows[0].page;}else if(/^\s*(open|navigate)/i.test(q))throw Error('Specify the exact accessible record reference before opening.');}}
    else{res=answerRows(api.readRows(plan.page),plan,todayISO());if(plan.action==='list'&&res.rows.length)res.text+=` ${res.rows.slice(0,5).map(r=>[r.reference,r.party,r.status].filter(Boolean).join(' — ')).join('; ')}.`;}
    if(plan.page){previous.current=plan.page;lastDestination.current=plan.page;}
   }
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}

  }catch(e){res={text:e.message||'Assistant request failed.',failed:true,replyLocale:'en-IN'};}
  finally{
   if(!alive.current)return;
   const interrupted=!stoppedByCommand&&!current(id);if(interrupted&&!res?.failed)res={text:'Interrupted before completing this request.'};
   if(!quiet&&current(id)){
    processing.current=false;setBusy(false);
    setHeard(q||'');setResult(res);
    if(q&&res){setTurns(old=>[...old,{question:q,response:res,locale}].slice(-50));setHeard('');setResult(null);}
    {setPhase(micEnabled.current?'Listening':'Ready');if(res?.text)try{speak((res.spoken||((res.count!=null&&res.page)?`${res.count} matching records in ${res.page}.`:res.text)),res.replyLocale||locale,id);}catch(e){setError('Voice playback unavailable: '+e.message);}}
   }
   if(!quiet&&q&&res)await persist({session:conversation,question:q,...(originalText&&originalText!==q?{original_transcript:originalText}:{}),answer:res.text,language:locale,reply_language:res.replyLocale||locale,spoken:res.spoken||'',page:res.page||plan?.page||'',rows:res.rows||[],action:['control','screen'].includes(plan?.action)?`${plan.action}:${plan.operation}`:plan?.action||'',source,status:interrupted?'interrupted':res.failed?'error':'completed',started_at:started,finished_at:new Date().toISOString(),...(res.draft?{draft:res.draft}:{}),...(res.steps?{steps:res.steps}:{})},token);
  }
  return res;
 }
 function unlockPlayback(){try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(AC){playContext.current ||= new AC();playContext.current.resume().catch(()=>{});}globalThis.speechSynthesis?.resume();globalThis.speechSynthesis?.getVoices();}catch{/* text remains available */}}
 function startMic(){
  if(micEnabled.current||opening.current||capture.current){stopMic();return;}
  if(processing.current)return;
  unlockPlayback();setVisible(true);setError('');setHeard('');setResult(null);interrupt();seq.current++;pendingDraft.current=null;
  greetOnReady.current=true;opening.current=true;const epoch=++micEpoch.current;const valid=()=>alive.current&&epoch===micEpoch.current;
  setPhase('Requesting microphone');micEnabled.current=true;
  try{
   const instance=openEnglishRecognition({allowBargeIn:true,isBusy:()=>speaking.current||processing.current,
    onReady:()=>{if(valid()){setMic(true);setPhase('Listening');if(processing.current)setPhase('Listening · working');else if(speaking.current)setPhase('Listening · speaking');if(greetOnReady.current){greetOnReady.current=false;setResult({text:bossGreeting});speak(bossGreeting,'en-IN');}}},
    onSpeech:()=>{if(valid()&&!speaking.current&&!processing.current){setHeard('');setResult(null);setError('');setPhase('Listening');}},
    onInterim:text=>{if(!valid())return;if((speaking.current||Date.now()<lastSpoken.current.until)&&isPlaybackEcho(text,lastSpoken.current.text))return;if((speaking.current||processing.current)&&String(text).trim().split(/\s+/).length>=2){seq.current++;interrupt();processing.current=false;setBusy(false);setPhase('Listening');}setHeard(text);setResult(null);},
    onText:text=>{if(!valid()||!micEnabled.current)return;let q=text.trim();if(!q||!isStopInstruction(q)&&(speaking.current||Date.now()<lastSpoken.current.until)&&isPlaybackEcho(q,lastSpoken.current.text))return;if(processing.current||speaking.current){seq.current++;interrupt();processing.current=false;setBusy(false);}const originalText=q;if(q.length>2000){stopMic();setTyping(true);setError('Instruction is too long. Shorten it before sending.');return;}setHeard(q);setPhase('Working…');processing.current=true;setBusy(true);const id=++seq.current;
     if(valid()&&current(id))void run({text:q,source:'voice',id,originalText}).catch(e=>{if(current(id)){stopMic();setError(e.message||'Assistant request failed.');setTyping(true);}});
    },
    onError:e=>{if(valid()){stopMic();setVisible(true);setError(e.message);setTyping(true);setPhase('Microphone stopped — close and reopen to retry');}}
   });
   if(!valid()){instance.stop();return;}capture.current=instance;
  }catch(e){if(valid()){stopMic();setTyping(true);setError(e.message||'Microphone permission denied.');}}finally{opening.current=false;}
 }
 function submit(e){e.preventDefault();const q=question.trim();if(!q||processing.current)return;unlockPlayback();setQuestion('');interrupt();processing.current=true;setBusy(true);const id=++seq.current;void run({text:q,source:'text',id}).catch(e=>{if(current(id)){processing.current=false;setBusy(false);setError(e.message||'Assistant request failed.');setPhase('Ready');}});}
 function toggleAssistant(){if(visible)closeChat();else startMic();}
 function assistantKeys(e){
  if(e.altKey&&e.key.toLowerCase()==='t'){e.preventDefault();unlockPlayback();setVisible(true);setTyping(true);return;}
 }
 const last=turns.at(-1);
 const bot=<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 15V8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="32" cy="6" r="4" fill="#6cf2bd"/><rect x="10" y="16" width="44" height="34" rx="13" fill="#e6f3ff"/><rect x="16" y="22" width="32" height="21" rx="8" fill="#12365a"/><path className="bot-eyes" d="M24 31v3m16-3v3" stroke="#7efbd2" strokeWidth="4" strokeLinecap="round"/><path d="M28 38q4 3 8 0" fill="none" stroke="#7efbd2" strokeWidth="1.5" strokeLinecap="round"/><rect x="5" y="26" width="5" height="13" rx="2" fill="#86b9e7"/><rect x="54" y="26" width="5" height="13" rx="2" fill="#86b9e7"/></svg>;
 return <div className="erp-ai-widget fr35-voice-first fr36-assistant fr48-assistant fr49-assistant" onKeyDown={assistantKeys}>
  {visible&&<section className="fr36-notice" aria-label="DFAB AI Assistant">
   <header><div className="fr36-status" role="status"><i className={mic?'ai-dot active':'ai-dot'}/><span>{phase}{mic?' · English':''}</span></div></header>
   <div className="fr48-notification" aria-live="polite">
    {(heard||!typing&&last?.question)&&<div className="ai-heard"><small>You said</small><p>{heard||last.question}</p></div>}
    {(result||!typing&&!busy&&!heard&&last?.response)&&<div className="ai-answer"><small>Assistant</small><p>{(result||last.response).localScreenData?(result||last.response).text:(result||last.response).spoken||(result||last.response).text}</p></div>}
    {error&&<p className="ai-error" role="alert">{error}</p>}
   </div>
   {typing&&<><div className="erp-ai-messages fr48-chat" ref={messages} role="log" aria-live="polite">{turns.map((turn,index)=><React.Fragment key={index}><div className="ai-bubble user">{turn.question}</div><div className="ai-bubble assistant">{turn.response.localScreenData?turn.response.text:turn.response.spoken||turn.response.text}</div></React.Fragment>)}</div><form onSubmit={submit}><input aria-label="Type question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={2000} placeholder="Type a question and press Enter…"/><button className="fr49-submit" type="submit" disabled={busy||!question.trim()} aria-label="Send question">Send</button></form></>}
  </section>}
  <div className="ai-launch-row"><button type="button" className={`erp-ai-launch fr36-robot ${mic?'is-listening':''}`} onClick={toggleAssistant} aria-expanded={visible} aria-label={visible?'Stop DFAB AI Assistant':'Start listening to DFAB AI Assistant'} title={visible?'Stop assistant (Alt+T: chat)':'Talk to DFAB Assistant (Alt+T: chat)'}>{bot}{visible&&<span className="fr37-robot-stop" aria-hidden="true">×</span>}</button></div>
 </div>;
}
