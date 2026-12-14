import React,{useEffect,useRef,useState} from 'react';
import {invokeFunction} from './backend/supabase-rest.js';
import {localPlan,localConversation,everydayReply,productQuestion,productAnswer,publicQuestion,followupReadPlan,transactionOverviewPlan,summarizeTransactions,validateExtendedPlan,answerRows,selectTasks,contextualRead,accessInventory,masterDataPlan,masterDataAnswer} from './erp-assistant-model.js';
import {normalizeProviderConversation,relevantQuestionExamples,rememberConversationTurn} from './erp-assistant-examples.js';
import {openEnglishRecognition} from './erp-assistant-english.js';
import {todayISO} from './erp-utils.js';
import './erp-assistant.css';
import {createMicDebug} from './erp-assistant-mic-debug.js';
import {parseRowReference,parseControl,runWorkspaceCommand,assistantWorkspaceContext,scrollErp,subscribeAssistantWorkspace} from './erp-assistant-control.js';
import {activeScreen,screenLabels,screenFingerprint,exactLink,resolveLabel,recordTermMentioned,exactScreenInstruction,searchVisibleTarget,parseScreen,parseListCommand,splitScreenSteps,executeScreen,waitForScreen,focusDocumentLine} from './erp-assistant-screen.js';
import {askConfirmation,assistantConfirmation,answerAssistantConfirmation,cancelAssistantConfirmations} from './in-app-dialog.jsx';
import {knowledgeReply,knowledgeContext,knowledgeNavigation} from './erp-assistant-knowledge.js';
import {menuInstruction,mailboxInstruction,countEnquiryMail,contextualNavigation,closeMenuInstruction,guidedEntryPage,manualWorkflowTransition,guidanceReply,asksNextStep,workflowGuidance,validGuidanceOffer,navigationClarification,entryAdvicePage,conversationalOffer,conversationalChoices} from './erp-assistant-navigation.js';
import {searchFirstIntent,searchCatalog,searchAuthorizedRecords,searchDecision,searchChoiceNumber,searchChoiceText,namedChoiceNumber} from './erp-assistant-search.js';
import {isPlaybackEcho,bossGreeting,isStopInstruction} from './erp-assistant-interaction.js';
export function ErpAssistant(props){
 const [visible,setVisible]=useState(false),[mic,setMic]=useState(false),[phase,setPhase]=useState('Ready'),[question,setQuestion]=useState(''),[heard,setHeard]=useState(''),[result,setResult]=useState(null),[error,setError]=useState(''),[typing,setTyping]=useState(false),[busy,setBusy]=useState(false),[turns,setTurns]=useState([]);
 const latest=useRef(props),alive=useRef(true),seq=useRef(0),capture=useRef(null),opening=useRef(false),micEpoch=useRef(0),speaking=useRef(false),previous=useRef(''),prevQuestion=useRef(''),prevAnswer=useRef(''),conversationContext=useRef([]),dialogOwner=useRef({}),speechInProgress=useRef(false),playbackAudible=useRef(false),voiceRef=useRef(true),pendingDraft=useRef(null),micEnabled=useRef(false),processing=useRef(false),playEpoch=useRef(0),cloudAudio=useRef(null),playTimer=useRef(null),speechUtterance=useRef(null),playContext=useRef(null);
 const speechEndTimer=useRef(null),requestTimer=useRef(null),messages=useRef(null),lastPage=useRef(props.currentPage),priorPage=useRef(''),menuContext=useRef(""),activeMenu=useRef(""),lastDestination=useRef(""),greetOnReady=useRef(false),lastSpoken=useRef({text:"",until:0}),guidanceOffer=useRef(null),lastRead=useRef(null),searchChoices=useRef(null),lastRow=useRef(null);
 const [micDebug]=useState(()=>createMicDebug());
 latest.current=props;
 useEffect(()=>{micDebug.emit("assistant-state",`${phase}; recognizer ${mic?"ready":"not ready"}; awaiting reply ${awaitingReply()?"yes":"no"}`);},[phase,mic,micDebug]);
 function awaitingReply(){return Boolean(assistantConfirmation(dialogOwner.current)||searchChoices.current||guidanceOffer.current);}
 function listeningPhase(){return micEnabled.current?(awaitingReply()?'Listening · awaiting your reply':'Listening'):'Ready';}
 function interrupt(){if(playbackAudible.current&&lastSpoken.current.text)lastSpoken.current.until=Date.now()+250;playbackAudible.current=false;clearTimeout(playTimer.current);speechUtterance.current=null;playEpoch.current++;speaking.current=false;globalThis.speechSynthesis?.cancel();if(cloudAudio.current){cloudAudio.current.player.pause();if(cloudAudio.current.url)URL.revokeObjectURL(cloudAudio.current.url);cloudAudio.current=null;}}
 function stopMic(cancel=true,clearSession=true){clearTimeout(speechEndTimer.current);clearTimeout(requestTimer.current);requestTimer.current=null;cancelAssistantConfirmations(dialogOwner.current);speechInProgress.current=false;if(clearSession){lastRow.current=null;searchChoices.current=null;lastRead.current=null;guidanceOffer.current=null;previous.current='';prevQuestion.current='';prevAnswer.current='';conversationContext.current=[];lastDestination.current='';activeMenu.current='';setTurns([]);}greetOnReady.current=false;micEpoch.current++;micEnabled.current=false;opening.current=false;capture.current?.stop();capture.current=null;setMic(false);if(cancel){processing.current=false;setBusy(false);seq.current++;interrupt();pendingDraft.current=null;setHeard('');setResult(null);}setPhase('Ready');}
 function closeChat(){stopMic();setVisible(false);setTyping(false);setHeard('');setResult(null);setQuestion('');setError('');}
 useEffect(()=>{alive.current=true;const hide=()=>{if(document.visibilityState!=='visible'){stopMic();setVisible(false);}};document.addEventListener('visibilitychange',hide);return()=>{alive.current=false;clearTimeout(speechEndTimer.current);clearTimeout(requestTimer.current);seq.current++;micEpoch.current++;cancelAssistantConfirmations(dialogOwner.current);capture.current?.stop();capture.current=null;interrupt();playContext.current?.close().catch(()=>{});playContext.current=null;document.removeEventListener('visibilitychange',hide);};},[]);
 useEffect(()=>{const node=messages.current;if(node)node.scrollTop=node.scrollHeight;},[visible,turns,heard,busy,result,error]);
 useEffect(()=>{if(lastPage.current!==props.currentPage){activeMenu.current='';lastRow.current=null;searchChoices.current=null;lastRead.current=null;if(guidanceOffer.current?.page!==props.currentPage)guidanceOffer.current=null;priorPage.current=lastPage.current;lastPage.current=props.currentPage;}const paths=latest.current.knowledge?.entries?.find(e=>e.page===props.currentPage)?.paths||[];if(paths.length===1)menuContext.current=paths[0].split(' → ').slice(0,-1).join('/');else menuContext.current='';},[props.currentPage]);
 const current=id=>alive.current&&seq.current===id;
 async function confirmForAssistant(message,id=seq.current){
  if(!current(id))return false;
  const answer=askConfirmation(message,{assistantOwner:dialogOwner.current});
  const active=assistantConfirmation(dialogOwner.current);
  if(active&&current(id)){setResult({text:active.message,proactive:true});setPhase('Awaiting confirmation');if(micEnabled.current&&!speechInProgress.current)speak(active.message,'en-IN',id);}
  const accepted=await answer;
  if(current(id))setPhase('Working…');
  return accepted===true&&current(id);
 }
 function replyToDialog(text){
  const active=assistantConfirmation(dialogOwner.current),reply=guidanceReply(text);
  if(!active||!reply)return false;
  interrupt();setHeard(text);setPhase('Working…');
  return answerAssistantConfirmation(dialogOwner.current,active.id,reply==='accept');
 }
 // Stop playback on the browser speech-start event, not on the first transcript.
 // Keep a short echo guard for the interrupted audio until its final result.
 function bargeIn(){
  clearTimeout(speechEndTimer.current);speechInProgress.current=true;
  speechEndTimer.current=setTimeout(()=>{speechInProgress.current=false;},15000);
  if(speaking.current){micDebug.emit("playback-interrupted");const audible=playbackAudible.current;interrupt();if(audible){lastSpoken.current.until=Date.now()+8000;lastSpoken.current.replyUntil=Date.now()+900;}}
  capture.current?.ensureListening?.();setPhase('Listening');
 }
 function playbackEcho(text){
  if(isStopInstruction(text)||/^(?:stop|stop speaking|stop answering)[.!?]*$/i.test(text.trim()))return false;
  const spoken=lastSpoken.current;
  // Only a scoped guidance reply can outlive the short fragment guard.
  // Never relax echo rejection for a pending transaction confirmation.
  const guidance=guidanceOffer.current?.kind==='navigate'&&!assistantConfirmation(dialogOwner.current)&&guidanceReply(text);
  const until=guidance?spoken.replyUntil??spoken.until:spoken.until;
  return (playbackAudible.current||Date.now()<until)&&isPlaybackEcho(text,spoken.text);
 }
 useEffect(()=>{
  if(!visible)return;
  let seen=assistantWorkspaceContext(latest.current.currentPage);
  return subscribeAssistantWorkspace(next=>{
   const before=seen;seen=next;const api=latest.current;
   if(!alive.current||processing.current||speaking.current||speechInProgress.current||next.page!==api.currentPage||!manualWorkflowTransition(before,next))return;
   const guide=workflowGuidance({page:next.page,knowledge:api.knowledge,workspace:next});if(!guide)return;
   guidanceOffer.current=guide.offer?{...guide.offer,identity:next.identity,editing:!!next.editing}:null;
   setHeard('');setResult({text:guide.text,proactive:true});speak(guide.text,'en-IN');
  });
 },[visible]);

 function speak(text,locale,id=seq.current){
  if(!voiceRef.current||!current(id)||speechInProgress.current)return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;
  const done=()=>{if(live()){micDebug.emit("playback-finished");speaking.current=false;playbackAudible.current=false;lastSpoken.current.until=Date.now()+250;capture.current?.ensureListening?.();setPhase(listeningPhase());}};
  lastSpoken.current={text,until:0};const language='en-IN',synth=globalThis.speechSynthesis,voices=synth?.getVoices()||[];const v=voices.find(v=>v.localService&&v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'))||voices.find(v=>v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split('-')[0]===language.split('-')[0]);
  if(synth&&globalThis.SpeechSynthesisUtterance&&(v||language.startsWith('en-'))){
   const u=new SpeechSynthesisUtterance(text.slice(0,3500));u.lang=language;u.rate=1.08;u.pitch=1.0;if(v)u.voice=v;speechUtterance.current=u;speaking.current=true;setPhase('Preparing voice');let started=false;
   const fallback=()=>{if(!live())return;clearTimeout(playTimer.current);playEpoch.current++;synth.cancel();speechUtterance.current=null;speaking.current=false;playCloud(text,language,id);};
   u.onstart=()=>{if(live()){started=true;playbackAudible.current=true;clearTimeout(playTimer.current);setPhase('Speaking');playTimer.current=setTimeout(()=>{if(live()){interrupt();setPhase(micEnabled.current?'Listening':'Ready');}},Math.max(15000,Math.min(180000,text.length*110)));}};
   u.onend=()=>{if(live()){clearTimeout(playTimer.current);speechUtterance.current=null;done();}};
   u.onerror=()=>{if(live())fallback();};
   try{synth.resume();synth.speak(u);if(!started)playTimer.current=setTimeout(()=>{if(!started)fallback();},1200);}catch{fallback();}return true;
  }
  return playCloud(text,language,id);
 }
 function playCloud(text,language,id){
  if(!current(id))return false;interrupt();const epoch=playEpoch.current;const live=()=>current(id)&&playEpoch.current===epoch&&voiceRef.current;const done=()=>{if(live()){micDebug.emit("playback-finished");speaking.current=false;playbackAudible.current=false;lastSpoken.current.until=Date.now()+250;capture.current?.ensureListening?.();setPhase(listeningPhase());}};
  // Cloud fallback uses the same existing Gemini key only when the optional
  // server-side TTS model is configured; no additional key or telephone service.
  lastSpoken.current={text,until:0};speaking.current=true;setPhase('Preparing voice');const snippet=text.length>1200?text.slice(0,1199).replace(/\s+\S*$/,'')+'…':text;
  (async()=>{try{const reply=await invokeFunction('erp-assistant-intent',{speak:snippet,language},{accessToken:latest.current.token,timeoutMs:45000});if(!live())return;if(typeof reply.audio!=='string'||!reply.audio.startsWith('UklGR')||reply.audio.length>8000000)throw Error('Invalid voice response.');const bytes=Uint8Array.from(atob(reply.audio),c=>c.charCodeAt(0));const ctx=playContext.current;if(ctx&&ctx.state==='running'){const buffer=await ctx.decodeAudioData(bytes.buffer);if(!live())return;const node=ctx.createBufferSource();node.buffer=buffer;node.connect(ctx.destination);const player={pause:()=>{try{node.stop();}catch{/* already stopped */}}};cloudAudio.current={player,url:null};node.onended=()=>{if(cloudAudio.current?.player===player)cloudAudio.current=null;done();};speaking.current=true;playbackAudible.current=true;setPhase('Speaking');node.start();return;}const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})),player=new Audio(url);cloudAudio.current={player,url};const cleanup=()=>{if(cloudAudio.current?.player===player){cloudAudio.current=null;URL.revokeObjectURL(url);}};player.onended=()=>{cleanup();done();};player.onerror=()=>{cleanup();if(live()){done();setError('Cloud voice playback failed. The text reply remains available.');}};speaking.current=true;setPhase('Speaking');await player.play();if(live())playbackAudible.current=true;else player.pause();}catch(e){if(live()){interrupt();setPhase(micEnabled.current?'Listening':'Ready');setError('Voice playback failed: '+e.message+'. Check speaker output and the configured TTS model.');}}})();return true;
 }
 async function run({text='',source='text',id=++seq.current,quiet=false,single=false,entryDestination=''}){
  if(!current(id))return;
  // The URL changes synchronously when ERP navigation begins, before React
  // publishes the destination. Never apply a quick follow-up to the old page.
  const routePath=globalThis.location?.pathname||'';let routePage='';
  if(routePath.startsWith('/module/'))try{routePage=decodeURIComponent(routePath.slice(8));}catch{/* invalid route */}
  if(routePath==='/admin')routePage='Admin Control';
  if(routePage&&latest.current.pages.includes(routePage)&&routePage!==latest.current.currentPage){const routeToken=latest.current.token;await waitForScreen(()=>current(id)&&latest.current.token===routeToken,routePage,()=>latest.current.currentPage);}
  if(!current(id))return;const api=latest.current,token=api.token;const initialWorkspace=assistantWorkspaceContext(api.currentPage);const workspace=initialWorkspace?{document:initialWorkspace.document,editing:initialWorkspace.editing,fields:initialWorkspace.fields,visibleRows:initialWorkspace.visibleRows.map(r=>({row:r.row})),sections:initialWorkspace.sections}:null;
  let initialScreen=null,initialScreenStamp='';try{initialScreen=activeScreen();initialScreenStamp=screenFingerprint(initialScreen);}catch{/* an existing dialog may block screen commands */}
  let q=String(text).trim().slice(0,2000),locale='en-IN',plan,res;if(!q)return;
  if(current(id)&&!quiet){processing.current=true;setBusy(true);setVisible(true);setError('');setResult(null);setHeard(q||'');setPhase('Working…');pendingDraft.current=null;}
  const savedChoices=searchChoices.current,chosenNumber=api.globalSearchOpen||((initialWorkspace?.document||initialWorkspace?.editing)&&/\b(?:item|line)\b/i.test(q)&&parseRowReference(q))?null:(searchChoiceNumber(q,!!savedChoices)??namedChoiceNumber(q,savedChoices?.options));
  const explicitRow=parseRowReference(q),rememberedRow=lastRow.current;
  const refersToRow=/^(?:(?:open|click|select|read|view|show|edit)(?: on)? (?:it|that|this|the same row|that row|this row|that one|this one))[.!?]*$/i.test(q);
  const rowFollowup=refersToRow&&rememberedRow&&rememberedRow.page===api.currentPage&&rememberedRow.token===token&&rememberedRow.root===initialScreen&&rememberedRow.stamp===initialScreenStamp&&rememberedRow.identity===initialWorkspace?.identity&&Date.now()-rememberedRow.at<120000?{...rememberedRow.command,operation:/^edit/i.test(q)?'edit':/^(read|view|show)/i.test(q)?'read_row':'row_open'}:null;
  if(!quiet)lastRow.current=null;
  if(!quiet)searchChoices.current=null;
  const screenStill=()=>current(id)&&latest.current.currentPage===api.currentPage&&(!initialScreen||initialScreen.isConnected&&activeScreen()===initialScreen&&screenFingerprint(initialScreen)===initialScreenStamp)&&(!initialWorkspace||assistantWorkspaceContext(api.currentPage)?.identity===initialWorkspace.identity);
  const confirmAction=message=>confirmForAssistant(message,id);
  const rememberOffer=(offer,ws=initialWorkspace)=>{if(current(id))guidanceOffer.current={...offer,identity:ws?.identity,editing:!!ws?.editing};};
  const proposeDestination=(destination,kind='navigate')=>{
   if(!api.pages.includes(destination)||api.canScreenAction?.(destination,'view')!==true)return {text:'That destination is unavailable for your role, boss.'};
   const entry=kind==='entry'&&api.draftPages?.includes(destination)&&api.canScreenAction?.(destination,'create')===true;
   rememberOffer({kind:entry?'entry':'navigate',page:api.currentPage,document:initialWorkspace?.document||'',destination});
   return {text:entry?`Add it in ${destination}. Shall I open a new form, boss?`:`${kind==='entry'?'Add it in '+destination+'. ':''}Shall I open ${destination}, boss?`};
  };
  const screenOptions=(page,root)=>({page,root,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:a=>api.canScreenAction?.(page,a)===true,confirm:confirmAction});
  const isDialog=root=>['process-fetch-dialog','erp-modal','group-create-modal','notification-drawer'].some(c=>root?.classList?.contains(c));
  const searchRecords=intent=>{const live=latest.current;return searchAuthorizedRecords(intent,{pages:live.pages,readablePages:live.readablePages||[],readRows:live.readRows,search:live.search,canView:p=>live.canScreenAction?.(p,'view')===true});};
  async function openSearchCandidate(candidate,mode='open',guard=screenStill){
   if(!guard())throw Error('The current screen changed. Search again on the intended page.');
   if(candidate.kind!=='group'&&(!latest.current.pages.includes(candidate.page)||latest.current.canScreenAction?.(candidate.page,'view')!==true))throw Error('This destination is not available for your current role.');
   if(candidate.kind==='page'&&mode==='read'&&api.readablePages?.includes(candidate.page)){const answer=answerRows(api.readRows(candidate.page),{action:'list',page:candidate.page,date:'all',status:'',term:''},todayISO());return {...answer,localScreenData:true,spoken:`${answer.count} matching records in ${candidate.page}.`};}
   if(candidate.kind==='record'&&mode==='read'){
    if(typeof api.readDetail!=='function')return {text:`Found ${candidate.reference} in ${candidate.page}. Open that page to read the record.`,page:candidate.page};
    const answer=api.readDetail(candidate.page,candidate.reference);return {...answer,rows:[candidate],localScreenData:true,spoken:`Details for ${candidate.reference} are on screen.`};
   }
   if(candidate.kind==='group'){if(!latest.current.knowledge?.groups?.some(g=>g.path===candidate.path))throw Error('That menu is no longer available for your role.');latest.current.openMenu(candidate.path);menuContext.current=candidate.path;activeMenu.current=candidate.path;return {text:`Opened ${candidate.label}.`};}
   const page=candidate.page,leaving=page!==api.currentPage||candidate.kind==='record',editing=initialWorkspace?.editing||screenLabels(api.currentPage)?.form;
   if(leaving&&(!initialScreen||isDialog(initialScreen)))throw Error('Close the current dialog or drawer first.');
   if(leaving&&editing&&!await confirmAction('Leave the current form? Unsaved changes may be lost.'))return {text:'Stayed on this form.'};
   if(!guard())throw Error('The screen changed. Repeat the search.');
   lastDestination.current=page;previous.current=page;
   if(candidate.kind==='page'){activeMenu.current='';if(latest.current.goMenuPage&&candidate.path?.includes('/')){if(!latest.current.knowledge?.entries?.some(e=>e.page===page&&e.paths?.some(p=>p.split(' → ').join('/')===candidate.path)))throw Error('That menu path is no longer available.');latest.current.goMenuPage(page,candidate.path);menuContext.current=candidate.path.split('/').slice(0,-1).join('/');}else latest.current.go(page);return {text:`Opening ${page}.`,page,expectedPage:page};}
   if(api.supportsFilters?.(page)===true){
    api.go(page,candidate.reference);
    try{await waitForScreen(()=>current(id),page,()=>latest.current.currentPage);for(let i=0;i<15&&current(id)&&latest.current.currentPage===page;i++){if(assistantWorkspaceContext(page)?.document===candidate.reference)return {text:`Opened ${candidate.reference}.`,page,expectedPage:page};await new Promise(r=>setTimeout(r,60));}}catch{/* navigation was requested, not verified */}
    return {text:`Requested ${candidate.reference} in ${page}. Check the opened document.`,page,expectedPage:page,failed:true};
   }
   // Master registers require their actual search and row controls. Passing a
   // reference to the page router alone does not open the master record.
   if(page!==api.currentPage||editing){api.go(page);try{await waitForScreen(()=>current(id),page,()=>latest.current.currentPage);}catch{return {text:`Requested ${page} for ${candidate.reference}. Opening was not confirmed.`,failed:true};}}
   if(!current(id)||latest.current.currentPage!==page)return {text:'Record opening interrupted.',failed:true};
   const root=activeScreen(),opts=screenOptions(page,root),intent={term:candidate.reference,recordOnly:true,mode:'open'};
   let visible=searchVisibleTarget(root,page,intent,opts.canAction);
   if(!visible){try{await executeScreen({operation:'search_screen',value:candidate.reference},opts);}catch{return {text:`Found ${candidate.reference} in ${page}. The register is open; select that record there.`,page,expectedPage:page};}
    for(let i=0;i<12&&current(id)&&latest.current.currentPage===page&&activeScreen()===root;i++){await new Promise(r=>setTimeout(r,60));visible=searchVisibleTarget(root,page,intent,opts.canAction);if(visible)break;}}
   if(!current(id)||latest.current.currentPage!==page)return {text:'Record opening interrupted.',failed:true};
   if(visible)return {text:await executeScreen(visible,opts),page,expectedPage:page};
   return {text:`Found ${candidate.reference}. I opened ${page} and applied its search filter; select the matching record.`,page,expectedPage:page};
  }
  try{
   if(isStopInstruction(q)){plan={action:'chat'};res={text:'Assistant stopped.'};closeChat();return res;}
   if(/^(?:how (?:do i|can i|to) (?:start|activate|stop|turn (?:on|off)) (?:the )?(?:assistant|microphone|voice assistant)|what is (?:the )?wake(?: up)? (?:word|command|phrase))[.!?]*$/i.test(q)){plan={action:'chat'};res={text:'Click the robot to start. Say OK bye or click it again to stop.'};return res;}
   if(/^(?:what (?:did i|was my) (?:ask|last question)(?: before)?|what was my (?:previous|last) question|repeat my last question)[.!?]*$/i.test(q)){plan={action:'chat'};res={text:prevQuestion.current?'You asked: '+prevQuestion.current:'This is your first question, boss.'};if(savedChoices)searchChoices.current=savedChoices;if(rememberedRow)lastRow.current=rememberedRow;return res;}
   const smallTalk=everydayReply(q);
   if(smallTalk){plan={action:'chat'};res={text:smallTalk};if(savedChoices)searchChoices.current=savedChoices;if(rememberedRow)lastRow.current=rememberedRow;return res;}
   const productQuery=productQuestion(q);
   if(productQuery){
    plan={action:'chat'};
    if(!api.pages.includes('Products')||!api.readablePages?.includes('Products')||api.canScreenAction?.('Products','view')!==true){res={text:'Product Master viewing permission is required, boss.',failed:true};return res;}
    await api.refresh();if(!current(id))return;
    const answer=productAnswer(api.readRows('Products'),productQuery);
    const options=answer.matches.slice(0,10).map(r=>({kind:'record',page:'Products',reference:r.reference,title:`${r.reference} · ${r.party||''}`,label:r.reference,score:3}));
    if(!quiet&&options.length)searchChoices.current={options,mode:'read',page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};
    res={text:answer.text,spoken:answer.spoken,localScreenData:true,rows:options};return res;
   }
   if(api.globalSearchOpen&&(explicitRow||searchChoiceNumber(q,true)!==null)){
    const n=explicitRow?.row??searchChoiceNumber(q,true);
    if(explicitRow&&explicitRow.operation!=='row_open'){res={text:'Open the result first, boss.'};plan={action:'chat'};return res;}
    if(!current(id)||!api.pages.includes(api.currentPage)||typeof api.openGlobalResultAt!=='function')throw Error('Select a visible search result, boss.');
    const name=api.openGlobalResultAt(n);plan={action:'chat'};res={text:`Opening ${name}, boss.`};return res;
   }
   if(chosenNumber!==null){plan={action:'chat'};guidanceOffer.current=null;
    // A saved choice contains an immutable page/path or record reference,
    // not a row index in a live table. Dashboard refreshes must not reorder it.
    // Still reject a different employee, route, document, editing state or dialog.
    const choiceForm=Boolean(initialWorkspace?.editing||screenLabels(api.currentPage)?.form);
    if(!initialScreen||isDialog(initialScreen)||!savedChoices||savedChoices.page!==api.currentPage||savedChoices.token!==token||Date.now()-savedChoices.at>120000||savedChoices.identity!==initialWorkspace?.identity||choiceForm&&savedChoices.stamp!==initialScreenStamp){res={text:'Search again to get a current result list.'};return res;}
    const candidate=savedChoices.options[chosenNumber-1];if(!candidate){searchChoices.current=savedChoices;res={text:`Choose a result from 1 to ${savedChoices.options.length}.`};return res;}
    const choiceGuard=()=>{
     if(!current(id)||latest.current.token!==token||latest.current.currentPage!==api.currentPage||assistantWorkspaceContext(api.currentPage)?.identity!==initialWorkspace?.identity)return false;
     try{const root=activeScreen(),form=Boolean(assistantWorkspaceContext(api.currentPage)?.editing||screenLabels(api.currentPage)?.form);return root.isConnected&&!isDialog(root)&&form===choiceForm&&(!form||root===initialScreen&&screenFingerprint(root)===initialScreenStamp);}catch{return false;}
    };
    // A menu or page choice does not require a database refresh. For records,
    // refresh and revalidate the exact reference, never a positional substitute.
    if(candidate.kind==='record'){
     await api.refresh();if(!choiceGuard()){if(current(id))res={text:'The active screen changed, boss. Search again before selecting the record.',failed:true};return res;}
     if(!searchRecords({term:candidate.reference,scope:candidate.page,mode:'open'}).matches.some(r=>r.page===candidate.page&&r.reference===candidate.reference)){res={text:'That record has changed or is no longer visible. Search again.'};return res;}
    }
    const mode=/^(?:read|show|view)\s/i.test(q)?'read':/^(?:open|click|select|choose|tap|press|go to|take me to)\s/i.test(q)?'open':savedChoices.mode==='read'?'read':'open';res=await openSearchCandidate(candidate,mode,choiceGuard);return res;
   }
   if(!savedChoices&&!api.globalSearchOpen&&searchChoiceNumber(q,true)!==null&&/\b(?:number|no\.?|option|choice)\b/i.test(q)&&!explicitRow){plan={action:'chat'};res={text:'Which list should I use, boss? No numbered choices are active.'};return res;}
   if(refersToRow&&rememberedRow&&!rowFollowup&&!api.globalSearchOpen){plan={action:'chat'};res={text:'The list has changed, boss. Which row now?'};return res;}
   const requestedRow=explicitRow||rowFollowup;
   if(requestedRow&&!api.globalSearchOpen){
    if(!initialScreen||!api.pages.includes(api.currentPage)||api.canScreenAction?.(api.currentPage,'view')!==true)throw Error('Open the list you want to use, boss.');
    const command={operation:requestedRow.operation,row:requestedRow.row,...(requestedRow.position?{position:true}:{})};
    const workspaceRow=command.operation==='row_open'&&initialWorkspace&&!isDialog(initialScreen);
    if(workspaceRow&&(initialWorkspace.document||initialWorkspace.editing)){
     if(!screenStill())throw Error('The document changed. Repeat your command.');
     plan={action:'screen',operation:'focus'};const message=focusDocumentLine(initialScreen,command.row,screenStill);res={text:message,page:api.currentPage,localScreenData:true,spoken:`Focused product line ${command.row}, boss.`};return res;
    }
    plan=validateExtendedPlan({action:workspaceRow?'control':'screen',...command,locale},api.pages);
    if(!screenStill())throw Error('The list changed. Say the row again, boss.');
    const message=workspaceRow?await runWorkspaceCommand(api.currentPage,plan,screenStill,confirmAction):await executeScreen(plan,screenOptions(api.currentPage,initialScreen));
    res={text:message,page:api.currentPage,...(command.operation==='read_row'?{localScreenData:true,spoken:'Details are on screen, boss.'}:{})};
    if(!quiet&&command.operation==='read_row'&&screenStill())lastRow.current={page:api.currentPage,token,root:initialScreen,stamp:initialScreenStamp,identity:initialWorkspace?.identity,at:Date.now(),command};
    if(!quiet)guidanceOffer.current=null;
    return res;
   }
   const replyToOffer=guidanceReply(q),offer=guidanceOffer.current;
   if(!quiet)guidanceOffer.current=null;
   if(offer&&replyToOffer&&!quiet){
    plan={action:'chat'};
    if(replyToOffer==='decline'){res={text:'Okay boss.'};return res;}
    if(!validGuidanceOffer(offer,api.currentPage,initialWorkspace,api.pages)){res={text:'The page or record changed. Ask me what to do next on this screen.'};return res;}
    if(!current(id))return;
    if(offer.kind==='navigate'){
     if(!initialScreen||isDialog(initialScreen))throw Error('Close the current dialog or drawer first.');
     if(api.canScreenAction?.(offer.destination,'view')!==true)throw Error('The destination is not available for your current role.');
     if((initialWorkspace?.editing||screenLabels(api.currentPage)?.form)&&!await confirmAction('Leave the current form? Unsaved changes may be lost.')){res={text:'Stayed on this form.'};return res;}
     if(!screenStill())return;
     api.go(offer.destination);lastDestination.current=offer.destination;previous.current=offer.destination;res={text:`Opening ${offer.destination}.`,page:offer.destination,expectedPage:offer.destination};return res;
    }
    if(offer.kind==='entry'){
     if(api.canScreenAction?.(offer.destination,'view')!==true||api.canScreenAction?.(offer.destination,'create')!==true||!api.draftPages?.includes(offer.destination)){res={text:'Your role cannot create that form, boss.'};return res;}
     const next=await run({text:`Create new ${offer.destination}`,source,id,quiet:true,single:true,entryDestination:offer.destination});res=next||{text:'The form did not open. Review the current screen.',failed:true};plan={action:'draft',page:offer.destination};return res;
    }
    if(['create','section','forward'].includes(offer.kind)){
     const command=offer.kind==='create'?'Create new':offer.kind==='forward'?`Continue to ${offer.destination}`:`Open ${offer.section} section`;
     const next=await run({text:command,source,id,quiet:true,single:true});res=next||{text:'The requested form, section or linked workflow did not open.',failed:true};plan={action:'control',operation:offer.kind};return res;
    }
   }
   if(!quiet&&replyToOffer==='decline'){plan={action:'chat'};res={text:'Okay boss.'};return res;}
   if(!quiet&&replyToOffer==='accept'&&!offer&&!/^(?:open it|take me there|go there|continue|proceed)[.!?]*$/i.test(q)){
    plan={action:'chat'};res={text:savedChoices?.options?.length?'Which result number, boss?':'What would you like me to open, boss?'};if(savedChoices)searchChoices.current=savedChoices;return res;
   }
   if(asksNextStep(q)||!offer&&/^(?:continue|proceed)[.!?]*$/i.test(q)){
    const guide=workflowGuidance({page:api.currentPage,knowledge:api.knowledge,workspace:initialWorkspace,screen:screenLabels(api.currentPage),canCreate:api.draftPages?.includes(api.currentPage)&&api.canScreenAction?.(api.currentPage,'create')});plan={action:'chat'};res={text:guide?.text||'Tell me the page, record or control you want to work with.'};if(!quiet&&guide?.offer)rememberOffer(guide.offer);return res;
   }
   const advicePage=!entryDestination&&entryAdvicePage(q,api.knowledge,api.pages);
   if(advicePage&&!quiet){plan={action:'chat'};res=proposeDestination(advicePage,'entry');return res;}
   const entryPage=entryDestination||guidedEntryPage(q,api.knowledge,api.pages);
   if(entryPage){
    if(!initialScreen)throw Error('Finish the current ERP dialog first.');
    const page=entryPage;plan={action:'navigate',page};
    if(api.currentPage===page&&initialWorkspace?.editing){const guide=workflowGuidance({page,knowledge:api.knowledge,workspace:initialWorkspace});res={text:guide?.text||'Complete the details in this form.',page};if((!quiet||entryDestination)&&guide?.offer)rememberOffer(guide.offer);return res;}
    if(api.draftPages?.includes(page)&&api.canScreenAction?.(page,'create')===true){
     const draft={};api.validateDraft(page,draft);
     const safeAcceptedEntry=Boolean(entryDestination&&initialScreen&&!isDialog(initialScreen)&&!initialWorkspace?.editing&&!screenLabels(api.currentPage)?.form);
     const review=message=>safeAcceptedEntry&&message==='Open the assistant-prepared draft for review? Unsaved changes on the current page may be lost.'&&screenStill()?Promise.resolve(true):confirmAction(message);
     const opened=await api.openDraft(page,draft,()=>current(id),review);if(!current(id))return;
     if(!opened){res={text:'New form opening cancelled.'};return res;}
     let openedWorkspace=assistantWorkspaceContext(page);
     for(let i=0;i<25&&current(id)&&(latest.current.currentPage!==page||!openedWorkspace?.editing||openedWorkspace.document);i++){await new Promise(r=>setTimeout(r,60));openedWorkspace=assistantWorkspaceContext(page);}
     if(!current(id))return;
     if(latest.current.currentPage!==page||!openedWorkspace?.editing||openedWorkspace.document){res={text:`Opening ${page} was requested. Check whether the new form appeared before entering data.`,page,expectedPage:page};return res;}
     const entry=api.knowledge?.entries?.find(e=>e.page===page);const allowed=entry?.fields||[];const fields=page==='Sales Enquiries'?['Prospect','Date','Enquiry Reference No','Enquiry Reference Date','Enquiry Remarks'].filter(f=>allowed.includes(f)):allowed.slice(0,4);const items=openedWorkspace.sections?.includes('Items');
     if((!quiet||entryDestination)&&items)rememberOffer({kind:'section',page,document:'',section:'Items'},openedWorkspace);
     plan={action:'draft',page};res={text:`${page==='Sales Enquiries'?'New enquiry':page} form opened. Fill ${fields.length?fields.join(', '):'the required details'} here.${items?' Shall I open Items?':''}`,page,expectedPage:page,draft:{}};
    }else{if(!current(id))return;api.go(page);res={text:`Opening ${page}. Your role can view the register; creating a new record requires create permission.`,page,expectedPage:page};}
    lastDestination.current=page;previous.current=page;return res;
   }

   const publicSearch=publicQuestion(q);
   if(publicSearch){const query=publicSearch;if(query.length>1000)throw Error('Public search is limited to 1000 characters.');if(!query)throw Error('State a public web search question.');if(!await confirmAction('Search Google for this public query? Do not include confidential ERP or customer information.\n'+query))throw Error('Web search cancelled.');if(!current(id))return;const answer=await invokeFunction('erp-assistant-intent',{question:query,pages:[],language:'en-IN',english_only:true,public_search:true},{accessToken:token,timeoutMs:35000});if(!current(id))return;if(typeof answer.text!=='string'||!answer.text.trim())throw Error('No grounded search answer returned.');plan={action:'chat'};res={text:answer.text,spoken:answer.text.split('\nSources:\n')[0],localScreenData:true,alreadyLocalized:true};return res;}
   if(!single){const exactMenu=menuInstruction(q,api.knowledge,menuContext.current);const steps=exactMenu?.kind==='group'||exactMenu?.kind==='page'?[q]:splitScreenSteps(q);if(steps.length>1){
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
    if(!res)res={text:details.map((x,i)=>`${i+1}. ${x.answer}`).join('\n'),steps:details};return res;
   }}
   const globalSearch=q.match(/^(?:search everywhere|search (?:the )?(?:entire erp|all erp|all pages)|global search)(?: for)?(?:\s+(.+))?$/i);
   if(globalSearch){if(!current(id)||!api.pages.includes(api.currentPage))throw Error('Access restricted.');api.openGlobalSearch(globalSearch[1]||'');plan={action:'chat'};res={text:'Global search opened.'};return res;}
   if(api.globalSearchOpen&&/^(?:(?:click|press|tap) (?:the )?)?(?:close|cancel|back|go back)(?: (?:the )?(?:search|global search|search box|panel|window|page|button))?[.!?]*$/i.test(q)){if(!current(id))return;api.closeGlobalSearch();plan={action:'chat'};res={text:'Search closed.'};return res;}
   const closeNamed=q.match(/^(?:close|collapse) (?:the )?(.+?)(?: (?:menu|section))?[.!?]*$/i);
   const closeGroup=closeMenuInstruction(q,api.knowledge,menuContext.current);
   if(closeGroup?.kind==='ambiguous')throw Error('Which menu should I close?');
   if(closeGroup&&!api.globalSearchOpen){if(!current(id))return;api.closeMenu(closeGroup.path);if(activeMenu.current===closeGroup.path||activeMenu.current.startsWith(closeGroup.path+'/'))activeMenu.current='';if(menuContext.current===closeGroup.path||menuContext.current.startsWith(closeGroup.path+'/'))menuContext.current=closeGroup.path.split('/').slice(0,-1).join('/');plan={action:'chat'};res={text:`Closed ${closeGroup.label}.`};return res;}
   const listCommand=parseListCommand(q)||(closeNamed&&closeNamed[1].trim().replace(/ page$/i,'').toLowerCase()===api.currentPage.toLowerCase()?{operation:'close_screen',label:'Close page'}:null);
   if(listCommand||api.globalSearchOpen){const page=api.currentPage;if(!api.pages.includes(page))throw Error('Access restricted.');if(!current(id))return;
    if(api.globalSearchOpen){if(listCommand?.operation==='search_screen'){api.openGlobalSearch(listCommand.focus?'':listCommand.value);plan={action:'chat'};res={text:'Search applied.'};return res;}const result=['chat_open','chat_close'].includes(parseControl(q)?.operation)?null:q.match(/^(?:open|click|select) (?:the )?(.+?)(?: link)?[.!?]*$/i);if(result){try{api.openGlobalResult(result[1]);plan={action:'chat'};res={text:'Opening result.'};return res;}catch(e){if(!/^(?:No exact visible search result|Multiple search results match)/.test(e.message))throw e;api.openGlobalSearch(result[1]);plan={action:'chat'};res={text:`Searching for ${result[1]}. Say the exact matching result reference to open it.`};return res;}}if(!['chat_open','chat_close'].includes(parseControl(q)?.operation))throw Error('Close global search first.');}
    else if(listCommand){if(!initialScreen)throw Error('Open a permitted ERP screen first.');plan=validateExtendedPlan({action:'screen',...listCommand,locale},api.pages);try{res={text:await executeScreen(plan,{page,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:a=>api.canScreenAction?.(page,a)===true,confirm:confirmAction}),page};}
     catch(e){if(!current(id)||latest.current.currentPage!==page)throw e;
      if(e.code==='NO_PAGE_SEARCH'&&listCommand.operation==='search_screen'&&(listCommand.focus||listCommand.value)&&initialScreen.classList?.contains('page-shell')){api.openGlobalSearch(listCommand.value||'');res={text:'Global search opened.'};}
      else if(e.code==='NO_CLOSE_CONTROL'&&listCommand.operation==='close_screen'&&/^(?:(?:click|press|tap) (?:the )?)?(?:close(?: (?:this|the|current|it|that))?(?: page)?|back|go back)[.!?]*$/i.test(listCommand.label)&&page!=='Home'){const destination=priorPage.current!==page&&api.pages.includes(priorPage.current)?priorPage.current:api.pages.includes('Home')?'Home':null;if(!destination)throw e;if(!await confirmAction(`Close ${page} and return to ${destination}? Unsaved changes may be lost.`))throw Error('Close cancelled.');if(!current(id)||latest.current.currentPage!==page||!initialScreen.isConnected||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp)throw Error('The page changed.');api.go(destination);res={text:`Opening ${destination}.`,page:destination,expectedPage:destination};}
      else throw e;}return res;}
   }
   const masterPlan=masterDataPlan(q);
   if(masterPlan&&typeof api.readMasterData==='function'){
    plan={action:'chat'};if(!api.pages.includes(masterPlan.page)||api.canScreenAction?.(masterPlan.page,'view')!==true)throw Error('That master is unavailable for your role.');
    await api.refresh();if(!current(id))return;res=masterDataAnswer(masterPlan,api.readMasterData(masterPlan.kind));return res;
   }
   const inventory=accessInventory(q,{pages:api.pages,readablePages:api.readablePages,draftPages:api.draftPages,canView:p=>api.canScreenAction?.(p,'view')===true});
   if(inventory){plan={action:'chat'};res=inventory;return res;}
   const currentRead=contextualRead(q,api.currentPage,api.readablePages||[]);
   if(currentRead&&initialScreen&&!isDialog(initialScreen)&&!initialWorkspace?.editing&&!screenLabels(api.currentPage)?.form){
    plan=currentRead;await api.refresh();if(!current(id))return;if(latest.current.currentPage!==api.currentPage||api.canScreenAction?.(api.currentPage,'view')!==true)throw Error('The active page changed. Repeat your request.');
    res=answerRows(api.readRows(plan.page),plan,todayISO());lastRead.current=plan;
    if(plan.action==='list'&&res.rows.length){
     const options=res.rows.map(r=>({kind:'record',page:r.page||plan.page,reference:String(r.reference||''),title:[r.reference,r.party,r.status].filter(Boolean).join(' — ')}));
     const selectable=!quiet&&screenStill()&&options.every(r=>r.reference&&api.pages.includes(r.page)&&api.canScreenAction?.(r.page,'view')===true)&&new Set(options.map(r=>JSON.stringify([r.page,r.reference]))).size===options.length;
     res.text+='\n'+options.map((r,i)=>`${selectable?i+1+'. ':'• '}${r.title}`).join('\n');res.localScreenData=true;
     if(selectable){searchChoices.current={options,mode:'open',page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};res.text+='\nSay the result number to open it.';}
     res.spoken=`${res.count} matching records, boss. ${selectable?'Say the result number to open it.':'Details are on screen.'}`;
    }
    return res;
   }
   const overview=transactionOverviewPlan(q,api.knowledge,api.readablePages||api.pages);
   if(overview){plan={action:'chat'};await api.refresh();if(!current(id))return;res=summarizeTransactions(overview,api.readRows,todayISO());return res;}
   const mailbox=mailboxInstruction(q,api.currentPage,menuContext.current);
   if(mailbox){if(!api.pages.includes('Enquiry Mail'))throw Error('Enquiry Mail is unavailable for your role.');plan={action:'chat',page:'Enquiry Mail'};const result=await countEnquiryMail(page=>invokeFunction('erp-enquiry-mail',{action:'list',page},{accessToken:token,timeoutMs:50000}),{...mailbox,today:todayISO(),isCurrent:()=>current(id)});if(!current(id))return;lastDestination.current='Enquiry Mail';res={...result,page:'Enquiry Mail',spoken:result.text};return res;}
   if(/^(?:please )?(?:navigate|navigate it|go there|go to that page|navigate there|navigate to (?:it|that page))[.!?]*$/i.test(q)){const page=lastDestination.current||previous.current;if(!page||!api.pages.includes(page))throw Error('Which page should I open?');plan={action:'navigate',page};api.go(page);res={text:`Opening ${page}.`,page,expectedPage:page};return res;}
   const linkRequest=q.match(/^(?:open|click|select|follow)\s+(?:the\s+)?(.+?)[.!?]*$/i);
   if(linkRequest&&initialScreen&&!/\b(?:page|menu|module|screen)[.!?]*$/i.test(q)&&!parseControl(q)&&!['shell','edit','print','fill','focus','open_named_row','open_link'].includes(parseScreen(q)?.operation)){const linkName=linkRequest[1];let matchingLink=null;try{matchingLink=exactLink(initialScreen,linkName);}catch(e){if(!e.message.startsWith('More than one visible link matches.'))throw e;}if(matchingLink){plan={action:'screen',operation:'open_link',label:linkName};if(!current(id)||latest.current.currentPage!==api.currentPage||activeScreen()!==initialScreen||screenFingerprint(initialScreen)!==initialScreenStamp)throw Error('Screen changed. Try again.');res={text:await executeScreen(plan,{page:api.currentPage,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===api.currentPage,canAction:action=>api.canScreenAction?.(api.currentPage,action)===true})};return res;}}
   // Explicit row/result references were resolved above. For other UI actions,
   // the mounted screen wins over the sidebar catalog. Only an expressly
   // expanded menu or explicit navigation request may change modules.
   const sc=parseScreen(q),ctl=parseControl(q),isEnglish=true;
   const commandText=q.replace(/^(?:(?:please |(?:can|could|would) you |i (?:want|would like) you to ))+/i,'');
   const explicitMenu=/\b(?:menu|module|page|screen)\s*[.!?]*$/i.test(commandText)&&/^(?:open|select|click|choose|show|go to|navigate|expand)\b/i.test(commandText);
   const selecting=/^(?:click|select|choose|tap|press|focus)\b/i.test(commandText);
   const allowed=a=>api.canScreenAction?.(api.currentPage,a)===true;
   const section=(initialWorkspace?.document||initialWorkspace?.editing)&&!isDialog(initialScreen)&&initialWorkspace.sections?.find(name=>name.toLowerCase()===String(ctl?.section||sc?.label||sc?.value||'').toLowerCase());
   const visibleControl=initialScreen&&!explicitMenu&&!ctl&&(!sc||['choose','click'].includes(sc.operation))?exactScreenInstruction(q,api.currentPage,initialScreen,allowed):null;
   const visibleRow=selecting&&initialScreen?.querySelectorAll&&!explicitMenu&&sc?.operation==='click'&&!visibleControl?searchVisibleTarget(initialScreen,api.currentPage,{term:sc.label||sc.value,mode:'open'},allowed):null;
   const menuCandidate=(!section&&!visibleControl&&!visibleRow&&(!sc||['click','choose'].includes(sc.operation))&&!ctl)?menuInstruction(q,api.knowledge,activeMenu.current||menuContext.current)||contextualNavigation(q,api.knowledge,activeMenu.current||menuContext.current,api.pages):null;
   const menuAllowed=menuCandidate&&(!selecting||explicitMenu||activeMenu.current&&(menuCandidate.kind==='ambiguous'?menuCandidate.options.every(option=>option.path?.startsWith(activeMenu.current+'/')):menuCandidate.path?.startsWith(activeMenu.current+'/')));
   const menu=menuAllowed?menuCandidate:null;
   const scopedAction=Boolean(!menu&&(selecting||section||visibleControl||visibleRow||sc&&['open_link','open_named_row','read_named_row'].includes(sc.operation))&&!explicitMenu&&!api.globalSearchOpen);
   if(refersToRow&&!rowFollowup&&!menu&&!scopedAction){plan={action:'chat'};res={text:'Which visible record or control should I open, boss?'};return res;}

   const ambiguousMenu=menu?.kind==='ambiguous';
   if(ambiguousMenu&&menu.options?.length){
    const options=menu.options.filter(c=>c.kind==='group'?api.knowledge?.groups?.some(g=>g.path===c.path):api.pages.includes(c.page)&&api.canScreenAction?.(c.page,'view')===true).slice(0,10);
    if(options.length){plan={action:'search'};if(!quiet)searchChoices.current={options,mode:'open',page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};res={text:searchChoiceText({options,more:menu.options.length>options.length},'that menu'),spoken:`Found ${options.length} matching menus or pages, boss. Say the option number.`,localScreenData:true};return res;}
   }
   if(menu?.kind==='group'){plan={action:'chat'};api.openMenu(menu.path);menuContext.current=menu.path;activeMenu.current=menu.path;res={text:`Opened ${menu.label}.`};return res;}
   if(menu?.kind==='page'&&api.pages.includes(menu.page)){if(!initialScreen||isDialog(initialScreen))throw Error('Close the current dialog or drawer first.');if(api.canScreenAction?.(menu.page,'view')!==true)throw Error('This destination is unavailable for your role.');if((initialWorkspace?.editing||screenLabels(api.currentPage)?.form)&&menu.page!==api.currentPage){if(!await confirmAction('Leave the current form? Unsaved changes may be lost.')){res={text:'Stayed on this form.'};return res;}if(!current(id)||latest.current.currentPage!==api.currentPage||assistantWorkspaceContext(api.currentPage)?.identity!==initialWorkspace?.identity)return;}plan={action:'navigate',page:menu.page};activeMenu.current='';if(api.goMenuPage&&menu.path.includes('/'))api.goMenuPage(menu.page,menu.path);else api.go(menu.page);menuContext.current=menu.path.split('/').slice(0,-1).join('/');lastDestination.current=menu.page;previous.current=menu.page;res={text:`Opening ${menu.page}.`,page:menu.page,expectedPage:menu.page};return res;}
   let local=section?{action:'control',operation:'section',section}:visibleControl?{action:'screen',...visibleControl}:visibleRow?{action:'screen',...visibleRow}:null;
   if(!local&&ctl&&['chat_open','chat_close'].includes(ctl.operation))local=ctl;
   if(!local&&scopedAction&&sc&&!ctl&&sc.operation!=='fill')local={action:'screen',...sc};
   if(!local&&scopedAction&&!sc&&!ctl)throw Error('Say the exact visible control or record on this page.');
   // Other exact local commands retain their existing planner.
   if(isEnglish&&!local){
    const guide=knowledgeReply(q,api.knowledge,api.currentPage,{...screenLabels(api.currentPage),sections:initialWorkspace?.sections});if(guide){const match=api.knowledge?.entries?.filter(e=>guide.startsWith(e.page+': '));if(match?.length===1)lastDestination.current=match[0].page;local={action:'chat',text:guide,locale:'en-IN'};}
    if(!local&&/^(?:check|find|read|list|how many|any|do i have any) (?:my |the )?pending (?:tasks?|things|work)(?: (?:today|yesterday))?[.!?]*$/i.test(q))local={action:'tasks',page:'',date:/today/i.test(q)?'today':/yesterday/i.test(q)?'yesterday':'all',status:''};
    if(!local)local=sc&&['shell','open_named_row','read_named_row','read','open_link','inspect','clear_field'].includes(sc.operation)?{action:'screen',...sc}:localConversation(q,api.pages);
    if(!local&&sc?.operation==='edit'&&(sc.row!=null||sc.term||/\bpencil\b/i.test(q)))local=initialWorkspace&&sc.row==null&&!sc.term?{action:'control',operation:'edit'}:{action:'screen',...sc};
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
    if(!local&&initialScreen){const exact=exactScreenInstruction(q,api.currentPage,initialScreen,a=>api.canScreenAction?.(api.currentPage,a)===true);if(exact)local={action:'screen',...exact};}
    if(!local&&scopedAction)throw Error('Say the exact visible control or record on this page.');
    if(!local)local=knowledgeNavigation(q,api.knowledge);
    if(!local)local=followupReadPlan(q,lastRead.current,api.readablePages||api.pages);
    if(!local){const ref=/\b(details|status)\s+(of|for)\b/i.test(q)&&q.match(/\b[A-Z][A-Z0-9-]*\/\d{2,4}\/[A-Z0-9-]+\b/i);local=ref?{action:'detail',term:ref[0]}:localPlan(q,api.pages,api.currentPage);}
   }
   if(scopedAction)activeMenu.current='';
   if(local?.action==='chat'&&local.text.length>2000){plan={action:'chat',locale};res={text:local.text,alreadyLocalized:true};return res;}
   // FR58: unresolved read/open intents search visible controls, then the
   // permitted catalog and live records before calling the AI. Explicit
   // mutations and known UI commands retain their original handlers.
   const searchIntent=searchFirstIntent(q,{pages:api.pages,readablePages:api.readablePages||api.pages,screenPlan:sc,controlPlan:ctl});
   const trySearch=!scopedAction&&searchIntent&&(ambiguousMenu||!local||local.action==='search'||local.action==='screen'&&['open_named_row','read_named_row','open_link','click'].includes(local.operation)||local.action==='navigate'&&(searchIntent.scope||searchIntent.recordOnly||searchIntent.mode==='find'));
   let searched=false;
   if(ambiguousMenu&&!searchIntent)throw Error('More than one menu matches. State its parent menu and name.');
   if(trySearch){
    const visible=initialScreen&&searchVisibleTarget(initialScreen,api.currentPage,searchIntent,a=>api.canScreenAction?.(api.currentPage,a)===true);
    if(visible)local={action:'screen',...visible};
    else if(!sc||['open_named_row','read_named_row','open_link'].includes(sc.operation)||sc.operation==='click'&&(!/\b(?:button|tab|section|field|dropdown)\b/i.test(q)||searchIntent.pageOnly&&!ctl&&searchCatalog(searchIntent,api.knowledge,api.pages).length>0)){
     if(isDialog(initialScreen))throw Error('Close the current dialog or drawer before searching other ERP pages.');
     if(!initialScreen)throw Error('Finish the current ERP confirmation first.');
     local=null;searched=true;
     const catalog=searchCatalog(searchIntent,api.knowledge,api.pages),exactPages=catalog.filter(x=>x.score===3);
     if(searchIntent.pageOnly&&searchIntent.mode==='open'&&exactPages.length===1){plan={action:'navigate',page:exactPages[0].page};res=await openSearchCandidate(exactPages[0]);return res;}
     if(!searchIntent.pageOnly)await api.refresh();if(!current(id))return;
     if(!screenStill())throw Error('The screen changed during the search. Repeat your instruction.');
     const records=searchRecords(searchIntent),decision=searchDecision(catalog,records.matches,{mode:searchIntent.mode,truncated:records.truncated,unavailable:records.unavailable});
     if(decision.kind==='match'){plan={action:decision.candidate.kind==='record'?'search':'navigate',page:decision.candidate.page};res=await openSearchCandidate(decision.candidate,searchIntent.mode);return res;}
     if(decision.kind==='choices'){
      plan={action:'search'};if(!quiet)searchChoices.current={options:decision.options,mode:searchIntent.mode,page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};
      res={text:searchChoiceText(decision,searchIntent.term,records.unavailable),spoken:`Found ${decision.options.length}${decision.more?' or more':''} choices, boss. Say the option number.`,localScreenData:true,rows:decision.options.filter(x=>x.kind==='record')};return res;
     }
     const candidate=navigationClarification(q,api.knowledge,api.pages);if(candidate&&!quiet&&!searchIntent.recordOnly&&!searchIntent.scope){rememberOffer({kind:'navigate',page:api.currentPage,document:initialWorkspace?.document||'',destination:candidate});plan={action:'chat'};res={text:`Did you mean ${candidate}? Shall I open it?`};return res;}
     if(records.unavailable.length)throw Error('Some ERP search sources could not be checked. Try again or name the module.');
    }
   }
   plan=local||null;
   if(!plan){const request={question:q,pages:api.pages,readable_pages:api.readablePages||api.pages,previous:previous.current,previous_question:prevQuestion.current,previous_answer:prevAnswer.current,conversation_context:conversationContext.current,language:locale,english_only:true,draft_pages:api.draftPages||[],draft_schemas:api.draftSchemas||{},current_page:api.currentPage,workspace,screen:screenLabels(api.currentPage),erp_knowledge:knowledgeContext(api.knowledge,api.currentPage,q,menuContext.current),question_examples:relevantQuestionExamples(q,api.knowledge,api.readablePages||[],api.draftPages||[])};const p=await invokeFunction('erp-assistant-intent',request,{accessToken:token,timeoutMs:35000});if(!current(id))return;plan=normalizeProviderConversation(p.plan);if(['navigate','screen','control','draft','inbox'].includes(plan?.action)&&!screenStill())throw Error('The screen changed while interpreting your request. Repeat it on the intended screen.');}
   if(searched&&!local&&plan?.action==='unsupported'){plan={action:'chat'};res={text:`I searched the accessible pages and records for ${searchIntent.term}. Which module should I check?`};return res;}
   const proposedChoices=!local&&!quiet&&conversationalChoices(plan,api.knowledge,api.pages,menuContext.current);
   if(proposedChoices?.length&&initialScreen){
    const options=proposedChoices.filter(c=>c.kind==='group'?api.knowledge?.groups?.some(g=>g.path===c.path):api.pages.includes(c.page)&&api.canScreenAction?.(c.page,'view')===true);
    if(options.length===proposedChoices.length){searchChoices.current={options,mode:'open',page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};plan={action:'search'};res={text:searchChoiceText({options,more:false},'your request'),spoken:`Found ${options.length} choices, boss. Say the option number.`,localScreenData:true};return res;}
   }
   const proposed=!local&&conversationalOffer(plan,api.pages);
   if(proposed&&!quiet){res=proposeDestination(proposed.destination,proposed.kind);plan={action:'chat'};return res;}
   if(plan?.conversationIncomplete){res={text:plan.text,failed:true};plan={action:'chat'};return res;}
   plan=validateExtendedPlan({...plan,locale},api.pages);
   const unresolvedNavigation=searched||/^(?:please\s+)?(?:(?:can|could|would) you\s+)?(?:open|click|select|navigate|go to|follow|take me to|return to|move to)\s+/i.test(q);
   if(unresolvedNavigation&&!local){
    if(!['chat','navigate','search','detail','count','list','total','tasks','inbox'].includes(plan.action)&&!(plan.action==='screen'&&['open_link','click','read','inspect','read_named_row'].includes(plan.operation)))throw Error('I searched the accessible pages. Specify the intended control or record before changing it.');
    if(plan.action==='screen'&&plan.operation==='click'&&/\b(?:add|new|create|edit|save|approve|reject|delete|remove|export|import|print|fetch|send|upload)\b/i.test(plan.label))throw Error('Use the explicit action name on the current record.');
    if(['search','detail'].includes(plan.action)&&!recordTermMentioned(q,plan.term))throw Error('Please confirm the exact record name or reference.');
   }
   if(plan.action==='navigate'&&!local&&(!recordTermMentioned(q,plan.page)||!/^(?:please\s+)?(?:(?:can|could|would) you\s+)?(?:open|navigate(?: to)?|go to|take me to|move to|return to|visit)\s+/i.test(q))){
    if(!quiet){rememberOffer({kind:'navigate',page:api.currentPage,document:initialWorkspace?.document||'',destination:plan.page});res={text:`Did you mean ${plan.page}? Shall I open it?`};plan={action:'chat'};return res;}
    throw Error(`Say Open ${plan.page} to confirm the destination.`);
   }
   if(!local&&plan.action==='screen'&&['paginate','search_screen','close_screen','inspect','clear_field'].includes(plan.operation))throw Error('Use an explicit next page, search, or close command.');
   if(!local&&plan.action==='screen'&&['click','open_link','fill','focus'].includes(plan.operation)&&!recordTermMentioned(q,plan.label))throw Error('Say the exact control name shown on screen.');
   if(!local&&plan.action==='control'&&['fill','section'].includes(plan.operation)&&!recordTermMentioned(q,plan.field||plan.section))throw Error('Say the exact field or section name.');
   if(plan.action==='control'&&plan.operation==='forward'&&(!local||!api.pages.includes(initialWorkspace?.next?.find(p=>p.toLowerCase()===plan.target.toLowerCase()))))throw Error('Say Continue to followed by an accessible configured next stage.');
   if(['count','list','total'].includes(plan.action)&&api.readablePages&&!api.readablePages.includes(plan.page)){const page=plan.page;if(!quiet&&api.canScreenAction?.(page,'view')===true){rememberOffer({kind:'navigate',page:api.currentPage,document:initialWorkspace?.document||'',destination:page});plan={action:'chat'};res={text:`I can read the displayed results in ${page}, boss. Shall I open it?`};return res;}throw Error(`Open ${page} and use its report or list controls to read the actual results.`);}
   if(plan.action==='screen'&&(['open_named_row','read_named_row'].includes(plan.operation)||plan.operation==='edit'&&plan.term)&&!recordTermMentioned(q,plan.term))throw Error('Please state the exact company name or record reference. I will not guess a business record.');
   if(plan.action==='control'&&(!initialWorkspace||initialScreen?.classList.contains('notification-drawer')&&plan.operation==='row_open')){if(['row_open','create','edit','save'].includes(plan.operation))plan={...plan,action:'screen'};else if(plan.operation==='section')plan={action:'screen',operation:'click',label:plan.section,locale};else if(plan.operation==='fill')plan={action:'screen',operation:'fill',label:plan.field,value:plan.value,locale};}
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
   if(!local&&(plan.action==='draft'||plan.action==='inbox'||plan.action==='control'||plan.action==='screen'&&!['read','read_row','read_named_row','inspect'].includes(plan.operation))){
    // A model-inferred screen change is not an exact user command. Show
    // the validated action, target and value before handing it to the ERP.
    const summary=[plan.operation||plan.action,plan.page||api.currentPage,plan.field||plan.label||plan.target||plan.section||plan.term||plan.direction,plan.row!=null?(plan.position?'visible row ':'row number ')+plan.row:'',plan.pageNumber!=null?'page '+plan.pageNumber:'',plan.value!=null?'value '+JSON.stringify(plan.value):'',plan.action==='draft'?JSON.stringify(plan.draft):''].filter(Boolean).join(' · ');
    if(!await confirmAction('Confirm the intended ERP action: '+summary+'?')){res={text:'Cancelled, boss.'};return res;}
    if(!screenStill())throw Error('The screen changed. Repeat the instruction on the intended record.');
   }
   if(!quiet)setHeard(q);
   if(plan.action==='screen'){
    const page=api.currentPage;if(!api.pages.includes(page)||!initialScreen)throw Error('Open a permitted ERP screen first.');const readOnly=['read','read_row','read_named_row','shell','inspect'].includes(plan.operation);const localView=readOnly||['row_open','open_named_row'].includes(plan.operation)||local&&(['focus','open_link','fullscreen'].includes(plan.operation)||plan.operation==='click'&&/^(?:details|items|products|charges|external expenses|operations|workflow|reservations|assignment|quality|attachments|attachments documents|summary|history|store details|sales details|purchase details|taxation details|other details|contact details|bill of material|route card)$/i.test(plan.label));if(!localView)await api.refresh();if(!current(id)||latest.current.currentPage!==page||(!readOnly&&initialWorkspace&&assistantWorkspaceContext(page)?.identity!==initialWorkspace.identity)||!initialScreen.isConnected||activeScreen()!==initialScreen||(!readOnly&&screenFingerprint(initialScreen)!==initialScreenStamp))throw Error('The screen or record changed. Repeat the command on the intended screen.');
    const message=await executeScreen(plan,{page,root:initialScreen,isCurrent:()=>current(id)&&latest.current.currentPage===page,canAction:action=>api.canScreenAction?.(page,action)===true,confirm:confirmAction});res={text:message,page,...((['read','read_row','read_named_row','focus','inspect'].includes(plan.operation)||plan.operation==='choose'&&message.startsWith('Selected the '))?{localScreenData:true,replyLocale:locale,spoken:locale==='ta-IN'?'விவரங்களைத் திரையில் காட்டியுள்ளேன்.':locale==='kn-IN'?'ವಿವರಗಳನ್ನು ಪರದೆಯ ಮೇಲೆ ತೋರಿಸಿದ್ದೇನೆ.':locale.startsWith('en-')?(plan.operation==='inspect'?message:'The details are displayed in the assistant notification.'):message}: {})};
   }else if(plan.action==='control'){
    const op=plan.operation;
    if(op==='chat_open'){setTyping(true);res={text:'Chat is open.'};}
    else if(op==='chat_close'){setTyping(false);res={text:'Chat closed. Say Open chat to type again.'};}
    else if(op==='scroll'){res={text:scrollErp(plan.direction)};}
    else{const page=api.currentPage;if(!api.pages.includes(page))throw Error('Access restricted.');if(!['row_open','section','back'].includes(op))await api.refresh();if(!current(id)||latest.current.currentPage!==page||!initialWorkspace||assistantWorkspaceContext(page)?.identity!==initialWorkspace.identity)throw Error('The page or record changed. Repeat your command on the current page.');const message=await runWorkspaceCommand(page,plan,()=>current(id)&&latest.current.currentPage===page,confirmAction);res={text:message,page};if(op==='forward'&&!/cancelled/i.test(message)){const target=initialWorkspace.next.find(p=>p.toLowerCase()===plan.target.toLowerCase());try{await waitForScreen(()=>current(id),target,()=>latest.current.currentPage);res={text:`Opened ${target} through the linked workflow. Review the document.`,page:target,expectedPage:target};}catch{res={text:`Linked workflow requested for ${target}; the destination was not confirmed. Review the ERP message before retrying.`,failed:true};}}}
   }else if(plan.action==='chat')res={text:plan.text,alreadyLocalized:true};
   else{
    const plainNavigation=plan.action==='navigate'&&plan.date==='all'&&!plan.status&&!plan.term;
    if(!plainNavigation&&plan.action!=='inbox')await api.refresh();if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
    if(plan.action==='inbox'){api.openInbox();res={text:'Opening your pending task inbox.'};}
    else if(plan.action==='draft'){if(!api.draftPages?.includes(plan.page))throw Error('Draft entry is not available for this page or your role.');const draft=api.validateDraft(plan.page,plan.draft);const opened=await api.openDraft(plan.page,plan.draft,()=>current(id),confirmAction);res={text:opened?`Opened an unsaved ${plan.page} form with ${draft.lines?.filter(x=>x.code).length||0} product lines. Review before saving.`:'Draft opening cancelled.',page:plan.page,draft:plan.draft,...(opened?{expectedPage:plan.page}:{})};}
    else if(plan.action==='navigate'){
     if(plan.page!==api.currentPage&&(initialWorkspace?.editing||screenLabels(api.currentPage)?.form)){if(!await confirmAction('Leave the current form? Unsaved changes may be lost.')){res={text:'Stayed on this form.'};return res;}if(!screenStill())throw Error('The screen changed. Repeat the command.');}
     if(plan.date!=='all'||plan.status||plan.term){if(api.supportsFilters(plan.page)){res=answerRows(api.readRows(plan.page),plan,todayISO());res.text+=' Opening the page with requested filters.';}else{try{res=answerRows(api.readRows(plan.page),plan,todayISO());res.text+=' Opening the page; its filters are not changed.';}catch{res={text:`Opening ${plan.page}. Requested filters are not supported for this page.`,page:plan.page};}}}else res={text:`Opening ${plan.page}.`,page:plan.page};if(current(id)){api.go(plan.page,undefined,plan);res.expectedPage=plan.page;}
    }else if(plan.action==='tasks'){const all=await api.readTasks();const rows=selectTasks(all,plan,todayISO());res={text:`${rows.length} assigned pending tasks${plan.date==='all'?'':' with target dates in '+plan.date.replace('_',' ')}.${plan.date!=='all'?' Based on saved target dates.':''}${rows.length>20?' Showing the first 20.':''}`,rows:rows.slice(0,20)};if(rows.length&&/^(?:read|list|find|check|show)/i.test(q))res.text+=' '+rows.slice(0,5).map(t=>[t.page,t.reference,t.status].filter(Boolean).join(' — ')).join('; ')+'.';}
    else if(plan.action==='search'||plan.action==='detail'){const rows=api.search(plan.term).filter(r=>api.pages.includes(r.page)&&(!plan.page||r.page===plan.page)).map(({page,reference,title})=>({page,reference,title}));const exact=rows.filter(r=>String(r.reference).toLowerCase()===plan.term.toLowerCase());if(plan.action==='detail'){if(exact.length!==1)throw Error('The record reference did not match one accessible document. Please provide its exact number and page.');res=api.readDetail(exact[0].page,exact[0].reference);res.rows=exact;}else{res={text:`${rows.length} matching records (search capped at 100).${rows.length?` ${rows.slice(0,3).map(x=>x.reference).join(', ')}.`:''}`,rows:rows.slice(0,20)};if(/^\s*(open|navigate)/i.test(q)&&exact.length===1&&current(id)){api.go(exact[0].page,exact[0].reference);res.expectedPage=exact[0].page;}else if(/^\s*(open|navigate)/i.test(q)&&rows.length===1&&current(id)){api.go(rows[0].page,rows[0].reference);res.expectedPage=rows[0].page;}else if(/^\s*(open|navigate)/i.test(q))throw Error('Specify the exact accessible record reference before opening.');}}
    else{res=answerRows(api.readRows(plan.page),plan,todayISO());if(plan.action==='list'&&res.rows.length){
     const displayed=res.rows.slice(0,5);const options=displayed.map(r=>({kind:'record',page:r.page||plan.page,reference:String(r.reference||''),title:[r.reference,r.party,r.status].filter(Boolean).join(' — ')}));
     res.text+=' '+options.map((r,i)=>`${i+1}. ${r.title}`).join('; ')+'.';
     if(!quiet&&initialScreen&&screenStill()&&options.every(r=>r.reference&&api.pages.includes(r.page)&&api.canScreenAction?.(r.page,'view')===true)&&new Set(options.map(r=>JSON.stringify([r.page,r.reference]))).size===options.length){searchChoices.current={options,mode:'open',page:api.currentPage,token,identity:initialWorkspace?.identity,stamp:initialScreenStamp,at:Date.now()};res.text+=' Say the result number to open it.';res.localScreenData=true;res.spoken=`${res.count} matching records in ${plan.page}, boss. Say the result number to open it.`;}
    }}
    if(current(id)&&['count','list','total'].includes(plan.action))lastRead.current={action:plan.action,page:plan.page,date:plan.date,status:plan.status,term:plan.term};
    if(plan.page){previous.current=plan.page;lastDestination.current=plan.page;}
   }
   if(!current(id)){res={text:'Interrupted before completing this request.'};return;}
   if(!quiet&&plan.action==='control'&&['create','save','approve','edit','line_add'].includes(plan.operation)&&res?.text&&!/cancelled|not confirmed|unavailable|failed/i.test(res.text)){
    // Wait briefly for the real React workspace to publish the updated record;
    // if it has not done so, don't infer a successful status or next stage.
    let latestWorkspace=assistantWorkspaceContext(api.currentPage);
    for(let i=0;i<10&&current(id)&&latest.current.currentPage===api.currentPage&&latestWorkspace?.identity===initialWorkspace?.identity;i++){await new Promise(r=>setTimeout(r,40));latestWorkspace=assistantWorkspaceContext(api.currentPage);}
    if(current(id)&&latest.current.currentPage===api.currentPage&&latestWorkspace&&latestWorkspace.identity!==initialWorkspace?.identity){const guide=workflowGuidance({page:api.currentPage,knowledge:api.knowledge,workspace:latestWorkspace});if(guide){res.text+=' '+guide.text;if(guide.offer)rememberOffer(guide.offer,latestWorkspace);}}
   }

  }catch(e){res={text:e.message||'Assistant request failed.',failed:true,replyLocale:'en-IN'};}
  finally{
   if(!alive.current)return;
   if(!quiet&&current(id)){
    if(!['count','list','total'].includes(plan?.action)||res?.failed)lastRead.current=null;
    processing.current=false;setBusy(false);
    if(q&&res&&!res.failed){conversationContext.current=rememberConversationTurn(conversationContext.current,q,plan,res);prevQuestion.current=q.slice(0,500);prevAnswer.current=plan?.action==='chat'&&!res.localScreenData&&!res.rows&&!res.steps&&!res.page?String(res.text||'').slice(0,1200):'';}
    if(!speechInProgress.current){setHeard(q||'');setResult(res);}
    if(q&&res){setTurns(old=>[...old,{question:q,response:res,locale}].slice(-50));if(!speechInProgress.current){setHeard('');setResult(awaitingReply()?res:null);}}
    {setPhase(listeningPhase());if(res?.text&&!speechInProgress.current)try{speak((searchChoices.current&&/\b(?:say the (?:option|result) number|choose a result from|which result number)\b/i.test(res.text)?'Which option would you like?':res.spoken||((res.count!=null&&res.page)?`${res.count} matching records in ${res.page}.`:res.text)),res.replyLocale||locale,id);}catch(e){setError('Voice playback unavailable: '+e.message);}}
   }
  }
  return res;
 }
 // Every top-level turn gets a bounded execution window. The sequence token
 // invalidates delayed continuations, while the microphone stays connected.
 function dispatchTurn(q,source){
  // A negated or self-corrected instruction must not fall through to an
  // affirmative action parser. Keep the literal transcript visible.
  if(/^(?:(?:please|no|boss)[ ,]+)*(?:do not|don['’]?t|never)\s+(?:open|click|select|navigate|go|move|edit|save|approve|delete|create|close|change|fill|type|enter|send|print|fetch|search|clear|scroll)\b/i.test(q)||/\b(?:no[ ,]+i mean|sorry[ ,]+i mean|actually[ ,]+(?:no|instead)|not that[ ,]+(?:one|page))\b/i.test(q)){
   clearTimeout(requestTimer.current);requestTimer.current=null;seq.current++;cancelAssistantConfirmations(dialogOwner.current);interrupt();processing.current=false;setBusy(false);guidanceOffer.current=null;setHeard(q);setResult({text:'Okay boss. Please state the intended action.'});setPhase(micEnabled.current?'Listening':'Ready');return;
  }
  if(replyToDialog(q))return;
  clearTimeout(requestTimer.current);requestTimer.current=null;
  cancelAssistantConfirmations(dialogOwner.current);interrupt();const id=++seq.current;
  if(/^(?:stop|cancel (?:the |this )?(?:request|response)|stop (?:speaking|working|answering))[.!?]*$/i.test(q)){
   processing.current=false;setBusy(false);setHeard(q);setResult({text:'Stopped, boss. I am listening.'});setPhase(micEnabled.current?'Listening':'Ready');return;
  }
  if(isStopInstruction(q)){closeChat();return;}
  setError('');setHeard(q);setPhase('Working…');processing.current=true;setBusy(true);
  const recover=message=>{if(!current(id))return;micDebug.emit("request-failed",message);clearTimeout(requestTimer.current);requestTimer.current=null;seq.current++;cancelAssistantConfirmations(dialogOwner.current);interrupt();processing.current=false;setBusy(false);setError(message);setPhase(micEnabled.current?'Listening':'Ready');};
  const watchdog=()=>{if(!current(id)||!processing.current)return;if(assistantConfirmation(dialogOwner.current)){requestTimer.current=setTimeout(watchdog,60000);return;}recover('That request took too long. Check the screen before retrying; a submitted ERP action may already have completed. I am ready for your next instruction.');};
  requestTimer.current=setTimeout(watchdog,60000);
  void run({text:q,source,id}).catch(e=>recover(e.message||'Assistant request failed.')).finally(()=>{micDebug.emit(current(id)?"request-finished":"request-superseded");if(current(id)){clearTimeout(requestTimer.current);requestTimer.current=null;}});
 }
 function unlockPlayback(){try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(AC){playContext.current ||= new AC();playContext.current.resume().catch(()=>{});}globalThis.speechSynthesis?.resume();globalThis.speechSynthesis?.getVoices();}catch{/* text remains available */}}
 function startMic(){
  if(micEnabled.current||opening.current||capture.current){stopMic();return;}
  if(processing.current)return;
  unlockPlayback();setVisible(true);setError('');setHeard('');setResult(null);interrupt();seq.current++;pendingDraft.current=null;
  greetOnReady.current=true;opening.current=true;const epoch=++micEpoch.current;const valid=()=>alive.current&&epoch===micEpoch.current;
  setPhase('Requesting microphone');micEnabled.current=true;
  try{
   const instance=openEnglishRecognition({allowBargeIn:true,keepListening:true,retryMs:40,utterancePauseMs:450,activeFinalPauseMs:1000,finalWaitMs:2500,speechHealthMs:12000,startupMs:4500,isBusy:()=>speaking.current||processing.current,isSpeaking:()=>speaking.current,
    onDebug:(type,detail)=>{if(valid())micDebug.emit(type,detail);},
    onEarlySpeech:()=>{if(valid()&&speaking.current){bargeIn();clearTimeout(speechEndTimer.current);speechEndTimer.current=setTimeout(()=>{if(valid())speechInProgress.current=false;},3000);}},
    onReady:()=>{if(valid()){setMic(true);setPhase(listeningPhase());if(processing.current&&!assistantConfirmation(dialogOwner.current))setPhase('Listening · working');else if(speaking.current)setPhase('Listening · speaking');if(greetOnReady.current){greetOnReady.current=false;setResult({text:bossGreeting});speak(bossGreeting,'en-IN');}}},
    onSpeech:({continuation=false}={})=>{if(valid()){if(processing.current&&!speaking.current&&!assistantConfirmation(dialogOwner.current)){seq.current++;clearTimeout(requestTimer.current);requestTimer.current=null;processing.current=false;setBusy(false);}bargeIn();if(!continuation)setHeard('');if(!awaitingReply())setResult(null);setError('');}},
    onSpeechEnd:()=>{if(valid()){clearTimeout(speechEndTimer.current);speechEndTimer.current=setTimeout(()=>{if(valid())speechInProgress.current=false;},2500);}},
    onReconnect:()=>{if(valid()){clearTimeout(speechEndTimer.current);setMic(false);speechInProgress.current=false;setPhase('Reconnecting microphone');}},
    onIncomplete:()=>{if(valid()){clearTimeout(speechEndTimer.current);speechInProgress.current=false;setHeard('');setError(awaitingReply()?'I did not catch your reply. Please answer the question again.':'Speech was incomplete. Listening again — please repeat the full instruction.');setPhase(listeningPhase());}},
    onInterim:text=>{if(!valid())return;if(playbackEcho(text)){micDebug.emit("interim-rejected-echo",text);return;}bargeIn();
     // A genuine new instruction supersedes an unfinished turn before its
     // final transcript arrives. Never cancel a pending confirmation here.
     if(processing.current&&!assistantConfirmation(dialogOwner.current)){seq.current++;clearTimeout(requestTimer.current);requestTimer.current=null;processing.current=false;setBusy(false);}
     setHeard(text);if(!awaitingReply())setResult(null);},
    onText:text=>{if(!valid()||!micEnabled.current)return;clearTimeout(speechEndTimer.current);speechInProgress.current=false;const q=text.trim();const echo=playbackEcho(q);if(!q||echo){micDebug.emit(echo?"final-rejected-echo":"final-rejected-empty",q);setHeard('');setPhase(listeningPhase());return;}lastSpoken.current.until=0;lastSpoken.current.replyUntil=0;if(q.length>2000){micDebug.emit('final-rejected-too-long',q.length);setError('Instruction is too long. Please shorten it.');setPhase('Listening');return;}micDebug.emit('dispatch',q);dispatchTurn(q,'voice');},
    onError:e=>{if(valid()){micDebug.emit("capture-error",e.message);stopMic(true,false);setVisible(true);setError(e.message);setTyping(true);setPhase('Microphone stopped — close and reopen to retry');}}
   });
   if(!valid()){instance.stop();return;}capture.current=instance;
  }catch(e){if(valid()){micDebug.emit("capture-start-error",e.message);stopMic(true,false);setTyping(true);setError(e.message||'Microphone permission denied.');}}finally{opening.current=false;}
 }
 function submit(e){e.preventDefault();const q=question.trim();if(!q)return;unlockPlayback();setQuestion('');dispatchTurn(q,'text');}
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
    {(!result?.proactive&&(heard||!typing&&last?.question))&&<div className="ai-heard"><small>You said</small><p>{heard||last.question}</p></div>}
    {(result||!typing&&!busy&&!heard&&last?.response)&&<div className="ai-answer"><small>Assistant</small><p>{(result||last.response).localScreenData?(result||last.response).text:(result||last.response).spoken||(result||last.response).text}</p></div>}
    {error&&<p className="ai-error" role="alert">{error}</p>}
   </div>
   {typing&&<><div className="erp-ai-messages fr48-chat" ref={messages} role="log" aria-live="polite">{turns.map((turn,index)=><React.Fragment key={index}><div className="ai-bubble user">{turn.question}</div><div className="ai-bubble assistant">{turn.response.localScreenData?turn.response.text:turn.response.spoken||turn.response.text}</div></React.Fragment>)}</div><form onSubmit={submit}><input aria-label="Type question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={2000} placeholder="Type a question and press Enter…"/><button className="fr49-submit" type="submit" disabled={!question.trim()} aria-label="Send question">Send</button></form></>}
  </section>}
  <div className="ai-launch-row"><button type="button" className={`erp-ai-launch fr36-robot ${mic?'is-listening':''}`} onClick={toggleAssistant} aria-expanded={visible} aria-label={visible?'Stop DFAB AI Assistant':'Start listening to DFAB AI Assistant'} title={visible?'Stop assistant (Alt+T: chat)':'Talk to DFAB Assistant (Alt+T: chat)'}>{bot}{visible&&<span className="fr37-robot-stop" aria-hidden="true">×</span>}</button></div>
 </div>;
}
