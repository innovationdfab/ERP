import React,{useEffect,useRef,useState} from 'react';
import {rpc,invokeFunction} from './backend/supabase-rest.js';
import {localPlan,localConversation,validateExtendedPlan,answerRows,packHistory,unpackHistory,selectTasks,validLocale,scriptLocale} from './erp-assistant-model.js';
import {openRecordedRecognition,extractWakeCommand} from './erp-assistant-voice.js';
import {todayISO} from './erp-utils.js';
import './erp-assistant.css';
import {parseControl,runWorkspaceCommand,assistantWorkspaceContext,scrollErp} from './erp-assistant-control.js';
import {activeScreen,screenLabels,screenFingerprint,correctedPage,resolveLabel,recordTermMentioned,parseScreen,splitScreenSteps,executeScreen,waitForScreen} from './erp-assistant-screen.js';
import {askConfirmation} from './in-app-dialog.jsx';
const save=async(token,id,entry)=>rpc('erp_assistant_save',{p_id:id,p_payload:await packHistory(entry)},{accessToken:token});
const stamp=v=>new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});
export function AssistantHistory({token}){
 const [items,setItems]=useState([]),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(true),[before,setBefore]=useState(null),[more,setMore]=useState(false),[confirm,setConfirm]=useState('');
 const alive=useRef(true),generation=useRef(0);
 async function load(cursor=null){const g=++generation.current;setBusy(true);setError('');try{const rows=await rpc('erp_assistant_history',{p_before:cursor},{accessToken:token});if(!Array.isArray(rows))throw Error('Invalid history response.');const decoded=await Promise.all(rows.map(async r=>{try{return {...r,entry:await unpackHistory(r.payload)};}catch{return {...r,entry:{question:'Unreadable history entry',answer:'This compressed entry could not be decoded.'}};}}));if(!alive.current||g!==generation.current)return;setItems(old=>cursor?[...old,...decoded.filter(r=>!old.some(x=>x.id===r.id))]:decoded);setBefore(rows.at(-1)?.created_at||null);setMore(rows.length===30);}catch(e){if(alive.current&&g===generation.current)setError(e.message);}finally{if(alive.current&&g===generation.current)setBusy(false);}}
 useEffect(()=>{alive.current=true;setItems([]);setBefore(null);setConfirm('');load();return()=>{alive.current=false;generation.current++;};},[token]);
 async function remove(id){const g=++generation.current;setBusy(true);setError('');setNotice('');try{if(id==='all'){const n=await rpc('erp_assistant_delete_all',{},{accessToken:token});if(!Number.isInteger(n)||n<0)throw Error('Invalid deletion result. Refresh to verify.');if(!alive.current||g!==generation.current)return;setItems([]);setBefore(null);setMore(false);setNotice(`${n} conversation entries deleted from your account.`);}else{const deleted=await rpc('erp_assistant_delete',{p_id:id},{accessToken:token});if(deleted!==true)throw Error('History entry was not deleted. Refresh and try again.');if(!alive.current||g!==generation.current)return;setItems(old=>old.filter(x=>x.id!==id));setNotice('Conversation deleted.');}setConfirm('');}catch(e){if(alive.current&&g===generation.current)setError(e.message);}finally{if(alive.current&&g===generation.current)setBusy(false);}}
 return <main className="content page-shell ai-history"><div className="ai-title"><div><h1>AI Assistant History</h1><p>Your account only · compressed conversations · IST</p></div><div className="ai-history-actions"><button disabled={busy} onClick={()=>load()}>Refresh</button><button className="ai-danger" disabled={busy||!items.length&&!more} onClick={()=>setConfirm('all')}>Delete All</button></div></div>{confirm==='all'&&<div className="ai-history-confirm" role="alert"><strong>Delete all your assistant conversations?</strong><p>This permanently deletes your own history, including entries not loaded on this page. Other logins and ERP records are not affected.</p><button className="ai-danger" disabled={busy} onClick={()=>remove('all')}>Confirm Delete All</button> <button disabled={busy} onClick={()=>setConfirm('')}>Cancel</button></div>}{error&&<p role="alert" className="ai-error">{error}</p>}{notice&&<p role="status">{notice}</p>}{busy&&<p role="status">Loading…</p>}{!busy&&!items.length&&<p>No conversations saved.</p>}{items.map(r=><article key={r.id}><div className="ai-history-meta"><small>{stamp(r.created_at)} IST</small><small>{r.entry.language||'en-IN'} · {r.entry.source||'text'} · {r.entry.status||'completed'}</small></div><h3>{r.entry.question}</h3><p>{r.entry.spoken||r.entry.answer}</p>{r.entry.spoken&&r.entry.spoken!==r.entry.answer&&<details><summary>Original response</summary><p>{r.entry.answer}</p></details>}{r.entry.action&&<small>Action: {r.entry.action}{r.entry.page?' · '+r.entry.page:''}</small>}{r.entry.session&&<small> · Session: {r.entry.session.slice(0,8)}</small>}{Array.isArray(r.entry.rows)&&r.entry.rows.length>0&&<details><summary>Record references ({r.entry.rows.length})</summary>{r.entry.rows.map((x,i)=><p key={i}>{x.reference||x.number} · {x.party||x.title||x.status||''}</p>)}</details>}{Array.isArray(r.entry.steps)&&r.entry.steps.length>0&&<details><summary>Executed steps ({r.entry.steps.length})</summary>{r.entry.steps.map((step,i)=><p key={i}>{i+1}. {step.question} — {step.answer}</p>)}</details>}{r.entry.draft&&<details><summary>Prepared draft instructions</summary><pre>{JSON.stringify(r.entry.draft,null,2)}</pre></details>}{confirm===r.id?<div><button className="ai-danger" disabled={busy} onClick={()=>remove(r.id)}>Confirm delete</button> <button onClick={()=>setConfirm('')}>Cancel</button></div>:<button disabled={busy} onClick={()=>setConfirm(r.id)}>Delete</button>}</article>)}{more&&<button disabled={busy} onClick={()=>load(before)}>Load older conversations</button>}</main>;
}
export function ErpAssistant(props){
 const [visible,setVisible]=useState(false),[mic,setMic]=useState(false),[phase,setPhase]=useState('Ready'),[question,setQuestion]=useState(''),[heard,setHeard]=useState(''),[result,setResult]=useState(null),[error,setError]=useState(''),[lang,setLang]=useState('en-IN'),[typing,setTyping]=useState(false),[standby,setStandby]=useState(false),[wakeConsent,setWakeConsent]=useState(false),[needsReview,setNeedsReview]=useState(false);
 const latest=useRef(props),alive=useRef(true),seq=useRef(0),capture=useRef(null),opening=useRef(false),micEpoch=useRef(0),speaking=useRef(false),session=useRef(crypto.randomUUID()),previous=useRef(''),prevQuestion=useRef(''),voiceRef=useRef(true),pendingDraft=useRef(null),micEnabled=useRef(false),processing=useRef(false),playEpoch=useRef(0),cloudAudio=useRef(null),playTimer=useRef(null),speechUtterance=useRef(null),playContext=useRef(null);
 const idleWindows=useRef(0),voiceFailures=useRef(0),wakeOnlyRef=useRef(false),reviewPending=useRef(false);
 const spokenLocale=useRef(lang);spokenLocale.current=lang;
 latest.current=props;
 function interrupt(){clearTimeout(playTimer.current);speechUtterance.current=null;playEpoch.current++;speaking.current=false;globalThis.speechSynthesis?.cancel();if(cloudAudio.current){cloudAudio.current.player.pause();if(cloudAudio.current.url)URL.revokeObjectURL(cloudAudio.current.url);cloudAudio.current=null;}}
 function stopMic(cancel=true){micEpoch.current++;micEnabled.current=false;wakeOnlyRef.current=false;setStandby(false);reviewPending.current=false;setNeedsReview(false);setWakeConsent(false);capture.current?.stop();capture.current=null;setMic(false);processing.current=false;if(cancel){seq.current++;interrupt();pendingDraft.current=null;}setPhase('Ready');}
 useEffect(()=>{alive.current=true;const hide=()=>{if(document.visibilityState!=='visible'){stopMic();setVisible(false);setTyping(false);}};document.addEventListener('visibilitychange',hide);return()=>{alive.current=false;seq.current++;micEpoch.current++;capture.current?.stop();capture.current=null;interrupt();playContext.current?.close().catch(()=>{});playContext.current=null;document.removeEventListener('visibilitychange',hide);};},[]);
 const current=id=>alive.current&&seq.current===id;
 function speak(text,locale,id=seq.current){
  if(!voiceRef.current||!current(id))return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;
  const done=()=>{if(live()){speaking.current=false;setPhase(micEnabled.current?'Listening':'Ready');}};
  const language=validLocale(locale),synth=globalThis.speechSynthesis,voices=synth?.getVoices()||[];const v=voices.find(v=>v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split('-')[0]===language.split('-')[0]);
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
  if(!current(id))return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;const done=()=>{if(live()){speaking.current=false;setPhase(micEnabled.current?'Listening':'Ready');}};
  // Cloud fallback uses the same existing Gemini key only when the optional
  // server-side TTS model is configured; no additional key or telephone service.
  speaking.current=true;setPhase('Preparing voice');const snippet=text.length>1200?text.slice(0,1199).replace(/\s+\S*$/,'')+'…':text;
  (async()=>{try{const reply=await invokeFunction('erp-assistant-intent',{speak:snippet,language},{accessToken:latest.current.token,timeoutMs:45000});if(!live())return;if(typeof reply.audio!=='string'||!reply.audio.startsWith('UklGR')||reply.audio.length>8000000)throw Error('Invalid voice response.');const bytes=Uint8Array.from(atob(reply.audio),c=>c.charCodeAt(0));const ctx=playContext.current;if(ctx&&ctx.state==='running'){const buffer=await ctx.decodeAudioData(bytes.buffer);if(!live())return;const node=ctx.createBufferSource();node.buffer=buffer;node.connect(ctx.destination);const player={pause:()=>{try{node.stop();}catch{/* already stopped */}}};cloudAudio.current={player,url:null};node.onended=()=>{if(cloudAudio.current?.player===player)cloudAudio.current=null;done();};speaking.current=true;setPhase('Speaking');node.start();return;}const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})),player=new Audio(url);cloudAudio.current={player,url};const cleanup=()=>{if(cloudAudio.current?.player===player){cloudAudio.current=null;URL.revokeObjectURL(url);}};player.onended=()=>{cleanup();done();};player.onerror=()=>{cleanup();if(live()){done();setError('Cloud voice playback failed. The text reply remains available.');}};speaking.current=true;setPhase('Speaking');await player.play();}catch(e){if(live()){interrupt();setPhase(micEnabled.current?'Listening':'Ready');setError('Voice playback failed: '+e.message+'. Check speaker output and the configured TTS model.');}}})();return true;
 }
 async function persist(entry,token){try{await save(token,crypto.randomUUID(),entry);}catch(e){if(alive.current)setError('History not saved: '+e.message);}}
 async function run({text='',audio='',source='text',id=++seq.current,quiet=false,single=false,detectedLocale='',wakeOnly=false,requiresReview=false}){
  if(!alive.current)return;const api=latest.current,token=api.token,conversation=session.current;const initialWorkspace=assistantWorkspaceContext(api.currentPage);const workspace=initialWorkspace?{document:initialWorkspace.document,editing:initialWorkspace.editing,fields:initialWorkspace.fields,visibleRows:initialWorkspace.visibleRows.map(r=>({row:r.row})),sections:initialWorkspace.sections}:null;
  let initialScreen=null,initialScreenStamp='';try{initialScreen=activeScreen();initialScreenStamp=screenFingerprint(initialScreen);}catch{/* an existing dialog may block screen commands */}
  let q=String(text).trim().slice(0,2000),locale=detectedLocale?validLocale(detectedLocale):scriptLocale(q),plan,res,started=new Date().toISOString();if(!q&&!audio)return;
  if(current(id)&&!quiet){processing.current=true;setVisible(true);setError('');setResult(null);setHeard(wakeOnly?'':q||'');setPhase(wakeOnly?'Checking wake phrase…':audio?'Recognizing speech…':'Working…');pendingDraft.current=null;}
  try{
   // Speech transcription is deliberately independent of ERP interpretation.
   // An old deployed function or an upstream error cannot masquerade as an
   // unsupported ERP command. No record metadata is included with raw audio.
   if(audio){
    let voice;try{voice=await invokeFunction('erp-assistant-intent',{voice_protocol:45,transcribe_only:true,language:locale,audio},{accessToken:token,timeoutMs:45000});}catch(e){throw Object.assign(Error(`Voice transcription: ${e.message}`),{voiceCode:e.code||'',voiceStatus:e.status||0});}
    if(!current(id))return;
    if(voice?.voice_protocol!==45||typeof voice.transcript!=='string')throw Object.assign(Error('Voice backend version mismatch. Deploy the FR45 erp-assistant-intent function and restart the assistant.'),{voiceCode:'VOICE_VERSION_MISMATCH'});
    voiceFailures.current=0;q=voice.transcript.trim().slice(0,2000);locale=scriptLocale(q)!=='en-IN'?scriptLocale(q):validLocale(voice.locale||scriptLocale(q));
    if(wakeOnly){
     const wake=extractWakeCommand(q);
     if(!wake){q='';res={text:'',standbyIgnored:true};return res;}
     wakeOnlyRef.current=false;setStandby(false);idleWindows.current=0;q=wake.command;
     if(!q){res={text:'',wakeActivated:true};return res;}
    }
    if(!q){idleWindows.current++;res={text:'No clear speech was returned. Speak again while the microphone is listening.',noSpeech:true};return res;}
    idleWindows.current=0;setHeard(q);setPhase('Working…');
    if(requiresReview||voice.transcript.length>=2000){reviewPending.current=true;setNeedsReview(true);setTyping(true);setQuestion(q);res={text:'Long instruction captured. Review the transcript and press Send, or discard it and continue listening. No ERP action has been executed.',reviewRequired:true};return res;}
   }
   if(!single){const steps=splitScreenSteps(q);if(steps.length>1){
    const details=[];plan={action:'sequence'};
    // Stop if the user moved away while transcription was pending.
    if(!current(id)||latest.current.currentPage!==api.currentPage||initialScreen&&(!initialScreen.isConnected||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp))throw Error('The screen changed while the instruction was being interpreted. Repeat it on the intended screen.');
    for(let i=0;i<steps.length;i++){
     if(!current(id))return;
     setPhase(`Executing step ${i+1} of ${steps.length}`);
     const stepStartPage=latest.current.currentPage;const step=await run({text:steps[i],source,id,quiet:true,single:true,detectedLocale:locale});
     if(!current(id))return;
     details.push({question:steps[i],answer:step?.text||'Step did not complete.',...(step?.localScreenData?{localScreenData:true}:{})});
     if(!step||step.failed||/cancelled|not confirmed|not been independently verified|unavailable|interrupted|not complete/i.test(step.text||'')){res={text:details.map((x,j)=>`${j+1}. ${x.answer}`).join('\n')+(i<steps.length-1?'\nRemaining steps stopped.':''),failed:!!step?.failed,steps:details};break;}
     if(i<steps.length-1){try{await waitForScreen(()=>current(id),step.expectedPage||stepStartPage,()=>latest.current.currentPage);}catch(e){res={text:details.map((x,j)=>`${j+1}. ${x.answer}`).join('\n')+'\nRemaining steps stopped: '+e.message,failed:true,steps:details};break;}}
    }
    if(!res)res={text:details.map((x,i)=>`${i+1}. ${x.answer}`).join('\n'),steps:details};prevQuestion.current=q;if(!locale.startsWith('en-')&&!details.some(x=>x.localScreenData)){try{const translated=await invokeFunction('erp-assistant-intent',{translate:res.text.slice(0,3500),language:locale},{accessToken:token,timeoutMs:25000});if(translated.text)res.spoken=translated.text;else res.replyLocale='en-IN';}catch{res.replyLocale='en-IN';}}return res;
   }}
   const sc=parseScreen(q),ctl=parseControl(q),isEnglish=locale.startsWith('en-')&&!/\b(pannu|pannunga|evlo|evvalavu|enna|inniku|innaiku|inikki|madi|maadi|madri|madbeku|eshtu|torsi|torisi|kitna|kitne|dikhao|karo|kannada|tamil|hindi|telugu|malayalam)\b/i.test(q);
   let local=null;
   if(isEnglish){
    local=sc&&['shell','open_named_row','read_named_row','read'].includes(sc.operation)?{action:'screen',...sc}:localConversation(q,api.pages);
    if(!local&&ctl){
     if(ctl.operation==='row_open'&&initialScreen?.classList.contains('notification-drawer'))local={...ctl,action:'screen'};
     else if(initialWorkspace||['chat_open','chat_close','scroll'].includes(ctl.operation))local=ctl;
     else if(['row_open','create','edit','save'].includes(ctl.operation))local={...ctl,action:'screen'};
     else if(ctl.operation==='section')local={action:'screen',operation:'click',label:ctl.section};
     else if(ctl.operation==='back')local={action:'screen',operation:'click',label:'Back to records'};
    }
    if(!local&&sc){
     const header=sc.operation==='fill'&&initialWorkspace?.editing&&resolveLabel(sc.label,initialWorkspace.fields);
     if(header)local={action:'control',operation:'fill',field:header,value:sc.value};
     else if(sc.operation!=='fill'||!initialWorkspace?.editing||/\b(search|filter|series|from|to)\b/i.test(sc.label))local={action:'screen',...sc};
    }
    if(!local){const ref=/\b(details|status)\s+(of|for)\b/i.test(q)&&q.match(/\b[A-Z][A-Z0-9-]*\/\d{2,4}\/[A-Z0-9-]+\b/i);local=ref?{action:'detail',term:ref[0]}:localPlan(q,api.pages,previous.current);}
    if(!local){const page=correctedPage(q,api.pages);if(page)local={action:'navigate',page,date:'all',status:'',term:''};}
   }
   plan=local||null;
   if(!plan){const request={question:q,pages:api.pages,previous:previous.current,previous_question:prevQuestion.current,language:locale,draft_pages:api.draftPages||[],draft_schemas:api.draftSchemas||{},current_page:api.currentPage,workspace,screen:screenLabels(api.currentPage)};const p=await invokeFunction('erp-assistant-intent',request,{accessToken:token,timeoutMs:35000});locale=validLocale(p.locale||p.plan?.locale||locale);plan=p.plan;}
   plan=validateExtendedPlan({...plan,locale:plan?.locale||locale},api.pages);locale=plan.locale;
   if(plan.action==='screen'&&['open_named_row','read_named_row'].includes(plan.operation)&&!recordTermMentioned(q,plan.term))throw Error('Please state the exact company name or record reference. I will not guess a business record.');
   if(plan.action==='control'&&(!initialWorkspace||initialScreen?.classList.contains('notification-drawer')&&plan.operation==='row_open')){if(['row_open','create','edit','save'].includes(plan.operation))plan={...plan,action:'screen'};else if(plan.operation==='section')plan={action:'screen',operation:'click',label:plan.section,locale};else if(plan.operation==='fill')plan={action:'screen',operation:'fill',label:plan.field,value:plan.value,locale};}
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
   if(!quiet)setHeard(q);setLang(locale);prevQuestion.current=q;
   if(plan.action==='screen'){
    const page=api.currentPage;if(!api.pages.includes(page)||!initialScreen)throw Error('Open a permitted ERP screen first.');const readOnly=['read','read_row','read_named_row','shell'].includes(plan.operation);const localView=readOnly||['row_open','open_named_row'].includes(plan.operation);if(!localView)await api.refresh();if(!current(id)||latest.current.currentPage!==page||(!readOnly&&initialWorkspace&&assistantWorkspaceContext(page)?.identity!==initialWorkspace.identity)||!initialScreen.isConnected||activeScreen()!==initialScreen||(!readOnly&&screenFingerprint(initialScreen)!==initialScreenStamp))throw Error('The screen or record changed. Repeat the command on the intended screen.');
    const message=await executeScreen(plan,{page,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:action=>api.canScreenAction?.(page,action)===true,confirm:askConfirmation});res={text:message,page,...((['read','read_row','read_named_row','focus'].includes(plan.operation)||plan.operation==='choose'&&message.startsWith('Selected the '))?{localScreenData:true,replyLocale:locale,spoken:locale==='ta-IN'?'விவரங்களைத் திரையில் காட்டியுள்ளேன்.':locale==='kn-IN'?'ವಿವರಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ತೋರಿಸಿದ್ದೇನೆ.':locale.startsWith('en-')?'The details are displayed in the assistant notification.':message}: {})};
   }else if(plan.action==='control'){
    const op=plan.operation;
    if(op==='chat_open'){setTyping(true);res={text:'Opening chat.'};}
    else if(op==='chat_close'){setTyping(false);res={text:'Chat closed.'};}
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
    }else if(plan.action==='tasks'){const all=await api.readTasks();const rows=selectTasks(all,plan,todayISO());res={text:`${rows.length} assigned pending tasks${plan.date==='all'?'':' with target dates in '+plan.date.replace('_',' ')}.${plan.date!=='all'?' Based on saved target dates.':''}${rows.length>20?' Showing the first 20.':''}`,rows:rows.slice(0,20)};}
    else if(plan.action==='search'||plan.action==='detail'){const rows=api.search(plan.term).filter(r=>api.pages.includes(r.page)&&(!plan.page||r.page===plan.page)).map(({page,reference,title})=>({page,reference,title}));const exact=rows.filter(r=>String(r.reference).toLowerCase()===plan.term.toLowerCase());if(plan.action==='detail'){if(exact.length!==1)throw Error('The record reference did not match one accessible document. Please provide its exact number and page.');res=api.readDetail(exact[0].page,exact[0].reference);res.rows=exact;}else{res={text:`${rows.length} matching records (search capped at 100).${rows.length?` ${rows.slice(0,3).map(x=>x.reference).join(', ')}.`:''}`,rows:rows.slice(0,20)};if(/^\s*(open|navigate)/i.test(q)&&exact.length===1&&current(id)){api.go(exact[0].page,exact[0].reference);res.expectedPage=exact[0].page;}else if(/^\s*(open|navigate)/i.test(q)&&rows.length===1&&current(id)){api.go(rows[0].page,rows[0].reference);res.expectedPage=rows[0].page;}else if(/^\s*(open|navigate)/i.test(q))throw Error('Specify the exact accessible record reference before opening.');}}
    else{res=answerRows(api.readRows(plan.page),plan,todayISO());if(plan.action==='list'&&res.rows.length)res.text+=` ${res.rows.slice(0,5).map(r=>[r.reference,r.party,r.status].filter(Boolean).join(' — ')).join('; ')}.`;}
    if(plan.page)previous.current=plan.page;
   }
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
   if(!quiet&&!res.alreadyLocalized&&!res.localScreenData&&!locale.startsWith('en-')){try{const translated=await invokeFunction('erp-assistant-intent',{translate:res.text,language:locale},{accessToken:token,timeoutMs:25000});if(!translated.text)throw Error('Empty translation');res.spoken=translated.text;}catch{res.text+=' Translation unavailable; displaying English.';res.replyLocale='en-IN';}}
  }catch(e){res={text:e.message||'Assistant request failed.',failed:true,replyLocale:'en-IN',voiceCode:e.voiceCode||'',voiceStatus:e.voiceStatus||0};}
  finally{
   if(!alive.current)return;
   const interrupted=!current(id);if(interrupted&&!res?.failed)res={text:'Interrupted before completing this request.'};
   if(!quiet&&current(id)){
    processing.current=false;
    if(res?.standbyIgnored||res?.wakeActivated){setHeard('');setResult(null);setError('');setPhase(wakeOnlyRef.current?'Standby · say Hey DFAB':'Listening');return;}
    setHeard(q||'');setResult(res);setLang(locale);
    if(res?.reviewRequired){setPhase('Review captured instruction');}
    else if(audio&&res?.noSpeech){if(idleWindows.current>=3){stopMic(false);setTyping(true);setPhase('Voice paused after 3 empty recordings');setError('No speech returned after three attempts. Click X and restart to avoid consuming the AI quota.');}else setPhase(wakeOnlyRef.current?'Standby · say Hey DFAB':'Listening again — speak now');}
    else if(audio&&res?.failed&&!q){
     voiceFailures.current++;const transient=/^VOICE_(?:PROVIDER_TIMEOUT|PROVIDER_NETWORK|PROVIDER_RESPONSE|OUTPUT_EMPTY|OUTPUT_INVALID|INCOMPLETE|PROVIDER_HTTP_(?:500|502|503|504))$/.test(res.voiceCode)||(!res.voiceCode&&!res.voiceStatus);
     setError(res.text);
     // Don't resubmit failed audio or execute an incomplete transcript. Allow
     // a fresh question after a transient failure, with a bounded retry count.
     if(transient&&voiceFailures.current<3&&micEnabled.current)setPhase(wakeOnlyRef.current?'Standby · say Hey DFAB':'Listening again — speak now');
     else{stopMic(false);setTyping(true);setPhase('Voice transcription failed — click X and restart');}
    }
    else{setPhase(micEnabled.current?'Listening':'Ready');if(res?.text)try{speak(res.spoken||res.text,res.replyLocale||locale,id);}catch(e){setError('Voice playback unavailable: '+e.message);}}
   }
   if(!quiet&&q&&res)await persist({session:conversation,question:q,answer:res.text,language:locale,reply_language:res.replyLocale||locale,spoken:res.spoken||'',page:res.page||plan?.page||'',rows:res.rows||[],action:['control','screen'].includes(plan?.action)?`${plan.action}:${plan.operation}`:plan?.action||'',source,status:interrupted?'interrupted':res.failed?'error':res.reviewRequired?'review_required':'completed',started_at:started,finished_at:new Date().toISOString(),...(res.draft?{draft:res.draft}:{}),...(res.steps?{steps:res.steps}:{})},token);
  }
  return res;
 }
 function startMic(mode='active'){
  if(visible||opening.current||capture.current){stopMic();setVisible(false);setTyping(false);setHeard('');setResult(null);setError('');return;}
  setVisible(true);setTyping(false);setHeard('');setResult(null);setError('');setQuestion('');setWakeConsent(false);wakeOnlyRef.current=mode==='standby';setStandby(wakeOnlyRef.current);reviewPending.current=false;setNeedsReview(false);interrupt();seq.current++;pendingDraft.current=null;processing.current=false;
  idleWindows.current=0;voiceFailures.current=0;opening.current=true;const epoch=++micEpoch.current;const valid=()=>alive.current&&epoch===micEpoch.current;
  setPhase('Requesting microphone');micEnabled.current=true;
  try{
   // Probe once, in parallel with microphone permission and the first question.
   // Never send a transcription to an older ERP intent-only deployment.
   let backendReady=false;
   const probe=invokeFunction('erp-assistant-intent',{voice_probe:45},{accessToken:latest.current.token,timeoutMs:12000}).then(info=>{if(!valid())return false;if(info?.voice_protocol!==45||info.release!=='FR45')throw Error('FR45 voice backend is not deployed.');backendReady=true;return true;}).catch(e=>{if(valid()){stopMic(false);setTyping(true);setError('Voice backend check failed: '+e.message+'. Deploy FR45 and retry.');setPhase('Voice setup required');}return false;});
   // MediaRecorder receives actual audio; adaptive end detection submits once
   // speech has ended rather than waiting for a fixed eight-second window.
   const instance=openRecordedRecognition({speechEndMs:450,maxSpeechMs:45000,isBusy:()=>processing.current||speaking.current||reviewPending.current,
    onReady:()=>{if(valid()){setMic(true);setPhase(wakeOnlyRef.current?'Standby · say Hey DFAB':'Listening');}},
    onSpeech:()=>{if(valid()){setHeard('');setResult(null);setError('');setPhase(wakeOnlyRef.current?'Standby · checking wake phrase':'Hearing you…');}},
    onStatus:()=>{if(valid())setPhase(wakeOnlyRef.current?'Standby · checking wake phrase':'Recognizing speech…');},
    onAudio:(audio,meta)=>{if(!valid()||!micEnabled.current)return;const wakeOnly=wakeOnlyRef.current;setHeard('');setPhase(wakeOnly?'Checking wake phrase…':'Recognizing speech…');processing.current=true;const id=++seq.current;const submitAudio=()=>{if(valid()&&current(id))void run({audio,source:'voice',id,wakeOnly,requiresReview:meta?.requiresReview===true}).catch(e=>{if(current(id)){stopMic(false);setError(e.message||'Assistant request failed.');setTyping(true);}});};if(backendReady)submitAudio();else void probe.then(ok=>{if(ok)submitAudio();});},
    onError:e=>{if(valid()){stopMic();setError(e.message);setTyping(true);setPhase('Microphone stopped — click X and restart');}}
   });
   if(!valid()){instance.stop();return;}capture.current=instance;
   // Unlock playback separately during the user gesture.
   try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(AC){playContext.current ||= new AC();playContext.current.resume().catch(()=>{});}globalThis.speechSynthesis?.resume();globalThis.speechSynthesis?.getVoices();}catch{/* playback fallback remains available */}
  }catch(e){if(valid()){stopMic();setError(e.message||'Microphone permission denied.');}}finally{opening.current=false;}
 }
 function submit(e){e.preventDefault();const q=question.trim();if(!q)return;setQuestion('');wakeOnlyRef.current=false;setStandby(false);reviewPending.current=false;setNeedsReview(false);interrupt();processing.current=true;capture.current?.pause();const id=++seq.current;void run({text:q,source:'text',id}).catch(e=>{if(current(id)){processing.current=false;setError(e.message||'Assistant request failed.');setPhase('Ready');}});}
 return <div className="erp-ai-widget fr35-voice-first fr36-assistant">
  {visible&&<section className="fr36-notice" aria-label="DFAB AI Assistant">
   <header><div className="fr36-status" role="status"><i className={mic?'ai-dot active':'ai-dot'}/><span>{phase}{mic?` · ${lang}`:""}</span></div><button className="fr36-close" aria-label="Stop conversation" onClick={()=>{stopMic();setVisible(false);setTyping(false);setHeard('');setResult(null);setError('');}}>×</button></header>
   {standby&&<div className="fr45-standby-note">Wake-word standby is on. Detected speech is sent to Gemini to check for Hey DFAB. Click X to turn the microphone off.</div>}
   {heard&&<div className="ai-heard" aria-live="polite"><small>You said</small><p>{heard}</p></div>}
   {result&&<div className="ai-answer" aria-live="polite"><small>Assistant</small><p>{result.localScreenData?result.text:result.spoken||result.text}</p></div>}
   {error&&<p className="ai-error" role="alert">{error}</p>}
   {needsReview&&<div className="fr45-standby-note"><button type="button" onClick={()=>{reviewPending.current=false;setNeedsReview(false);setQuestion('');setHeard('');setResult(null);setTyping(false);setPhase('Listening');}}>Discard and listen</button></div>}
   {typing&&<form onSubmit={submit}><input autoFocus aria-label="Type question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={2000} placeholder="Type your question…"/><button type="submit" disabled={!question.trim()}>Send</button></form>}
  </section>}
  {wakeConsent&&!visible&&<section className="fr36-notice fr45-wake-consent" aria-label="Wake word setup"><header><strong>Hey DFAB standby</strong><button type="button" className="fr36-close" aria-label="Cancel wake-word setup" onClick={()=>setWakeConsent(false)}>×</button></header><p>While enabled, the microphone stays active on this ERP tab. Detected speech is sent to Gemini to check for the wake phrase and may use your API quota. Other speech is not saved to ERP history or executed. Turn it off anytime using the robot or X.</p><button type="button" onClick={()=>startMic('standby')}>Enable standby</button></section>}
  <div className="ai-launch-row">{!visible&&!wakeConsent&&<button type="button" className="fr45-wake-toggle" onClick={()=>setWakeConsent(true)}>Hey DFAB standby</button>}<button className={`erp-ai-launch fr36-robot ${mic?'is-listening':''}`} onClick={()=>startMic('active')} aria-label={visible?"Stop DFAB AI Assistant":"Start listening to DFAB AI Assistant"} aria-pressed={visible} title={visible?"Stop listening":"Talk to DFAB Assistant"}><svg viewBox="0 0 64 64" aria-hidden="true"><path className="bot-antenna" d="M32 15V8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><circle cx="32" cy="6" r="4" fill="#6cf2bd"/><rect x="10" y="16" width="44" height="34" rx="13" fill="#e6f3ff"/><rect x="16" y="22" width="32" height="21" rx="8" fill="#12365a"/><path className="bot-eyes" d="M24 31v3m16-3v3" stroke="#7efbd2" strokeWidth="4" strokeLinecap="round"/><path d="M28 38q4 3 8 0" fill="none" stroke="#7efbd2" strokeWidth="1.5" strokeLinecap="round"/><rect x="5" y="26" width="5" height="13" rx="2" fill="#86b9e7"/><rect x="54" y="26" width="5" height="13" rx="2" fill="#86b9e7"/></svg>{visible&&<span className="fr37-robot-stop" aria-hidden="true">×</span>}</button></div>
 </div>;
}
