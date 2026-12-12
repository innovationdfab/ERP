export function normalizeVoiceWav(data,mimeType=''){
 if(typeof data!=='string'||!data||data.length>7900000)throw Error('Invalid or oversized cloud audio');
 if(data.startsWith('UklGR'))return data;
 if(!/^audio\/(?:l16|pcm)(?:;|$)/i.test(mimeType))throw Error('Unsupported cloud audio format');
 const rate=Number(mimeType.match(/(?:rate|sample_rate)\s*=\s*(\d+)/i)?.[1]||24000);
 const channels=Number(mimeType.match(/channels\s*=\s*(\d+)/i)?.[1]||1);
 if(![16000,24000,48000].includes(rate)||channels!==1)throw Error('Unsupported PCM format');
 const raw=atob(data);if(!raw.length||raw.length%2)throw Error('Invalid PCM length');
 const bytes=new Uint8Array(44+raw.length),v=new DataView(bytes.buffer);const tag=(o,s)=>{for(let i=0;i<s.length;i++)bytes[o+i]=s.charCodeAt(i);};
 tag(0,'RIFF');v.setUint32(4,36+raw.length,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,raw.length,true);for(let i=0;i<raw.length;i++)bytes[44+i]=raw.charCodeAt(i);let out='';for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(out);
}

// FR41/42 client emits canonical 16 kHz mono 16-bit PCM. Reject corrupt audio
// locally instead of sending invalid recordings to the provider.
export function validateInputWav(data,maxEncodedLength=860000){
 if(typeof data!=='string'||data.length>maxEncodedLength||data.length<60)throw Error('Invalid WAV recording length');
 let raw;try{raw=atob(data);}catch{throw Error('Invalid WAV encoding');}
 const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
 const tag=(o,n)=>String.fromCharCode(...bytes.subarray(o,o+n));
 if(bytes.length<46||tag(0,4)!=='RIFF'||tag(8,4)!=='WAVE'||tag(12,4)!=='fmt '||tag(36,4)!=='data'||v.getUint32(4,true)!==bytes.length-8||v.getUint32(16,true)!==16||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||v.getUint32(24,true)!==16000||v.getUint32(28,true)!==32000||v.getUint16(32,true)!==2||v.getUint16(34,true)!==16||v.getUint32(40,true)!==bytes.length-44||(bytes.length-44)%2)throw Error('Invalid PCM WAV recording header');
 return (bytes.length-44)/32000;
}
