import React,{useEffect,useState} from 'react';
import {CheckCircle2,AlertCircle,Clock3,X} from 'lucide-react';
import './operation-feedback.css';
export function OperationFeedback(){
 const [notice,setNotice]=useState(null);
 useEffect(()=>{const success=e=>setNotice({id:crypto.randomUUID(),title:e.detail.title,error:false});const error=e=>setNotice({id:crypto.randomUUID(),title:'Could not save',message:String(e.detail||'Review the error on the page.'),error:true});const pending=e=>setNotice({id:crypto.randomUUID(),title:'Confirmation pending',message:String(e.detail||'Reopen the document to confirm its saved status before retrying.'),pending:true,error:false});window.addEventListener('erp-operation-feedback',success);window.addEventListener('erp-storage-error',error);window.addEventListener('erp-storage-pending',pending);return()=>{window.removeEventListener('erp-operation-feedback',success);window.removeEventListener('erp-storage-error',error);window.removeEventListener('erp-storage-pending',pending);};},[]);
 useEffect(()=>{if(!notice||notice.pending)return;const timer=setTimeout(()=>setNotice(null),notice.error?6000:2800);return()=>clearTimeout(timer);},[notice]);
 if(!notice)return null;const Icon=notice.pending?Clock3:notice.error?AlertCircle:CheckCircle2;
 return <div key={notice.id} className={`operation-feedback ${notice.pending?'is-pending':notice.error?'is-error':''}`} role="status" aria-live={notice.error?'assertive':'polite'}><Icon aria-hidden="true"/><div><strong>{notice.title}</strong><small>{notice.error||notice.pending?notice.message:'Confirmed by the ERP database'}</small></div><button type="button" aria-label="Dismiss action feedback" onClick={()=>setNotice(null)}><X size={16}/></button><span className="operation-feedback-timer"/></div>;
}
