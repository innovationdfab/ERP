// In-memory, opt-in diagnostics. No audio recording, storage or network writes.
export function createMicDebug({limit=160,now=()=>Date.now()}={}){
 let enabled=false,events=[],level=null,started=now(),serial=0;
 return {
  enable(value){enabled=Boolean(value);events=[];level=null;started=now();},
  clear(){events=[];level=null;started=now();},
  emit(type,detail=''){if(!enabled)return;if(type==='level'){level=Number.isFinite(detail)?{rms:detail,at:now()}:null;return;}events.push({id:++serial,ms:Math.max(0,now()-started),type,detail:String(detail).slice(0,2000)});if(events.length>limit)events=events.slice(-limit);},
  snapshot(){return {enabled,level,events:events.slice(),elapsed:Math.max(0,now()-started)};}
 };
}
