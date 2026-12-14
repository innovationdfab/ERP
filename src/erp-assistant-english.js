// Local-only microphone activity monitor. It never transcribes, records or
// executes commands. Native recognition remains the authoritative input.
export function createBargeInDetector({onSpeech,isSpeaking,frameMs=25}){
 let noise=.002,voiced=0;
 return rms=>{
  if(!isSpeaking()){voiced=0;noise=Math.max(.0005,Math.min(.012,noise*.96+rms*.04));return;}
  if(rms>Math.max(.018,noise*4)){voiced+=frameMs;if(voiced>=125){voiced=0;onSpeech();}}
  else voiced=0;
 };
}
export function openBargeInMonitor({onSpeech,isSpeaking,onDebug=()=>{},mediaDevices=globalThis.navigator?.mediaDevices,AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext}){
 let closed=false,stream,ctx,source,analyser,timer;
 const stop=()=>{if(closed)return;closed=true;clearInterval(timer);try{source?.disconnect();analyser?.disconnect();}catch{/* disconnected */}stream?.getTracks().forEach(t=>t.stop());if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});};
 if(!mediaDevices?.getUserMedia||!AudioContextClass){onDebug("monitor-unavailable");return {stop};}
 // Failure is nonfatal: native speech-start/interim events still interrupt.
 void (async()=>{try{
  onDebug("monitor-request");stream=await mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false});
  if(closed){stream.getTracks().forEach(t=>t.stop());return;}
  ctx=new AudioContextClass();await ctx.resume();if(closed)return;
  source=ctx.createMediaStreamSource(stream);analyser=ctx.createAnalyser();analyser.fftSize=1024;source.connect(analyser);
  onDebug("monitor-ready",ctx.state);const frame=new Float32Array(analyser.fftSize),detect=createBargeInDetector({onSpeech,isSpeaking});
  timer=setInterval(()=>{if(closed||ctx.state!=='running')return;analyser.getFloatTimeDomainData(frame);let energy=0;for(const x of frame)energy+=x*x;const rms=Math.sqrt(energy/frame.length);onDebug("level",rms);detect(rms);},25);
  for(const track of stream.getTracks())track.onended=()=>{onDebug("monitor-track-ended");stop();};
 }catch(e){onDebug("monitor-error",e?.name||"unknown");stop();}})();return {stop};
}
// Native English recognition. The live assistant opts into utterance assembly:
// accumulate finalized segments, display interim text, then dispatch once after
// a short speech boundary. Legacy single-result consumers remain compatible.
export function openEnglishRecognition({onText,onInterim=()=>{},onReady=()=>{},onSpeech=()=>{},onSpeechEnd=()=>{},onReconnect=()=>{},onIncomplete=()=>{},onError=()=>{},onEarlySpeech=null,onDebug=()=>{},isSpeaking=()=>false,isBusy=()=>false,Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition,retryMs=80,startupMs=8000,idleMs=25000,finalWaitMs=4000,allowBargeIn=false,keepListening=false,utterancePauseMs=0,activeFinalPauseMs=1500,speechHealthMs=15000}) {
 if(!Recognition)throw Error('English speech recognition is unavailable. Use Chrome or Edge, or open chat.');
 let closed=false,instance=null,timer=null,startTimer=null,healthTimer=null,failures=0,monitor=null;
 const assemble=keepListening&&utterancePauseMs>0;
 let commitTimer=null,finalParts=[],partialText='',speechActive=false,speechEnded=false;
 function clearCommit(){clearTimeout(commitTimer);commitTimer=null;}
 function resetUtterance(){clearCommit();finalParts=[];partialText='';speechActive=false;speechEnded=false;}
 function incomplete(){onDebug("incomplete",[...finalParts,partialText].join(" "));const hadText=finalParts.length||partialText;resetUtterance();if(hadText&&!closed)onIncomplete();}
 function commit(){if(closed||partialText||!finalParts.length)return;const text=finalParts.join(' ').trim();resetUtterance();if(text){failures=0;onDebug("commit",text);onText(text,[]);}}
 function scheduleCommit(){clearCommit();if(!closed&&!partialText&&finalParts.length)commitTimer=setTimeout(commit,speechActive?Math.max(utterancePauseMs,activeFinalPauseMs):utterancePauseMs);}
 function recoverUtterance(){if(!assemble)return;if(partialText||speechActive)incomplete();else{speechActive=false;scheduleCommit();}}
 function detach(){clearTimeout(startTimer);clearTimeout(healthTimer);const old=instance;instance=null;if(old){old.onstart=old.onresult=old.onerror=old.onend=old.onspeechstart=old.onspeechend=old.onsoundend=old.onaudioend=old.onaudiostart=old.onsoundstart=null;try{old.abort();}catch{/* already closed */}}}
 function stop(){closed=true;clearTimeout(timer);resetUtterance();detach();monitor?.stop();monitor=null;}
 function fail(message){stop();onError(Error(message));}
 function restart(delay=retryMs){if(closed)return;onDebug("reconnect",`${delay} ms`);clearTimeout(timer);onReconnect();timer=setTimeout(start,delay);}
 function pause(){resetUtterance();detach();restart();}
 // Playback completion can coincide with a native onend. Reconnect at once
 // only if no recognizer is live; never abort an in-flight user utterance.
 function ensureListening(){if(closed||instance)return;clearTimeout(timer);timer=null;start();}
 function start(){if(closed||instance)return;if(!allowBargeIn&&isBusy()){restart();return;}
  try{onDebug("recognizer-start-request");const r=new Recognition();instance=r;r.lang='en-IN';r.continuous=keepListening;r.interimResults=true;r.maxAlternatives=allowBargeIn?1:3;let delivered=false,nextFinal=0;
   const live=()=>!closed&&instance===r;
   // Chrome can silently stop emitting results without an end/error event.
   // Renew an idle session or one whose speech ended without a final result.
   const health=(delay=idleMs)=>{clearTimeout(healthTimer);if(keepListening&&live())healthTimer=setTimeout(()=>{if(live()){onDebug("health-timeout",`${delay} ms`);recoverUtterance();detach();restart();}},delay);};
   r.onstart=()=>{if(live()){clearTimeout(startTimer);onDebug("recognizer-ready");health();if(onEarlySpeech&&!monitor)monitor=openBargeInMonitor({onSpeech:()=>{if(!closed&&isSpeaking()){onDebug("audio-barge-in");onEarlySpeech();}},isSpeaking:()=>!closed&&isSpeaking(),onDebug});onReady();}};
   r.onaudiostart=()=>{if(live())onDebug("audio-start");};r.onsoundstart=()=>{if(live())onDebug("sound-start");};
   r.onspeechstart=()=>{if(live())onDebug("speech-start");if(live()&&(allowBargeIn||!isBusy())){if(assemble){const continuation=Boolean(finalParts.length||partialText);speechActive=true;speechEnded=false;clearCommit();health(speechHealthMs);onSpeech({continuation});}else{health(60000);onSpeech();}}};
   r.onspeechend=()=>{if(live()){onDebug("speech-end");if(assemble){speechActive=false;speechEnded=true;scheduleCommit();health(partialText||!finalParts.length?finalWaitMs:idleMs);}else health(finalWaitMs);onSpeechEnd();}};
   if(assemble)r.onsoundend=()=>{if(live()&&speechActive)r.onspeechend();};
   r.onaudioend=()=>{if(live()){onDebug("audio-end");if(assemble){speechActive=false;speechEnded=true;scheduleCommit();}health(finalWaitMs);}};
   r.onresult=e=>{
    if(!live()||delivered||(!allowBargeIn&&isBusy()))return;
    const results=e.results||[],final=[],partial=[],alternatives=[];let consumed=nextFinal;
    for(let i=keepListening?nextFinal:0;i<results.length;i++){
     const item=results[i],text=String(item?.[0]?.transcript||'').trim();
     if(item?.isFinal===true){if(text){final.push(text);alternatives.push(Array.from(item).slice(0,3).map(a=>String(a?.transcript||'').trim()).filter(Boolean));}consumed=i+1;}
     else if(text)partial.push(text);
    }
    if(final.length)onDebug("final-fragment",final.join(" "));if(partial.length)onDebug("interim-fragment",partial.join(" "));
    if(assemble){
     nextFinal=consumed;
     const hadPartial=Boolean(partialText);
     if(!speechActive&&!speechEnded&&!finalParts.length&&!hadPartial&&(final.length||partial.length)){onSpeech({continuation:false});}
     if(final.length)finalParts.push(...final);
     partialText=partial.join(' ');
     // If the recognizer withdrew an unfinished fragment, do not execute the
     // remaining prefix as though the entire instruction had been recognized.
     if(hadPartial&&!partialText&&!final.length){incomplete();detach();restart();return;}
     if(final.length||partial.length){
      const display=[...finalParts,partialText].filter(Boolean).join(' ');
      if(display)onInterim(display);
      if(!live())return;
      // A final fragment is not a complete instruction while another fragment
      // is interim or the browser still reports active speech.
      clearCommit();scheduleCommit();health(partialText?(speechEnded?finalWaitMs:speechHealthMs):speechActive?speechHealthMs:idleMs);
     }
    }else if(keepListening){
     if(final.length||partial.length)health(partial.length?60000:idleMs);
     nextFinal=consumed;
     if(final.length){failures=0;const text=final.join(' ');onInterim(text);if(live())onText(text,[]);}
     if(live()&&partial.length)onInterim(partial.join(' '));
    }else{
     const display=[...final,...partial].join(' ');if(display)onInterim(display);
     if(final.length&&!partial.length){failures=0;delivered=true;detach();onText(final.join(' '),alternatives.length===1?alternatives[0]:[]);restart();}
    }
   };
   r.onerror=e=>{if(!live())return;const code=e.error||'unknown';onDebug('recognizer-error',code);if(code==='no-speech'||code==='aborted'){if(assemble){if(code==='aborted')incomplete();else{speechActive=false;recoverUtterance();}}detach();restart();return;}if(code==='network'&&(keepListening||failures<2)){if(assemble)incomplete();failures++;detach();restart(Math.max(retryMs,Math.min(5000,failures*250)));return;}fail('English speech recognition: '+code+'. Use chat if the browser speech service is unavailable.');};
   r.onend=()=>{if(live()){onDebug("recognizer-end");clearTimeout(startTimer);clearTimeout(healthTimer);instance=null;if(assemble){speechActive=false;recoverUtterance();}onSpeechEnd();restart();}};startTimer=setTimeout(()=>{if(!live())return;onDebug("startup-timeout");if(++failures>=3&&!keepListening){fail('English speech recognition did not start. Open chat or reopen the assistant to retry.');return;}detach();restart(Math.max(retryMs,Math.min(5000,failures*250)));},startupMs);r.start();
  }catch(e){onDebug("start-error",e?.name||"unknown");if(assemble&&['InvalidStateError','NetworkError','AbortError'].includes(e?.name)){detach();restart(Math.max(retryMs,Math.min(5000,++failures*250)));}else fail(e.message||'Could not start speech recognition.');}
 }
 start();return {stop,pause,ensureListening};
}
