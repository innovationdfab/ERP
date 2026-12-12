// On-device voice activity detection. Only completed, user-initiated utterances
// are uploaded; raw recordings are never written to assistant history.
export function wavBase64(chunks, sampleRate, targetRate=16000) {
 const size=chunks.reduce((n,c)=>n+c.length,0), input=new Float32Array(size);let pos=0;
 for(const chunk of chunks){input.set(chunk,pos);pos+=chunk.length;}
 const frames=Math.floor(size*targetRate/sampleRate), buffer=new ArrayBuffer(44+frames*2), view=new DataView(buffer);
 const tag=(o,s)=>{for(let i=0;i<s.length;i++)view.setUint8(o+i,s.charCodeAt(i));};
 tag(0,'RIFF');view.setUint32(4,36+frames*2,true);tag(8,'WAVE');tag(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,targetRate,true);view.setUint32(28,targetRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,frames*2,true);
 for(let i=0;i<frames;i++){const a=Math.floor(i*sampleRate/targetRate), b=Math.min(size,Math.max(a+1,Math.floor((i+1)*sampleRate/targetRate)));let sum=0;for(let j=a;j<b;j++)sum+=input[j];const v=Math.max(-1,Math.min(1,sum/(b-a)));view.setInt16(44+i*2,v<0?v*32768:v*32767,true);}
 const bytes=new Uint8Array(buffer);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary);
}
// Detect quiet speech without requiring consecutive loud frames (natural speech has gaps).
export function createSpeechSegmenter(dt,{onSpeech,onUtterance,isSpeaking=()=>false}){
 let noise=.0015,pre=[],chunks=[],voiced=0,silent=0,duration=0,active=false,quiet=0;
 return frame=>{
  let sum=0;for(const x of frame)sum+=x*x;const rms=Math.sqrt(sum/frame.length);
  const playing=isSpeaking(),threshold=Math.max(playing?.018:.0035,noise*(playing?4:2.5));const loud=rms>threshold;
  if(!active){pre.push(frame);while(pre.length*dt>.65)pre.shift();
   if(loud){voiced+=dt;quiet=0;}else{quiet+=dt;if(quiet>.20)voiced=0;if(!playing)noise=Math.max(.0005,Math.min(.008,noise*.97+rms*.03));}
   if(voiced>=(playing?.32:.12)){active=true;chunks=[...pre];duration=chunks.length*dt;silent=0;pre=[];onSpeech();}return;
  }
  chunks.push(frame);duration+=dt;if(loud){voiced+=dt;silent=0;}else silent+=dt;
  if(silent>=.95||duration>=17){const captured=chunks,valid=voiced>=.12;chunks=[];pre=[];active=false;voiced=0;silent=0;duration=0;quiet=0;if(valid)onUtterance(captured);}
 };
}
// Worklet runs on the audio render thread, delivering 20 ms frames independently
// of UI rendering. The legacy node is used only if worklet setup is unavailable.
const workletSource = `class ErpMicProcessor extends AudioWorkletProcessor {
 constructor(){super();this.frame=new Float32Array(Math.round(sampleRate*.02));this.offset=0;}
 process(inputs){const input=inputs[0]?.[0];if(input)for(const value of input){this.frame[this.offset++]=value;if(this.offset===this.frame.length){this.port.postMessage(this.frame,[this.frame.buffer]);this.frame=new Float32Array(Math.round(sampleRate*.02));this.offset=0;}}return true;}
}registerProcessor('erp-mic-capture',ErpMicProcessor);`;
export async function openVoiceCapture({onSpeech,onUtterance,onError,onLevel=()=>{},isSpeaking=()=>false}){
 const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!navigator.mediaDevices?.getUserMedia||!AC)throw Error('Microphone capture requires localhost or HTTPS and a supported browser.');
 let stream,ctx,source,processor,gain,timer,closed=false,objectUrl,lastFrame=0,lastLevel=0;
 const stop=()=>{if(closed)return;closed=true;clearInterval(timer);if(objectUrl)URL.revokeObjectURL(objectUrl);try{if(processor?.port)processor.port.onmessage=null;else if(processor)processor.onaudioprocess=null;processor?.disconnect();source?.disconnect();gain?.disconnect();}catch{/* already disconnected */}stream?.getTracks().forEach(t=>t.stop());if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});};
 try{
  // Start the context while the robot click still grants user activation.
  ctx=new AC();const resumed=ctx.resume();resumed.catch(()=>{});
  stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
  await resumed;if(ctx.state!=='running')await ctx.resume();if(ctx.state!=='running')throw Error('Microphone audio is suspended. Click the robot again and allow microphone access.');
  source=ctx.createMediaStreamSource(stream);gain=ctx.createGain();gain.gain.value=0;
  const makeReceiver=dt=>{const segment=createSpeechSegmenter(dt,{onSpeech,isSpeaking,onUtterance:chunks=>{try{onUtterance(wavBase64(chunks,ctx.sampleRate));}catch(e){onError(e);}}});return frame=>{if(closed||!frame.length)return;lastFrame=Date.now();if(lastFrame-lastLevel>=100){lastLevel=lastFrame;let sum=0;for(const v of frame)sum+=v*v;onLevel(Math.sqrt(sum/frame.length));}segment(frame);};};
  if(ctx.audioWorklet&&globalThis.AudioWorkletNode){try{objectUrl=URL.createObjectURL(new Blob([workletSource],{type:'application/javascript'}));await ctx.audioWorklet.addModule(objectUrl);processor=new AudioWorkletNode(ctx,'erp-mic-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});const receive=makeReceiver(Math.round(ctx.sampleRate*.02)/ctx.sampleRate);processor.port.onmessage=e=>receive(e.data);processor.onprocessorerror=()=>{if(!closed){stop();onError(Error('Microphone audio processor stopped. Restart the assistant.'));}};}catch{processor?.disconnect();processor=null;}finally{if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}}}
  if(!processor){processor=ctx.createScriptProcessor(1024,1,1);const receive=makeReceiver(1024/ctx.sampleRate);processor.onaudioprocess=e=>receive(new Float32Array(e.inputBuffer.getChannelData(0)));}
  source.connect(processor);processor.connect(gain);gain.connect(ctx.destination);lastFrame=Date.now();
  timer=setInterval(()=>{if(!closed&&Date.now()-lastFrame>5000){stop();onError(Error('Microphone is connected but no audio frames are arriving. Check Windows microphone access and the selected input device, then restart the assistant.'));}},1000);
  ctx.onstatechange=()=>{if(!closed&&ctx.state==='suspended'){ctx.resume().catch(()=>{if(!closed){stop();onError(Error('Microphone audio was suspended. Restart the assistant.'));}});}};
  for(const track of stream.getTracks())track.onended=()=>{if(!closed){stop();onError(Error('Microphone disconnected.'));}};
  return {stop};
 }catch(e){stop();throw e;}
}

// FR34-compatible browser speech recognition; no custom amplitude threshold.
// Restart after each utterance; stop cancels pending restarts and late events.
export function openBrowserRecognition({onText,onInterim=()=>{},onError,onReady=()=>{},getLanguage=()=> 'en-IN',isSpeaking=()=>false,Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition}){
 if(!Recognition)throw Error('Browser speech recognition unavailable.');
 let closed=false,timer=null,r=null,attempts=0;
 const stop=()=>{closed=true;clearTimeout(timer);if(r){r.onend=r.onerror=r.onresult=r.onstart=null;try{r.abort();}catch{}r=null;}};
 const fail=e=>{if(closed)return;stop();onError(e);};
 const restart=()=>{if(!closed){clearTimeout(timer);timer=setTimeout(start,250);}};
 function start(){if(closed)return;if(isSpeaking()){restart();return;}try{
  const instance=new Recognition();r=instance;instance.lang=getLanguage();instance.interimResults=true;instance.continuous=false;let delivered=false;
  instance.onstart=()=>{if(!closed&&r===instance)onReady();};
  instance.onresult=e=>{if(closed||r!==instance||delivered||isSpeaking())return;for(let i=e.resultIndex||0;i<e.results.length;i++){const item=e.results[i],text=String(item[0]?.transcript||'').trim();if(!text)continue;if(item.isFinal){delivered=true;attempts=0;onText(text);break;}onInterim(text);}};
  instance.onerror=e=>{if(closed||r!==instance)return;if(e.error==='no-speech'||e.error==='aborted'){return;}fail(Error('Browser recognition: '+e.error));};
  instance.onend=()=>{if(closed||r!==instance)return;r=null;restart();};
  instance.start();attempts=0;
 }catch(e){if(++attempts>2)fail(e);else restart();}}
 start();return {stop};
}

// Original FR34 receiver: one native recognition instance per utterance,
// final-only results, and the first result's transcript. No PCM capture.
export function openOriginalRecognition({onText,onError,onReady=()=>{},onSpeech=()=>{},onRetry=()=>{},getLanguage=()=> 'en-IN',isBusy=()=>false,Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition,retryMs=350}){
 if(!Recognition)throw Error('Speech recognition is unavailable in this browser. Use Chrome or Edge.');
 let closed=false,r=null,timer=null;
 function detach(){const instance=r;r=null;if(instance){instance.onstart=instance.onend=instance.onerror=instance.onresult=instance.onspeechstart=null;try{instance.abort();}catch{/* already stopped */}}}
 function stop(){closed=true;clearTimeout(timer);detach();}
 function fail(error){if(closed)return;stop();onError(error);}
 function restart(){if(closed)return;clearTimeout(timer);timer=setTimeout(start,retryMs);}
 function pause(){if(closed)return;detach();restart();}
 function start(){if(closed)return;if(isBusy()){restart();return;}
  try{
   const instance=new Recognition();r=instance;instance.lang=getLanguage();instance.interimResults=false;instance.continuous=false;let delivered=false;
   const live=()=>!closed&&r===instance;
   instance.onstart=()=>{if(live())onReady();};
   instance.onspeechstart=()=>{if(live()&&!isBusy())onSpeech();};
   instance.onresult=e=>{if(!live()||delivered||isBusy())return;const text=String(e.results?.[0]?.[0]?.transcript||'').trim();if(!text)return;delivered=true;onText(text);};
   instance.onerror=e=>{if(!live())return;if(e.error==='no-speech'){onRetry('No speech detected. Listening again…');return;}if(e.error==='aborted'){return;}fail(Error('Speech recognition: '+(e.error||'unknown error')));};
   instance.onend=()=>{if(!live())return;r=null;restart();};
   instance.start();
  }catch(e){fail(e);}
 }
 start();return {stop,pause};
}

// FR43: adaptive end-of-utterance detection. Energy is only used to decide
// when to send a recording, never to gate or attenuate the captured waveform.
// The caller supplies elapsed milliseconds from a monotonic recording clock.
export function createUtteranceDetector({silenceMs=700,minVoiceMs=90,maxSpeechMs=45000,maxIdleMs=12000,initialNoise=null}={}){
 let noise=Number.isFinite(initialNoise)?Math.max(.000008,initialNoise):null,calibration=[],onset=null,lastVoice=null,speechStart=null,previous=0,voicedMs=0,startupHigh=0,startupLast=0,startupSince=null;
 return (rms,peak,elapsed)=>{
  const time=Math.max(previous,Number(elapsed)||0),dt=Math.min(100,time-previous);previous=time;
  const level=Math.max(0,Number(rms)||0,(Number(peak)||0)*.18);
  // Establish the background floor from the lowest startup samples. The
  // recorder is already running, so this short calibration loses no audio.
  // Without calibration a steady fan could be misclassified as a long utterance.
  if(noise===null){
   calibration.push(level);if(time<125&&calibration.length<5)return {kind:'waiting',level,noise};
   const measured=calibration.filter(v=>v>1e-8).sort((a,b)=>a-b);noise=Math.max(.000008,measured[Math.floor((measured.length-1)*.2)]||0);calibration=[];
  }
  // The absolute floor is far below the old PCM detector's loudness threshold.
  // Relative hysteresis distinguishes speech onset from trailing room noise.
  const threshold=Math.max(.000015,noise*(speechStart===null?1.5:1.2)+.000004);
  const loud=level>threshold;
  // A person may start speaking before the initial noise calibration finishes.
  // Recover that first utterance when its initial energy falls back to quiet.
  // Constant startup fan noise is not itself considered an utterance.
  if(speechStart===null&&time<=maxSpeechMs){
   if(level>Math.max(.000015,startupHigh*.7)){if(startupSince===null)startupSince=time;startupHigh=Math.max(startupHigh,level);startupLast=time;}
   if(startupSince!==null&&startupLast-startupSince>=minVoiceMs&&time-startupLast>=150&&level<startupHigh*.3){speechStart=startupSince;lastVoice=startupLast;noise=Math.max(.000008,Math.min(noise,level));return {kind:'speech',startMs:speechStart,level,noise};}
  }
  if(speechStart===null){
   if(loud){if(onset===null){onset=time;voicedMs=0;}voicedMs+=dt;lastVoice=time;}
   else{if(onset!==null&&time-lastVoice>110){onset=null;voicedMs=0;}if(onset===null)noise=Math.max(.000008,noise+(level-noise)*(level<noise?.25:.008));}
   if(onset!==null&&voicedMs>=minVoiceMs){speechStart=onset;return {kind:'speech',startMs:speechStart,level,noise};}
   if(onset===null&&time>=maxIdleMs)return {kind:'idle',level,noise};
   return {kind:'waiting',level,noise};
  }
  if(loud)lastVoice=time;
  if(time-lastVoice>=silenceMs||time-speechStart>=maxSpeechMs)return {kind:'finish',startMs:speechStart,level,noise,reason:time-lastVoice>=silenceMs?'silence':'maximum'};
  return {kind:'speaking',startMs:speechStart,level,noise};
 };
}

// MediaRecorder captures the actual input (including the first word and short
// pauses). An analyser determines end of speech without an 8-second wait.
// A fixed window is retained ONLY when explicitly supplied by legacy callers.
export function openRecordedRecognition({onAudio,onError,onReady=()=>{},onStatus=()=>{},onSpeech=()=>{},onLevel=()=>{},isBusy=()=>false,windowMs,speechEndMs=700,maxSpeechMs=45000,retryMs=75,mediaDevices=globalThis.navigator?.mediaDevices,Recorder=globalThis.MediaRecorder,AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext,now=()=>performance.now()}){
 if(!mediaDevices?.getUserMedia||!Recorder||!AudioContextClass)throw Error('Audio recording is unavailable. Use Chrome on localhost or HTTPS.');
 const fixedWindow=Number.isFinite(windowMs)&&windowMs>0;
 let closed=false,stream=null,recorder=null,timer=null,ctx=null,generation=0,source=null,splitter=null,sink=null,meters=[],resumeTimer=null,learnedNoise=null,finishActive=null;
 const clear=()=>{clearTimeout(timer);timer=null;};
 const releaseRecorder=()=>{finishActive=null;const r=recorder;recorder=null;if(r){r.ondataavailable=r.onstop=r.onerror=r.onstart=null;if(r.state!=='inactive')try{r.stop();}catch{/* stopped */}}};
 const enable=value=>{for(const track of stream?.getAudioTracks()||[])track.enabled=value;};
 const stop=()=>{if(closed)return;closed=true;generation++;clear();clearTimeout(resumeTimer);releaseRecorder();for(const node of [source,splitter,...meters.map(m=>m.node),sink])try{node?.disconnect();}catch{/* already disconnected */}meters=[];stream?.getTracks().forEach(t=>{t.onended=null;t.stop();});stream=null;if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});};
 const fail=e=>{if(closed)return;stop();onError(e instanceof Error?e:Error(String(e)));};
 const schedule=(delay=retryMs)=>{if(!closed){clear();timer=setTimeout(start,delay);}};
 const pause=()=>{if(closed)return;generation++;clear();releaseRecorder();enable(false);schedule();};
 async function decode(blob,offsetMs=0){
  let buffer;try{buffer=await ctx.decodeAudioData(await blob.arrayBuffer());}catch(e){throw Error('Recorded audio could not be decoded: '+(e.message||'unsupported format'));}
  if(!buffer.length||!buffer.numberOfChannels)throw Error('Microphone returned an empty recording.');
  // Keep a pre-roll before the detected onset. Bound the upload to canonical
  // 16 kHz PCM <= 48 s even when the microphone was idle before the question.
  const offset=Math.min(buffer.length-1,Math.max(0,Math.floor((offsetMs-650)*buffer.sampleRate/1000)));
  const end=Math.min(buffer.length,offset+Math.floor(48*buffer.sampleRate));
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i).subarray(offset,end));
  let best=channels[0],bestPeak=0;for(const channel of channels){let peak=0;for(const value of channel)peak=Math.max(peak,Math.abs(value));if(peak>bestPeak){best=channel;bestPeak=peak;}}
  if(!bestPeak)throw Error('Microphone recorded digital silence. Check the selected Chrome input device.');
  const gain=Math.max(1,Math.min(250,.55/bestPeak));const data=Float32Array.from(best,v=>Math.max(-1,Math.min(1,v*gain)));
  return wavBase64([data],buffer.sampleRate);
 }
 function setupMeters(){
  source=ctx.createMediaStreamSource(stream);sink=ctx.createGain();sink.gain.value=0;sink.connect(ctx.destination);
  // Measure each channel independently so stereo phase cancellation does not
  // hide speech from a laptop microphone array or Bluetooth headset.
  const count=Math.max(1,Math.min(2,Number(stream.getAudioTracks()[0]?.getSettings?.().channelCount)||1));
  if(count>1){splitter=ctx.createChannelSplitter(count);source.connect(splitter);}
  for(let i=0;i<count;i++){const node=ctx.createAnalyser();node.fftSize=1024;node.smoothingTimeConstant=0;if(splitter)splitter.connect(node,i);else source.connect(node);node.connect(sink);meters.push({node,frame:new Float32Array(node.fftSize)});}
 }
 function measure(){let rms=0,peak=0;for(const {node,frame} of meters){node.getFloatTimeDomainData(frame);let sum=0,p=0;for(const value of frame){sum+=value*value;p=Math.max(p,Math.abs(value));}rms=Math.max(rms,Math.sqrt(sum/frame.length));peak=Math.max(peak,p);}return {rms,peak};}
 function start(){if(closed||!stream)return;if(isBusy()){enable(false);schedule();return;}
  clear();const id=++generation;const live=()=>!closed&&id===generation;const chunks=[];
  let startedAt=now(),speechOffset=0,disposition='send',levelAt=-100,heardSpeech=false,detector=createUtteranceDetector({silenceMs:speechEndMs,maxSpeechMs,initialNoise:learnedNoise});
  try{
   enable(true);const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'].find(t=>Recorder.isTypeSupported?.(t));
   const r=new Recorder(stream,mime?{mimeType:mime}:undefined);recorder=r;
   const finish=(reason='send')=>{if(!live()||r.state!=='recording')return false;finishActive=null;clear();disposition=reason;if(reason==='send')onStatus('Speech ended — recognizing…');else if(reason==='review')onStatus('Capturing long instruction…');try{r.stop();return true;}catch(e){fail(e);return false;}};
   finishActive=()=>finish(now()-startedAt>=maxSpeechMs?'review':'send');
   const poll=()=>{if(!live()||r.state!=='recording')return;if(isBusy()){pause();return;}try{
    if(ctx.state!=='running')throw Error('Microphone audio analysis is suspended. Click X and restart the assistant.');
    const elapsed=Math.max(0,now()-startedAt),{rms,peak}=measure(),event=detector(rms,peak,elapsed);if(Number.isFinite(event.noise)&&!heardSpeech&&event.kind==='waiting')learnedNoise=event.noise;
    if(elapsed-levelAt>=120){levelAt=elapsed;onLevel(event.level);}
    if(event.kind==='speech'){speechOffset=event.startMs;heardSpeech=true;onSpeech();}
    if(event.kind==='finish'){speechOffset=event.startMs;finish(event.reason==='maximum'?'review':'send');return;}
    if(event.kind==='idle'){finish('idle');return;}
    // A malformed/nonadvancing detector must not allow unbounded recording.
    if(elapsed>maxSpeechMs+15000){finish(heardSpeech?'review':'idle');return;}
    timer=setTimeout(poll,25);
   }catch(e){fail(e);}};
   r.ondataavailable=e=>{if(live()&&e.data?.size)chunks.push(e.data);};
   r.onerror=e=>{if(live())fail(Error('Microphone recording failed: '+(e.error?.message||'unknown recorder error')));};
   r.onstart=()=>{if(live()){startedAt=now();onReady();if(fixedWindow)timer=setTimeout(()=>finish(),windowMs);else timer=setTimeout(poll,25);}};
   r.onstop=async()=>{if(!live())return;clear();finishActive=null;recorder=null;if(disposition==='idle'){schedule(0);return;}enable(false);onStatus('Decoding microphone recording…');try{if(!chunks.length)throw Error('No microphone audio was recorded.');const audio=await decode(new Blob(chunks,{type:r.mimeType||chunks[0].type}),speechOffset);if(!live())return;onAudio(audio,{requiresReview:disposition==='review'});schedule();}catch(e){if(live())fail(e);}};
   r.start();
  }catch(e){fail(e);}
 }
 // Cancellable immediately, even while the browser permission dialog is open.
 try{ctx=new AudioContextClass();const resumed=ctx.resume();resumed.catch(()=>{});void(async()=>{try{let acquired;try{acquired=await mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:true},video:false});}catch(e){if(!['OverconstrainedError','TypeError'].includes(e?.name))throw e;acquired=await mediaDevices.getUserMedia({audio:true,video:false});}if(closed){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;for(const track of stream.getAudioTracks())track.onended=()=>fail(Error('Microphone disconnected.'));
  if(!fixedWindow){await Promise.race([resumed,new Promise((_,reject)=>{resumeTimer=setTimeout(()=>reject(Error('Microphone audio analysis did not start. Click X and allow microphone access.')),3000);})]);clearTimeout(resumeTimer);if(closed)return;if(ctx.state!=='running')throw Error('Microphone audio analysis is suspended. Click X and restart.');setupMeters();}
  if(closed)return;start();}catch(e){fail(e);}})();}catch(e){queueMicrotask(()=>fail(e));}
 return {stop,pause,flush:()=>finishActive?.()===true};
}

// Explicit wake phrase. Allow spaces/hyphens between spoken DFAB letters,
// but not a substring of a longer word or an unrelated utterance.
export function extractWakeCommand(text){
 const match=String(text||'').trim().match(/^hey[\s,]+(?:d[\s.\-]*f[\s.\-]*a[\s.\-]*b|dee[\s-]*fab)(?=$|[\s,.!?:;—-])/i);
 if(!match)return null;return {command:String(text).trim().slice(match[0].length).replace(/^[\s,.!?:;—-]+/,'').trim()};
}

// A wake phrase may take a cloud round-trip. Hold at most one next recording;
// it may only be released after a successful, standalone wake phrase.
export function createWakeBuffer(){
 let pending=null,accepting=true;
 return {canRecord:()=>accepting&&pending===null,offer:(audio,meta)=>{if(!accepting||pending!==null)return false;pending={audio,meta};return true;},discard:()=>{accepting=false;pending=null;},finish:activated=>{const next=activated&&accepting?pending:null;accepting=false;pending=null;return next;}};
}
