// Native English speech recognition: interim results are display-only.
// Only final results enter the existing authorized ERP command pipeline.
export function openEnglishRecognition({onText,onInterim=()=>{},onReady=()=>{},onSpeech=()=>{},onError=()=>{},isBusy=()=>false,Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition,retryMs=150,allowBargeIn=false}) {
 if(!Recognition)throw Error('English speech recognition is unavailable. Use Chrome or Edge, or open chat.');
 let closed=false,instance=null,timer=null,failures=0;
 function detach(){const old=instance;instance=null;if(old){old.onstart=old.onresult=old.onerror=old.onend=old.onspeechstart=null;try{old.abort();}catch{/* already closed */}}}
 function stop(){closed=true;clearTimeout(timer);detach();}
 function fail(message){stop();onError(Error(message));}
 function restart(){if(closed)return;clearTimeout(timer);timer=setTimeout(start,retryMs);}
 function pause(){detach();restart();}
 function start(){if(closed)return;if(!allowBargeIn&&isBusy()){restart();return;}
  try{const r=new Recognition();instance=r;r.lang='en-IN';r.continuous=false;r.interimResults=true;r.maxAlternatives=allowBargeIn?1:3;let delivered=false;
   const live=()=>!closed&&instance===r;
   r.onstart=()=>{if(live())onReady();};
   r.onspeechstart=()=>{if(live()&&(allowBargeIn||!isBusy()))onSpeech();};
   r.onresult=e=>{if(!live()||delivered||(!allowBargeIn&&isBusy()))return;let partial=[],final=[],alternatives=[];for(let i=0;i<(e.results?.length||0);i++){const item=e.results[i],text=String(item?.[0]?.transcript||'').trim();if(!text)continue;(item.isFinal===true?final:partial).push(text);if(item.isFinal===true)alternatives.push(Array.from(item).slice(0,3).map(a=>String(a?.transcript||'').trim()).filter(Boolean));}const display=[...final,...partial].join(' ');if(display)onInterim(display);if(final.length&&!partial.length){delivered=true;failures=0;const text=final.join(' ');detach();onText(text,alternatives.length===1?alternatives[0]:[]);restart();}};
   r.onerror=e=>{if(!live())return;const code=e.error||'unknown';if(code==='no-speech'||code==='aborted'){detach();restart();return;}if(code==='network'&&++failures<3){detach();restart();return;}fail('English speech recognition: '+code+'. Use chat if the browser speech service is unavailable.');};
   r.onend=()=>{if(live()){instance=null;restart();}};r.start();
  }catch(e){fail(e.message||'Could not start speech recognition.');}
 }
 start();return {stop,pause};
}
